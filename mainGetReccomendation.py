#given current balance of student
#given their current collection
#make reccomendation algorithm for a card that is cheaper and better possibly
#if possible, get current collection so i can see price range of potential cards
import pickle
from toolLLMTemplates import *
siteRefs = "siteRefs.pkl"
def saveSites(obj):
    with open(siteRefs, "wb") as file:
        pickle.dump(obj, file)

def getSites():
    with open(siteRefs, "rb") as file:
        loaded_object = pickle.load(file)
        return loaded_object
    
collectionRefs = "userCollection.pkl"
def saveCollection(obj):
    with open(collectionRefs, "wb") as file:
        pickle.dump(obj, file)

def getCollection():
    with open(collectionRefs, "rb") as file:
        loaded_object = pickle.load(file)
        return loaded_object

from toolPromptLLM import gemeniCli
from toolPromptLLM import extract_json_between_markers

def recommend(balance):
    collectionAvg = 0
    allOptions = getSites()
    curCollection = getCollection()
    #print(allOptions)
    for x in curCollection:
        if x in allOptions:
            collectionAvg+=allOptions[x][1]
            del allOptions[(x)]

    if collectionAvg!=0:
        collectionAvg/=len(curCollection)
    
    #print(allOptions)
    formattedOptions = [[x,allOptions[x][1]]for x in allOptions.keys()]
    
    #print("format options", formattedOptions)
    

    recOutput= (gemeniCli(templateGetRecommendation.format( budget=balance,
                          avgCost=collectionAvg,
                          options=formattedOptions)))

    recOutput = extract_json_between_markers(recOutput)
    
    return recOutput

if __name__ == "__main__":
    print(recommend(300))