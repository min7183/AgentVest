-- AgentVest Database Schema
-- Stores financial data and API responses for caching and testing

-- Table for storing raw financial data from APIs
CREATE TABLE IF NOT EXISTS financial_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker VARCHAR(10) NOT NULL,
    data_source VARCHAR(50) NOT NULL, -- 'yahoo_finance', 'alpha_vantage', etc.
    raw_response TEXT NOT NULL, -- Full JSON response from API
    parsed_data TEXT NOT NULL, -- Standardized financial data JSON
    market_cap REAL,
    price REAL,
    pe_ratio REAL,
    pb_ratio REAL,
    debt_to_equity REAL,
    dividend_yield REAL,
    price_to_sales REAL,
    ev_to_ebitda REAL,
    revenue_growth REAL,
    earnings_growth REAL,
    beta REAL,
    peg_ratio REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(ticker, data_source)
);

-- Table for storing agent analysis results
CREATE TABLE IF NOT EXISTS agent_analyses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker VARCHAR(10) NOT NULL,
    agent_type VARCHAR(50) NOT NULL, -- 'value', 'growth', 'technical'
    analysis_mode VARCHAR(20) NOT NULL, -- 'api', 'llm', 'hybrid'
    score REAL NOT NULL,
    reasoning TEXT NOT NULL,
    confidence REAL NOT NULL,
    metrics TEXT NOT NULL, -- JSON of metrics used
    financial_data_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (financial_data_id) REFERENCES financial_data(id)
);

CREATE INDEX IF NOT EXISTS idx_ticker_agent ON agent_analyses(ticker, agent_type);
CREATE INDEX IF NOT EXISTS idx_created_at ON agent_analyses(created_at);

-- Table for API call tracking and cost management
CREATE TABLE IF NOT EXISTS api_calls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_name VARCHAR(50) NOT NULL, -- 'yahoo_finance', 'openai', etc.
    endpoint VARCHAR(200) NOT NULL,
    ticker VARCHAR(10),
    request_data TEXT, -- JSON of request parameters
    response_status INTEGER NOT NULL,
    response_size INTEGER, -- Response size in bytes
    cost_estimate REAL, -- Estimated cost in USD
    duration_ms INTEGER, -- Request duration in milliseconds
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_service_date ON api_calls(service_name, created_at);
CREATE INDEX IF NOT EXISTS idx_ticker ON api_calls(ticker);

-- Table for data source configuration and switching
CREATE TABLE IF NOT EXISTS data_sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) UNIQUE NOT NULL,
    enabled BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 1, -- Lower number = higher priority
    api_key_required BOOLEAN DEFAULT false,
    rate_limit_per_minute INTEGER DEFAULT 60,
    cost_per_call REAL DEFAULT 0.0,
    config TEXT, -- JSON configuration
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default data sources
INSERT OR IGNORE INTO data_sources (name, enabled, priority, api_key_required, rate_limit_per_minute, cost_per_call) VALUES 
('database', true, 1, false, 1000, 0.0),
('yahoo_finance', true, 2, false, 100, 0.0),
('alpha_vantage', false, 3, true, 5, 0.0),
('openai', false, 4, true, 60, 0.002);

-- Views for easy querying
CREATE VIEW IF NOT EXISTS latest_financial_data AS
SELECT 
    fd.*,
    ROW_NUMBER() OVER (PARTITION BY ticker ORDER BY updated_at DESC) as rn
FROM financial_data fd;

CREATE VIEW IF NOT EXISTS ticker_summary AS
SELECT 
    ticker,
    COUNT(DISTINCT data_source) as data_sources,
    MAX(updated_at) as last_updated,
    COUNT(*) as total_records
FROM financial_data 
GROUP BY ticker;
