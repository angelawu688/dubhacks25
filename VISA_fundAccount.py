import requests
import certifi
from requests.auth import HTTPBasicAuth
import os

PAYIN_URL = "/visadirect-connect/v1/cards/payin"
TEST_PAYOUT_URL = "https://sandbox.api.visa.com/visadirect-connect/v1/cards/payout"
PAYOUT_URL = "/visadirect-connect/v1/wallets/payout"
USER_ID = os.getenv("VISA_USER")
PASSWORD = os.getenv("VISA_PWD")

def execute_forward_trans():
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "senderDetail": {
            "name": "John Smith",
            "type": "I",
            "address": {
            "city": "string",
            "country": "str",
            "stateCode": "st",
            "postalCode": "string",
            "addressLine1": "string",
            "addressLine2": "string"
            },
            "lastName": "Smith",
            "firstName": "John",
            "merchantId": "string",
            "middleName": "Robert",
            "occupation": "string",
            "dateOfBirth": "2019-08-24",
            "nationality": "str",
            "contactEmail": "john.smith@example.com",
            "senderAddress": "string",
            "additionalData": [
            {
                "name": "string",
                "value": "string"
            }
            ],
            "countryOfBirth": "USA",
            "identificationList": [
            {
                "idType": "PASN",
                "idNumber": "A1234567",
                "idOwnerType": "C",
                "idIssueCountry": "USA"
            }
            ],
            "senderAccountNumber": "A42434234S324234",
            "senderReferenceNumber": "SND-REF-12345",
            "senderAccountNumberType": "DEFAULT"
        },
        "recipientDetail": {
            "card": {
            "merchantId": "MERCHANT123",
            "accountType": "30",
            "accountNumber": "4123456789012345",
            "expirationDate": "2019-08-24",
            "sequenceNumber": 0,
            "schemeIdentifier": "01",
            "accountNumberType": "DEFAULT",
            "authenticationData": {
                "cvv2": "stri"
            }
            },
            "name": "Jane Marie Doe",
            "type": "I",
            "address": {
            "city": "string",
            "country": "str",
            "stateCode": "str",
            "postalCode": "string",
            "addressLine1": "string",
            "addressLine2": "string",
            "subDivisionMinorCode": "string"
            },
            "lastName": "Doe",
            "firstName": "Jane",
            "middleName": "Marie",
            "occupation": "string",
            "dateOfBirth": "2019-08-24",
            "nationality": "str",
            "contactEmail": "jane.doe@example.com",
            "additionalData": [
            {
                "name": "string",
                "value": "string"
            }
            ],
            "countryOfBirth": "USA",
            "identificationList": [
            {
                "idType": "PASN",
                "idNumber": "A1234567",
                "idOwnerType": "I",
                "idIssueCountry": "USA"
            }
            ]
        },
        "originatorDetail": {
            "acquiringBin": 412345,
            "cardAcceptor": {
            "id": "CACID12345",
            "name": "ACME Corporation",
            "taxID": "123456789",
            "address": {
                "city": "string",
                "state": "string",
                "county": "string",
                "country": "str",
                "postalCode": "string",
                "addressLine": "string"
            },
            "terminalId": "TERM1234",
            "urlAddress": "https://www.acmecorp.com",
            "legalBusinessName": "ACME Corporation",
            "contactInformation": {
                "phoneNumber": "+1234567890",
                "additionalContactDetails": "string",
                "customerServicePhoneNumber": "+0987654321"
            },
            "paymentFacilitator": {
                "id": "PF123456789",
                "name": "Payment Facilitator Inc.",
                "address": {
                "city": "City Name",
                "state": "CA",
                "country": "USA",
                "postalCode": "12345",
                "addressLine": "123 Payment St, Suite 100"
                }
            },
            "merchantCategoryCode": 6012,
            "serviceLocationDetails": {
                "address": {
                "city": "Service City",
                "state": "st",
                "country": "USA",
                "postalCode": "54321"
                }
            },
            "visaMerchantIdentifier": "stringst",
            "merchantVerificationValue": "1234567890"
            },
            "acquirerCountryCode": "str"
        },
        "transactionDetail": {
            "fees": {
            "surcharge": 5
            },
            "posData": {
            "pinData": {
                "pinDataBlock": "stringst",
                "zoneKeyIndex": 99,
                "pinBlockFormatCode": 0
            },
            "panEntryMode": 0,
            "motoECIIndicator": 7,
            "posConditionCode": 59,
            "chipConditionCode": 0,
            "magneticStripeData": {
                "track1Data": "string",
                "track2Data": "string"
            },
            "chipTransactionIndicator": 9,
            "pointOfServiceCapability": {
                "terminalType": 9,
                "terminalEntryCapability": 9
            },
            "integratedCircuitCardData": "string",
            "specialConditionIndicatorMerchant": "s",
            "chipAuthenticationReliabilityIndicator": 9
            },
            "additionalData": [
            {
                "name": "string",
                "value": "string"
            }
            ],
            "purposeOfPayment": "P2P",
            "routingNetworkId": 2,
            "clientReferenceId": "stringstring",
            "initiatingPartyId": 987654321,
            "messageReasonCode": 123,
            "transactionAmount": 123.45,
            "feeProgramIndicator": "FPI",
            "senderSourceOfFunds": "st",
            "businessApplicationId": "PP",
            "serviceProcessingType": {
            "requestType": "st",
            "deferredDateTime": "stringstring"
            },
            "transactionIdentifier": 123456789012345,
            "transactionCurrencyCode": "USD",
            "enablerVerificationValue": "string",
            "localTransactionDateTime": "2023-06-15T14:25:32Z",
            "optionalResponseParameters": "string",
            "settlementServiceIndicator": 9
        }
    }
    response = requests.post(TEST_PAYOUT_URL,
          verify = "/Users/angelawu/CSE_all/dh25/dubHacks25/visaKeyStores/SBX-2024-Prod-Root.pem",
				  cert=("/Users/angelawu/CSE_all/dh25/dubHacks25/visaKeyStores/cert.pem","/Users/angelawu/CSE_all/dh25/dubHacks25/visaKeyStores/privateKey.pem"),
				  headers=headers,
				  # auth=HTTPBasicAuth(USER_ID, PASSWORD),
				  json=payload)
    return response.json()

def main():
  response = execute_forward_trans()
  print(f'Response is {response}')

if __name__ == '__main__':
  main()