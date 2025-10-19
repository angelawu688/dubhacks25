import cv2
import numpy as np
from utils import order_points, four_point_transform

def scan_document(image_path):
    # Load the image and convert it to grayscale
    image = cv2.imread(image_path)
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # Use GaussianBlur and edge detection (Canny)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    edged = cv2.Canny(blurred, 75, 200)
    
    #display edges if you want
    # cv2.imshow("Contour Outline Before Warp", edged)
    # cv2.waitKey(0)
    # cv2.destroyAllWindows()

    # Find contours and sort by area, descending
    contours, _ = cv2.findContours(edged.copy(), cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)[:5]

    doc_contour =None
    # Loop over contours to find a quadrilateral
    for contour in contours:
        perimeter = cv2.arcLength(contour, True)
        approx = cv2.approxPolyDP(contour, 0.02 * perimeter, True)
        
        if len(approx) == 4:
            # If a 4-point contour is found, perform perspective correction
            doc_contour = approx
            break
    
    if doc_contour is None:
        return None
    # Apply the perspective transformation
    if doc_contour is not None:
        # Make a copy of the image to draw on
        outline_image = image.copy()
        
        # Draw the contour (the box) on the new image
        #/FASDFADFADSFASDFSAFASDASASDFASDFASDFASDFASDFA THIS IS THE MAIN DISPLAY TURN THIS ON OR OFF
        if False:
            cv2.drawContours(outline_image, [doc_contour], -1, (0, 0, 255), 12)
            
            # Show the image with the box
            cv2.imshow("Contour Outline Before Warp", outline_image)
            cv2.waitKey(0)
            cv2.destroyAllWindows()


    warped = four_point_transform(image, doc_contour.reshape(4, 2))
    
    # Convert the warped image to grayscale and threshold for better clarity
    warped_gray = cv2.cvtColor(warped, cv2.COLOR_BGR2GRAY)
    _, scanned_image = cv2.threshold(warped_gray, 127, 255, cv2.THRESH_BINARY)
    
    return scanned_image