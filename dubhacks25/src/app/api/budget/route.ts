import { NextRequest, NextResponse } from 'next/server';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5001';

export async function GET() {
  try {
    const flaskResponse = await fetch(`${FLASK_API_URL}/api/budget`, {
      method: 'GET',
    });

    const result = await flaskResponse.json();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error calling Flask budget API:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get budget' },
      { status: 500 }
    );
  }
}
