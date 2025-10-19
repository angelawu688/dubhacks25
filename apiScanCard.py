import sys
import json
from main import scanCard

def scan_card(file_path):
    """Scan a card and return its information"""
    try:
        name, currentPrice, budget, adviceOutput = scanCard(file_path)
        return {
            'success': True,
            'name': name,
            'price': float(currentPrice),
            'budget': float(budget),
            'advice': adviceOutput
        }
    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(json.dumps({'success': False, 'error': 'No file path provided'}))
        sys.exit(1)

    file_path = sys.argv[1]
    result = scan_card(file_path)
    print(json.dumps(result))
