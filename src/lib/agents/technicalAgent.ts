import { BaseAgent, AgentConfig, AgentAnalysisResult } from './baseAgent';
import { FinancialData } from '@/types';
import { LLMService } from '../ai';

export class TechnicalAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'Technical Agent',
      cacheTTL: 2 * 60 * 1000, // 2 minutes (shorter for technical analysis)
      requiredMetrics: [
        'beta',
        'marketCap'
      ],
      // Agent-specific customizations
      customValidation: (ticker: string) => {
        // Technical agents might require minimum trading volume
        return true; // For now, accept all
      },
      customPreprocessing: async (data: FinancialData) => {
        // Technical-specific data preprocessing
        return {
          ...data,
          // Add calculated technical metrics
          volatilityIndex: data.beta * 100,
          marketCapCategory: data.marketCap > 100_000_000_000 ? 'large' : 
                           data.marketCap > 10_000_000_000 ? 'mid' : 'small',
          priceMomentum: data.price > 0 ? 1 : -1, // Simplified for MVP
        };
      },
      customPostprocessing: async (result) => {
        // Technical-specific result postprocessing
        const adjustedConfidence = result.confidence * 0.85; // Technical analysis is more uncertain
        return {
          ...result,
          confidence: adjustedConfidence,
          // Add technical-specific metadata
          metadata: {
            analysisType: 'technical',
            signalStrength: result.score >= 7 ? 'strong' : result.score >= 5 ? 'moderate' : 'weak',
            timeHorizon: 'short-term',
            riskLevel: result.score < 5 ? 'high' : result.score < 7 ? 'medium' : 'low'
          }
        };
      }
    };
    super(config);
  }

  protected async performAnalysis(ticker: string, financialData: FinancialData): Promise<AgentAnalysisResult> {
    // Technical Agent specific analysis with multiple steps
    
    // Step 1: Validate agent-specific requirements
    const requirementsMet = await this.validateAgentSpecificRequirements(ticker);
    if (!requirementsMet) {
      throw new Error('Technical analysis requirements not met');
    }

    // Step 2: Get additional data (e.g., market conditions)
    const additionalData = await this.getAdditionalData(ticker);

    // Step 3: Perform multi-step technical analysis
    const analysis = await this.performTechnicalAnalysis(ticker, financialData, additionalData);

    return analysis;
  }

  protected async validateAgentSpecificRequirements(ticker: string): Promise<boolean> {
    // Technical agents might require:
    // - Sufficient trading volume
    // - Available price data
    // - Market liquidity
    return true; // Simplified for MVP
  }

  protected async getAdditionalData(ticker: string): Promise<Record<string, any>> {
    // Technical agents might fetch:
    // - Market conditions
    // - Sector performance
    // - Volatility indices
    return {
      marketTrend: 'bullish', // Simplified for MVP
      sectorPerformance: 0.05, // 5% sector performance
      marketVolatility: 0.15,  // 15% market volatility
      tradingVolume: 1000000   // Simulated trading volume
    };
  }

  private async performTechnicalAnalysis(
    ticker: string, 
    financialData: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<AgentAnalysisResult> {
    
    // Multi-step technical analysis
    const steps = [
      this.analyzeVolatility.bind(this),
      this.analyzeMomentum.bind(this),
      this.analyzeMarketPosition.bind(this),
      this.analyzeTechnicalSignals.bind(this),
      this.analyzeRiskReward.bind(this)
    ];

    const results = [];
    let totalScore = 0;
    let totalConfidence = 0;

    // Execute each analysis step
    for (const step of steps) {
      try {
        const result = await step(ticker, financialData, additionalData);
        results.push(result);
        totalScore += result.score;
        totalConfidence += result.confidence;
      } catch (error) {
        console.error(`Technical analysis step failed:`, error);
        // Continue with other steps
      }
    }

    // Aggregate results
    const averageScore = results.length > 0 ? totalScore / results.length : 5;
    const averageConfidence = results.length > 0 ? totalConfidence / results.length : 0.5;

    // Generate comprehensive reasoning
    const reasoning = this.generateTechnicalReasoning(results, financialData, additionalData);

    return {
      score: Math.round(averageScore * 10) / 10, // Round to 1 decimal
      reasoning,
      confidence: averageConfidence,
      metrics: this.extractMetrics(financialData)
    };
  }

  private async analyzeVolatility(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const beta = data.beta;
    const marketVolatility = additionalData.marketVolatility;
    
    let score = 5;
    let reasoning = '';

    if (beta < 0.8) {
      score = 8; // Low volatility, stable
      reasoning = `Low beta (${beta}) indicates low volatility and stability`;
    } else if (beta < 1.2) {
      score = 7; // Moderate volatility, manageable
      reasoning = `Moderate beta (${beta}) indicates manageable volatility`;
    } else if (beta < 1.5) {
      score = 5; // Higher volatility
      reasoning = `Higher beta (${beta}) indicates increased volatility`;
    } else {
      score = 3; // High volatility, risky
      reasoning = `High beta (${beta}) indicates high volatility and risk`;
    }

    return { score, confidence: 0.8, reasoning };
  }

  private async analyzeMomentum(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const marketTrend = additionalData.marketTrend;
    const sectorPerformance = additionalData.sectorPerformance;
    
    let score = 5;
    let reasoning = '';

    if (marketTrend === 'bullish' && sectorPerformance > 0.05) {
      score = 8; // Strong momentum
      reasoning = `Bullish market trend with strong sector performance (${(sectorPerformance * 100).toFixed(1)}%)`;
    } else if (marketTrend === 'bullish') {
      score = 7; // Positive momentum
      reasoning = `Bullish market trend with moderate sector performance`;
    } else if (marketTrend === 'neutral') {
      score = 5; // Neutral momentum
      reasoning = `Neutral market conditions`;
    } else {
      score = 3; // Negative momentum
      reasoning = `Bearish market trend with weak sector performance`;
    }

    return { score, confidence: 0.75, reasoning };
  }

  private async analyzeMarketPosition(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const marketCap = data.marketCap;
    const tradingVolume = additionalData.tradingVolume;
    
    let score = 5;
    let reasoning = '';

    if (marketCap > 100_000_000_000 && tradingVolume > 5000000) {
      score = 8; // Large cap with high liquidity
      reasoning = `Large market cap with high trading volume indicates strong market position`;
    } else if (marketCap > 10_000_000_000 && tradingVolume > 1000000) {
      score = 7; // Mid-large cap with good liquidity
      reasoning = `Mid-large market cap with good trading volume`;
    } else if (marketCap > 1_000_000_000 && tradingVolume > 500000) {
      score = 6; // Mid cap with moderate liquidity
      reasoning = `Mid market cap with moderate trading volume`;
    } else if (tradingVolume > 100000) {
      score = 4; // Small cap or low liquidity
      reasoning = `Limited trading volume may affect technical analysis reliability`;
    } else {
      score = 2; // Very low liquidity
      reasoning = `Very low trading volume makes technical analysis unreliable`;
    }

    return { score, confidence: 0.7, reasoning };
  }

  private async analyzeTechnicalSignals(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const beta = data.beta;
    const marketTrend = additionalData.marketTrend;
    
    let score = 5;
    let reasoning = '';

    // Simplified technical signal analysis
    if (beta < 1 && marketTrend === 'bullish') {
      score = 8; // Low volatility in bullish market
      reasoning = `Low volatility (beta: ${beta}) in bullish market creates favorable technical setup`;
    } else if (beta < 1.2 && marketTrend === 'bullish') {
      score = 7; // Moderate volatility in bullish market
      reasoning = `Moderate volatility in bullish market shows positive technical signals`;
    } else if (beta < 1.5) {
      score = 5; // Higher volatility, mixed signals
      reasoning = `Higher volatility creates mixed technical signals`;
    } else {
      score = 3; // High volatility, poor signals
      reasoning = `High volatility (beta: ${beta}) indicates poor technical signals`;
    }

    return { score, confidence: 0.65, reasoning };
  }

  private async analyzeRiskReward(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const beta = data.beta;
    const marketCap = data.marketCap;
    const marketTrend = additionalData.marketTrend;
    
    let score = 5;
    let reasoning = '';

    // Analyze risk-reward ratio based on volatility and market conditions
    if (beta < 1 && marketTrend === 'bullish' && marketCap > 10_000_000_000) {
      score = 8; // Low risk, high reward potential
      reasoning = `Low volatility with bullish market and large cap creates favorable risk-reward`;
    } else if (beta < 1.2 && marketTrend === 'bullish') {
      score = 7; // Moderate risk, good reward potential
      reasoning = `Moderate volatility in bullish market shows good risk-reward balance`;
    } else if (beta < 1.5) {
      score = 5; // Higher risk, moderate reward
      reasoning = `Higher volatility creates moderate risk-reward profile`;
    } else {
      score = 3; // High risk, poor reward
      reasoning = `High volatility indicates poor risk-reward ratio`;
    }

    return { score, confidence: 0.7, reasoning };
  }

  private generateTechnicalReasoning(
    results: Array<{ score: number; reasoning: string }>,
    financialData: FinancialData,
    additionalData: Record<string, any>
  ): string {
    const avgScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;
    
    let overallAssessment = '';
    if (avgScore >= 7) {
      overallAssessment = 'Technical indicators suggest favorable trading conditions with strong signals.';
    } else if (avgScore >= 5) {
      overallAssessment = 'Technical indicators show mixed signals with moderate trading potential.';
    } else {
      overallAssessment = 'Technical indicators suggest unfavorable trading conditions with weak signals.';
    }

    const detailedReasoning = results
      .map(r => r.reasoning)
      .filter(r => r.length > 0)
      .join(' ');

    return `${overallAssessment} ${detailedReasoning}`;
  }
}
