import { FinancialData } from '@/types';
import { FinancialDataService } from './financialData';
import { CacheService } from '../performance/cache';
import { DatabaseService } from '../database';
import { ConfigService } from '../config';

export type DataMode = 'api' | 'database' | 'hybrid';

export interface DataManagerConfig {
  mode: DataMode;
  preferCached: boolean;
  maxAge: number; // milliseconds
  fallbackToDatabase: boolean;
  trackApiCalls: boolean;
}

export class DataManager {
  private static config: DataManagerConfig = ConfigService.getDataManagerConfig();

  static setConfig(newConfig: Partial<DataManagerConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('DataManager config updated:', this.config);
  }

  /**
   * Reload configuration from environment variables
   */
  static reloadConfig(): void {
    ConfigService.resetConfig();
    this.config = ConfigService.getDataManagerConfig();
    console.log('DataManager config reloaded from environment:', this.config);
  }

  static getConfig(): DataManagerConfig {
    return { ...this.config };
  }

  /**
   * Main method to get financial data - handles all modes and fallbacks
   */
  static async getFinancialData(ticker: string): Promise<FinancialData> {
    console.log(`DataManager: Getting financial data for ${ticker} (mode: ${this.config.mode})`);
    
    switch (this.config.mode) {
      case 'database':
        return await this.getFromDatabase(ticker);
      
      case 'api':
        return await this.getFromApi(ticker);
      
      case 'hybrid':
      default:
        return await this.getHybrid(ticker);
    }
  }

  /**
   * Database-only mode - only use stored data
   */
  private static async getFromDatabase(ticker: string): Promise<FinancialData> {
    console.log(`DataManager: Database mode - looking for ${ticker}`);
    
    // Check cache first (which includes database fallback)
    const cachedData = CacheService.getFinancialData(ticker);
    if (cachedData) {
      return cachedData;
    }

    // If no cached data and no fallback allowed, throw error
    if (!this.config.fallbackToDatabase) {
      throw new Error(`No stored data available for ${ticker} and API access disabled`);
    }

    throw new Error(`No stored data found for ${ticker}. Switch to 'api' or 'hybrid' mode to fetch new data.`);
  }

  /**
   * API-only mode - always fetch fresh data
   */
  private static async getFromApi(ticker: string): Promise<FinancialData> {
    console.log(`DataManager: API mode - fetching fresh data for ${ticker}`);
    
    const startTime = Date.now();
    
    try {
      const financialData = await FinancialDataService.getFinancialData(ticker);
      const duration = Date.now() - startTime;
      
      // Store in cache and database
      CacheService.setFinancialData(ticker, financialData, 'yahoo_finance', {});
      
      // Track API call if enabled
      if (this.config.trackApiCalls) {
        await DatabaseService.logApiCall({
          serviceName: 'yahoo_finance',
          endpoint: `chart/${ticker}`,
          ticker,
          responseStatus: 200,
          durationMs: duration,
          costEstimate: 0 // Yahoo Finance is free
        });
      }
      
      console.log(`DataManager: Successfully fetched ${ticker} from API (${duration}ms)`);
      return financialData;
      
    } catch (error) {
      // Track failed API call
      if (this.config.trackApiCalls) {
        await DatabaseService.logApiCall({
          serviceName: 'yahoo_finance',
          endpoint: `chart/${ticker}`,
          ticker,
          responseStatus: 500,
          durationMs: Date.now() - startTime
        });
      }
      
      console.error(`DataManager: API call failed for ${ticker}:`, error);
      
      // Fallback to database if allowed
      if (this.config.fallbackToDatabase) {
        console.log(`DataManager: Falling back to database for ${ticker}`);
        try {
          return await this.getFromDatabase(ticker);
        } catch (dbError) {
          console.error(`DataManager: Database fallback also failed for ${ticker}`);
        }
      }
      
      throw error;
    }
  }

  /**
   * Hybrid mode - smart combination of cache, database, and API
   */
  private static async getHybrid(ticker: string): Promise<FinancialData> {
    console.log(`DataManager: Hybrid mode - smart fetching for ${ticker}`);
    
    // First, try cache/database
    if (this.config.preferCached) {
      const cachedData = CacheService.getFinancialData(ticker);
      if (cachedData) {
        console.log(`DataManager: Using cached data for ${ticker}`);
        return cachedData;
      }
    }
    
    // Check if we have recent data in database
    const storedData = DatabaseService.getStoredFinancialData(ticker);
    if (storedData) {
      const age = Date.now() - new Date(storedData.updatedAt).getTime();
      if (age < this.config.maxAge) {
        console.log(`DataManager: Using recent stored data for ${ticker} (age: ${Math.round(age / 60000)}min)`);
        
        // Convert and cache it
        const financialData: FinancialData = {
          ticker: storedData.ticker,
          price: storedData.price,
          marketCap: storedData.marketCap,
          peRatio: storedData.peRatio,
          pbRatio: storedData.pbRatio,
          debtToEquity: storedData.debtToEquity,
          dividendYield: storedData.dividendYield,
          priceToSales: storedData.priceToSales,
          evToEbitda: storedData.evToEbitda,
          revenueGrowth: storedData.revenueGrowth,
          earningsGrowth: storedData.earningsGrowth,
          beta: storedData.beta,
          pegRatio: storedData.pegRatio
        };
        
        CacheService.set(CacheService.getFinancialDataKey(ticker), financialData);
        return financialData;
      } else {
        console.log(`DataManager: Stored data for ${ticker} is stale (age: ${Math.round(age / 3600000)}h), fetching fresh data`);
      }
    }
    
    // If no recent cached data, fetch from API
    try {
      return await this.getFromApi(ticker);
    } catch (error) {
      // If API fails, use stale database data as last resort
      if (storedData) {
        console.log(`DataManager: API failed, using stale data for ${ticker} as fallback`);
        
        const financialData: FinancialData = {
          ticker: storedData.ticker,
          price: storedData.price,
          marketCap: storedData.marketCap,
          peRatio: storedData.peRatio,
          pbRatio: storedData.pbRatio,
          debtToEquity: storedData.debtToEquity,
          dividendYield: storedData.dividendYield,
          priceToSales: storedData.priceToSales,
          evToEbitda: storedData.evToEbitda,
          revenueGrowth: storedData.revenueGrowth,
          earningsGrowth: storedData.earningsGrowth,
          beta: storedData.beta,
          pegRatio: storedData.pegRatio
        };
        
        return financialData;
      }
      
      throw error;
    }
  }

  /**
   * Get all available tickers from database
   */
  static getAvailableTickers(): string[] {
    return CacheService.getStoredTickers();
  }

  /**
   * Check if ticker data exists in database
   */
  static hasStoredData(ticker: string): boolean {
    const stored = DatabaseService.getStoredFinancialData(ticker);
    return stored !== null;
  }

  /**
   * Force refresh data for a ticker (bypass cache)
   */
  static async forceRefresh(ticker: string): Promise<FinancialData> {
    console.log(`DataManager: Force refresh requested for ${ticker}`);
    
    // Clear cache
    CacheService.delete(CacheService.getFinancialDataKey(ticker));
    
    // Temporarily switch to API mode
    const originalMode = this.config.mode;
    this.config.mode = 'api';
    
    try {
      const data = await this.getFinancialData(ticker);
      this.config.mode = originalMode;
      return data;
    } catch (error) {
      this.config.mode = originalMode;
      throw error;
    }
  }

  /**
   * Get statistics about data usage and API calls
   */
  static getStats(): any {
    const cacheStats = CacheService.getStats();
    const apiStats = DatabaseService.getApiCallStats();
    
    return {
      cache: cacheStats,
      apiCalls: apiStats,
      config: this.config,
      availableTickers: this.getAvailableTickers().length
    };
  }

  /**
   * Seed database with sample data for testing
   */
  static async seedSampleData(): Promise<void> {
    console.log('DataManager: Seeding sample data...');
    
    const sampleTickers = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA'];
    const sampleData: FinancialData[] = [
      {
        ticker: 'AAPL',
        price: 175.43,
        marketCap: 2750000000000,
        peRatio: 28.5,
        pbRatio: 39.8,
        debtToEquity: 1.73,
        dividendYield: 0.005,
        priceToSales: 7.8,
        evToEbitda: 22.1,
        revenueGrowth: 0.08,
        earningsGrowth: 0.12,
        beta: 1.2,
        pegRatio: 2.4
      },
      {
        ticker: 'MSFT',
        price: 378.91,
        marketCap: 2810000000000,
        peRatio: 32.1,
        pbRatio: 12.8,
        debtToEquity: 0.35,
        dividendYield: 0.007,
        priceToSales: 11.2,
        evToEbitda: 24.3,
        revenueGrowth: 0.14,
        earningsGrowth: 0.18,
        beta: 0.9,
        pegRatio: 1.8
      },
      {
        ticker: 'GOOGL',
        price: 2875.23,
        marketCap: 1850000000000,
        peRatio: 24.7,
        pbRatio: 6.1,
        debtToEquity: 0.12,
        dividendYield: 0,
        priceToSales: 5.8,
        evToEbitda: 18.4,
        revenueGrowth: 0.11,
        earningsGrowth: 0.15,
        beta: 1.1,
        pegRatio: 1.6
      },
      {
        ticker: 'AMZN',
        price: 3442.67,
        marketCap: 1750000000000,
        peRatio: 68.2,
        pbRatio: 8.9,
        debtToEquity: 0.25,
        dividendYield: 0,
        priceToSales: 2.8,
        evToEbitda: 45.6,
        revenueGrowth: 0.09,
        earningsGrowth: 0.22,
        beta: 1.3,
        pegRatio: 3.1
      },
      {
        ticker: 'TSLA',
        price: 248.50,
        marketCap: 790000000000,
        peRatio: 56.8,
        pbRatio: 12.4,
        debtToEquity: 0.08,
        dividendYield: 0,
        priceToSales: 8.2,
        evToEbitda: 42.1,
        revenueGrowth: 0.35,
        earningsGrowth: 0.45,
        beta: 2.1,
        pegRatio: 1.3
      }
    ];

    for (const data of sampleData) {
      CacheService.setFinancialData(data.ticker, data, 'sample_data', { source: 'seeded' });
    }
    
    console.log(`DataManager: Seeded ${sampleData.length} sample stocks`);
  }
}
