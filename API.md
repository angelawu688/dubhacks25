# Flask API Documentation

This Flask backend provides REST API endpoints for the Pokemon card collection manager. The Flask API directly imports and calls functions from `main.py`, ensuring all file paths reference the root directory (`/dubHacks25`) where the Python modules and data files (`allCardsRAW/`, `*.pkl`) are located.

## Architecture

- **Flask Backend** (`app.py`): Runs on port 5001, directly imports Python functions from `main.py`
  - Note: Port 5001 is used because macOS Control Center occupies port 5000
- **Next.js Frontend** (`dubhacks25/`): Runs on port 3000, proxies API requests to Flask
- **Data Files**: All located in root directory (`allCardsRAW/`, `siteRefs.pkl`, `userCollection.pkl`)

## Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Install Node dependencies (for concurrently):
```bash
cd dubhacks25
npm install
```

## Running the Application

### Development Mode
From the `dubhacks25` directory:
```bash
npm run dev
```
This will start both the Next.js frontend (port 3000) and Flask backend (port 5000) concurrently.

### Production Mode
```bash
npm start
```

### Flask Only
From the root directory:
```bash
python3 app.py
```

## API Endpoints

Base URL: `http://localhost:5001`

### Health Check
- **GET** `/api/health`
- Returns: `{"status": "ok", "message": "Flask API is running"}`

### Card Scanning
- **POST** `/api/scan-card`
- Body: FormData with `image` file
- Returns: `{"success": true, "name": string, "price": number, "budget": number, "advice": string}`

### Budget Management
- **GET** `/api/budget`
  - Returns current budget

- **POST** `/api/budget/add`
  - Body: `{"amount": number}`
  - Adds to budget

- **POST** `/api/budget/remove`
  - Body: `{"amount": number}`
  - Removes from budget

### Recommendations
- **GET** `/api/recommendations`
- Returns: Card recommendations based on current budget

### Wishlist Management
- **POST** `/api/wishlist/add`
  - Body: `{"pokemon": string}`
  - Adds card to wishlist

- **POST** `/api/wishlist/remove`
  - Body: `{"pokemon": string}`
  - Removes card from wishlist

### Collection Management
- **POST** `/api/collection/add`
  - Body: `{"pokemon": string}`
  - Adds card to collection

- **POST** `/api/collection/remove`
  - Body: `{"pokemon": string}`
  - Removes card from collection

### Welcome Message
- **POST** `/api/welcome-message`
  - Body: `{"character": string}`
  - Generates a character-based welcome message

## Environment Variables

### Root Directory (for Python)
Create a `.env` file in the root directory:
```
FLASK_ENV=development
PORT=5001
ANTHROPIC_API_KEY=your_api_key_here
```

### Next.js Directory (for frontend)
Create a `.env.local` file in the `dubhacks25/` directory:
```
FLASK_API_URL=http://localhost:5001
```

**Note**: Port 5001 is used instead of 5000 because macOS Control Center uses port 5000. See `PORT_5000_CONFLICT.md` for details.

## CORS

CORS is enabled for all origins to allow communication with the Next.js frontend.

## File Upload

- Maximum file size: 16MB
- Allowed formats: PNG, JPG, JPEG, GIF
- Files are temporarily stored in `uploads/` directory and cleaned up after processing
