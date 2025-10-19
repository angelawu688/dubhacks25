import tkinter as tk
from tkinter import ttk, scrolledtext
import threading
from tts_websocket import ElevenLabsTTS


class TTSApp:
    """GUI application for text-to-speech with button trigger"""

    def __init__(self, root):
        self.root = root
        self.root.title("ElevenLabs Text-to-Speech")
        self.root.geometry("600x400")

        # Initialize TTS
        try:
            self.tts = ElevenLabsTTS()
            self.is_speaking = False
        except ValueError as e:
            self.tts = None
            print(f"Error initializing TTS: {e}")

        self.setup_ui()

    def setup_ui(self):
        """Setup the user interface"""
        # Main frame
        main_frame = ttk.Frame(self.root, padding="10")
        main_frame.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S))

        # Configure grid weights
        self.root.columnconfigure(0, weight=1)
        self.root.rowconfigure(0, weight=1)
        main_frame.columnconfigure(0, weight=1)
        main_frame.rowconfigure(1, weight=1)

        # Title
        title_label = ttk.Label(
            main_frame,
            text="ElevenLabs Text-to-Speech",
            font=("Helvetica", 16, "bold")
        )
        title_label.grid(row=0, column=0, pady=(0, 10), sticky=tk.W)

        # Text input area
        text_frame = ttk.LabelFrame(main_frame, text="Enter Text to Speak", padding="10")
        text_frame.grid(row=1, column=0, sticky=(tk.W, tk.E, tk.N, tk.S), pady=(0, 10))
        text_frame.columnconfigure(0, weight=1)
        text_frame.rowconfigure(0, weight=1)

        self.text_input = scrolledtext.ScrolledText(
            text_frame,
            wrap=tk.WORD,
            width=50,
            height=10,
            font=("Helvetica", 11)
        )
        self.text_input.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S))

        # Add default text
        default_text = "Welcome to your Pokémon card collection tracker!"
        self.text_input.insert("1.0", default_text)

        # Button frame
        button_frame = ttk.Frame(main_frame)
        button_frame.grid(row=2, column=0, sticky=(tk.W, tk.E), pady=(0, 10))

        # Speak button
        self.speak_button = ttk.Button(
            button_frame,
            text="🔊 Speak",
            command=self.on_speak_button_click,
            style="Accent.TButton"
        )
        self.speak_button.pack(side=tk.LEFT, padx=(0, 5))

        # Clear button
        clear_button = ttk.Button(
            button_frame,
            text="Clear",
            command=self.on_clear_button_click
        )
        clear_button.pack(side=tk.LEFT, padx=(0, 5))

        # Status label
        self.status_label = ttk.Label(
            main_frame,
            text="Ready",
            foreground="green"
        )
        self.status_label.grid(row=3, column=0, sticky=tk.W)

        # Quick text buttons
        quick_frame = ttk.LabelFrame(main_frame, text="Quick Texts", padding="10")
        quick_frame.grid(row=4, column=0, sticky=(tk.W, tk.E), pady=(10, 0))

        quick_texts = [
            "Your collection is currently valued at five hundred dollars.",
            "New card detected: Pikachu!",
            "This card has increased in value by 15 percent."
        ]

        for i, text in enumerate(quick_texts):
            btn = ttk.Button(
                quick_frame,
                text=f"Quick {i+1}",
                command=lambda t=text: self.set_text(t)
            )
            btn.pack(side=tk.LEFT, padx=2)

    def set_text(self, text):
        """Set text in the input field"""
        self.text_input.delete("1.0", tk.END)
        self.text_input.insert("1.0", text)

    def on_speak_button_click(self):
        """Handle speak button click"""
        if not self.tts:
            self.update_status("Error: TTS not initialized. Check API key.", "red")
            return

        if self.is_speaking:
            self.update_status("Already speaking...", "orange")
            return

        # Get text from input
        text = self.text_input.get("1.0", tk.END).strip()

        if not text:
            self.update_status("Please enter text to speak", "orange")
            return

        # Run TTS in separate thread to avoid blocking UI
        self.is_speaking = True
        self.speak_button.config(state="disabled")
        self.update_status("Speaking...", "blue")

        thread = threading.Thread(target=self.speak_text, args=(text,))
        thread.daemon = True
        thread.start()

    def speak_text(self, text):
        """Speak text in a separate thread"""
        try:
            self.tts.speak(text)
            self.root.after(0, self.update_status, "Finished speaking", "green")
        except Exception as e:
            error_msg = f"Error: {str(e)}"
            self.root.after(0, self.update_status, error_msg, "red")
        finally:
            self.is_speaking = False
            self.root.after(0, lambda: self.speak_button.config(state="normal"))

    def on_clear_button_click(self):
        """Handle clear button click"""
        self.text_input.delete("1.0", tk.END)
        self.update_status("Text cleared", "green")

    def update_status(self, message, color="black"):
        """Update status label"""
        self.status_label.config(text=message, foreground=color)


def main():
    """Main application entry point"""
    root = tk.Tk()
    app = TTSApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
