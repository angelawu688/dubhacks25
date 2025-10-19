#code is taken curtosey of sakana AI, AI scientist
import re
import json
import os
from toolLLMTemplates import *
def extract_json_between_markers(llm_output):
    # Regular expression pattern to find JSON content between ```json and ```


    json_pattern = r"```json(.*?)```"
    matches = re.findall(json_pattern, llm_output, re.DOTALL)

    if not matches:
        # Fallback: Try to find any JSON-like content in the output
        json_pattern = r"\{.*?\}"
        matches = re.findall(json_pattern, llm_output, re.DOTALL)

    for json_string in matches:
        json_string = json_string.strip()
        try:
            parsed_json = json.loads(json_string)
            return parsed_json
        except json.JSONDecodeError:
            # Attempt to fix common JSON issues
            try:
                json_string = json_string.replace("“", '"').replace("”", '"')
                json_string = json_string.replace("‘", "'").replace("’", "'")
                json_string = json_string.replace('\u00a0', ' ')
                json_string = re.sub(r'[\x00-\x1F\x7F]', '', json_string)
                parsed_json = json.loads(json_string)
                return parsed_json
            except json.JSONDecodeError:
                continue  # Try next match

    return None 

import subprocess

def geminiApi(prompt, pro=False):
    """Use Gemini API directly via REST (recommended for production)"""
    try:
        import requests

        # Configure API key from environment
        api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY or GOOGLE_API_KEY environment variable not set")

        # Choose model
        model_name = "gemini-1.5-pro" if pro else "gemini-2.0-flash-exp"

        # API endpoint
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"

        # Request payload
        payload = {
            "contents": [{
                "parts": [{
                    "text": prompt
                }]
            }]
        }

        # Make request
        response = requests.post(url, json=payload, timeout=30)
        response.raise_for_status()

        # Extract text from response
        data = response.json()
        return data['candidates'][0]['content']['parts'][0]['text']
    except Exception as e:
        print(f"Gemini API error: {e}")
        raise RuntimeError(f"Gemini API call failed: {str(e)}")

def gemeniCli(prompt, pro = False):
    """Use Gemini CLI via subprocess (fallback for local dev)"""
    # First try to use the API if available
    try:
        return geminiApi(prompt, pro)
    except Exception as api_error:
        print(f"Gemini API failed, falling back to CLI: {api_error}")

    # Fallback to CLI
    if pro:
        model = "gemini-2.5-pro"
    else:
        model = "gemini-2.5-flash"

    try:
        # Try to find gemini in PATH first, then fall back to common locations
        import shutil
        gemini_executable_path = shutil.which("gemini")

        if not gemini_executable_path:
            # Try common installation paths
            for path in ["/usr/local/bin/gemini", "/opt/homebrew/bin/gemini", "/home/linuxbrew/.linuxbrew/bin/gemini"]:
                if os.path.exists(path):
                    gemini_executable_path = path
                    break

        if not gemini_executable_path:
            raise FileNotFoundError("gemini CLI not found. Please install it with: brew install gemini-cli")

        result = subprocess.run(
            [gemini_executable_path,"-m",model, "-p",prompt],
            capture_output=True, text=True,
            check=True  # raises exception if exit code != 0
        )
        return (result.stdout)
    except subprocess.CalledProcessError as e:
        print("Command failed!")
        raise RuntimeError(f"The gemini-cli command failed: {e.stderr}")
    


if __name__ == '__main__':
    print('test')
    prompt = gemeniCli(testTemplate)
    print(prompt)