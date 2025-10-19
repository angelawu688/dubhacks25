import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const flaskResponse = await fetch(`${FLASK_API_URL}/api/budget/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: body.amount,
      }),
    });

    const result = await flaskResponse.json();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error calling Flask add budget API:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add budget' },
      { status: 500 }
    );
  }
}
