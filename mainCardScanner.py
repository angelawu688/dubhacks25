import cv2
from toolScanner import scan_document
from toolOCR import extract_text
from tkinter import filedialog, Tk
from toolPromptLLM import gemeniCli
import pytesseract
from toolLLMTemplates import *
pytesseract.pytesseract.tesseract_cmd = r'/usr/local/bin/tesseract'
import pickle
pklPath = "siteRefs.pkl"
def getPkl():
    with open(pklPath, "rb") as file:
        loaded_object = pickle.load(file)
        return loaded_object
def cardScanner(file_path):
    root = Tk()
    root.withdraw() 

    
    scanned_image = scan_document(file_path)
    #print(scanned_image)

    if scanned_image is None or scanned_image.size == 0:
        scanned_image = cv2.imread(file_path)
    #print(scanned_image)
    
    if False:
        cv2.imshow("Scanned Document", scanned_image)
        cv2.waitKey(0)
        cv2.destroyAllWindows()
    
    extracted_text = extract_text(scanned_image)

    price = gemeniCli(templateExtractPrice.format(ocr =extracted_text, path=file_path))
    name = gemeniCli(templateExtractName.format(ocr =extracted_text, path=file_path))

    

    return price,name

if __name__ == "__main__":
    #scanned_image=scan_image('cardImagesRAW/cardImage.png')
    #cv2.imshow("Scanned Document", scanned_image)
    file_path = "allCardsRAW/bulbasaur.png"
    cardScanner(file_path)
