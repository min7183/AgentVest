import { NextRequest, NextResponse } from 'next/server';
import { DataManager, DataManagerConfig } from '@/lib/data';

export async function GET() {
  try {
    const config = DataManager.getConfig();
    const stats = DataManager.getStats();
    
    return NextResponse.json({
      config,
      stats,
      availableTickers: DataManager.getAvailableTickers()
    });
  } catch (error) {
    console.error('Error getting data config:', error);
    return NextResponse.json(
      { error: 'Failed to get data configuration' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const updates: Partial<DataManagerConfig> = await request.json();
    
    // Validate the updates
    const validModes = ['api', 'database', 'hybrid'];
    if (updates.mode && !validModes.includes(updates.mode)) {
      return NextResponse.json(
        { error: 'Invalid mode. Must be one of: api, database, hybrid' },
        { status: 400 }
      );
    }
    
    DataManager.setConfig(updates);
    const newConfig = DataManager.getConfig();
    
    return NextResponse.json({
      message: 'Configuration updated successfully',
      config: newConfig
    });
  } catch (error) {
    console.error('Error updating data config:', error);
    return NextResponse.json(
      { error: 'Failed to update configuration' },
      { status: 500 }
    );
  }
}
