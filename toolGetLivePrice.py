import requests
from bs4 import BeautifulSoup

def get_tcgplayer_spotlight_price(url):
    # Send a request to the URL and get the HTML content
    response = requests.get(url)
    
    # If the request was successful, continue
    if response.status_code == 200:
        soup = BeautifulSoup(response.text, 'html.parser')

        # Find the spotlight price element using a unique identifier
        # Based on the HTML structure, you would likely need to adjust the selector based on the actual price container.
        price_tag = soup.find('span', {'class': 'price'})  # This is just an example; adjust as needed

        # Check if the price tag exists and return its text
        if price_tag:
            price = price_tag.get_text(strip=True)
            return price
        else:
            print('teststestsetr'
            )
            print("Price not found on the page.")
            return None
    else:
        print(f"Failed to retrieve the webpage. Status code: {response.status_code}")
        return None

# Example usage
#url = "https://www.tcgplayer.com/product/XYZ"  # Replace with actual product link
#price = get_tcgplayer_spotlight_price(url)

#if price:
#    print(f"The spotlight price is: {price}")
