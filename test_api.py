#!/usr/bin/env python3
"""
Simple test script to verify Flask API is working correctly
"""

import requests
import sys

BASE_URL = "http://localhost:5000"

def test_health_check():
    """Test the health check endpoint"""
    print("Testing health check endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/api/health")
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Health check passed: {data['message']}")
            return True
        else:
            print(f"✗ Health check failed with status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("✗ Connection error - Is the Flask server running?")
        print("  Start it with: python3 app.py")
        return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def test_budget_endpoint():
    """Test the budget endpoint"""
    print("\nTesting budget endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/api/budget")
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print(f"✓ Budget retrieved: ${data['budget']}")
                return True
            else:
                print(f"✗ Budget request failed: {data.get('error')}")
                return False
        else:
            print(f"✗ Budget endpoint failed with status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def test_scan_card_with_sample():
    """Test card scanning with a sample image"""
    print("\nTesting card scan endpoint...")
    import os

    # Check if we have sample images
    sample_dir = "allCardsRAW"
    if not os.path.exists(sample_dir):
        print(f"✗ Sample directory '{sample_dir}' not found")
        return False

    # Try to find a sample image
    sample_images = [f for f in os.listdir(sample_dir) if f.endswith(('.png', '.jpg', '.jpeg'))]
    if not sample_images:
        print(f"✗ No sample images found in '{sample_dir}'")
        return False

    sample_image = os.path.join(sample_dir, sample_images[0])
    print(f"  Using sample image: {sample_image}")

    try:
        with open(sample_image, 'rb') as f:
            files = {'image': (sample_images[0], f, 'image/png')}
            response = requests.post(f"{BASE_URL}/api/scan-card", files=files, timeout=60)

        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print(f"✓ Card scanned successfully!")
                print(f"  Name: {data.get('name')}")
                print(f"  Price: ${data.get('price')}")
                print(f"  Budget: ${data.get('budget')}")
                return True
            else:
                print(f"✗ Scan failed: {data.get('error')}")
                return False
        else:
            print(f"✗ Scan endpoint failed with status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def main():
    """Run all tests"""
    print("=" * 50)
    print("Flask API Test Suite")
    print("=" * 50)

    tests = [
        test_health_check,
        test_budget_endpoint,
        # test_scan_card_with_sample,  # Uncomment to test with actual image
    ]

    results = []
    for test in tests:
        results.append(test())

    print("\n" + "=" * 50)
    passed = sum(results)
    total = len(results)
    print(f"Tests passed: {passed}/{total}")
    print("=" * 50)

    if passed == total:
        print("\n✓ All tests passed!")
        sys.exit(0)
    else:
        print(f"\n✗ {total - passed} test(s) failed")
        sys.exit(1)

if __name__ == "__main__":
    main()
