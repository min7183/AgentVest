// Agent response types
export interface AgentResponse {
  ticker: string;
  score: number;
  reasoning: string;
  confidence: number;
  metrics: Record<string, any>;
  timestamp: string;
}

export interface ValueAgentResponse extends AgentResponse {
  metrics: {
    peRatio: number;
    pbRatio: number;
    debtToEquity: number;
    dividendYield: number;
    priceToSales: number;
    evToEbitda: number;
  };
}

export interface GrowthAgentResponse extends AgentResponse {
  metrics: {
    revenueGrowth: number;
    earningsGrowth: number;
    marketCap: number;
    beta: number;
    pegRatio: number;
  };
}

// Financial data types
export interface FinancialData {
  ticker: string;
  price: number;
  marketCap: number;
  peRatio: number;
  pbRatio: number;
  debtToEquity: number;
  dividendYield: number;
  priceToSales: number;
  evToEbitda: number;
  revenueGrowth: number;
  earningsGrowth: number;
  beta: number;
  pegRatio: number;
}

// API error types
export interface ApiError {
  error: string;
  message: string;
  status: number;
}
