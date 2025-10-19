import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5001';

export async function GET(request: NextRequest) {
  try {
    const flaskResponse = await fetch(`${FLASK_API_URL}/api/collection`, {
      method: 'GET',
    });

    const responseText = await flaskResponse.text();

    if (!flaskResponse.ok) {
      let errorMessage = 'Failed to fetch collection';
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
    console.error('Error fetching collection:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to fetch collection'
    }, { status: 500 });
  }
}
