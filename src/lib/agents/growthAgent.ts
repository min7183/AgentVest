import { BaseAgent, AgentConfig, AgentAnalysisResult } from './baseAgent';
import { FinancialData } from '@/types';
import { LLMService } from '../ai';

export class GrowthAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'Growth Agent',
      cacheTTL: 5 * 60 * 1000, // 5 minutes
      requiredMetrics: [
        'revenueGrowth',
        'earningsGrowth',
        'marketCap',
        'beta',
        'pegRatio'
      ],
      // Agent-specific customizations
      customValidation: (ticker: string) => {
        // Growth agents might require minimum growth rates
        return true; // For now, accept all
      },
      customPreprocessing: async (data: FinancialData) => {
        // Growth-specific data preprocessing
        return {
          ...data,
          // Add calculated growth metrics
          growthQuality: data.earningsGrowth / (data.revenueGrowth || 1),
          growthSustainability: data.revenueGrowth * (1 - data.beta),
          marketCapGrowth: data.marketCap * data.revenueGrowth,
        };
      },
      customPostprocessing: async (result) => {
        // Growth-specific result postprocessing
        const adjustedConfidence = result.confidence * 0.9; // Growth analysis is more uncertain
        return {
          ...result,
          confidence: adjustedConfidence,
          // Add growth-specific metadata
          metadata: {
            analysisType: 'growth',
            growthPotential: result.score >= 7 ? 'high' : result.score >= 5 ? 'medium' : 'low',
            riskLevel: result.score < 5 ? 'high' : result.score < 7 ? 'medium' : 'low'
          }
        };
      }
    };
    super(config);
  }

  protected async performAnalysis(ticker: string, financialData: FinancialData): Promise<AgentAnalysisResult> {
    // Growth Agent specific analysis with multiple steps
    
    // Step 1: Validate agent-specific requirements
    const requirementsMet = await this.validateAgentSpecificRequirements(ticker);
    if (!requirementsMet) {
      throw new Error('Growth analysis requirements not met');
    }

    // Step 2: Get additional data (e.g., industry growth rates)
    const additionalData = await this.getAdditionalData(ticker);

    // Step 3: Perform multi-step growth analysis
    const analysis = await this.performGrowthAnalysis(ticker, financialData, additionalData);

    return analysis;
  }

  protected async validateAgentSpecificRequirements(ticker: string): Promise<boolean> {
    // Growth agents might require:
    // - Positive revenue growth
    // - Sufficient market cap for growth potential
    // - Available growth metrics
    return true; // Simplified for MVP
  }

  protected async getAdditionalData(ticker: string): Promise<Record<string, any>> {
    // Growth agents might fetch:
    // - Industry growth rates
    // - Historical growth trends
    // - Sector growth comparisons
    return {
      industryGrowthRate: 0.08, // 8% average industry growth
      sectorGrowthRate: 0.12,   // 12% sector growth
      historicalGrowth: 0.15,    // 15% historical growth
      marketGrowthRate: 0.06     // 6% overall market growth
    };
  }

  private async performGrowthAnalysis(
    ticker: string, 
    financialData: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<AgentAnalysisResult> {
    
    // Multi-step growth analysis
    const steps = [
      this.analyzeRevenueGrowth.bind(this),
      this.analyzeEarningsGrowth.bind(this),
      this.analyzeGrowthQuality.bind(this),
      this.analyzeMarketExpansion.bind(this),
      this.analyzeGrowthSustainability.bind(this)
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
        console.error(`Growth analysis step failed:`, error);
        // Continue with other steps
      }
    }

    // Aggregate results
    const averageScore = results.length > 0 ? totalScore / results.length : 5;
    const averageConfidence = results.length > 0 ? totalConfidence / results.length : 0.5;

    // Generate comprehensive reasoning
    const reasoning = this.generateGrowthReasoning(results, financialData, additionalData);

    return {
      score: Math.round(averageScore * 10) / 10, // Round to 1 decimal
      reasoning,
      confidence: averageConfidence,
      metrics: this.extractMetrics(financialData)
    };
  }

  private async analyzeRevenueGrowth(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const revenueGrowth = data.revenueGrowth;
    const industryGrowth = additionalData.industryGrowthRate;
    
    let score = 5;
    let reasoning = '';

    if (revenueGrowth > industryGrowth * 2) {
      score = 9; // Exceptional growth
      reasoning = `Revenue growth of ${(revenueGrowth * 100).toFixed(1)}% is exceptional (2x industry average)`;
    } else if (revenueGrowth > industryGrowth * 1.5) {
      score = 8; // Strong growth
      reasoning = `Revenue growth of ${(revenueGrowth * 100).toFixed(1)}% is strong (1.5x industry average)`;
    } else if (revenueGrowth > industryGrowth) {
      score = 7; // Above average growth
      reasoning = `Revenue growth of ${(revenueGrowth * 100).toFixed(1)}% is above industry average`;
    } else if (revenueGrowth > 0) {
      score = 5; // Positive but below average
      reasoning = `Revenue growth of ${(revenueGrowth * 100).toFixed(1)}% is positive but below industry average`;
    } else {
      score = 2; // Negative growth
      reasoning = `Revenue growth is negative at ${(revenueGrowth * 100).toFixed(1)}%`;
    }

    return { score, confidence: 0.85, reasoning };
  }

  private async analyzeEarningsGrowth(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const earningsGrowth = data.earningsGrowth;
    const revenueGrowth = data.revenueGrowth;
    
    let score = 5;
    let reasoning = '';

    if (earningsGrowth > revenueGrowth * 1.2) {
      score = 9; // Earnings growing faster than revenue (efficiency)
      reasoning = `Earnings growth of ${(earningsGrowth * 100).toFixed(1)}% exceeds revenue growth, showing operational efficiency`;
    } else if (earningsGrowth > revenueGrowth) {
      score = 8; // Earnings growing with revenue
      reasoning = `Earnings growth of ${(earningsGrowth * 100).toFixed(1)}% keeps pace with revenue growth`;
    } else if (earningsGrowth > 0.1) {
      score = 6; // Good earnings growth
      reasoning = `Earnings growth of ${(earningsGrowth * 100).toFixed(1)}% is solid`;
    } else if (earningsGrowth > 0) {
      score = 4; // Weak earnings growth
      reasoning = `Earnings growth of ${(earningsGrowth * 100).toFixed(1)}% is below revenue growth`;
    } else {
      score = 2; // Negative earnings growth
      reasoning = `Earnings growth is negative at ${(earningsGrowth * 100).toFixed(1)}%`;
    }

    return { score, confidence: 0.8, reasoning };
  }

  private async analyzeGrowthQuality(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const pegRatio = data.pegRatio;
    const earningsGrowth = data.earningsGrowth;
    
    let score = 5;
    let reasoning = '';

    if (pegRatio > 0 && pegRatio < 1) {
      score = 9; // Excellent growth quality
      reasoning = `PEG ratio of ${pegRatio} indicates excellent growth quality (below 1.0)`;
    } else if (pegRatio > 0 && pegRatio < 1.5) {
      score = 7; // Good growth quality
      reasoning = `PEG ratio of ${pegRatio} indicates good growth quality`;
    } else if (pegRatio > 0 && pegRatio < 2) {
      score = 5; // Fair growth quality
      reasoning = `PEG ratio of ${pegRatio} indicates fair growth quality`;
    } else if (pegRatio > 0) {
      score = 3; // Poor growth quality
      reasoning = `PEG ratio of ${pegRatio} indicates poor growth quality`;
    } else {
      score = 5; // No PEG data
      reasoning = 'PEG ratio not available for analysis';
    }

    return { score, confidence: 0.75, reasoning };
  }

  private async analyzeMarketExpansion(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const marketCap = data.marketCap;
    const revenueGrowth = data.revenueGrowth;
    
    let score = 5;
    let reasoning = '';

    // Analyze market expansion potential based on market cap and growth
    if (marketCap > 100_000_000_000 && revenueGrowth > 0.2) {
      score = 8; // Large cap with high growth
      reasoning = `Large market cap with ${(revenueGrowth * 100).toFixed(1)}% growth shows strong market expansion`;
    } else if (marketCap > 10_000_000_000 && revenueGrowth > 0.15) {
      score = 7; // Mid-large cap with good growth
      reasoning = `Mid-large market cap with ${(revenueGrowth * 100).toFixed(1)}% growth shows market expansion potential`;
    } else if (marketCap > 1_000_000_000 && revenueGrowth > 0.1) {
      score = 6; // Mid cap with growth
      reasoning = `Mid market cap with ${(revenueGrowth * 100).toFixed(1)}% growth shows expansion potential`;
    } else if (revenueGrowth > 0.05) {
      score = 4; // Small cap or low growth
      reasoning = `Limited market expansion potential with current growth rate`;
    } else {
      score = 2; // Poor expansion potential
      reasoning = `Low growth rate limits market expansion potential`;
    }

    return { score, confidence: 0.7, reasoning };
  }

  private async analyzeGrowthSustainability(
    ticker: string, 
    data: FinancialData, 
    additionalData: Record<string, any>
  ): Promise<{ score: number; confidence: number; reasoning: string }> {
    
    const beta = data.beta;
    const revenueGrowth = data.revenueGrowth;
    const earningsGrowth = data.earningsGrowth;
    
    let score = 5;
    let reasoning = '';

    // Analyze sustainability based on volatility and growth consistency
    if (beta < 1 && revenueGrowth > 0.1 && earningsGrowth > 0.05) {
      score = 8; // Low volatility with consistent growth
      reasoning = `Low beta (${beta}) with consistent revenue and earnings growth indicates sustainable growth`;
    } else if (beta < 1.2 && revenueGrowth > 0.05) {
      score = 6; // Moderate volatility with growth
      reasoning = `Moderate beta (${beta}) with revenue growth indicates reasonable sustainability`;
    } else if (beta > 1.5) {
      score = 3; // High volatility
      reasoning = `High beta (${beta}) indicates growth may not be sustainable`;
    } else {
      score = 4; // Mixed indicators
      reasoning = `Mixed indicators for growth sustainability`;
    }

    return { score, confidence: 0.8, reasoning };
  }

  private generateGrowthReasoning(
    results: Array<{ score: number; reasoning: string }>,
    financialData: FinancialData,
    additionalData: Record<string, any>
  ): string {
    const avgScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;
    
    let overallAssessment = '';
    if (avgScore >= 7) {
      overallAssessment = 'This stock shows excellent growth potential with strong fundamentals.';
    } else if (avgScore >= 5) {
      overallAssessment = 'This stock shows moderate growth potential with some positive indicators.';
    } else {
      overallAssessment = 'This stock has limited growth potential based on current metrics.';
    }

    const detailedReasoning = results
      .map(r => r.reasoning)
      .filter(r => r.length > 0)
      .join(' ');

    return `${overallAssessment} ${detailedReasoning}`;
  }
}
