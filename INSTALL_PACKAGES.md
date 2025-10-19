# Package Installation Guide

## Quick Install

If you encounter package issues, follow this step-by-step installation guide:

### 1. Verify Your Python Environment

```bash
which python3
python3 --version
```

You should see:
- Path: `/Users/verac/.virtualenvs/venv/bin/python3`
- Version: Python 3.8+

### 2. Install Packages

Run this single command to install all packages:

```bash
pip3 install -r requirements.txt
```

### 3. Common Issues & Solutions

#### Issue: OpenCV takes too long to build

**Solution:** The requirements.txt now uses `opencv-python==4.8.1.78` which has pre-built wheels for Python 3.8 and installs much faster.

#### Issue: "No module named 'tkinter'"

**Solution:** tkinter comes with Python, no need to install via pip. Already removed from requirements.txt.

#### Issue: "No module named 'cv2'" or other modules

**Solution:** Make sure you're using the virtual environment:
```bash
# Verify you're in the venv
which python3
# Should show: /Users/verac/.virtualenvs/venv/bin/python3

# If not, activate it
source /Users/verac/.virtualenvs/venv/bin/activate
```

### 4. Verify Installation

Test that all imports work:

```bash
# Test main.py imports
python3 -c "from main import scanCard; print('Success!')"

# Test Flask app
python3 -c "from app import app; print('Flask OK!')"
```

### 5. Run the Application

```bash
cd dubhacks25
npm run dev
```

This will start both Flask (port 5000) and Next.js (port 3000).

## Installed Packages

All packages from requirements.txt are now installed:

### Core Packages
- ✓ requests, beautifulsoup4, tenacity
- ✓ python-dotenv
- ✓ opencv-python (v4.8.1.78)
- ✓ numpy, Pillow, pytesseract
- ✓ scikit-image, imutils
- ✓ elevenlabs, websockets, pyaudio
- ✓ fuzzywuzzy, python-Levenshtein
- ✓ stripe
- ✓ flask, flask-cors, werkzeug

### Notes
- `tkinter` - Built-in with Python, not installed via pip
- `pickle` - Built-in standard library module
- OpenCV version pinned to 4.8.1.78 for faster installation

## Troubleshooting

If you still get "ModuleNotFoundError", check:

1. **Are you in the right directory?**
   ```bash
   pwd
   # Should be: /Users/verac/Documents/GitHub/dubHacks25
   ```

2. **Are you using the virtual environment?**
   ```bash
   which python3
   # Should be: /Users/verac/.virtualenvs/venv/bin/python3
   ```

3. **Did installation complete successfully?**
   ```bash
   pip3 list | grep opencv
   # Should show: opencv-python 4.8.1.78
   ```

4. **Try reinstalling the specific package**:
   ```bash
   pip3 install --force-reinstall <package-name>
   ```
