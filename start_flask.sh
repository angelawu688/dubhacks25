#!/bin/bash

# Start Flask API on port 5001
# This script ensures Flask runs from the correct directory

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Change to the script directory (root of project)
cd "$SCRIPT_DIR"

# Set environment variables
export PORT=${PORT:-5002}
export FLASK_ENV=${FLASK_ENV:-development}

# Print startup info
echo "================================"
echo "Starting Flask API"
echo "Directory: $(pwd)"
echo "Port: $PORT"
echo "Environment: $FLASK_ENV"
echo "================================"

# Start Flask
python3 app.py
