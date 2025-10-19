# Quick Start Guide

## TL;DR

```bash
# Install packages (one time only)
pip3 install -r requirements.txt

# Run the app
cd dubhacks25
npm run dev
```

**IMPORTANT**: You should see TWO processes start:
1. `[0]` - Next.js dev server
2. `[1]` - Flask API (with "Running on http://127.0.0.1:5002")

If you only see Next.js starting, Flask failed. Check the error messages.

Then visit:
- **Frontend**: http://localhost:3000
- **API**: http://localhost:5002/api/health

## What's Running

| Service | Port | URL |
|---------|------|-----|
| Next.js Frontend | 3000 | http://localhost:3000 |
| Flask Backend | 5002 | http://localhost:5002 |

**Note**: Port 5002 is used because:
- Port 5000: macOS Control Center (AirPlay Receiver)
- Port 5001: Sometimes used by other services

## Common Commands

```bash
# Start everything
npm run dev

# Start Next.js only
npm run dev:next

# Start Flask only (from root dir)
cd .. && PORT=5001 python3 app.py

# Test Flask is working
curl http://localhost:5002/api/health

# Install/reinstall packages
pip3 install -r requirements.txt
```

## Troubleshooting

| Error | Solution |
|-------|----------|
| ModuleNotFoundError | Run `pip3 install -r requirements.txt` |
| Port in use | Already using 5001 (see PORT_5000_CONFLICT.md) |
| JSON parse error | Make sure Flask is running on port 5001 |
| Import errors in main.py | Make sure you're in the root directory |

## Architecture

```
User → Next.js (3000) → Next.js API → Flask (5002) → main.py → scanCard()
                                                              ↓
                                                         allCardsRAW/
                                                         siteRefs.pkl
```

## Files You Might Need

- `API.md` - Complete API documentation
- `SETUP_GUIDE.md` - Detailed setup instructions
- `PORT_5000_CONFLICT.md` - Port 5000 conflict info
- `INSTALL_PACKAGES.md` - Package installation guide
