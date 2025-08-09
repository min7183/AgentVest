import { BaseAgent, AgentConfig } from './baseAgent';
import { FinancialData } from '@/types';

export interface AgentFactoryConfig {
  name: string;
  cacheTTL: number;
  requiredMetrics: readonly (keyof FinancialData)[];
  systemPrompt: string;
  createPrompt: (ticker: string, data: FinancialData) => string;
}

export class AgentFactory {
  static createAgent(config: AgentFactoryConfig): BaseAgent {
    return new class extends BaseAgent {
      constructor() {
        super({
          name: config.name,
          cacheTTL: config.cacheTTL,
          requiredMetrics: config.requiredMetrics
        });
      }

      protected async performAnalysis(ticker: string, financialData: FinancialData) {
        const prompt = config.createPrompt(ticker, financialData);
        
        const { LLMService } = await import('../ai');
        const response = await LLMService.analyzeWithPrompt(ticker, prompt, config.systemPrompt);

        return {
          score: response.score,
          reasoning: response.reasoning,
          confidence: response.confidence,
          metrics: this.extractMetrics(financialData)
        };
      }
    }();
  }
}

// Pre-configured agents for easy creation
export const AgentConfigs = {
  value: {
    name: 'Value Agent',
    cacheTTL: 5 * 60 * 1000,
    requiredMetrics: ['peRatio', 'pbRatio', 'debtToEquity', 'dividendYield', 'priceToSales', 'evToEbitda'] as const,
    systemPrompt: "You are an expert value investing analyst. Analyze stocks based on fundamental metrics and provide a score from 1-10 with detailed reasoning.",
    createPrompt: (ticker: string, data: FinancialData) => `
Analyze ${ticker} for value investing potential based on the following metrics:

Current Price: $${data.price}
Market Cap: $${(data.marketCap / 1e9).toFixed(2)}B
P/E Ratio: ${data.peRatio}
P/B Ratio: ${data.pbRatio}
Debt/Equity: ${data.debtToEquity}
Dividend Yield: ${(data.dividendYield * 100).toFixed(2)}%
Price/Sales: ${data.priceToSales}
EV/EBITDA: ${data.evToEbitda}

Industry Averages for comparison:
- Average P/E: 15
- Average P/B: 3
- Average Debt/Equity: 0.5
- Average Dividend Yield: 2.0%

Please provide:
1. A score from 1-10 (where 10 is excellent value)
2. Detailed reasoning for your score
3. Confidence level (0-1)

Format your response as:
Score: [number]
Reasoning: [detailed analysis]
Confidence: [0-1]
`
  },

  growth: {
    name: 'Growth Agent',
    cacheTTL: 5 * 60 * 1000,
    requiredMetrics: ['revenueGrowth', 'earningsGrowth', 'marketCap', 'beta', 'pegRatio'] as const,
    systemPrompt: "You are an expert growth investing analyst. Analyze stocks based on growth metrics and provide a score from 1-10 with detailed reasoning.",
    createPrompt: (ticker: string, data: FinancialData) => `
Analyze ${ticker} for growth investing potential based on the following metrics:

Current Price: $${data.price}
Market Cap: $${(data.marketCap / 1e9).toFixed(2)}B
Revenue Growth: ${(data.revenueGrowth * 100).toFixed(1)}%
Earnings Growth: ${(data.earningsGrowth * 100).toFixed(1)}%
PEG Ratio: ${data.pegRatio}
Beta: ${data.beta}

Growth Analysis Criteria:
- Revenue growth rate (higher is better)
- Earnings growth rate (higher is better)
- Market expansion potential
- Innovation pipeline
- Competitive advantages
- Market position

Please provide:
1. A score from 1-10 (where 10 is excellent growth potential)
2. Detailed reasoning for your score
3. Confidence level (0-1)

Format your response as:
Score: [number]
Reasoning: [detailed analysis]
Confidence: [0-1]
`
  },

  technical: {
    name: 'Technical Agent',
    cacheTTL: 2 * 60 * 1000, // Shorter cache for technical analysis
    requiredMetrics: ['beta', 'marketCap'] as const,
    systemPrompt: "You are an expert technical analyst. Analyze stocks based on technical indicators and provide a score from 1-10 with detailed reasoning.",
    createPrompt: (ticker: string, data: FinancialData) => `
Analyze ${ticker} for technical trading potential based on the following metrics:

Current Price: $${data.price}
Market Cap: $${(data.marketCap / 1e9).toFixed(2)}B
Beta: ${data.beta}

Technical Analysis Criteria:
- Price momentum and trends
- Volatility patterns
- Support and resistance levels
- Market sentiment
- Trading volume patterns

Please provide:
1. A score from 1-10 (where 10 is excellent technical setup)
2. Detailed reasoning for your score
3. Confidence level (0-1)

Format your response as:
Score: [number]
Reasoning: [detailed analysis]
Confidence: [0-1]
`
  }
};
