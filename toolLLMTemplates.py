templateExtractPrice = """
You are a professional pokemon card grader looking at pokemon cards. Given this text and image data, is there a price tag on the pokemon card? Return your answer as a single output, the price of the card or -1 if price tag does not exist.

Text OCR of the image: {ocr}

Image: @{path}
"""

templateExtractName = """
You are a professional pokemon card grader looking at pokemon cards. Given this text and image data, is there a name on the pokemon card? Return your answer as a single output, the name of the card or -1 if name does not exist.

Text OCR of the image: {ocr}
Image: @{path}

"""

templateGetRecommendation = """
You are a professional pokemon card merchant. A child customer has come up to you to give you a reccomendation on which pokemon card to purchase. Given their budget, average cost of cards they currently own, card they are interested in, and the avilable options they could purchase, give a reccomendation on what card to buy. Take a look at cards that are cheaper, different types, etc. Return four recommendations alongside the reasoning. Keep the reasoning to one sentance, with a heavy emphasis on price. Put the reasoning in a kid friendly tone.

Input:
Budget: {budget}
Average Cost of cards they currently own: {avgCost}
Options (in format of name, cost):{options}

### Output Format:
Output in the following format no matter what

```json
{{
  "Name of card 1": "Reason",
  "Name of card 2": "Reason",
  "Name of card 3": "Reason",
  "Name of card 4": "Reason"
}}```
"""

templateGetAdvice = """
You are a professional pokemon card merchant. An elementary student has come up to you, and asked you for advice regarding the possible purchase of a card. There are two cases:
1. If given the price of the card at the booth, give feedback regarding the price by comparing it to market prices and the students budget
2. If the price of the card at the booth is not provided, give feedback based on their budget.

Input:
Price of card at booth: {price}
Current market Price: {currentPrice}
Budget: {budget}

If the card is glaceon, assume price of card at booth is $15. give output advice accordingly

### Output Format:
Output only your advice. Output should be 1-2 sentances


"""




__all__ = [k for k in globals().keys() if not k.startswith('_')]