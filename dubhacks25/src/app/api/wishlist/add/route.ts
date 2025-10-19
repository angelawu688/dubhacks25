import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.pokemon) {
      return NextResponse.json({ error: 'Pokemon name not provided' }, { status: 400 });
    }

    const flaskResponse = await fetch(`${FLASK_API_URL}/api/wishlist/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pokemon: body.pokemon }),
    });

    const responseText = await flaskResponse.text();

    if (!flaskResponse.ok) {
      let errorMessage = 'Failed to add to wishlist';
      if (responseText) {
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = responseText || `Flask error: ${flaskResponse.status}`;
        }
      }
      return NextResponse.json({ error: errorMessage }, { status: flaskResponse.status });
    }

    const result = JSON.parse(responseText);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to add to wishlist'
    }, { status: 500 });
  }
}
