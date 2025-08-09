import { DatabaseService, StoredFinancialData } from '../database';
import { FinancialData } from '@/types';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export class CacheService {
  private static cache = new Map<string, CacheEntry<any>>();
  private static readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes
  private static readonly DB_TTL = 24 * 60 * 60 * 1000; // 24 hours for database fallback

  static set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  static get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    // Check if entry is expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  static has(key: string): boolean {
    return this.get(key) !== null;
  }

  static delete(key: string): void {
    this.cache.delete(key);
  }

  static clear(): void {
    this.cache.clear();
  }

  // Enhanced get method with database fallback for financial data
  static getFinancialData(ticker: string, dataSource?: string): FinancialData | null {
    const key = this.getFinancialDataKey(ticker);
    
    // First check in-memory cache
    const cached = this.get<FinancialData>(key);
    if (cached) {
      console.log(`Cache hit for financial data: ${ticker}`);
      return cached;
    }
    
    // Fallback to database if not in memory cache
    console.log(`Cache miss for ${ticker}, checking database...`);
    const stored = DatabaseService.getStoredFinancialData(ticker, dataSource);
    
    if (stored) {
      // Check if database data is still fresh (within DB_TTL)
      const storedTime = new Date(stored.updatedAt).getTime();
      const age = Date.now() - storedTime;
      
      if (age < this.DB_TTL) {
        console.log(`Database hit for financial data: ${ticker} (age: ${Math.round(age / 60000)}min)`);
        
        // Convert stored data back to FinancialData format
        const financialData: FinancialData = {
          ticker: stored.ticker,
          price: stored.price,
          marketCap: stored.marketCap,
          peRatio: stored.peRatio,
          pbRatio: stored.pbRatio,
          debtToEquity: stored.debtToEquity,
          dividendYield: stored.dividendYield,
          priceToSales: stored.priceToSales,
          evToEbitda: stored.evToEbitda,
          revenueGrowth: stored.revenueGrowth,
          earningsGrowth: stored.earningsGrowth,
          beta: stored.beta,
          pegRatio: stored.pegRatio
        };
        
        // Put it back in memory cache for faster subsequent access
        this.set(key, financialData, this.DEFAULT_TTL);
        return financialData;
      } else {
        console.log(`Database data for ${ticker} is stale (age: ${Math.round(age / 3600000)}h)`);
      }
    }
    
    console.log(`No cached data found for ${ticker}`);
    return null;
  }

  // Store financial data in both cache and database
  static setFinancialData(
    ticker: string, 
    data: FinancialData, 
    dataSource: string, 
    rawResponse?: any
  ): void {
    const key = this.getFinancialDataKey(ticker);
    
    // Store in memory cache
    this.set(key, data, this.DEFAULT_TTL);
    
    // Store in database for persistence
    try {
      DatabaseService.storeFinancialData(ticker, dataSource, rawResponse || {}, data);
      console.log(`Stored financial data for ${ticker} in cache and database`);
    } catch (error) {
      console.error(`Failed to store ${ticker} in database:`, error);
      // Continue with just memory cache if database fails
    }
  }

  // Cache key generators
  static getFinancialDataKey(ticker: string): string {
    return `financial_data_${ticker.toUpperCase()}`;
  }

  static getAnalysisKey(ticker: string, agentType: string): string {
    return `analysis_${agentType}_${ticker.toUpperCase()}`;
  }

  // Utility methods
  static getStoredTickers(): string[] {
    try {
      return DatabaseService.getAllStoredTickers();
    } catch (error) {
      console.error('Failed to get stored tickers:', error);
      return [];
    }
  }

  static getStats(): any {
    const memoryStats = {
      inMemoryEntries: this.cache.size,
      memoryKeys: Array.from(this.cache.keys())
    };

    try {
      const dbStats = DatabaseService.getStats();
      return { ...memoryStats, ...dbStats };
    } catch (error) {
      console.error('Failed to get database stats:', error);
      return memoryStats;
    }
  }
}
