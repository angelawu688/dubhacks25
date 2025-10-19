from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import sys
from werkzeug.utils import secure_filename
from datetime import datetime
import json

# Force stdout to flush immediately
sys.stdout.reconfigure(line_buffering=True)

# Import main functions
from main import (
    scanCard,
    addBudget,
    getBudget,
    removeBudget,
    getRecs,
    addWishlist,
    removeWishlist,
    genWelcomeMessage,
    addCollection,
    removeCollection,
    getCollectionValue,
    getPkl,
    converse_agent,
    stop_conversation
)

app = Flask(__name__)
CORS(app)  # Enable CORS for Next.js frontend

# Configuration
# Ensure we're working from the root directory where main.py is located
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT_DIR)

UPLOAD_FOLDER = os.path.join(ROOT_DIR, 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# API Routes

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'message': 'Flask API is running'})

@app.route('/api/scan-card', methods=['POST'])
def scan_card_endpoint():
    """Scan a Pokemon card and get its information"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400

        file = request.files['image']

        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        if file and allowed_file(file.filename):
            # Generate unique filename with timestamp
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"scanned_card_{timestamp}.png"
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)

            # Save the uploaded file
            file.save(filepath)

            # Call the scanCard function
            try:
                result = scanCard(filepath)
                print(f"scanCard returned: {result}")
                print(f"scanCard returned {len(result)} values")

                name, current_price, price, budget, advice_output, audio_path = result
            except ValueError as e:
                print(f"Unpacking error: {e}")
                print(f"Result type: {type(result)}")
                print(f"Result value: {result}")
                raise

            # Clean up the uploaded file
            if os.path.exists(filepath):
                os.remove(filepath)

            # Clean up the audio file if it exists
            if audio_path and os.path.exists(audio_path):
                os.remove(audio_path)

            # Handle current_price - it might be a PriceQuote object or a number
            if hasattr(current_price, 'price'):
                # It's a PriceQuote object
                price_value = float(current_price.price)
            elif isinstance(current_price, (int, float)):
                price_value = float(current_price)
            else:
                # Try to convert to string first, then float
                try:
                    # Remove newlines and convert to float
                    price_value = float(str(current_price).strip())
                except ValueError:
                    price_value = 0.0

            return jsonify({
                'success': True,
                'name': name,
                'price': price_value,
                'budget': float(budget),
                'advice': advice_output
            })
        else:
            return jsonify({'error': 'Invalid file type'}), 400

    except Exception as e:
        import traceback
        error_msg = str(e)
        error_trace = traceback.format_exc()

        # Print to console
        print("=" * 80, flush=True)
        print(f"ERROR in scan_card_endpoint: {error_msg}", flush=True)
        print("Full traceback:", flush=True)
        print(error_trace, flush=True)
        print("=" * 80, flush=True)

        # Also write to a log file
        with open('flask_error.log', 'a') as f:
            f.write(f"\n{'='*80}\n")
            f.write(f"Timestamp: {datetime.now()}\n")
            f.write(f"Error: {error_msg}\n")
            f.write(f"Traceback:\n{error_trace}\n")
            f.write(f"{'='*80}\n")

        return jsonify({'success': False, 'error': error_msg}), 500

@app.route('/api/budget', methods=['GET'])
def get_budget_endpoint():
    """Get current budget"""
    try:
        budget = getBudget()
        return jsonify({'success': True, 'budget': float(budget)})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/budget/add', methods=['POST'])
def add_budget_endpoint():
    """Add to budget"""
    try:
        data = request.get_json()
        if 'amount' not in data:
            return jsonify({'error': 'Amount not provided'}), 400

        amount = float(data['amount'])
        addBudget(amount)
        new_budget = getBudget()

        return jsonify({
            'success': True,
            'budget': float(new_budget),
            'message': f'Added ${amount} to budget'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/budget/remove', methods=['POST'])
def remove_budget_endpoint():
    """Remove from budget"""
    try:
        data = request.get_json()
        if 'amount' not in data:
            return jsonify({'error': 'Amount not provided'}), 400

        amount = float(data['amount'])
        removeBudget(amount)
        new_budget = getBudget()

        return jsonify({
            'success': True,
            'budget': float(new_budget),
            'message': f'Removed ${amount} from budget'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/recommendations', methods=['GET'])
def get_recommendations_endpoint():
    """Get card recommendations based on budget"""
    try:
        recommendations = getRecs()
        return jsonify({
            'success': True,
            'recommendations': recommendations
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/wishlist/add', methods=['POST'])
def add_wishlist_endpoint():
    """Add a Pokemon card to wishlist"""
    try:
        data = request.get_json()
        if 'pokemon' not in data:
            return jsonify({'error': 'Pokemon name not provided'}), 400

        pokemon = data['pokemon']
        addWishlist(pokemon)

        return jsonify({
            'success': True,
            'message': f'Added {pokemon} to wishlist'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/wishlist/remove', methods=['POST'])
def remove_wishlist_endpoint():
    """Remove a Pokemon card from wishlist"""
    try:
        data = request.get_json()
        if 'pokemon' not in data:
            return jsonify({'error': 'Pokemon name not provided'}), 400

        pokemon = data['pokemon']
        removeWishlist(pokemon)

        return jsonify({
            'success': True,
            'message': f'Removed {pokemon} from wishlist'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/collection/add', methods=['POST'])
def add_collection_endpoint():
    """Add a Pokemon card to collection"""
    try:
        data = request.get_json()
        if 'pokemon' not in data:
            return jsonify({'error': 'Pokemon name not provided'}), 400

        pokemon = data['pokemon']
        addCollection(pokemon)

        return jsonify({
            'success': True,
            'message': f'Added {pokemon} to collection'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/collection/remove', methods=['POST'])
def remove_collection_endpoint():
    """Remove a Pokemon card from collection"""
    try:
        data = request.get_json()
        if 'pokemon' not in data:
            return jsonify({'error': 'Pokemon name not provided'}), 400

        pokemon = data['pokemon']
        removeCollection(pokemon)

        return jsonify({
            'success': True,
            'message': f'Removed {pokemon} from collection'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/welcome-message', methods=['POST'])
def generate_welcome_message_endpoint():
    """Generate a welcome message as a character"""
    try:
        data = request.get_json()
        if 'character' not in data:
            return jsonify({'error': 'Character not provided'}), 400

        character = data['character']
        message = genWelcomeMessage(character)

        return jsonify({
            'success': True,
            'message': message
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/collection', methods=['GET'])
def get_collection_endpoint():
    """Get user collection with total value"""
    try:
        from main import getPklPrice

        user_data = getPkl()
        collection_names = user_data.get('collection', [])
        total_value = getCollectionValue()
        price_data = getPklPrice()

        # Build card objects with details
        cards = []
        for pokemon_name in collection_names:
            # Try to get price for this pokemon
            price = 0.0
            try:
                # Try exact match
                if pokemon_name in price_data:
                    price = float(price_data[pokemon_name][1])
                else:
                    # Try case-insensitive
                    for key in price_data.keys():
                        if key.lower() == pokemon_name.lower():
                            price = float(price_data[key][1])
                            break
            except (KeyError, IndexError, ValueError):
                price = 0.0

            cards.append({
                'id': pokemon_name.lower(),
                'name': pokemon_name.capitalize(),
                'image': f'/api/images/{pokemon_name.lower()}.png',
                'price': price,
                'quantity': 1
            })

        return jsonify({
            'success': True,
            'cards': cards,
            'collection': collection_names,
            'total_items': len(collection_names),
            'total_value': float(total_value),
            'budget': float(user_data.get('budget', 0)),
            'wishlist': user_data.get('wishlist', []),
            'wishlist_cost': float(user_data.get('wishListCost', 0))
        })
    except Exception as e:
        import traceback
        print(f"Error in get_collection_endpoint: {e}")
        print(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/greeting-audio', methods=['POST'])
def generate_greeting_audio():
    """Generate a random greeting audio message"""
    try:
        from voice_design import genVoice
        import random

        data = request.get_json()
        voice_id = data.get('voice_id', '8uUAZkES2uIa7xDhDXSx')  # Default voice

        # List of random greeting messages
        greetings = [
            "Hey there! Ready to collect some awesome cards today?",
            "Hi! Let's find some amazing cards for your collection!",
            "Hello! What cards are we hunting for today?",
            "Hey! Your collection is looking great! Let's add more!",
            "Hi there! Ready for another adventure in card collecting?",
            "Hello! Let's see what treasures we can find today!",
        ]

        # Pick a random greeting
        greeting_text = random.choice(greetings)

        # Generate unique filename with timestamp
        import time
        timestamp = int(time.time() * 1000)
        output_path = os.path.join(UPLOAD_FOLDER, f'greeting_{timestamp}.mp3')

        # Generate voice
        audio_path = genVoice(greeting_text, out_path=output_path, voice_id=voice_id)

        # Read the audio file
        with open(audio_path, 'rb') as audio_file:
            audio_data = audio_file.read()

        # Clean up the file after reading
        if os.path.exists(audio_path):
            os.remove(audio_path)

        # Return audio as base64
        import base64
        audio_base64 = base64.b64encode(audio_data).decode('utf-8')

        return jsonify({
            'success': True,
            'audio': audio_base64,
            'text': greeting_text
        })
    except Exception as e:
        import traceback
        error_msg = str(e)
        error_trace = traceback.format_exc()

        print("=" * 80, flush=True)
        print(f"ERROR in generate_greeting_audio: {error_msg}", flush=True)
        print("Full traceback:", flush=True)
        print(error_trace, flush=True)
        print("=" * 80, flush=True)

        return jsonify({'success': False, 'error': error_msg}), 500

@app.route('/api/card-preview-audio', methods=['POST'])
def generate_card_preview_audio():
    """Generate audio for card preview advice text"""
    try:
        from voice_design import genVoice

        data = request.get_json()
        text = data.get('text', '')
        voice_id = data.get('voice_id', '8uUAZkES2uIa7xDhDXSx')  # Default voice

        if not text:
            return jsonify({'success': False, 'error': 'No text provided'}), 400

        # Generate unique filename with timestamp
        import time
        timestamp = int(time.time() * 1000)
        output_path = os.path.join(UPLOAD_FOLDER, f'card_preview_{timestamp}.mp3')

        # Generate voice
        audio_path = genVoice(text, out_path=output_path, voice_id=voice_id)

        # Read the audio file
        with open(audio_path, 'rb') as audio_file:
            audio_data = audio_file.read()

        # Clean up the file after reading
        if os.path.exists(audio_path):
            os.remove(audio_path)

        # Return audio as base64
        import base64
        audio_base64 = base64.b64encode(audio_data).decode('utf-8')

        return jsonify({
            'success': True,
            'audio': audio_base64,
            'text': text
        })
    except Exception as e:
        import traceback
        error_msg = str(e)
        error_trace = traceback.format_exc()

        print("=" * 80, flush=True)
        print(f"ERROR in generate_card_preview_audio: {error_msg}", flush=True)
        print("Full traceback:", flush=True)
        print(error_trace, flush=True)
        print("=" * 80, flush=True)

        return jsonify({'success': False, 'error': error_msg}), 500

@app.route('/api/start-conversation', methods=['POST'])
def start_conversation():
    """
    Start a conversational AI session with ElevenLabs agent
    """
    try:
        # Start the conversation in a background thread
        import threading
        conversation_thread = threading.Thread(target=converse_agent)
        conversation_thread.daemon = True
        conversation_thread.start()

        return jsonify({
            'success': True,
            'message': 'Conversation started'
        })
    except Exception as e:
        print(f"Error starting conversation: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/stop-conversation', methods=['POST'])
def stop_conversation_endpoint():
    """
    Stop the current conversational AI session
    """
    try:
        success = stop_conversation()
        if success:
            return jsonify({
                'success': True,
                'message': 'Conversation stopped'
            })
        else:
            return jsonify({
                'success': False,
                'message': 'No active conversation to stop'
            })
    except Exception as e:
        print(f"Error stopping conversation: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.errorhandler(413)
def request_entity_too_large(error):
    return jsonify({'error': 'File too large. Maximum size is 16MB'}), 413

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_server_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_ENV') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
