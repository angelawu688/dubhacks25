import os
from PIL import Image
import cv2
IMAGE_EXTS = [".png", ".jpg", ".jpeg", ".webp"]
def convert_images_to_png(directory):
    # List all files in the directory
    for filename in os.listdir(directory):
        file_path = os.path.join(directory, filename)

        if not any(filename.lower().endswith(ext) for ext in IMAGE_EXTS):
            print(f"Skipping non-image file: {filename}")
            continue  # Go to the next file

        # --- Now you can safely process the file ---
        image_path = os.path.join("allCardsRAW/", filename)
        image = cv2.imread(image_path)

        if image is None:
            print(f"Could not read image: {filename}")
            continue

        # Check if the file is a valid image (png, webp, jpeg)
        if os.path.isfile(file_path):
            try:
                # Open the image file
                with Image.open(file_path) as img:
                    # If the file is not a PNG, convert it to PNG
                    if img.format not in ['PNG']:
                        # Define the new file name
                        new_filename = os.path.splitext(filename)[0] + '.png'
                        new_file_path = os.path.join(directory, new_filename)

                        # Convert the image to PNG and save it
                        img.convert('RGBA').save(new_file_path, 'PNG')
                        print(f"Converted {filename} to {new_filename}")

                        # Remove the original non-PNG image
                        os.remove(file_path)
                        print(f"Removed original {filename}")
            except Exception as e:
                print(f"Could not process {filename}: {e}")

# Example usage
baseDir = 'allCardsRAW'
destDir = 'cardDatabase'
convert_images_to_png(baseDir)

from toolScanner import scan_document
def convert():
    # List all files in the directory
    for filename in os.listdir(baseDir):
        file_path = os.path.join(baseDir, filename)

        # Check if the file is a valid image (png, webp, jpeg)
        if os.path.isfile(file_path):
            try:
                # Open the image file
                with Image.open(file_path) as img:
                    # If the file is not a PNG, convert it to PNG
                    new_filename = os.path.splitext(filename)[0] + '.png'
                    new_file_path = os.path.join(destDir, new_filename)
                    if img.format not in ['PNG']:
                        # Define the new file name

                        # Convert the image to PNG and save it
                        img.convert('RGBA').save(new_file_path, 'PNG')
                        print(f"Converted {filename} to {new_filename}")

                        # Remove the original non-PNG image
                        os.remove(file_path)
                        print(f"Removed original {filename}")

                    # Check if the PNG already exists in the destination directory

                    if not os.path.exists(new_file_path):
                        image = cv2.imread(file_path)
            
                    if image is None:
                        print(f"Could not read {filename}. Skipping.")
                        continue

                    # 2. Convert the image to grayscale
                    gray_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
                    
                    # 3. Save the new grayscale image to the destination
                    cv2.imwrite(new_file_path, gray_image)
                    print(f"Converted {filename} to grayscale and saved in {destDir}")
                        

            except Exception as e:
                print(f"Could not process {filename}: {e}")

if __name__ == '__main__':
    convert()
