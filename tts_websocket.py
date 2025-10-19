import asyncio
import websockets
import json
import pyaudio
import os
from dotenv import load_dotenv
import base64

# Load environment variables
load_dotenv()

class ElevenLabsTTS:
    """Text-to-Speech using ElevenLabs WebSocket API"""

    def __init__(self, voice_id=None):
        """
        Initialize the TTS client

        Args:
            voice_id: Optional voice ID. If None, uses a default voice
        """
        self.api_key = os.getenv("ELEVENLABS_API_KEY")
        if not self.api_key:
            raise ValueError("ELEVENLABS_API_KEY not found in environment variables")

        # Use default voice ID if none provided (Rachel voice)
        self.voice_id = voice_id or "21m00Tcm4TlvDq8ikWAM"
        self.model_id = "eleven_monolingual_v1"

        # Audio settings
        self.chunk_size = 1024
        self.sample_rate = 22050  # ElevenLabs uses 22050 Hz

    async def text_to_speech_stream(self, text):
        """
        Stream text-to-speech audio using WebSocket

        Args:
            text: The text to convert to speech
        """
        uri = f"wss://api.elevenlabs.io/v1/text-to-speech/{self.voice_id}/stream-input?model_id={self.model_id}"

        # Initialize PyAudio
        audio = pyaudio.PyAudio()
        stream = audio.open(
            format=pyaudio.paInt16,
            channels=1,
            rate=self.sample_rate,
            output=True,
            frames_per_buffer=self.chunk_size
        )

        try:
            async with websockets.connect(uri) as websocket:
                # Send authentication and initial config
                await websocket.send(json.dumps({
                    "text": " ",
                    "voice_settings": {
                        "stability": 0.5,
                        "similarity_boost": 0.8
                    },
                    "xi_api_key": self.api_key,
                }))

                # Send the actual text
                await websocket.send(json.dumps({
                    "text": text,
                    "try_trigger_generation": True,
                }))

                # Send end of stream signal
                await websocket.send(json.dumps({"text": ""}))

                # Receive and play audio chunks
                async for message in websocket:
                    data = json.loads(message)

                    # Check if we have audio data
                    if data.get("audio"):
                        # Decode base64 audio data
                        audio_data = base64.b64decode(data["audio"])
                        stream.write(audio_data)

                    # Check if generation is complete
                    if data.get("isFinal"):
                        break

        except Exception as e:
            print(f"Error during TTS streaming: {e}")
            raise
        finally:
            # Clean up audio resources
            stream.stop_stream()
            stream.close()
            audio.terminate()

    def speak(self, text):
        """
        Synchronous wrapper for text-to-speech

        Args:
            text: The text to convert to speech
        """
        asyncio.run(self.text_to_speech_stream(text))

    async def speak_async(self, text):
        """
        Asynchronous text-to-speech

        Args:
            text: The text to convert to speech
        """
        await self.text_to_speech_stream(text)


# Example usage
if __name__ == "__main__":
    # Create TTS instance
    tts = ElevenLabsTTS()

    # Example text to speak
    sample_texts = [
        "Hello! This is a test of the ElevenLabs text to speech system.",
        "Welcome to your Pokémon card collection tracker!",
        "Your Charizard card is currently valued at three hundred dollars."
    ]

    print("Starting text-to-speech demo...")
    for i, text in enumerate(sample_texts, 1):
        print(f"\n{i}. Speaking: {text}")
        try:
            tts.speak(text)
        except Exception as e:
            print(f"Error: {e}")
            break

    print("\nDemo complete!")
