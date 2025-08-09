import { DataMode } from '../data/dataManager';

export interface AgentVestConfig {
  // Data source configuration
  useDatabaseOnly: boolean;
  dataMode: DataMode;
  preferCached: boolean;
  maxDataAgeHours: number;
  
  // API configuration
  openaiApiKey?: string;
  
  // Feature flags
  trackApiCalls: boolean;
  enableLLMAnalysis: boolean;
}

/**
 * Central configuration management for AgentVest
 * Reads environment variables and provides defaults
 */
export class ConfigService {
  private static config: AgentVestConfig | null = null;

  static getConfig(): AgentVestConfig {
    if (!this.config) {
      this.config = this.loadConfig();
    }
    return this.config;
  }

  private static loadConfig(): AgentVestConfig {
    // Read environment variables with defaults
    const useDatabaseOnly = process.env.USE_DATABASE_ONLY === 'true';
    const dataMode = this.getDataMode();
    const maxDataAgeHours = parseInt(process.env.MAX_DATA_AGE_HOURS || '24');
    const preferCached = process.env.PREFER_CACHED !== 'false';
    const trackApiCalls = process.env.TRACK_API_CALLS !== 'false';
    
    const config: AgentVestConfig = {
      useDatabaseOnly,
      dataMode,
      preferCached,
      maxDataAgeHours,
      openaiApiKey: process.env.OPENAI_API_KEY,
      trackApiCalls,
      enableLLMAnalysis: !!process.env.OPENAI_API_KEY
    };

    console.log('🔧 AgentVest Configuration Loaded:', {
      useDatabaseOnly: config.useDatabaseOnly,
      dataMode: config.dataMode,
      maxDataAgeHours: config.maxDataAgeHours,
      hasOpenAIKey: !!config.openaiApiKey,
      enableLLMAnalysis: config.enableLLMAnalysis
    });

    return config;
  }

  private static getDataMode(): DataMode {
    // Priority: DATA_MODE env var > USE_DATABASE_ONLY boolean > default hybrid
    const explicitMode = process.env.DATA_MODE as DataMode;
    if (explicitMode && ['database', 'api', 'hybrid'].includes(explicitMode)) {
      return explicitMode;
    }

    // Fallback to boolean flag
    const useDatabaseOnly = process.env.USE_DATABASE_ONLY === 'true';
    return useDatabaseOnly ? 'database' : 'hybrid';
  }

  /**
   * Get configuration for DataManager
   */
  static getDataManagerConfig() {
    const config = this.getConfig();
    return {
      mode: config.dataMode,
      preferCached: config.preferCached,
      maxAge: config.maxDataAgeHours * 60 * 60 * 1000, // Convert to milliseconds
      fallbackToDatabase: true,
      trackApiCalls: config.trackApiCalls
    };
  }

  /**
   * Quick check if we should use database only
   */
  static shouldUseDatabaseOnly(): boolean {
    return this.getConfig().useDatabaseOnly;
  }

  /**
   * Quick check if LLM analysis is enabled
   */
  static isLLMEnabled(): boolean {
    return this.getConfig().enableLLMAnalysis;
  }

  /**
   * Update configuration at runtime (for testing/development)
   */
  static updateConfig(updates: Partial<AgentVestConfig>): void {
    this.config = { ...this.getConfig(), ...updates };
    console.log('🔧 Configuration updated:', updates);
  }

  /**
   * Reset configuration (reload from environment)
   */
  static resetConfig(): void {
    this.config = null;
    console.log('🔧 Configuration reset - will reload from environment');
  }

  /**
   * Get a summary of current configuration for debugging
   */
  static getConfigSummary(): Record<string, any> {
    const config = this.getConfig();
    return {
      mode: config.useDatabaseOnly ? '🗄️ Database Only' : '🌐 Live APIs',
      dataMode: config.dataMode,
      llmEnabled: config.enableLLMAnalysis ? '✅ Enabled' : '❌ Disabled',
      apiTracking: config.trackApiCalls ? '✅ Enabled' : '❌ Disabled',
      maxDataAge: `${config.maxDataAgeHours}h`,
      environment: process.env.NODE_ENV || 'development'
    };
  }
}
