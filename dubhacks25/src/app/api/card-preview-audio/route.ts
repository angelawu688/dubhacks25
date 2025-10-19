import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const flaskResponse = await fetch(`${FLASK_API_URL}/api/card-preview-audio`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: body.text,
        voice_id: body.voice_id || '8uUAZkES2uIa7xDhDXSx',
      }),
    });

    const result = await flaskResponse.json();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error calling Flask card preview audio API:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate card preview audio' },
      { status: 500 }
    );
  }
}
