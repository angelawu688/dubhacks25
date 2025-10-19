# ElevenLabs Text-to-Speech WebSocket Implementation

This implementation provides text-to-speech functionality using ElevenLabs WebSocket API with button-triggered audio playback.

## Files

- `tts_websocket.py` - Core TTS module with WebSocket streaming
- `tts_gui.py` - GUI application with button trigger
- `tts_example.py` - Usage examples

## Setup

### 1. Install Dependencies

```bash
pip install elevenlabs websockets pyaudio
```

Or install all project dependencies:

```bash
pip install -r requirements.txt
```

### 2. Configure API Key

Add your ElevenLabs API key to `.env`:

```
ELEVENLABS_API_KEY=your_api_key_here
```

Get your API key from: https://elevenlabs.io/

### 3. Platform-Specific Setup

#### macOS
```bash
brew install portaudio
pip install pyaudio
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get install portaudio19-dev python3-pyaudio
pip install pyaudio
```

#### Windows
```bash
pip install pipwin
pipwin install pyaudio
```

## Usage

### Command Line (Basic)

```python
from tts_websocket import ElevenLabsTTS

# Create TTS instance
tts = ElevenLabsTTS()

# Speak text
tts.speak("Hello! This is a test.")
```

### GUI Application

Run the GUI application with button trigger:

```bash
python tts_gui.py
```

Features:
- Text input area for custom messages
- Speak button to trigger audio playback
- Quick text buttons for common phrases
- Status display
- Thread-safe audio playback

### With Custom Voice

```python
from tts_websocket import ElevenLabsTTS

# Use a specific voice ID
voice_id = "21m00Tcm4TlvDq8ikWAM"  # Rachel voice
tts = ElevenLabsTTS(voice_id=voice_id)

tts.speak("This uses a custom voice!")
```

### Async Usage

```python
import asyncio
from tts_websocket import ElevenLabsTTS

async def main():
    tts = ElevenLabsTTS()
    await tts.speak_async("Async text to speech!")

asyncio.run(main())
```

## API Reference

### `ElevenLabsTTS`

Main class for text-to-speech functionality.

#### `__init__(voice_id=None)`

Initialize the TTS client.

- `voice_id` (optional): ElevenLabs voice ID. Defaults to Rachel voice.

#### `speak(text)`

Synchronous text-to-speech conversion and playback.

- `text`: String to convert to speech

#### `speak_async(text)`

Asynchronous text-to-speech conversion and playback.

- `text`: String to convert to speech

#### `text_to_speech_stream(text)`

Low-level WebSocket streaming (async).

- `text`: String to convert to speech

## Voice IDs

Common ElevenLabs voices:
- Rachel: `21m00Tcm4TlvDq8ikWAM` (default)
- Domi: `AZnzlk1XvdvUeBnXmlld`
- Bella: `EXAVITQu4vr4xnSDxMaL`

Get all available voices:
```bash
curl https://api.elevenlabs.io/v1/voices \
  -H "xi-api-key: YOUR_API_KEY"
```

## Integration Examples

### With Pokémon Card Scanner

```python
from tts_websocket import ElevenLabsTTS

def announce_card_detection(card_name, price):
    tts = ElevenLabsTTS()
    message = f"Card detected: {card_name}! Current value: {price} dollars."
    tts.speak(message)
```

### With Price Updates

```python
from tts_websocket import ElevenLabsTTS

def announce_price_change(card_name, old_price, new_price):
    tts = ElevenLabsTTS()
    change = ((new_price - old_price) / old_price) * 100
    message = f"Price alert: {card_name} has changed by {change:.1f} percent!"
    tts.speak(message)
```

## Troubleshooting

### No audio output
- Check system audio settings
- Verify PyAudio is installed correctly
- Test with: `python -m pyaudio`

### API key errors
- Verify `.env` file exists
- Check `ELEVENLABS_API_KEY` is set correctly
- Ensure you have API credits

### WebSocket connection issues
- Check internet connection
- Verify API key is valid
- Check ElevenLabs API status

### Import errors
- Install all dependencies: `pip install -r requirements.txt`
- For PyAudio issues, follow platform-specific installation above

## Features

- Real-time audio streaming via WebSocket
- Low latency playback
- Support for custom voices
- Thread-safe GUI implementation
- Async/await support
- Configurable voice settings (stability, similarity)

## Notes

- Audio format: 16-bit PCM, mono, 22050 Hz
- Requires active internet connection
- API usage counts toward ElevenLabs quota
- GUI runs audio in separate thread to prevent blocking
