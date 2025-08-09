import { NextRequest, NextResponse } from 'next/server';
import { DataManager } from '@/lib/data';

export async function POST(request: NextRequest) {
  try {
    const { ticker } = await request.json();
    
    if (!ticker) {
      return NextResponse.json(
        { error: 'Ticker parameter is required' },
        { status: 400 }
      );
    }
    
    if (!/^[A-Z]{1,5}$/.test(ticker.toUpperCase())) {
      return NextResponse.json(
        { error: 'Invalid ticker format' },
        { status: 400 }
      );
    }
    
    const data = await DataManager.forceRefresh(ticker.toUpperCase());
    
    return NextResponse.json({
      message: `Successfully refreshed data for ${ticker.toUpperCase()}`,
      ticker: ticker.toUpperCase(),
      data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error refreshing data:', error);
    return NextResponse.json(
      { 
        error: 'Failed to refresh data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
