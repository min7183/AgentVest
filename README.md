# AgentVest - Multi-Agent AI Investment Analysis Platform

A Next.js-based platform that uses multiple AI agents to provide comprehensive stock investment analysis.

## Features

- **Multi-Agent Analysis**: Value, Growth, and Technical agents provide comprehensive stock evaluation
- **Sophisticated AI**: Each agent uses advanced logic and multi-step analysis processes
- **Real-time Data**: Fetches live financial data from Yahoo Finance API
- **OpenAI GPT-4**: Intelligent analysis with structured reasoning and confidence scores
- **Modern Architecture**: Next.js 15, React 19, TypeScript, serverless functions
- **Performance Optimized**: Built-in caching, rate limiting, and error handling
- **Beautiful UI**: Professional homepage with Tailwind CSS and responsive design
- **Production Ready**: CI/CD pipeline, deployment guides, and monitoring

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Setup

Create a `.env.local` file in the root directory:

```bash
# OpenAI API Key for LLM analysis (optional for MVP)
OPENAI_API_KEY=your_openai_api_key_here

# Data Source Configuration (NEW!)
# Set to 'true' to use stored database data (cost-free testing)
# Set to 'false' to use live API calls (real-time data)
USE_DATABASE_ONLY=true
```

### 3. Run Development Server

```bash
npm run dev
```

### 4. Test the Platform

All pages now include **consistent navigation** - you can easily jump between any section:

- **Homepage**: `http://localhost:3000/` - Professional landing page
- **Single Agent**: `http://localhost:3000/test-agent` - Test individual agents
- **All Agents**: `http://localhost:3000/test-agents` - Multi-agent analysis
- **Data Manager**: `http://localhost:3000/data-manager` - Manage data sources & toggle modes
- **Performance**: `http://localhost:3000/optimization` - Monitor performance metrics

**Navigation Features:**

- 🏠 **Always accessible** - every page has a header with navigation links
- 🎯 **Active highlighting** - current page is highlighted in blue
- 📱 **Mobile responsive** - works on desktop and mobile devices
- 🚀 **One-click access** - jump to any section instantly

### 5. Quick Mode Switching

Switch between database and live API modes instantly:

```bash
# Switch to database-only mode (cost-free testing)
npm run mode:database

# Switch to live API mode (real-time data)
npm run mode:api

# Toggle between modes
npm run mode:toggle

# Check current status
npm run mode:status
```

## API Endpoints

### All Agents

```bash
# Value Analysis
GET /api/agents/value?ticker=AAPL

# Growth Analysis
GET /api/agents/growth?ticker=AAPL

# Technical Analysis
GET /api/agents/technical?ticker=AAPL
```

**Response:**

```json
{
  "ticker": "AAPL",
  "score": 8,
  "reasoning": "Apple shows strong value metrics...",
  "confidence": 0.85,
  "metrics": {
    "peRatio": 25.5,
    "pbRatio": 12.3,
    "debtToEquity": 0.15,
    "dividendYield": 0.005,
    "priceToSales": 6.8,
    "evToEbitda": 18.2
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Data Management System

AgentVest includes a sophisticated **dual-mode data management system** that saves API costs and enables comprehensive testing:

### 🗄️ **Database Storage**

- **Persistent SQLite database** stores all API responses permanently
- **Financial data, agent analyses, and API call tracking**
- **No data loss** - everything is saved for future use and analysis

### ⚡ **Smart Caching**

- **Memory cache** for immediate performance (same session)
- **Database fallback** when memory cache misses
- **Automatic aging** - uses fresh data, falls back to stale when needed

### 🔄 **Three Operating Modes**

- **`database`** mode: Only use stored data (perfect for testing new agents)
- **`api`** mode: Always fetch fresh data from APIs (real-time analysis)
- **`hybrid`** mode: Smart combination (cache → database → API as needed)

### 💰 **Cost Control Benefits**

- **No duplicate API calls** - Multiple users analyzing same stock = 1 API call
- **Testing with real data** - New agents use stored data instead of expensive APIs
- **API call tracking** - Monitor costs and usage patterns
- **Future AI training** - All responses saved for model improvements

## Architecture

### Agent Structure

Each agent follows this pattern:

1. **Input Validation**: Check ticker format and required parameters
2. **Data Fetching**: Get financial data from Yahoo Finance API
3. **LLM Analysis**: Send structured prompt to OpenAI GPT-4
4. **Response Parsing**: Extract score, reasoning, and confidence
5. **Structured Output**: Return consistent JSON response

### Financial Data Sources

- **Yahoo Finance API**: Free, reliable financial data
- **Real-time quotes**: Current stock prices and market data
- **Fundamental metrics**: P/E, P/B, debt ratios, etc.

### LLM Integration

- **Model**: GPT-4 for advanced reasoning
- **Temperature**: 0.3 for consistent analysis
- **Structured prompts**: Clear instructions for score and reasoning
- **Error handling**: Graceful fallbacks for API failures

## Development

### Adding New Agents

1. Create new agent file in `/src/app/api/agents/[agent-name]/route.ts`
2. Add agent types to `/src/types/index.ts`
3. Extend `LLMService` with new analysis method
4. Create test page for the new agent

### Testing

- Use `/test-agent` page for interactive testing
- Check console logs for debugging
- Monitor API response times and costs

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for comprehensive deployment instructions.

### Quick Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/agentvest)

1. Click the deploy button above
2. Add your `OPENAI_API_KEY` environment variable
3. Deploy! 🚀

### Manual Deployment

1. Fork/clone this repository
2. Connect to Vercel dashboard
3. Add environment variables
4. Deploy automatically on push to main

### Required Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key for agent analysis

### CI/CD Pipeline

- **GitHub Actions**: Automated testing, linting, and deployment
- **Vercel Integration**: Auto-deploy on main branch pushes
- **Security Scanning**: Automated dependency vulnerability checks

## Cost Optimization

- **Caching**: Implement Redis for repeated analyses
- **Batch Processing**: Group multiple stock analyses
- **Model Selection**: Use GPT-3.5 for initial screening
- **Rate Limiting**: Implement request throttling

## Future Features

- **Sentiment Agent**: News and social media sentiment analysis
- **Portfolio Optimization**: Multi-stock analysis and recommendations
- **Backtesting**: Historical performance validation
- **Agent Dashboard**: Real-time agent performance monitoring
- **Custom Weights**: User-configurable agent importance
- **API Rate Limiting**: Advanced usage controls
- **Database Integration**: Persistent storage for historical data
- **User Authentication**: Personalized analysis and portfolios

## Contributing

We welcome contributions! Please see our [PR template](.github/pull_request_template.md) for guidelines.

### Development Workflow

1. **Fork** the repository
2. **Create** feature branch: `git checkout -b feature/amazing-feature`
3. **Make** your changes and test thoroughly
4. **Commit** with conventional commits: `feat: add amazing feature`
5. **Push** to your branch: `git push origin feature/amazing-feature`
6. **Open** a Pull Request with our template

### Code Standards

- **TypeScript**: Full type safety required
- **ESLint**: Follow configured linting rules
- **Testing**: Add tests for new features
- **Documentation**: Update README and code comments
- **Conventional Commits**: Use semantic commit messages

## License

MIT License - see LICENSE file for details
