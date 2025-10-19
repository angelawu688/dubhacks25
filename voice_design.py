from elevenlabs import ElevenLabs
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize ElevenLabs client
client = ElevenLabs(
    api_key=os.getenv("ELEVENLABS_API_KEY"),  
    base_url="https://api.elevenlabs.io"
)

#voices = client.voices.get_all().voices

#for v in voices:
#    print(v.voice_id, v.name)


import pickle
pklPath = "elevenLabs.pkl"
def savePkl(obj):
    with open(pklPath, "wb") as file:
        pickle.dump(obj, file)

def getPkl():
    with open(pklPath, "rb") as file:
        loaded_object = pickle.load(file)
        return loaded_object

def genVoice(text: str, out_path="voiceOutput.mp3",
             voice_id="8uUAZkES2uIa7xDhDXSx",
             output_format="mp3_44100_128"):
    try:
        stream = client.text_to_speech.convert(
            voice_id=voice_id,
            text=text,
            output_format=output_format,   # must be one from the list above
        )
        with open(out_path, "wb") as f:
            for chunk in stream:            # chunk is bytes
                f.write(chunk)
        return out_path
    except:
        raise


if __name__ =='__main__':
    test = 'angie we are so dialed lets lock in easy win trust bro heheheha'
    rafdafd = genVoice(test)
    print(rafdafd)    #print(path)

    

