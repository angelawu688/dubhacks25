import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5001';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get('image') as File;

    if (!imageFile) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Forward the FormData directly to Flask API
    const flaskResponse = await fetch(`${FLASK_API_URL}/api/scan-card`, {
      method: 'POST',
      body: formData,
    });

    // Get response text first to handle empty responses
    const responseText = await flaskResponse.text();
    console.log('Flask response status:', flaskResponse.status);
    console.log('Flask response text:', responseText);

    if (!flaskResponse.ok) {
      let errorMessage = 'Failed to scan card';

      // Try to parse as JSON if there's content
      if (responseText) {
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // If not JSON, use the text directly
          errorMessage = responseText || `Flask error: ${flaskResponse.status}`;
        }
      }

      return NextResponse.json(
        { error: errorMessage },
        { status: flaskResponse.status }
      );
    }

    // Parse successful response
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (e) {
      console.error('Failed to parse Flask response:', responseText);
      return NextResponse.json(
        { error: 'Invalid response from Flask API' },
        { status: 500 }
      );
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Scan failed' }, { status: 500 });
    }

    return NextResponse.json({
      name: result.name,
      price: result.price,
      budget: result.budget,
      advice: result.advice,
    });
  } catch (error) {
    console.error('Error scanning card:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to scan card'
    }, { status: 500 });
  }
}
