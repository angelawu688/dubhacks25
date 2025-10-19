"""
Example usage of the ElevenLabs TTS WebSocket implementation

This file demonstrates different ways to use the text-to-speech functionality:
1. Simple command-line usage
2. Using with custom voice
3. Integration with other parts of the application
"""

from tts_websocket import ElevenLabsTTS


def example_basic_usage():
    """Basic usage example"""
    print("Example 1: Basic Usage")
    print("-" * 50)

    # Create TTS instance with default voice
    tts = ElevenLabsTTS()

    # Speak some text
    text = "Hello! This is a test of the text to speech system."
    print(f"Speaking: {text}")
    tts.speak(text)


def example_with_custom_voice():
    """Example using a custom voice ID"""
    print("\nExample 2: Custom Voice")
    print("-" * 50)

    # You can get voice IDs from: https://api.elevenlabs.io/v1/voices
    # Example voice IDs:
    # - Rachel: 21m00Tcm4TlvDq8ikWAM
    # - Domi: AZnzlk1XvdvUeBnXmlld
    # - Bella: EXAVITQu4vr4xnSDxMaL

    voice_id = "21m00Tcm4TlvDq8ikWAM"  # Rachel voice
    tts = ElevenLabsTTS(voice_id=voice_id)

    text = "This is using a specific voice from ElevenLabs."
    print(f"Speaking with custom voice: {text}")
    tts.speak(text)


def example_pokemon_card_announcements():
    """Example for Pokémon card collection announcements"""
    print("\nExample 3: Pokémon Card Announcements")
    print("-" * 50)

    tts = ElevenLabsTTS()

    # Simulate card detection and price announcements
    announcements = [
        "New card detected: Charizard!",
        "This card is currently valued at three hundred dollars.",
        "Your total collection value is now eight hundred sixty-four dollars and seven cents.",
        "Price alert: Your Pikachu card has increased in value by fifteen percent!",
    ]

    for announcement in announcements:
        print(f"Speaking: {announcement}")
        tts.speak(announcement)
        print("Done.\n")


def example_async_usage():
    """Example of asynchronous usage"""
    print("\nExample 4: Async Usage")
    print("-" * 50)

    import asyncio

    async def speak_multiple():
        tts = ElevenLabsTTS()

        texts = [
            "First message",
            "Second message",
            "Third message"
        ]

        for text in texts:
            print(f"Speaking: {text}")
            await tts.speak_async(text)

    # Run async function
    asyncio.run(speak_multiple())


def main():
    """Run all examples"""
    print("ElevenLabs TTS WebSocket Examples")
    print("=" * 50)

    try:
        # Run basic example
        example_basic_usage()

        # Uncomment to run other examples:
        # example_with_custom_voice()
        # example_pokemon_card_announcements()
        # example_async_usage()

    except ValueError as e:
        print(f"\nError: {e}")
        print("\nMake sure you have set ELEVENLABS_API_KEY in your .env file")
    except Exception as e:
        print(f"\nUnexpected error: {e}")

    print("\n" + "=" * 50)
    print("Examples complete!")


if __name__ == "__main__":
    main()
