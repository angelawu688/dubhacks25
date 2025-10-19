#!/usr/bin/env python3
"""
API script to get user collection data from userCollection.pkl
Returns JSON with collection items, total value, and image paths
"""
import pickle
import json
import sys
from pathlib import Path

def load_user_collection():
    """Load the user collection from pickle file"""
    pkl_path = Path(__file__).parent / "userCollection.pkl"
    try:
        with open(pkl_path, "rb") as file:
            collection = pickle.load(file)
            return collection if isinstance(collection, list) else []
    except Exception as e:
        print(f"Error loading collection: {e}", file=sys.stderr)
        return []

def load_site_refs():
    """Load the siteRefs.pkl to get card prices"""
    pkl_path = Path(__file__).parent / "siteRefs.pkl"
    try:
        with open(pkl_path, "rb") as file:
            return pickle.load(file)
    except Exception as e:
        print(f"Error loading siteRefs: {e}", file=sys.stderr)
        return {}

def get_card_price(card_name, site_refs):
    """Get price for a card from siteRefs (mock price if not available)"""
    # Try to find exact match first
    if card_name in site_refs:
        # Extract price from site_refs if available
        # For now, return a mock value based on card name
        pass

    # Mock prices for demo - replace with actual price scraping
    mock_prices = {
        'pikachu': 4.50,
        'charizard': 150.00,
        'butterfree': 2.00,
        'bulbasaur': 3.25,
        'cubone': 1.75,
        'flareon': 5.50
    }
    return mock_prices.get(card_name.lower(), 1.00)

def check_image_exists(card_name):
    """Check if image exists in allCardsRAW directory"""
    base_path = Path(__file__).parent / "allCardsRAW"
    extensions = ['.webp', '.png', '.jpg', '.jpeg']

    for ext in extensions:
        image_path = base_path / f"{card_name}{ext}"
        if image_path.exists():
            return f"/allCardsRAW/{card_name}{ext}"

    return None

def get_collection_data():
    """Main function to get collection data"""
    collection = load_user_collection()
    site_refs = load_site_refs()

    if not collection:
        return {
            "success": True,
            "total_items": 0,
            "total_value": 0.0,
            "cards": []
        }

    cards = []
    total_value = 0.0

    for card_name in collection:
        price = get_card_price(card_name, site_refs)
        image_path = check_image_exists(card_name)

        card_data = {
            "name": card_name.capitalize(),
            "price": round(price, 2),
            "image": image_path or f"/allCardsRAW/{card_name}.webp"
        }
        cards.append(card_data)
        total_value += price

    return {
        "success": True,
        "total_items": len(cards),
        "total_value": round(total_value, 2),
        "cards": cards
    }

if __name__ == "__main__":
    data = get_collection_data()
    print(json.dumps(data, indent=2))
