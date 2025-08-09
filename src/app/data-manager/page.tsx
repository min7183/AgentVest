'use client';

import { useState, useEffect } from 'react';
import { Database, Settings, RefreshCw, Upload, BarChart3, Clock } from 'lucide-react';
import Navigation from '@/components/Navigation';

interface DataConfig {
  mode: 'api' | 'database' | 'hybrid';
  preferCached: boolean;
  maxAge: number;
  fallbackToDatabase: boolean;
  trackApiCalls: boolean;
}

interface DataStats {
  cache: {
    inMemoryEntries: number;
    memoryKeys: string[];
    financialDataRecords: number;
    agentAnalyses: number;
    apiCalls: number;
    uniqueTickers: number;
  };
  availableTickers: number;
}

export default function DataManagerPage() {
  const [config, setConfig] = useState<DataConfig | null>(null);
  const [stats, setStats] = useState<DataStats | null>(null);
  const [availableTickers, setAvailableTickers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [refreshTicker, setRefreshTicker] = useState('');
  const [useDatabaseOnly, setUseDatabaseOnly] = useState<boolean | null>(null);

  useEffect(() => {
    fetchData();
    fetchToggleConfig();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch('/api/data/config');
      const data = await response.json();
      setConfig(data.config);
      setStats(data.stats);
      setAvailableTickers(data.availableTickers || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchToggleConfig = async () => {
    try {
      const response = await fetch('/api/config/toggle');
      const data = await response.json();
      setUseDatabaseOnly(data.useDatabaseOnly);
    } catch (error) {
      console.error('Error fetching toggle config:', error);
    }
  };

  const updateConfig = async (updates: Partial<DataConfig>) => {
    try {
      const response = await fetch('/api/data/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      
      if (response.ok) {
        await fetchData();
      }
    } catch (error) {
      console.error('Error updating config:', error);
    }
  };

  const seedSampleData = async () => {
    setSeeding(true);
    try {
      const response = await fetch('/api/data/seed', { method: 'POST' });
      const result = await response.json();
      
      if (response.ok) {
        await fetchData();
        alert(`Seeded ${result.seededTickers.length} stocks successfully!`);
      } else {
        alert('Failed to seed data: ' + result.error);
      }
    } catch (error) {
      console.error('Error seeding data:', error);
      alert('Error seeding data');
    } finally {
      setSeeding(false);
    }
  };

  const refreshTickerData = async () => {
    if (!refreshTicker.trim()) return;
    
    setRefreshing(true);
    try {
      const response = await fetch('/api/data/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker: refreshTicker.toUpperCase() })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        await fetchData();
        alert(`Successfully refreshed ${refreshTicker.toUpperCase()}`);
        setRefreshTicker('');
      } else {
        alert('Failed to refresh: ' + result.error);
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
      alert('Error refreshing data');
    } finally {
      setRefreshing(false);
    }
  };

  const toggleDatabaseMode = async () => {
    if (useDatabaseOnly === null) return;
    
    try {
      const newMode = !useDatabaseOnly;
      const response = await fetch('/api/config/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ useDatabaseOnly: newMode })
      });
      
      if (response.ok) {
        const data = await response.json();
        setUseDatabaseOnly(newMode);
        await fetchData(); // Refresh data to show new config
        alert(`Successfully switched to ${newMode ? 'Database Only' : 'Live API'} mode!`);
      } else {
        alert('Failed to toggle mode');
      }
    } catch (error) {
      console.error('Error toggling mode:', error);
      alert('Error toggling mode');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation currentPage="/data-manager" />
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Data Manager</h1>
            <p className="text-gray-600">Manage financial data sources, caching, and storage</p>
          </div>

        {/* Quick Toggle */}
        {useDatabaseOnly !== null && (
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-6 text-white mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold mb-2">🔄 Data Source Mode</h2>
                <p className="text-blue-100">
                  {useDatabaseOnly 
                    ? '🗄️ Using stored database data (cost-free testing)' 
                    : '🌐 Using live API calls (real-time data)'}
                </p>
              </div>
              <button
                onClick={toggleDatabaseMode}
                className={`
                  relative inline-flex h-8 w-16 shrink-0 cursor-pointer rounded-full border-2 border-transparent 
                  transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2
                  ${useDatabaseOnly ? 'bg-green-600' : 'bg-gray-200'}
                `}
              >
                <span
                  className={`
                    pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow ring-0 
                    transition duration-200 ease-in-out
                    ${useDatabaseOnly ? 'translate-x-8' : 'translate-x-0'}
                  `}
                />
              </button>
            </div>
            <div className="mt-4 text-sm text-blue-100">
              Toggle to switch between <span className="font-semibold">Database Only</span> (testing with saved data) 
              and <span className="font-semibold">Live API</span> (fresh data from Yahoo Finance)
            </div>
          </div>
        )}

        {/* Configuration Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <Settings className="h-5 w-5 text-blue-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Configuration</h2>
            </div>
            
            {config && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Data Mode</label>
                  <select 
                    value={config.mode}
                    onChange={(e) => updateConfig({ mode: e.target.value as DataConfig['mode'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="hybrid">Hybrid (Smart)</option>
                    <option value="database">Database Only</option>
                    <option value="api">API Only</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {config.mode === 'hybrid' && 'Use cache/database first, fetch from API if needed'}
                    {config.mode === 'database' && 'Only use stored data, no API calls'}
                    {config.mode === 'api' && 'Always fetch fresh data from APIs'}
                  </p>
                </div>

                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={config.preferCached}
                      onChange={(e) => updateConfig({ preferCached: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Prefer Cached Data</span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={config.fallbackToDatabase}
                      onChange={(e) => updateConfig({ fallbackToDatabase: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Fallback to Database</span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={config.trackApiCalls}
                      onChange={(e) => updateConfig({ trackApiCalls: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Track API Calls</span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Age (hours)</label>
                  <input
                    type="number"
                    value={Math.round(config.maxAge / (60 * 60 * 1000))}
                    onChange={(e) => updateConfig({ maxAge: parseInt(e.target.value) * 60 * 60 * 1000 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    max="168"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Statistics Panel */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <BarChart3 className="h-5 w-5 text-green-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Statistics</h2>
            </div>
            
            {stats && (
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{stats.cache.inMemoryEntries}</div>
                  <div className="text-sm text-gray-600">Memory Cache</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.cache.financialDataRecords}</div>
                  <div className="text-sm text-gray-600">DB Records</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{stats.cache.uniqueTickers}</div>
                  <div className="text-sm text-gray-600">Unique Stocks</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">{stats.cache.apiCalls}</div>
                  <div className="text-sm text-gray-600">API Calls</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <Upload className="h-5 w-5 text-green-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Seed Sample Data</h2>
            </div>
            <p className="text-gray-600 mb-4">Add sample data for AAPL, MSFT, GOOGL, AMZN, and TSLA for testing</p>
            <button
              onClick={seedSampleData}
              disabled={seeding}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
            >
              {seeding ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Seeding...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Seed Sample Data
                </>
              )}
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <RefreshCw className="h-5 w-5 text-blue-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Refresh Data</h2>
            </div>
            <p className="text-gray-600 mb-4">Force refresh data for a specific ticker from API</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={refreshTicker}
                onChange={(e) => setRefreshTicker(e.target.value.toUpperCase())}
                placeholder="Enter ticker (e.g., AAPL)"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={5}
              />
              <button
                onClick={refreshTickerData}
                disabled={refreshing || !refreshTicker.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center"
              >
                {refreshing ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Available Tickers */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Database className="h-5 w-5 text-purple-600 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">Available Tickers ({availableTickers.length})</h2>
          </div>
          
          {availableTickers.length > 0 ? (
            <div className="grid grid-cols-5 md:grid-cols-10 lg:grid-cols-15 gap-2">
              {availableTickers.map(ticker => (
                <div key={ticker} className="bg-gray-100 px-2 py-1 rounded text-center text-sm font-mono">
                  {ticker}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Database className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No stored data found. Seed sample data or analyze some stocks to populate the database.</p>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
