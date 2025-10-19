"""
Pokemon card price scraping module.
Scrapes market prices from provided URLs for identified Pokemon cards.
"""

import requests
from bs4 import BeautifulSoup
from typing import Optional, Dict
from dataclasses import dataclass, asdict
from tenacity import retry, stop_after_attempt, wait_exponential
import re


@dataclass
class IdentifiedCard:
    """Represents an identified Pokemon card with a URL to scrape."""
    name: str
    set_code: str
    collector_number: str
    url: str  # Direct link to card listing page


@dataclass
class PriceQuote:
    """Represents a price quote from a market source."""
    source: str
    currency: str
    low: Optional[float] = None
    median: Optional[float] = None
    high: Optional[float] = None
    last_sold: Optional[float] = None


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def _fetch_with_retry(url: str, headers: Optional[Dict] = None) -> requests.Response:
    """
    Makes an HTTP GET request with exponential backoff retry logic.
    Raises on non-200 status codes.
    """
    response = requests.get(url, headers=headers, timeout=10)
    response.raise_for_status()
    return response


def _extract_prices_from_html(html_content: str, url: str) -> Optional[PriceQuote]:
    """
    Extracts price information from HTML content.
    Handles TCGplayer, eBay, and other common card marketplace formats.
    """
    soup = BeautifulSoup(html_content, 'html.parser')
    source_domain = _get_domain_from_url(url)

    prices = []
    low_price = None
    median_price = None
    high_price = None
    last_sold = None

    # TCGplayer specific selectors
    if 'tcgplayer.com' in url.lower():
        # Market price (median)
        market_elem = soup.select_one('.spotlight__price, .product-details__market-price, [class*="marketPrice"]')
        if market_elem:
            median_price = _extract_numeric_price(market_elem.get_text())

        # Low/High from price table
        price_rows = soup.select('.price-point__data, [class*="pricePoint"]')
        for row in price_rows:
            price_text = row.get_text()
            if 'low' in price_text.lower():
                low_price = _extract_numeric_price(price_text)
            elif 'high' in price_text.lower():
                high_price = _extract_numeric_price(price_text)

    # eBay specific selectors
    elif 'ebay.com' in url.lower():
        # Current/Buy It Now price
        price_elem = soup.select_one('.x-price-primary, .x-bin-price, [itemprop="price"]')
        if price_elem:
            median_price = _extract_numeric_price(price_elem.get_text())

        # Sold prices from recent sales section
        sold_price_elems = soup.select('.sold-price, [class*="soldPrice"]')
        for elem in sold_price_elems[:10]:  # Take up to 10 recent sold prices
            price = _extract_numeric_price(elem.get_text())
            if price:
                prices.append(price)

        if prices:
            prices.sort()
            low_price = min(prices)
            high_price = max(prices)
            last_sold = prices[-1]  # Most recent

    # Generic fallback - search for any price patterns in the page
    else:
        # Find all price-like patterns: $XX.XX or XX.XX
        price_pattern = r'\$?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)'
        price_texts = soup.find_all(string=re.compile(price_pattern))

        for text in price_texts[:20]:  # Limit to first 20 matches
            matches = re.findall(price_pattern, text)
            for match in matches:
                price = _extract_numeric_price(match)
                if price and 0.01 <= price <= 100000:  # Reasonable price range
                    prices.append(price)

        if prices:
            prices = list(set(prices))  # Remove duplicates
            prices.sort()

            if len(prices) >= 3:
                low_price = prices[0]
                median_price = prices[len(prices)//2]
                high_price = prices[-1]
            elif len(prices) == 2:
                low_price = prices[0]
                high_price = prices[1]
                median_price = (low_price + high_price) / 2
            elif len(prices) == 1:
                median_price = prices[0]

    # Return None if no prices found
    if not any([low_price, median_price, high_price, last_sold]):
        return None

    return PriceQuote(
        source=source_domain,
        currency="USD",
        low=low_price,
        median=median_price,
        high=high_price,
        last_sold=last_sold
    )


def _extract_numeric_price(text: str) -> Optional[float]:
    """
    Extracts numeric price value from text string.
    Handles formats like: $12.99, 12.99, $1,234.56
    """
    if not text:
        return None

    # Remove currency symbols and whitespace
    cleaned = text.replace('$', '').replace(',', '').strip()

    # Extract first numeric value
    match = re.search(r'(\d+(?:\.\d{2})?)', cleaned)
    if match:
        try:
            return float(match.group(1))
        except ValueError:
            return None

    return None


def _get_domain_from_url(url: str) -> str:
    """
    Extracts domain name from URL for source attribution.
    """
    match = re.search(r'https?://(?:www\.)?([^/]+)', url)
    if match:
        return match.group(1)
    return "unknown"


def fetch_market_prices(card: IdentifiedCard) -> dict:
    """
    Fetches market price for an identified Pokemon card by scraping the provided URL.

    Args:
        card: IdentifiedCard object with name, set_code, collector_number, and url

    Returns:
        dict with keys "tcgplayer" and "ebay" for compatibility.
        Structure: {
            "tcgplayer": {...} or None,
            "ebay": {...} or None
        }
        The actual scraped data will be placed in the appropriate key based on URL domain.
    """
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }

        # Fetch and scrape the provided URL
        response = _fetch_with_retry(card.url, headers=headers)
        price_quote = _extract_prices_from_html(response.text, card.url)

        # Route to appropriate key based on URL domain
        result = {
            "tcgplayer": None,
            "ebay": None
        }

        if price_quote:
            if 'tcgplayer' in card.url.lower():
                result["tcgplayer"] = asdict(price_quote)
            elif 'ebay' in card.url.lower():
                result["ebay"] = asdict(price_quote)
            else:
                # Default to tcgplayer key for other sites
                result["tcgplayer"] = asdict(price_quote)

        return result

    except Exception:
        # Return empty result on error
        return {
            "tcgplayer": None,
            "ebay": None
        }
