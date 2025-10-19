import pickle
from fuzzywuzzy import process
from market_scrape import _extract_prices_from_html
import pytesseract
pytesseract.pytesseract.tesseract_cmd = "/opt/homebrew/bin/tesseract"
def find_closest_string(query, string_list):
    # Using fuzzywuzzy's process.extractOne() to find the closest match
    closest_match = process.extractOne(query, string_list)
    return closest_match

pklPath = "siteRefs.pkl"
def savePkl(obj):
    with open(pklPath, "wb") as file:
        pickle.dump(obj, file)

def getPkl():
    with open(pklPath, "rb") as file:
        loaded_object = pickle.load(file)
        return loaded_object
#from toolGetLivePrice import get_tcgplayer_spotlight_price
def identifyCard(name):
    name = name.strip()
    allCardsDic = getPkl()
    charactersList = allCardsDic.keys()
    closest = find_closest_string(name, charactersList)[0]
    url = allCardsDic[closest][0]
    import requests
    try:
        price = _extract_prices_from_html(requests.get(url).text, url)
        if price is None:
            # Use the closest match price from database
            price = allCardsDic[closest][1]
    except Exception as e:
        print(f"Error getting price for {name}, using database fallback")
        # Fallback to database price using closest match
        price = allCardsDic.get(closest, [None, 0.0])[1]

    return price

from toolLLMTemplates import *
from toolPromptLLM import gemeniCli
def advice(price, currentPrice,budget):
    output = gemeniCli(templateGetAdvice.format(price= price, currentPrice=currentPrice,budget=budget))
    return output


from mainGetReccomendation import recommend
from mainCardScanner import cardScanner

def allCombined(file_path,budget):
    price,name = cardScanner(file_path)
    name = name.strip()
    currentPrice = identifyCard(name)
    
    adviceOutput = advice(price, currentPrice, budget)


    return name,price, currentPrice, budget,adviceOutput


if __name__ == "__main__":
    file_path = "allCardsRAW/glaceon.png"
    budget = 100
    name,price,currentPrice, budget,adviceOUtput = allCombined(file_path,budget)
    print(adviceOUtput)
