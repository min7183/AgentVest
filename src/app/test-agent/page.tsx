'use client';

import { useState } from 'react';
import { ValueAgentResponse } from '@/types';
import Navigation from '@/components/Navigation';

export default function TestAgentPage() {
  const [ticker, setTicker] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ValueAgentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeStock = async () => {
    if (!ticker.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/agents/value?ticker=${ticker.toUpperCase()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Analysis failed');
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation currentPage="/test-agent" />
      <div className="py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">AgentVest - Value Agent Test</h1>
        
        {/* Input Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Analyze a Stock</h2>
          <div className="flex gap-4">
            <input
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              placeholder="Enter ticker (e.g., AAPL)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500"
              maxLength={5}
            />
            <button
              onClick={analyzeStock}
              disabled={loading || !ticker.trim()}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-8">
            <p className="text-red-900 font-medium">{error}</p>
          </div>
        )}

        {/* Results Display */}
        {result && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Analysis Results for {result.ticker}</h2>
            
            {/* Score Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className={`text-4xl font-bold ${getScoreColor(result.score)}`}>
                  {result.score}/10
                </div>
                <div className="text-gray-700 font-medium">Value Score</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-semibold ${getConfidenceColor(result.confidence)}`}>
                  {(result.confidence * 100).toFixed(0)}%
                </div>
                <div className="text-gray-700 font-medium">Confidence</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">
                  {new Date(result.timestamp).toLocaleString()}
                </div>
                <div className="text-gray-700 font-medium">Analysis Time</div>
              </div>
            </div>

            {/* Reasoning */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Analysis Reasoning</h3>
              <div className="bg-gray-50 rounded-md p-4">
                <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">{result.reasoning}</p>
              </div>
            </div>

            {/* Metrics */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Key Metrics</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-md p-3">
                  <div className="text-sm text-gray-700 font-medium">P/E Ratio</div>
                  <div className="text-lg font-semibold text-gray-900">{result.metrics.peRatio.toFixed(2)}</div>
                </div>
                <div className="bg-gray-50 rounded-md p-3">
                  <div className="text-sm text-gray-700 font-medium">P/B Ratio</div>
                  <div className="text-lg font-semibold text-gray-900">{result.metrics.pbRatio.toFixed(2)}</div>
                </div>
                <div className="bg-gray-50 rounded-md p-3">
                  <div className="text-sm text-gray-700 font-medium">Debt/Equity</div>
                  <div className="text-lg font-semibold text-gray-900">{result.metrics.debtToEquity.toFixed(2)}</div>
                </div>
                <div className="bg-gray-50 rounded-md p-3">
                  <div className="text-sm text-gray-700 font-medium">Dividend Yield</div>
                  <div className="text-lg font-semibold text-gray-900">{(result.metrics.dividendYield * 100).toFixed(2)}%</div>
                </div>
                <div className="bg-gray-50 rounded-md p-3">
                  <div className="text-sm text-gray-700 font-medium">Price/Sales</div>
                  <div className="text-lg font-semibold text-gray-900">{result.metrics.priceToSales.toFixed(2)}</div>
                </div>
                <div className="bg-gray-50 rounded-md p-3">
                  <div className="text-sm text-gray-700 font-medium">EV/EBITDA</div>
                  <div className="text-lg font-semibold text-gray-900">{result.metrics.evToEbitda.toFixed(2)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
