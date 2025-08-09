import { NextRequest, NextResponse } from 'next/server';
import { ConfigService } from '@/lib/config';
import { DataManager } from '@/lib/data';

export async function POST(request: NextRequest) {
  try {
    const { useDatabaseOnly } = await request.json();
    
    if (typeof useDatabaseOnly !== 'boolean') {
      return NextResponse.json(
        { error: 'useDatabaseOnly must be a boolean value' },
        { status: 400 }
      );
    }
    
    // Update the configuration
    ConfigService.updateConfig({ 
      useDatabaseOnly,
      dataMode: useDatabaseOnly ? 'database' : 'hybrid'
    });
    
    // Update DataManager to use new config
    DataManager.setConfig({
      mode: useDatabaseOnly ? 'database' : 'hybrid'
    });
    
    const newConfig = ConfigService.getConfig();
    const summary = ConfigService.getConfigSummary();
    
    return NextResponse.json({
      message: `Successfully switched to ${useDatabaseOnly ? 'database-only' : 'live API'} mode`,
      useDatabaseOnly,
      dataMode: newConfig.dataMode,
      summary
    });
  } catch (error) {
    console.error('Error toggling configuration:', error);
    return NextResponse.json(
      { error: 'Failed to update configuration' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const config = ConfigService.getConfig();
    const summary = ConfigService.getConfigSummary();
    
    return NextResponse.json({
      useDatabaseOnly: config.useDatabaseOnly,
      dataMode: config.dataMode,
      summary,
      config: {
        useDatabaseOnly: config.useDatabaseOnly,
        dataMode: config.dataMode,
        preferCached: config.preferCached,
        maxDataAgeHours: config.maxDataAgeHours,
        enableLLMAnalysis: config.enableLLMAnalysis,
        trackApiCalls: config.trackApiCalls
      }
    });
  } catch (error) {
    console.error('Error getting configuration:', error);
    return NextResponse.json(
      { error: 'Failed to get configuration' },
      { status: 500 }
    );
  }
}
