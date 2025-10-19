import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5001';

export async function POST(request: NextRequest) {
  try {
    const flaskResponse = await fetch(`${FLASK_API_URL}/api/start-conversation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await flaskResponse.json();

    if (!flaskResponse.ok) {
      return NextResponse.json(data, { status: flaskResponse.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error starting conversation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to start conversation' },
      { status: 500 }
    );
  }
}
