# Setup Guide

## Quick Start

This guide will help you set up the Pokemon card scanner application with Flask backend and Next.js frontend.

## Prerequisites

- Python 3.8+
- Node.js 18+
- Tesseract OCR installed (`brew install tesseract` on macOS)

## Installation Steps

### 1. Install Python Dependencies

From the root directory (`dubHacks25/`):

```bash
pip3 install -r requirements.txt
```

### 2. Install Node Dependencies

```bash
cd dubhacks25
npm install
```

### 3. Environment Configuration

**Root directory** - Create `.env`:
```bash
# In /dubHacks25/.env
FLASK_ENV=development
PORT=5000
ANTHROPIC_API_KEY=your_api_key_here
```

**Next.js directory** - Create `.env.local` (optional):
```bash
# In /dubHacks25/dubhacks25/.env.local
FLASK_API_URL=http://localhost:5000
```

## Running the Application

### Option 1: Run Everything Together (Recommended)

From the `dubhacks25/dubhacks25/` directory:

```bash
npm run dev
```

This will start:
- Flask API on http://localhost:5001 (port 5001 to avoid macOS Control Center conflict)
- Next.js frontend on http://localhost:3000

### Option 2: Run Separately

**Terminal 1 - Flask Backend:**
```bash
cd /path/to/dubHacks25
python3 app.py
```

**Terminal 2 - Next.js Frontend:**
```bash
cd /path/to/dubHacks25/dubhacks25
npm run dev:next
```

## How It Works

1. **User captures image** in Next.js frontend (`/scan` page)
2. **Next.js API route** (`/api/scan-card`) forwards the image to Flask
3. **Flask API** (`app.py`) receives the image and:
   - Saves it temporarily to `uploads/` in the root directory
   - Calls `scanCard()` from `main.py`
   - `scanCard()` uses OpenCV and OCR to process the card
   - References `allCardsRAW/` images and `siteRefs.pkl` data (all in root)
   - Returns card info (name, price, budget, advice)
4. **Response flows back** through Flask → Next.js API → Frontend

## File Structure

```
dubHacks25/                      # Root (Python working directory)
├── app.py                       # Flask API server
├── main.py                      # Main Python functions
├── mainCardScanner.py          # Card scanning logic
├── mainGetPriceAndValue.py     # Price identification
├── allCardsRAW/                # Reference card images
├── siteRefs.pkl                # Card price database
├── userCollection.pkl          # User data
├── uploads/                    # Temporary upload folder
└── dubhacks25/                 # Next.js app
    ├── src/
    │   ├── app/
    │   │   ├── scan/page.tsx   # Scan page component
    │   │   └── api/scan-card/route.ts  # API proxy to Flask
    │   └── components/
    └── package.json
```

## Testing the Setup

### 1. Test Flask API

```bash
curl http://localhost:5001/api/health
```

Expected response:
```json
{"status": "ok", "message": "Flask API is running"}
```

### 2. Test Card Scanning

Visit http://localhost:3000/scan and capture a Pokemon card image. The app should:
- Scan the card
- Identify the Pokemon name
- Show current market price
- Provide budget advice

## Troubleshooting

### Flask Module Not Found
```bash
pip3 install flask flask-cors werkzeug
```

### Tesseract Not Found
```bash
brew install tesseract  # macOS
# or
apt-get install tesseract-ocr  # Linux
```

### Port Already in Use (Port 5000 Conflict)

**This is already fixed!** We use port 5001 because macOS Control Center uses port 5000.

If you still have port conflicts, see `PORT_5000_CONFLICT.md` for details on how to:
- Disable macOS AirPlay Receiver
- Use a different port

### Python Imports Failing
Make sure you're running Flask from the root directory where `main.py` is located:
```bash
cd /path/to/dubHacks25  # Must be in root directory
python3 app.py
```

## Next Steps

- Visit http://localhost:3000 to use the app
- Check API.md for complete API documentation
- All API endpoints are available at http://localhost:5001/api/*
- See PORT_5000_CONFLICT.md if you have port issues
