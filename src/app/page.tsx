import Link from "next/link";
import { TrendingUp, Brain, Zap, BarChart3, TestTube, Settings, Database } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navigation currentPage="/" transparent={true} />

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            AI-Powered Investment Analysis
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Multi-agent AI system that analyzes stocks using value, growth, and technical metrics. 
            Get comprehensive investment insights powered by advanced language models.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              href="/test-agent"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <TestTube className="mr-2 h-5 w-5" />
              Test Single Agent
            </Link>
            <Link
              href="/test-agents"
              className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center"
            >
              <BarChart3 className="mr-2 h-5 w-5" />
              Test All Agents
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <TrendingUp className="h-8 w-8 text-green-600 mr-3" />
              <h3 className="text-xl font-semibold">Value Analysis</h3>
            </div>
            <p className="text-gray-600">
              Evaluates P/E ratios, P/B ratios, debt levels, and dividend safety to assess intrinsic value.
            </p>
            <div className="mt-4">
              <Link
                href="/api/agents/value?ticker=AAPL"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Test Value Agent →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <Zap className="h-8 w-8 text-yellow-600 mr-3" />
              <h3 className="text-xl font-semibold">Growth Analysis</h3>
            </div>
            <p className="text-gray-600">
              Analyzes revenue growth, earnings growth, market expansion, and growth sustainability.
            </p>
            <div className="mt-4">
              <Link
                href="/api/agents/growth?ticker=AAPL"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Test Growth Agent →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <BarChart3 className="h-8 w-8 text-purple-600 mr-3" />
              <h3 className="text-xl font-semibold">Technical Analysis</h3>
            </div>
            <p className="text-gray-600">
              Examines volatility, momentum, market position, and technical signals for trading insights.
            </p>
            <div className="mt-4">
              <Link
                href="/api/agents/technical?ticker=AAPL"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Test Technical Agent →
              </Link>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Technology Stack</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 rounded-lg p-4 mb-3">
                <Brain className="h-8 w-8 text-blue-600 mx-auto" />
              </div>
              <h3 className="font-semibold text-gray-900">AI/LLM</h3>
              <p className="text-sm text-gray-600">OpenAI GPT-4</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-lg p-4 mb-3">
                <TrendingUp className="h-8 w-8 text-green-600 mx-auto" />
              </div>
              <h3 className="font-semibold text-gray-900">Frontend</h3>
              <p className="text-sm text-gray-600">Next.js 15 + React 19</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-lg p-4 mb-3">
                <Zap className="h-8 w-8 text-purple-600 mx-auto" />
              </div>
              <h3 className="font-semibold text-gray-900">Backend</h3>
              <p className="text-sm text-gray-600">Serverless Functions</p>
            </div>
            <div className="text-center">
              <div className="bg-orange-100 rounded-lg p-4 mb-3">
                <Settings className="h-8 w-8 text-orange-600 mx-auto" />
              </div>
              <h3 className="font-semibold text-gray-900">Deployment</h3>
              <p className="text-sm text-gray-600">Vercel</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Ready to Test?</h2>
          <p className="mb-6 text-blue-100">
            Try our AI agents with any stock ticker. Get instant analysis and investment insights.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/test-agent"
              className="bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-gray-100 transition-colors font-medium"
            >
              Test Single Agent
            </Link>
            <Link
              href="/test-agents"
              className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition-colors font-medium"
            >
              Test All Agents
            </Link>
            <Link
              href="/optimization"
              className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition-colors font-medium"
            >
              View Performance
            </Link>
            <Link
              href="/data-manager"
              className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition-colors font-medium"
            >
              Manage Data
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Brain className="h-6 w-6 text-blue-400 mr-2" />
              <span className="text-xl font-semibold">AgentVest</span>
            </div>
            <p className="text-gray-400">
              AI-powered investment analysis platform
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
