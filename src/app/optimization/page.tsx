'use client';

import { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';

interface OptimizationStats {
  cacheHits: number;
  cacheMisses: number;
  totalRequests: number;
  averageResponseTime: number;
  costEstimate: number;
}

export default function OptimizationPage() {
  const [stats, setStats] = useState<OptimizationStats>({
    cacheHits: 0,
    cacheMisses: 0,
    totalRequests: 0,
    averageResponseTime: 0,
    costEstimate: 0,
  });

  const [testTicker, setTestTicker] = useState('AAPL');
  const [testResults, setTestResults] = useState<any[]>([]);

  const runPerformanceTest = async () => {
    const results = [];
    
    // Test 1: First request (cache miss)
    const start1 = Date.now();
    const response1 = await fetch(`/api/agents/value?ticker=${testTicker}`);
    const time1 = Date.now() - start1;
    results.push({ type: 'Cache Miss', time: time1, status: response1.status });

    // Test 2: Second request (cache hit)
    const start2 = Date.now();
    const response2 = await fetch(`/api/agents/value?ticker=${testTicker}`);
    const time2 = Date.now() - start2;
    results.push({ type: 'Cache Hit', time: time2, status: response2.status });

    // Test 3: Different ticker (cache miss)
    const start3 = Date.now();
    const response3 = await fetch(`/api/agents/value?ticker=MSFT`);
    const time3 = Date.now() - start3;
    results.push({ type: 'Different Ticker', time: time3, status: response3.status });

    setTestResults(results);
  };

  const getPerformanceColor = (time: number) => {
    if (time < 1000) return 'text-green-600';
    if (time < 3000) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation currentPage="/optimization" />
      <div className="py-8">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">AgentVest - Optimization Dashboard</h1>
        
        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Cache Hit Rate</h3>
            <div className="text-3xl font-bold text-green-600">
              {stats.totalRequests > 0 
                ? `${((stats.cacheHits / stats.totalRequests) * 100).toFixed(1)}%`
                : '0%'
              }
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {stats.cacheHits} hits / {stats.totalRequests} total
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Avg Response Time</h3>
            <div className="text-3xl font-bold text-blue-600">
              {stats.averageResponseTime.toFixed(0)}ms
            </div>
            <p className="text-sm text-gray-500 mt-2">Target: &lt; 2000ms</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Cost Estimate</h3>
            <div className="text-3xl font-bold text-purple-600">
              ${stats.costEstimate.toFixed(2)}
            </div>
            <p className="text-sm text-gray-500 mt-2">This session</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Rate Limit Status</h3>
            <div className="text-3xl font-bold text-orange-600">
              Active
            </div>
            <p className="text-sm text-gray-500 mt-2">10 req/min per IP</p>
          </div>
        </div>

        {/* Performance Test */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Performance Test</h2>
          <div className="flex gap-4 mb-6">
            <input
              type="text"
              value={testTicker}
              onChange={(e) => setTestTicker(e.target.value.toUpperCase())}
              placeholder="Enter ticker"
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              maxLength={5}
            />
            <button
              onClick={runPerformanceTest}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Run Test
            </button>
          </div>

          {testResults.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Test Results</h3>
              {testResults.map((result, index) => (
                <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-md">
                  <div>
                    <span className="font-semibold">{result.type}</span>
                    <span className="text-sm text-gray-500 ml-2">Status: {result.status}</span>
                  </div>
                  <div className={`text-lg font-bold ${getPerformanceColor(result.time)}`}>
                    {result.time}ms
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Optimization Recommendations */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Optimization Status</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-md">
              <div>
                <h4 className="font-semibold text-green-800">✅ Caching Implemented</h4>
                <p className="text-sm text-green-600">In-memory cache with 5-minute TTL</p>
              </div>
              <div className="text-green-600 font-semibold">Active</div>
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-md">
              <div>
                <h4 className="font-semibold text-green-800">✅ Rate Limiting Active</h4>
                <p className="text-sm text-green-600">10 requests per minute per IP</p>
              </div>
              <div className="text-green-600 font-semibold">Active</div>
            </div>

            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-md">
              <div>
                <h4 className="font-semibold text-yellow-800">⚠️ Database Caching</h4>
                <p className="text-sm text-yellow-600">Consider Redis for persistent cache</p>
              </div>
              <div className="text-yellow-600 font-semibold">Recommended</div>
            </div>

            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-md">
              <div>
                <h4 className="font-semibold text-yellow-800">⚠️ Model Optimization</h4>
                <p className="text-sm text-yellow-600">Use GPT-3.5 for simple analyses</p>
              </div>
              <div className="text-yellow-600 font-semibold">Recommended</div>
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-md">
              <div>
                <h4 className="font-semibold text-red-800">❌ Batch Processing</h4>
                <p className="text-sm text-red-600">Not implemented - high priority</p>
              </div>
              <div className="text-red-600 font-semibold">Needed</div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
