import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

export async function GET() {
  try {
    const scriptPath = path.join(process.cwd(), '..', 'apiGetRecommendedCards.py');
    const rootDir = path.join(process.cwd(), '..');
    const { stdout } = await execAsync(`cd "${rootDir}" && python3 apiGetRecommendedCards.py`);
    const data = JSON.parse(stdout);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching recommended cards:', error);
    return NextResponse.json({ error: 'Failed to fetch recommended cards' }, { status: 500 });
  }
}
