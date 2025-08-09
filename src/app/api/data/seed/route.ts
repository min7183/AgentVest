import { NextRequest, NextResponse } from 'next/server';
import { DataManager } from '@/lib/data';

export async function POST() {
  try {
    await DataManager.seedSampleData();
    
    const stats = DataManager.getStats();
    const availableTickers = DataManager.getAvailableTickers();
    
    return NextResponse.json({
      message: 'Sample data seeded successfully',
      seededTickers: ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA'],
      stats,
      availableTickers
    });
  } catch (error) {
    console.error('Error seeding sample data:', error);
    return NextResponse.json(
      { error: 'Failed to seed sample data' },
      { status: 500 }
    );
  }
}
