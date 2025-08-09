import { NextRequest, NextResponse } from 'next/server';
import { DataManager } from '../data';
import { CacheService, RateLimiter } from '../performance';
import { AgentResponse, ApiError, FinancialData } from '@/types';

export interface AgentConfig {
  name: string;
  cacheTTL: number; // milliseconds
  requiredMetrics: readonly (keyof FinancialData)[];
  // Agent-specific configurations
  customValidation?: (ticker: string) => boolean;
  customDataFetching?: (ticker: string) => Promise<FinancialData>;
  customPreprocessing?: (data: FinancialData) => Promise<FinancialData>;
  customPostprocessing?: (result: AgentResponse) => Promise<AgentResponse>;
}

export interface AgentAnalysisResult {
  score: number;
  reasoning: string;
  confidence: number;
  metrics: Record<string, any>;
}

export abstract class BaseAgent {
  protected config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
  }

  // Main handler with hooks for agent-specific customizations
  async handle(request: NextRequest): Promise<NextResponse> {
    try {
      // Step 1: Validate input (with optional custom validation)
      const ticker = this.validateInput(request);
      if (!ticker) {
        return this.createErrorResponse('MISSING_TICKER', 'Ticker parameter is required', 400);
      }

      // Step 2: Apply rate limiting
      const rateLimitResult = this.applyRateLimiting(request);
      if (!rateLimitResult.allowed) {
        return this.createErrorResponse('RATE_LIMIT_EXCEEDED', 'Too many requests. Please try again later.', 429);
      }

      // Step 3: Check cache
      const cachedResult = this.checkCache(ticker);
      if (cachedResult) {
        console.log(`${this.config.name}: Returning cached result for ${ticker}`);
        return NextResponse.json(cachedResult);
      }

      // Step 4: Fetch financial data (with optional custom fetching)
      const financialData = await this.getFinancialData(ticker);

      // Step 5: Preprocess data (agent-specific)
      const processedData = await this.preprocessData(financialData);

      // Step 6: Perform agent-specific analysis
      console.log(`${this.config.name}: Analyzing ${ticker}...`);
      const analysis = await this.performAnalysis(ticker, processedData);

      // Step 7: Postprocess results (agent-specific)
      const processedResult = await this.postprocessResult(analysis);

      // Step 8: Create response and cache it
      const response = this.createResponse(ticker, processedResult);
      this.cacheResult(ticker, response);

      console.log(`${this.config.name}: Completed analysis for ${ticker}`);
      return NextResponse.json(response);

    } catch (error) {
      console.error(`${this.config.name} Error:`, error);
      return this.createErrorResponse(
        'ANALYSIS_FAILED',
        error instanceof Error ? error.message : 'Unknown error occurred',
        500
      );
    }
  }

  // Step 1: Input validation (with optional custom validation)
  private validateInput(request: NextRequest): string | null {
    const { searchParams } = new URL(request.url);
    const ticker = searchParams.get('ticker');

    if (!ticker) {
      return null;
    }

    // Basic validation
    if (!/^[A-Z]{1,5}$/.test(ticker.toUpperCase())) {
      return null;
    }

    // Custom validation hook
    if (this.config.customValidation && !this.config.customValidation(ticker.toUpperCase())) {
      return null;
    }

    return ticker.toUpperCase();
  }

  // Step 2: Rate limiting
  private applyRateLimiting(request: NextRequest): { allowed: boolean } {
    const clientIP = request.headers.get('x-forwarded-for') || 'unknown';
    return { allowed: RateLimiter.isAllowed(clientIP) };
  }

  // Step 3: Cache checking
  private checkCache(ticker: string): AgentResponse | null {
    const cacheKey = CacheService.getAnalysisKey(ticker, this.config.name.toLowerCase());
    return CacheService.get<AgentResponse>(cacheKey);
  }

  // Step 4: Financial data fetching (with optional custom fetching)
  private async getFinancialData(ticker: string): Promise<FinancialData> {
    if (this.config.customDataFetching) {
      return await this.config.customDataFetching(ticker);
    }

    // Use DataManager for intelligent data fetching (cache + database + API)
    console.log(`${this.config.name}: Fetching financial data for ${ticker}`);
    return await DataManager.getFinancialData(ticker);
  }

  // Step 5: Data preprocessing (agent-specific)
  private async preprocessData(financialData: FinancialData): Promise<FinancialData> {
    if (this.config.customPreprocessing) {
      return await this.config.customPreprocessing(financialData);
    }
    return financialData;
  }

  // Step 6: Agent-specific analysis (to be implemented by each agent)
  protected abstract performAnalysis(ticker: string, financialData: FinancialData): Promise<AgentAnalysisResult>;

  // Step 7: Result postprocessing (agent-specific)
  private async postprocessResult(analysis: AgentAnalysisResult): Promise<AgentAnalysisResult> {
    if (this.config.customPostprocessing) {
      const response = this.createResponse('temp', analysis);
      const processedResponse = await this.config.customPostprocessing(response);
      return {
        score: processedResponse.score,
        reasoning: processedResponse.reasoning,
        confidence: processedResponse.confidence,
        metrics: processedResponse.metrics
      };
    }
    return analysis;
  }

  // Step 8: Response creation
  private createResponse(ticker: string, analysis: AgentAnalysisResult): AgentResponse {
    return {
      ticker,
      score: analysis.score,
      reasoning: analysis.reasoning,
      confidence: analysis.confidence,
      metrics: analysis.metrics,
      timestamp: new Date().toISOString(),
    };
  }

  // Step 8b: Caching the result
  private cacheResult(ticker: string, response: AgentResponse): void {
    const cacheKey = CacheService.getAnalysisKey(ticker, this.config.name.toLowerCase());
    CacheService.set(cacheKey, response, this.config.cacheTTL);
  }

  // Error response helper
  private createErrorResponse(error: string, message: string, status: number): NextResponse {
    const errorResponse: ApiError = { error, message, status };
    return NextResponse.json(errorResponse, { status });
  }

  // Helper method to extract specific metrics
  protected extractMetrics(financialData: FinancialData): Record<string, any> {
    const metrics: Record<string, any> = {};
    
    for (const metric of this.config.requiredMetrics) {
      metrics[metric] = financialData[metric];
    }
    
    return metrics;
  }

  // Agent-specific hooks that can be overridden
  protected async validateAgentSpecificRequirements(ticker: string): Promise<boolean> {
    return true; // Default implementation
  }

  protected async getAdditionalData(ticker: string): Promise<Record<string, any>> {
    return {}; // Default implementation
  }
}
