# START HERE - Updated Configuration

## ⚠️ IMPORTANT: Port Changed to 5002

The Flask API now runs on **port 5002** (not 5000 or 5001).

### Why Port 5002?

- **Port 5000**: Used by macOS Control Center (AirPlay Receiver)
- **Port 5001**: May be used by other services
- **Port 5002**: ✓ Free and available

## Quick Start

### 1. Stop Any Running Servers

If you have `npm run dev` running, press **Ctrl+C** to stop it.

### 2. Kill Any Processes on Port 5001/5002

```bash
# Check what's using the ports
lsof -i :5001
lsof -i :5002

# Kill if needed (replace PID with the actual process ID)
kill <PID>
```

### 3. Start the Development Server

```bash
cd /Users/verac/Documents/GitHub/dubHacks25/dubhacks25
npm run dev
```

### 4. Verify Both Services Started

You should see:

```
[0] > next dev --turbopack
[0]   ▲ Next.js 15.5.6
[0]   - Local:        http://localhost:3000
[0]
[1] ================================
[1] Starting Flask API
[1] Directory: /Users/verac/Documents/GitHub/dubHacks25
[1] Port: 5002
[1] Environment: development
[1] ================================
[1]  * Serving Flask app 'app'
[1]  * Running on http://127.0.0.1:5002
```

### 5. Test the Setup

**Test Flask:**
```bash
curl http://localhost:5002/api/health
```

Expected: `{"status":"ok","message":"Flask API is running"}`

**Test Frontend:**
Visit http://localhost:3000

### 6. Try Scanning a Card

1. Go to http://localhost:3000/scan
2. Capture a card image
3. Check the terminal for Flask logs

## Troubleshooting

### Flask Not Starting

**Check for errors in the terminal.** Common issues:

1. **Module not found**: Run `pip3 install -r requirements.txt`
2. **Port in use**: Kill the process using port 5002
3. **Wrong directory**: Flask must run from `/Users/verac/Documents/GitHub/dubHacks25`

**Run Flask manually to see errors:**
```bash
cd /Users/verac/Documents/GitHub/dubHacks25
./start_flask.sh
```

### Still Getting ECONNREFUSED

Flask isn't running. Check:

```bash
# Is Flask running?
lsof -i :5002

# Is there a Python process?
ps aux | grep "python.*app.py"
```

If nothing shows up, Flask failed to start. Look for error messages in red in your terminal.

### JSON Parse Errors

This means Flask is returning an error or empty response. Check the Next.js console logs for:
```
Flask response status: XXX
Flask response text: ...
```

This will show you what Flask actually returned.

## Current Configuration

| Item | Value |
|------|-------|
| Flask Port | 5002 |
| Next.js Port | 3000 |
| Flask Script | `/Users/verac/Documents/GitHub/dubHacks25/start_flask.sh` |
| API Base URL | `http://localhost:5002` |

## Files to Reference

- **QUICK_START.md** - Quick reference guide
- **SETUP_GUIDE.md** - Detailed setup instructions
- **PORT_5000_CONFLICT.md** - Info about port conflicts
- **API.md** - Complete API documentation
- **INSTALL_PACKAGES.md** - Package installation guide

## Summary of Recent Changes

✓ Port changed from 5001 → 5002
✓ Created `start_flask.sh` for reliable Flask startup
✓ Updated all configuration files
✓ Improved error handling in Next.js API route
✓ Added detailed logging

Everything should now work! 🎉
