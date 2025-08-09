import { FinancialData } from '@/types';

// Yahoo Finance API base URL
const YAHOO_FINANCE_BASE = 'https://query1.finance.yahoo.com/v8/finance';

export class FinancialDataService {
  private static async fetchYahooData(ticker: string, modules: string[]): Promise<any> {
    const url = `${YAHOO_FINANCE_BASE}/chart/${ticker}?modules=${modules.join(',')}`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch data for ${ticker}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Error fetching data for ${ticker}:`, error);
      throw error;
    }
  }

  static async getFinancialData(ticker: string): Promise<FinancialData> {
    try {
      // Fetch basic quote data
      const quoteData = await this.fetchYahooData(ticker, ['quote']);
      const quote = quoteData.chart.result[0].meta;
      
      // Fetch detailed financial data
      const financialData = await this.fetchYahooData(ticker, [
        'financialData',
        'defaultKeyStatistics',
        'summaryDetail'
      ]);
      
      const financial = financialData.chart.result[0].financialData;
      const stats = financialData.chart.result[0].defaultKeyStatistics;
      const summary = financialData.chart.result[0].summaryDetail;

      return {
        ticker: ticker.toUpperCase(),
        price: quote.regularMarketPrice || 0,
        marketCap: financial?.marketCap || 0,
        peRatio: financial?.forwardPE || 0,
        pbRatio: financial?.priceToBook || 0,
        debtToEquity: financial?.debtToEquityRatio || 0,
        dividendYield: summary?.dividendYield || 0,
        priceToSales: financial?.priceToSalesTrailing12Months || 0,
        evToEbitda: financial?.enterpriseToEbitda || 0,
        revenueGrowth: financial?.revenueGrowth || 0,
        earningsGrowth: financial?.earningsGrowth || 0,
        beta: stats?.beta || 0,
        pegRatio: financial?.pegRatio || 0,
      };
    } catch (error) {
      console.error(`Error getting financial data for ${ticker}:`, error);
      throw new Error(`Unable to fetch financial data for ${ticker}`);
    }
  }

  // Helper method to get industry averages for comparison
  static async getIndustryAverages(ticker: string): Promise<Partial<FinancialData>> {
    // For MVP, we'll use some reasonable defaults
    // In production, you'd fetch industry averages from a database or API
    return {
      peRatio: 15, // Average P/E for S&P 500
      pbRatio: 3,   // Average P/B
      debtToEquity: 0.5,
      dividendYield: 2.0,
      priceToSales: 2.5,
      evToEbitda: 12,
    };
  }
}
