# AgentVest Deployment Guide

## 🚀 Quick Deployment to Vercel

### Prerequisites
- Node.js 18+ installed
- Git repository on GitHub
- Vercel account
- OpenAI API key

### 1. Environment Variables

Create a `.env.local` file in your project root:

```bash
# Required
OPENAI_API_KEY=sk-your-openai-api-key-here

# Optional (for future expansion)
# ANTHROPIC_API_KEY=your-anthropic-key-here
# DATABASE_URL=your-database-url-here
# REDIS_URL=your-redis-url-here
```

### 2. Deploy to Vercel (Method 1: Dashboard)

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Vercel will auto-detect Next.js settings:
   - **Framework Preset**: Next.js
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

5. Add Environment Variables in Vercel Dashboard:
   - Go to Project Settings → Environment Variables
   - Add `OPENAI_API_KEY` with your OpenAI key
   - Set for Production, Preview, and Development

6. Deploy! 🚀

### 3. Deploy to Vercel (Method 2: CLI)

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Y
# - Which scope? (your account)
# - Link to existing project? N
# - Project name: agentvest
# - In which directory is your code located? ./
```

### 4. GitHub Actions Setup

The repository includes CI/CD workflows that will:

#### Required GitHub Secrets:
Add these in your GitHub repository settings:

- `VERCEL_TOKEN`: Your Vercel account token
- `OPENAI_API_KEY`: Your OpenAI API key

#### Workflows:
- **CI Pipeline** (`.github/workflows/ci.yml`):
  - Runs on every push and PR
  - Linting, type checking, building
  - Security scanning

- **Deploy Pipeline** (`.github/workflows/deploy.yml`):
  - Runs on main branch pushes
  - Automatic deployment to Vercel

### 5. Production URLs

After deployment, you'll get:
- **Production URL**: `https://agentvest.vercel.app`
- **Preview URLs**: For each PR and branch

### 6. Monitoring & Analytics

Vercel provides built-in:
- **Analytics**: Page views, performance metrics
- **Functions**: Serverless function logs and metrics
- **Speed Insights**: Core Web Vitals tracking

## 🔧 Development Workflow

### Local Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000
```

### Testing
```bash
# Lint code
npm run lint

# Type check
npx tsc --noEmit

# Build for production
npm run build
```

### Making Changes
1. Create feature branch: `git checkout -b feature/new-agent`
2. Make changes and test locally
3. Push branch and create PR
4. CI pipeline runs automatically
5. After merge to main, auto-deploy to production

## 🎯 API Endpoints

Your deployed AgentVest will have these endpoints:

- `GET /api/agents/value?ticker=AAPL`
- `GET /api/agents/growth?ticker=AAPL`
- `GET /api/agents/technical?ticker=AAPL`

## 🔒 Security Best Practices

1. **Environment Variables**: Never commit API keys to git
2. **CORS**: Next.js handles this automatically
3. **Rate Limiting**: Built-in rate limiting in agents
4. **Input Validation**: Ticker validation in agent handlers
5. **Error Handling**: Graceful error responses

## 📊 Performance Optimization

Built-in optimizations:
- **Caching**: In-memory caching for API responses
- **Rate Limiting**: Prevents API abuse
- **Serverless Functions**: Auto-scaling
- **Edge Deployment**: Global CDN via Vercel

## 🆘 Troubleshooting

### Common Issues:

**Build Fails:**
- Check environment variables are set
- Verify OpenAI API key is valid
- Check TypeScript errors: `npx tsc --noEmit`

**API Errors:**
- Verify `OPENAI_API_KEY` is set in Vercel
- Check function logs in Vercel dashboard
- Test locally with `npm run dev`

**Performance Issues:**
- Monitor Vercel Analytics dashboard
- Check function execution times
- Verify caching is working

### Support:
- Check Vercel documentation: [vercel.com/docs](https://vercel.com/docs)
- OpenAI API docs: [platform.openai.com/docs](https://platform.openai.com/docs)
- Next.js docs: [nextjs.org/docs](https://nextjs.org/docs)

## 🎉 You're Ready!

Your AgentVest platform is now deployed and ready for users! 🚀
