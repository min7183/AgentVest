# Lib Directory Organization

The `lib` directory is organized into logical groups for better maintainability and clarity.

## 📁 Directory Structure

```
src/lib/
├── performance/          # Performance optimization utilities
│   ├── cache.ts         # Caching service
│   ├── rateLimiter.ts   # Rate limiting service
│   └── index.ts         # Performance exports
├── data/                # Data fetching and processing
│   ├── financialData.ts # Financial data service
│   └── index.ts         # Data exports
├── ai/                  # AI and LLM services
│   ├── llmService.ts    # LLM integration service
│   └── index.ts         # AI exports
├── agents/              # Agent system
│   ├── baseAgent.ts     # Base agent class
│   ├── factory.ts       # Agent factory
│   ├── valueAgent.ts    # Value investing agent
│   ├── growthAgent.ts   # Growth analysis agent
│   ├── technicalAgent.ts # Technical analysis agent
│   ├── README.md        # Agent documentation
│   └── ARCHITECTURE.md  # Architecture evolution
└── index.ts             # Main library exports
```

## 🎯 Organization Benefits

### **Performance Utilities** (`/performance`)

- **CacheService**: In-memory caching with TTL
- **RateLimiter**: Request throttling and abuse prevention
- **Purpose**: Optimize performance and prevent abuse

### **Data Services** (`/data`)

- **FinancialDataService**: Yahoo Finance API integration
- **Purpose**: Fetch and process financial data

### **AI Services** (`/ai`)

- **LLMService**: OpenAI GPT-4 integration
- **Purpose**: AI-powered analysis and reasoning

### **Agent System** (`/agents`)

- **BaseAgent**: Abstract base class for all agents
- **AgentFactory**: Factory pattern for simple agents
- **Individual Agents**: Sophisticated agent implementations
- **Purpose**: Multi-agent analysis system

## 📦 Import Examples

### **Import Everything**

```typescript
import {
  CacheService,
  RateLimiter,
  FinancialDataService,
  LLMService,
  ValueAgent,
  AgentFactory,
} from "@/lib";
```

### **Import by Category**

```typescript
// Performance utilities
import { CacheService, RateLimiter } from "@/lib/performance";

// Data services
import { FinancialDataService } from "@/lib/data";

// AI services
import { LLMService } from "@/lib/ai";

// Agent system
import { ValueAgent, AgentFactory } from "@/lib/agents";
```

## 🔧 Adding New Services

### **Adding Performance Utilities**

```typescript
// src/lib/performance/newService.ts
export class NewPerformanceService {
  // Implementation
}

// src/lib/performance/index.ts
export { NewPerformanceService } from "./newService";
```

### **Adding Data Services**

```typescript
// src/lib/data/newDataService.ts
export class NewDataService {
  // Implementation
}

// src/lib/data/index.ts
export { NewDataService } from "./newDataService";
```

### **Adding AI Services**

```typescript
// src/lib/ai/newAIService.ts
export class NewAIService {
  // Implementation
}

// src/lib/ai/index.ts
export { NewAIService } from "./newAIService";
```

### **Adding Agents**

```typescript
// src/lib/agents/newAgent.ts
export class NewAgent extends BaseAgent {
  // Implementation
}

// src/lib/agents/index.ts
export { NewAgent } from "./newAgent";
```

## 🎯 Benefits of This Organization

✅ **Logical Grouping**: Related services are grouped together  
✅ **Clean Imports**: Easy to import specific categories  
✅ **Maintainable**: Easy to find and modify services  
✅ **Scalable**: Easy to add new services in appropriate categories  
✅ **Documented**: Clear structure with documentation  
✅ **Type Safe**: Full TypeScript support throughout

## 🚀 Usage Patterns

### **For Performance Optimization**

```typescript
import { CacheService, RateLimiter } from "@/lib/performance";

// Cache financial data
CacheService.set("financial_data_AAPL", data, 10 * 60 * 1000);

// Rate limit requests
if (!RateLimiter.isAllowed(clientIP)) {
  return errorResponse;
}
```

### **For Data Fetching**

```typescript
import { FinancialDataService } from "@/lib/data";

// Fetch financial data
const data = await FinancialDataService.getFinancialData("AAPL");
```

### **For AI Analysis**

```typescript
import { LLMService } from "@/lib/ai";

// Analyze with AI
const analysis = await LLMService.analyzeWithPrompt(
  ticker,
  prompt,
  systemPrompt
);
```

### **For Agent System**

```typescript
import { ValueAgent, AgentFactory } from "@/lib/agents";

// Use sophisticated agent
const agent = new ValueAgent();

// Or use factory for simple agents
const simpleAgent = AgentFactory.createAgent(config);
```

This organization makes the codebase much cleaner and easier to navigate! 🎉
