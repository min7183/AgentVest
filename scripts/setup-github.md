# GitHub Repository Setup Guide

## 🚀 Create GitHub Repository

### Option 1: GitHub Web Interface

1. Go to [github.com/new](https://github.com/new)
2. **Repository name**: `agentvest`
3. **Description**: `Multi-agent AI investment analysis platform`
4. **Visibility**: Public (or Private if preferred)
5. **Initialize repository**: ❌ **DO NOT** check any boxes (we already have files)
6. Click **Create repository**

### Option 2: GitHub CLI (if you have it installed)

```bash
# Create repository
gh repo create agentvest --public --description "Multi-agent AI investment analysis platform"

# Add remote
git remote add origin https://github.com/yourusername/agentvest.git

# Push code
git push -u origin main
```

### Option 3: Manual Setup

After creating the repository on GitHub:

```bash
# Add remote (replace 'yourusername' with your GitHub username)
git remote add origin https://github.com/yourusername/agentvest.git

# Push your code
git push -u origin main
```

## 🔐 Repository Settings

### 1. Add Repository Secrets

Go to: **Settings** → **Secrets and variables** → **Actions**

Add these secrets:

- **VERCEL_TOKEN**: Your Vercel account token
  - Get from: [vercel.com/account/tokens](https://vercel.com/account/tokens)
  
- **OPENAI_API_KEY**: Your OpenAI API key
  - Get from: [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

### 2. Enable GitHub Actions

1. Go to **Actions** tab
2. Click **I understand my workflows, go ahead and enable them**

### 3. Branch Protection (Optional but Recommended)

Go to: **Settings** → **Branches** → **Add rule**

- **Branch name pattern**: `main`
- ✅ **Require pull request reviews before merging**
- ✅ **Require status checks to pass before merging**
- ✅ **Require branches to be up to date before merging**
- Select: `lint-and-type-check`, `build`, `test`, `security-scan`

## 🚀 Deploy to Vercel

### Option 1: Vercel Dashboard

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. Add environment variable: `OPENAI_API_KEY`
4. Deploy!

### Option 2: Deploy Button (after pushing to GitHub)

Update the deploy button in README.md with your actual repository URL:

```markdown
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/agentvest)
```

## ✅ Verification

After setup, verify everything works:

1. **GitHub Actions**: Check that workflows run successfully
2. **Vercel Deployment**: Verify your site is live
3. **API Endpoints**: Test that agents work in production
4. **Environment Variables**: Ensure OpenAI API key is properly set

## 🎯 Next Steps

1. Create your first Pull Request to test the workflow
2. Set up branch protection rules
3. Add collaborators if working in a team
4. Monitor Vercel analytics and function logs

Your AgentVest platform is now production-ready! 🎉
