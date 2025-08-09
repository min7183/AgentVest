import OpenAI from 'openai';
import { FinancialData, ValueAgentResponse } from '@/types';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class LLMService {
  static async analyzeValue(ticker: string, financialData: FinancialData): Promise<ValueAgentResponse> {
    try {
      // Create a comprehensive prompt for value analysis
      const prompt = this.createValueAnalysisPrompt(ticker, financialData);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert value investing analyst. Analyze stocks based on fundamental metrics and provide a score from 1-10 with detailed reasoning."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3, // Lower temperature for more consistent analysis
        max_tokens: 500,
      });

      const analysis = response.choices[0].message.content;
      
      // Parse the response to extract score and reasoning
      const { score, reasoning, confidence } = this.parseValueAnalysis(analysis || '');
      
      return {
        ticker: ticker.toUpperCase(),
        score,
        reasoning,
        confidence,
        metrics: {
          peRatio: financialData.peRatio,
          pbRatio: financialData.pbRatio,
          debtToEquity: financialData.debtToEquity,
          dividendYield: financialData.dividendYield,
          priceToSales: financialData.priceToSales,
          evToEbitda: financialData.evToEbitda,
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error in LLM analysis:', error);
      throw new Error('Failed to analyze stock with AI');
    }
  }

  static async analyzeWithPrompt(ticker: string, prompt: string, systemPrompt: string): Promise<{ score: number; reasoning: string; confidence: number }> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 500,
      });

      const analysis = response.choices[0].message.content;
      return this.parseAnalysis(analysis || '');
    } catch (error) {
      console.error('Error in LLM analysis:', error);
      throw new Error('Failed to analyze stock with AI');
    }
  }

  private static createValueAnalysisPrompt(ticker: string, data: FinancialData): string {
    return `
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
`;
  }

  private static parseValueAnalysis(analysis: string): { score: number; reasoning: string; confidence: number } {
    return this.parseAnalysis(analysis);
  }

  private static parseAnalysis(analysis: string): { score: number; reasoning: string; confidence: number } {
    try {
      // Extract score
      const scoreMatch = analysis.match(/Score:\s*(\d+)/i);
      const score = scoreMatch ? parseInt(scoreMatch[1]) : 5;
      
      // Extract reasoning
      const reasoningMatch = analysis.match(/Reasoning:\s*([\s\S]*?)(?=Confidence:|$)/i);
      const reasoning = reasoningMatch ? reasoningMatch[1].trim() : analysis;
      
      // Extract confidence
      const confidenceMatch = analysis.match(/Confidence:\s*([0-9]*\.?[0-9]+)/i);
      const confidence = confidenceMatch ? parseFloat(confidenceMatch[1]) : 0.7;
      
      return {
        score: Math.max(1, Math.min(10, score)), // Ensure score is between 1-10
        reasoning,
        confidence: Math.max(0, Math.min(1, confidence)), // Ensure confidence is between 0-1
      };
    } catch (error) {
      console.error('Error parsing LLM response:', error);
      return {
        score: 5,
        reasoning: analysis || 'Unable to parse analysis',
        confidence: 0.5,
      };
    }
  }
}
