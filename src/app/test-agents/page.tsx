'use client';

import { useState } from 'react';
import { AgentResponse } from '@/types';
import Navigation from '@/components/Navigation';

interface AgentResult {
  agent: string;
  data: AgentResponse | null;
  loading: boolean;
  error: string | null;
}

export default function TestAgentsPage() {
  const [ticker, setTicker] = useState('');
  const [results, setResults] = useState<AgentResult[]>([
    { agent: 'Value', data: null, loading: false, error: null },
    { agent: 'Growth', data: null, loading: false, error: null },
    { agent: 'Technical', data: null, loading: false, error: null }
  ]);

  const analyzeWithAllAgents = async () => {
    if (!ticker.trim()) return;

    // Reset results
    setResults(prev => prev.map(r => ({ ...r, data: null, loading: true, error: null })));

    // Run all agents in parallel
    const agents = ['value', 'growth', 'technical'];
    const promises = agents.map(async (agent, index) => {
      try {
        const response = await fetch(`/api/agents/${agent}?ticker=${ticker.toUpperCase()}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Analysis failed');
        }

        return { index, data, error: null };
      } catch (err) {
        return { 
          index, 
          data: null, 
          error: err instanceof Error ? err.message : 'An error occurred' 
        };
      }
    });

    const agentResults = await Promise.all(promises);

    // Update results
    setResults(prev => prev.map((result, index) => {
      const agentResult = agentResults.find(r => r.index === index);
      return {
        ...result,
        data: agentResult?.data || null,
        error: agentResult?.error || null,
        loading: false
      };
    }));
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
      <Navigation currentPage="/test-agents" />
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">AgentVest - Multi-Agent Test</h1>
        
        {/* Input Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Analyze with All Agents</h2>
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
              onClick={analyzeWithAllAgents}
              disabled={!ticker.trim() || results.some(r => r.loading)}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {results.some(r => r.loading) ? 'Analyzing...' : 'Analyze All'}
            </button>
          </div>
        </div>

        {/* Results Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {results.map((result, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{result.agent} Agent</h3>
              
              {result.loading && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-700 font-medium mt-2">Analyzing...</p>
                </div>
              )}

              {result.error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <p className="text-red-900 font-medium">{result.error}</p>
                </div>
              )}

              {result.data && (
                <div>
                  {/* Score Section */}
                  <div className="text-center mb-6">
                    <div className={`text-4xl font-bold ${getScoreColor(result.data.score)}`}>
                      {result.data.score}/10
                    </div>
                    <div className="text-gray-700 font-medium">{result.agent} Score</div>
                  </div>

                  {/* Confidence */}
                  <div className="text-center mb-6">
                    <div className={`text-2xl font-semibold ${getConfidenceColor(result.data.confidence)}`}>
                      {(result.data.confidence * 100).toFixed(0)}%
                    </div>
                    <div className="text-gray-700 font-medium">Confidence</div>
                  </div>

                  {/* Reasoning */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Analysis</h4>
                    <div className="bg-gray-50 rounded-md p-3 text-sm">
                      <p className="text-gray-900 line-clamp-4 leading-relaxed">{result.data.reasoning}</p>
                    </div>
                  </div>

                  {/* Key Metrics */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Key Metrics</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {Object.entries(result.data.metrics).slice(0, 4).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-gray-700">{key}:</span>
                          <span className="font-medium text-gray-900">
                            {typeof value === 'number' ? value.toFixed(2) : value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Summary */}
        {results.some(r => r.data) && (
          <div className="bg-white rounded-lg shadow-md p-6 mt-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {results.filter(r => r.data).map((result, index) => (
                <div key={index} className="text-center">
                  <div className={`text-2xl font-bold ${getScoreColor(result.data!.score)}`}>
                    {result.data!.score}/10
                  </div>
                  <div className="text-gray-700 font-medium">{result.agent} Agent</div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
