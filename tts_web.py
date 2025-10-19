"""
Web-based interface for text-to-speech with button trigger
Uses Flask - no tkinter required
"""

from flask import Flask, render_template, request, jsonify
from tts_websocket import ElevenLabsTTS
import threading

app = Flask(__name__)

# Initialize TTS
try:
    tts = ElevenLabsTTS()
    tts_available = True
except Exception as e:
    print(f"Warning: TTS initialization failed: {e}")
    tts_available = False

# Thread lock for speaking
speaking_lock = threading.Lock()
is_speaking = False


@app.route('/')
def index():
    """Render the main page"""
    return render_template('tts_interface.html')


@app.route('/speak', methods=['POST'])
def speak():
    """Handle speak requests"""
    global is_speaking

    if not tts_available:
        return jsonify({
            'success': False,
            'error': 'TTS not initialized. Check API key.'
        }), 500

    data = request.json
    text = data.get('text', '').strip()

    if not text:
        return jsonify({
            'success': False,
            'error': 'No text provided'
        }), 400

    # Check if already speaking
    if is_speaking:
        return jsonify({
            'success': False,
            'error': 'Already speaking'
        }), 429

    # Speak in a separate thread
    def speak_thread():
        global is_speaking
        is_speaking = True
        try:
            tts.speak(text)
        except Exception as e:
            print(f"Error speaking: {e}")
        finally:
            is_speaking = False

    thread = threading.Thread(target=speak_thread)
    thread.daemon = True
    thread.start()

    return jsonify({
        'success': True,
        'message': 'Speaking...'
    })


@app.route('/status', methods=['GET'])
def status():
    """Get current status"""
    return jsonify({
        'available': tts_available,
        'speaking': is_speaking
    })


if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("  ElevenLabs Text-to-Speech Web Interface")
    print("=" * 60)
    print("\n🌐 Starting server...")
    print("📱 Open your browser to: http://localhost:5000")
    print("🛑 Press Ctrl+C to stop")
    print("=" * 60 + "\n")

    app.run(debug=True, host='0.0.0.0', port=5000)
