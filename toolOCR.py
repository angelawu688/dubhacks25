import pytesseract
from PIL import Image
import cv2
import os

import sys
import shutil
def extract_text(image):
    pytesseract.pytesseract.tesseract_cmd = "/usr/local/bin/tesseract"
    os.environ["PATH"] = "/usr/local/bin:" + os.environ.get("PATH", "")


    #print("FILE:", __file__)
    #print("PYTHON:", sys.executable)
    #print("pytesseract cmd:", pytesseract.pytesseract.tesseract_cmd)
    #print("shutil.which('tesseract'):", shutil.which("tesseract"))
    #print("tesseract version:", pytesseract.get_tesseract_version())
    pil_image = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
    
    text = pytesseract.image_to_string(pil_image)
    return text

