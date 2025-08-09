# Agent Architecture

## Overview

All agents use the **Factory Pattern** for consistency and maintainability.

## Current Agents

### 1. Value Agent (`/api/agents/value`)

- **Purpose**: Fundamental value investing analysis
- **Metrics**: P/E, P/B, Debt/Equity, Dividend Yield, Price/Sales, EV/EBITDA
- **Implementation**: Sophisticated custom class with multi-step analysis
- **Analysis Steps**: P/E Valuation, Book Value, Debt Levels, Dividend Safety

### 2. Growth Agent (`/api/agents/growth`)

- **Purpose**: Growth potential and market expansion analysis
- **Metrics**: Revenue Growth, Earnings Growth, Market Cap, Beta, PEG Ratio
- **Implementation**: Sophisticated custom class with multi-step analysis
- **Analysis Steps**: Revenue Growth, Earnings Growth, Growth Quality, Market Expansion, Growth Sustainability

### 3. Technical Agent (`/api/agents/technical`)

- **Purpose**: Technical analysis and trading patterns
- **Metrics**: Beta, Market Cap, Volatility, Momentum
- **Implementation**: Sophisticated custom class with multi-step analysis
- **Analysis Steps**: Volatility, Momentum, Market Position, Technical Signals, Risk-Reward

## Adding New Agents

### Step 1: Add Configuration

Add to `src/lib/agentFactory.ts`:

```typescript
export const AgentConfigs = {
  // ... existing agents
  sentiment: {
    name: "Sentiment Agent",
    cacheTTL: 3 * 60 * 1000,
    requiredMetrics: ["marketCap", "beta"] as const,
    systemPrompt: "You are an expert sentiment analyst...",
    createPrompt: (ticker: string, data: FinancialData) => `
      Analyze ${ticker} for market sentiment...
    `,
  },
};
```

### Step 2: Create Route

Create `src/app/api/agents/sentiment/route.ts`:

```typescript
import { NextRequest } from "next/server";
import { AgentFactory, AgentConfigs } from "@/lib/agentFactory";

const sentimentAgent = AgentFactory.createAgent(AgentConfigs.sentiment);

export async function GET(request: NextRequest) {
  return sentimentAgent.handle(request);
}

export async function POST(request: NextRequest) {
  return Response.json(
    { error: "METHOD_NOT_ALLOWED", message: "Only GET requests are supported" },
    { status: 405 }
  );
}
```

## Architecture Benefits

✅ **Consistent**: All agents share same infrastructure  
✅ **Maintainable**: Changes to base logic affect all agents  
✅ **Type Safe**: Full TypeScript support  
✅ **Optimized**: Built-in caching and rate limiting  
✅ **Scalable**: Easy to add new agents

## Custom Agent Logic

For complex agents that need custom logic beyond the factory pattern, extend `BaseAgent`:

```typescript
export class CustomAgent extends BaseAgent {
  constructor() {
    super({
      name: "Custom Agent",
      cacheTTL: 5 * 60 * 1000,
      requiredMetrics: ["marketCap", "peRatio"],
    });
  }

  protected async performAnalysis(
    ticker: string,
    financialData: FinancialData
  ) {
    // Custom analysis logic here
    return {
      score: 8,
      reasoning: "Custom analysis...",
      confidence: 0.85,
      metrics: this.extractMetrics(financialData),
    };
  }
}
```
