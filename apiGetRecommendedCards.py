import pickle
import json
import os

def load_site_refs():
    """Load the siteRefs.pkl file"""
    try:
        with open('siteRefs.pkl', 'rb') as f:
            return pickle.load(f)
    except FileNotFoundError:
        return {}

def get_image_path(card_name):
    """Determine the correct image path for a card (webp or png)"""
    base_path = 'dubhacks25/public/allCardsRAW'

    # Check for .webp first
    webp_path = os.path.join(base_path, f'{card_name}.webp')
    if os.path.exists(webp_path):
        return f'/allCardsRAW/{card_name}.webp'

    # Check for .png
    png_path = os.path.join(base_path, f'{card_name}.png')
    if os.path.exists(png_path):
        return f'/allCardsRAW/{card_name}.png'

    # Default to .webp if neither exists
    return f'/allCardsRAW/{card_name}.webp'

def get_recommended_cards():
    """Get recommended cards data from siteRefs.pkl"""
    site_refs = load_site_refs()

    cards = []
    for card_name, data in site_refs.items():
        url, price = data
        cards.append({
            'name': card_name.capitalize(),
            'price': float(price),
            'url': url,
            'image': get_image_path(card_name)
        })

    # Sort by price to show cheaper cards first
    cards.sort(key=lambda x: x['price'])

    return {
        'cards': cards,
        'total_cards': len(cards)
    }

if __name__ == '__main__':
    data = get_recommended_cards()
    print(json.dumps(data))
