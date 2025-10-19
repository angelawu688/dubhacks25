"""
Command-line interface for text-to-speech with simple trigger
No GUI dependencies required - works with standard Python
"""

from tts_websocket import ElevenLabsTTS
import sys


class TTSCLI:
    """Command-line interface for text-to-speech"""

    def __init__(self):
        try:
            self.tts = ElevenLabsTTS()
            print("✓ TTS initialized successfully")
        except ValueError as e:
            print(f"✗ Error: {e}")
            print("Make sure ELEVENLABS_API_KEY is set in .env file")
            sys.exit(1)

    def speak_text(self, text):
        """Speak the given text"""
        print(f"\n🔊 Speaking: {text}")
        try:
            self.tts.speak(text)
            print("✓ Done")
        except Exception as e:
            print(f"✗ Error: {e}")

    def interactive_mode(self):
        """Interactive mode - enter text and press enter to speak"""
        print("\n" + "=" * 60)
        print("  ElevenLabs Text-to-Speech - Interactive Mode")
        print("=" * 60)
        print("\nCommands:")
        print("  - Type text and press ENTER to speak")
        print("  - Type 'q' or 'quit' to exit")
        print("  - Type 'demo' to hear sample phrases")
        print("  - Type '1', '2', '3' for quick Pokemon card phrases")
        print("=" * 60)

        quick_phrases = {
            '1': "Card detected: Charizard! Current value: 300 dollars.",
            '2': "Your collection is currently valued at 864 dollars.",
            '3': "Price alert: Your Pikachu card has increased by 15 percent!",
        }

        while True:
            try:
                text = input("\n💬 Enter text (or command): ").strip()

                if not text:
                    continue

                if text.lower() in ['q', 'quit', 'exit']:
                    print("\n👋 Goodbye!")
                    break

                if text.lower() == 'demo':
                    self.run_demo()
                    continue

                if text in quick_phrases:
                    text = quick_phrases[text]
                    print(f"Quick phrase: {text}")

                self.speak_text(text)

            except KeyboardInterrupt:
                print("\n\n👋 Goodbye!")
                break
            except Exception as e:
                print(f"✗ Error: {e}")

    def run_demo(self):
        """Run demo with sample phrases"""
        print("\n" + "=" * 60)
        print("  Running Demo")
        print("=" * 60)

        demo_phrases = [
            "Welcome to your Pokemon card collection tracker!",
            "Card detected: Pikachu!",
            "Your collection value is 500 dollars.",
        ]

        for i, phrase in enumerate(demo_phrases, 1):
            print(f"\n[{i}/{len(demo_phrases)}]")
            self.speak_text(phrase)

        print("\n" + "=" * 60)
        print("  Demo Complete")
        print("=" * 60)

    def speak_once(self, text):
        """Speak text once and exit"""
        self.speak_text(text)


def main():
    """Main entry point"""
    cli = TTSCLI()

    # Check if text was provided as command-line argument
    if len(sys.argv) > 1:
        # Speak the provided text and exit
        text = ' '.join(sys.argv[1:])
        cli.speak_once(text)
    else:
        # Run interactive mode
        cli.interactive_mode()


if __name__ == "__main__":
    main()
