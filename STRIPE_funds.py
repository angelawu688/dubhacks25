import time
import stripe
import requests
import os
from dotenv import load_dotenv
from typing import Dict

load_dotenv()

stripe.api_key = os.getenv("STRIPE_API_KEY")
ADD_FUNDS_URL = "/v1/test_helpers/issuing/fund_balance"

PARENT_NAME = "Jane Smith"
PARENT_EMAIL= "jane@example.com"
PARENT_PHONE = "+14155555555"
PARENT_TYPE = "individual"
CHILD_TYPE = "individual"
PARENT_DOB = {"year": 2010, "month": 5, "day": 15}
CHILD_NAME = "Alex Smith"
CHILD_EMAIL = "alex@example.com"
CHILD_PHONE = "+14155555556"
CHILD_DOB = {"year": 2010, "month": 5, "day": 15}

BILLING_ADDRESS = {
    "line1": "123 Main Street",
    "city": "San Francisco",
    "state": "CA",
    "postal_code": "94111",
    "country": "US"
}

MERCHANT_DATA_CATEGORY = "advertising_services"
MERCHANT_DATA_NETWORK = "1234567890"

TEST_BALANCE = 100
TEST_TRANSFER = 5000


# make parent + child users
# issue cards to parent + children
# parents can load money to cards
# children can use card to pay

# make parent + child users
def create_cardholder(name, email, phone, type="individual", dob=None):
    """
    Create a cardholder in Stripe Issuing
    
    Args:
        name: Full name of the cardholder
        email: Email address
        phone: Phone number
        type: 'individual' or 'company'
        dob: Dictionary with 'year', 'month', 'day' for individual cardholders
    """
    
    cardholder_data = {
        "type": type,
        "name": name,
        "email": email,
        "phone_number": phone,
        "billing": {
            "address": BILLING_ADDRESS
        },
        "status": "active"
    }
    
    # Add date of birth for individual cardholders
    if type == "individual" and dob:
        cardholder_data["individual"] = {"dob": dob}
    
    cardholder = stripe.issuing.Cardholder.create(**cardholder_data)
    return cardholder

# issue cards to parent and children
def create_virtual_card(cardholder_id, currency="usd", spending_limits=None):
    """
    Create a virtual card for a cardholder
    
    Args:
        cardholder_id: ID of the cardholder
        currency: Currency code (default: 'usd')
        spending_limits: Optional spending limits configuration
    """

    cardholder = stripe.issuing.Cardholder.retrieve(cardholder_id)
    if hasattr(cardholder_id, 'requirements'):
      print(f"Requirements: {cardholder_id.requirements}")
      return

    card_data = {
        "cardholder": cardholder_id,
        "currency": currency,
        "type": "virtual",
        "status": "inactive"
    }
    
    # Add spending limits if specified
    if spending_limits:
        card_data["spending_controls"] = {
            "spending_limits": spending_limits
        }
    
    card = stripe.issuing.Card.create(**card_data)
    print(f"Created card: {card.id} for cardholder: {cardholder_id}")
    return card

# parents can load money to cards
def simulate_issuing_balance(amount_cents: int, currency: str = "usd"):
    """
    Simulate funding the Issuing balance in test mode
    """

    try:
        topup = stripe.Topup.create(
            amount=amount_cents,
            currency=currency,
            description="Fund Issuing balance",
            statement_descriptor="ISSUING TOPUP",
            destination_balance="issuing"
        )
        
        print(f"✅ Topup created successfully: {topup.id}")
        print(f"Status: {topup.status}")
        print(f"Amount: ${topup.amount/100:.2f}")

        # time.sleep(20)  # Wait for balance to update
        
        # # Check updated balance
        # updated_balance = get_issuing_balance()
        # print(f"Updated available balance: {updated_balance}")
        
        return topup
    except stripe.error.StripeError as e:
        print(f"❌ Error creating topup: {e}")
        return None



# parents can transfer money from their card to child card
def simulate_parent_funding_child_card(parent_card_id, child_card_id, amount_cents):
    """
    Simulate a parent loading funds onto a child's card
    """
    # Skips the authorization/capture flow for parent and uses direct transactions
    parent_tx = force_capture_transfer(parent_card_id, amount_cents, merchant_name="Transfer to Child Card")
    
    if not parent_tx:
        return {"error": "Failed to create parent transaction"}
    
    child_tx = unlinked_refund(child_card_id, amount_cents, merchant_name="Funds from Parent")
    
    if not child_tx:
        return {"error": "Failed to create child transaction"}
    
    return {
        "parent_transaction": parent_tx['id'],
        "child_transaction": child_tx['id']
    }

def force_capture_transfer(card_id, amount, currency="usd", merchant_name="Transfer to Child Card"):
    """
    Create a test force capture transaction directly
    """
    url = "https://api.stripe.com/v1/test_helpers/issuing/transactions/create_force_capture"
    headers = {
        "Authorization": f"Bearer {stripe.api_key}",
        "Content-Type": "application/x-www-form-urlencoded"
    }
    
    data = {
        "card": card_id,
        "amount": amount,
        "currency": currency,
        "merchant_data[name]": merchant_name,
        "merchant_data[category]": MERCHANT_DATA_CATEGORY,  # Grocery stores
        "merchant_data[network_id]": MERCHANT_DATA_NETWORK
    }
    
    response = requests.post(url, headers=headers, data=data)
    result = response.json()
    
    if "error" in result:
        print(f"Error creating force capture: {result['error']['message']}")
        return None
    
    return result

def unlinked_refund(card_id, amount, currency="usd", merchant_name="Funds from Parent"):
    """
    Create a test refund transaction directly without authorization
    """
    url = "https://api.stripe.com/v1/test_helpers/issuing/transactions/create_unlinked_refund"
    headers = {
        "Authorization": f"Bearer {stripe.api_key}",
        "Content-Type": "application/x-www-form-urlencoded"
    }
    
    data = {
        "card": card_id,
        "amount": amount,
        "currency": currency,
        "merchant_data[name]": merchant_name,
        "merchant_data[category]": MERCHANT_DATA_CATEGORY,  # Transfer/deposit
        "merchant_data[network_id]": MERCHANT_DATA_NETWORK
    }
    
    response = requests.post(url, headers=headers, data=data)
    result = response.json()
    
    if "error" in result:
        print(f"Error creating refund: {result['error']['message']}")
        return None
    
    print(f"Created refund transaction: {result['id']}")
    return result

def get_issuing_balance():
    """
    Get the Issuing balance for your account
    
    Returns:
        Dictionary with balance details
    """
    try:
        # Get the balance
        print('started getting balance process')
        time.sleep(10)
        balance = stripe.Balance.retrieve()
        # print(f'balance looks like this: {balance}')
        
        # Initialize balance values
        available_amount = 0
        currency = "usd"  # Default, will be overwritten if found
        
        # Extract Issuing balance information
        if hasattr(balance, 'issuing') and len(balance.issuing.available) > 0:
            available_amount = balance.issuing.available[0]["amount"]
        
        # Format for human readability
        available_formatted = f"{currency.upper()} {available_amount/100:.2f}"

        return available_formatted
        
    except stripe.StripeError as e:
        print(f"Stripe error: {e}")
        return {"error": str(e)}

def main():
  # Create a parent cardholder
  # parent = create_cardholder(PARENT_NAME, PARENT_EMAIL, PARENT_PHONE, PARENT_TYPE, PARENT_DOB)
  # Create a child cardholder
  # child = create_cardholder(CHILD_NAME, CHILD_EMAIL, CHILD_PHONE, CHILD_TYPE, CHILD_DOB)

  # Create virtual card for the parent (no spending limits)
  # parent_card = create_virtual_card(parent.id)

  # Create virtual card for the child (also no spending limits)
  # child_card = create_virtual_card(
      # cardholder_id=child.id,
  # )

  # Add $500 to the Issuing balance for testing
  simulate_issuing_balance(TEST_BALANCE, "usd")

  # transfer_result = simulate_parent_funding_child_card(
  #       parent_card.id, 
  #       child_card.id, 
  #       TEST_TRANSFER  # $50.00
  # )

  balance = get_issuing_balance()
  print(f'balance is {balance}')

if __name__ == '__main__':
  main()
