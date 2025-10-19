#main method that connects all frontend to backend
import pickle
from voice_design import genVoice
#helper methods
pklPath = "userCollection.pkl"
def savePkl(obj):
    with open(pklPath, "wb") as file:
        pickle.dump(obj, file)

def getPkl():
    with open(pklPath, "rb") as file:
        loaded_object = pickle.load(file)
        return loaded_object

pklPathPrice = "siteRefs.pkl"
def getPklPrice():
    with open(pklPathPrice, "rb") as file:
        loaded_object = pickle.load(file)
        return loaded_object

def getBudget():
    return getPkl()['budget']

def setBudget(newBudget):
    old = getPkl()
    old['budget']=newBudget
    savePkl(old)

from mainGetPriceAndValue import allCombined
from mainGetReccomendation import recommend
from toolPromptLLM import gemeniCli
from STRIPE_funds import simulate_issuing_balance, get_issuing_balance
#main methods
def scanCard(file_path):
    budget = getBudget()
    name, price, currentPrice, budget, adviceOutput = allCombined(file_path, budget)
    audioPath = genVoice(adviceOutput)
    return name, price, currentPrice, budget, adviceOutput,audioPath

def addBudget(addVal):
    try:
        simulate_issuing_balance(int(addVal * 100), "usd")  # Convert to cents for Stripe
    except Exception as e:
        print(f"Stripe error (continuing anyway): {e}")
    current_budget = getPkl()['budget']
    setBudget(current_budget + addVal)

def getBudget():
    try:
        get_issuing_balance()
    except Exception as e:
        print(f"Stripe error getting balance (continuing anyway): {e}")
    return getPkl()['budget']

def removeBudget(remVal):
    setBudget(getBudget()-remVal)

def getRecs():
    return recommend(getBudget())

def addWishlist(pokemon):
    user_data = getPkl()
    if pokemon not in user_data['wishlist']:
        user_data['wishlist'].append(pokemon)
        try:
            user_data['wishListCost'] += getPklPrice()[pokemon.strip()][1]
        except KeyError:
            print(f"Warning: Could not find price for {pokemon}")
        savePkl(user_data)


def removeWishlist(pokemon):
    user_data = getPkl()
    if pokemon in user_data['wishlist']:
        user_data['wishlist'].remove(pokemon)
        try:
            user_data['wishListCost'] -= getPklPrice()[pokemon.strip()][1]
        except KeyError:
            print(f"Warning: Could not find price for {pokemon}")
        savePkl(user_data)

def genWelcomeMessage(character):
    prompt= """Generate a short welcome message as the character: {character}, your welcome should be around 1 sentance, try to be in character. This message will be audio outputted.
    Output Format:
    Output only your message. 
    """
    text= gemeniCli(prompt.format(character=character))
    output=genVoice(text)
    return text,output


def addCollection(pokemon):
    user_data = getPkl()
    if pokemon not in user_data['collection']:
        user_data['collection'].append(pokemon)
        savePkl(user_data)

def removeCollection(pokemon):
    user_data = getPkl()
    if pokemon in user_data['collection']:
        user_data['collection'].remove(pokemon)
        savePkl(user_data)

import os
from elevenlabs.client import ElevenLabs
from elevenlabs.conversational_ai.conversation import Conversation
from elevenlabs.conversational_ai.default_audio_interface import DefaultAudioInterface

conversation = None
def on_agent_response(response_text):
    print(f"Agent: {response_text}")


def on_user_transcript(transcript_text):
    print(f"You: {transcript_text}")

def stop_conversation():
    """Stop the current conversation if one is active"""
    global conversation
    if conversation:
        print("Stopping conversation...")
        try:
            conversation.end_session()
            conversation = None
            return True
        except Exception as e:
            print(f"Error stopping conversation: {e}")
            return False
    return False

def converse_agent():
    #print("Connecting to agent... Speak into your microphone to start.")
    client = ElevenLabs(api_key=os.getenv("ELEVENLABS_API_KEY"))
    # 4. Create the Conversation object
    # This handles all the complex audio streaming for you
    global conversation
    conversation = Conversation(
        client=client,
        agent_id="agent_9001k7y69hvsfvdttca5s488c7xy",
        audio_interface=DefaultAudioInterface(), # Uses your default mic and speakers
        callback_agent_response=on_agent_response,
        callback_user_transcript=on_user_transcript,
        requires_auth=False,
    )

    try:
        # 5. Start the conversation!
        conversation.start_session()
    except KeyboardInterrupt:
        print("Conversation ended.")
        conversation.end_session()

def getCollectionValue():
    """Calculate the total value of the user's collection"""
    collection = getPkl()['collection']
    priceDic = getPklPrice()

    total = 0.0
    for pokemon in collection:
        try:
            # Try exact match first
            if pokemon in priceDic:
                total += float(priceDic[pokemon][1])
            else:
                # Try case-insensitive match
                for key in priceDic.keys():
                    if key.lower() == pokemon.lower():
                        total += float(priceDic[key][1])
                        break
        except (KeyError, IndexError, ValueError) as e:
            print(f"Warning: Could not get price for {pokemon}: {e}")
            continue

    return total


if __name__ == '__main__':
    print(scanCard('uploads/testGlaceon.png'))