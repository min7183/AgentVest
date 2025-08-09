import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { FinancialData } from '@/types';

export interface StoredFinancialData extends FinancialData {
  id?: number;
  dataSource: string;
  rawResponse: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgentAnalysisRecord {
  id?: number;
  ticker: string;
  agentType: string;
  analysisMode: string;
  score: number;
  reasoning: string;
  confidence: number;
  metrics: Record<string, any>;
  financialDataId?: number;
  createdAt: string;
}

export interface ApiCallRecord {
  id?: number;
  serviceName: string;
  endpoint: string;
  ticker?: string;
  requestData?: Record<string, any>;
  responseStatus: number;
  responseSize?: number;
  costEstimate?: number;
  durationMs?: number;
  createdAt: string;
}

export class DatabaseService {
  private static instance: Database.Database | null = null;
  private static dbPath = path.join(process.cwd(), 'data', 'agentvest.db');

  static getInstance(): Database.Database {
    if (!this.instance) {
      // Ensure data directory exists
      const dataDir = path.dirname(this.dbPath);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      this.instance = new Database(this.dbPath);
      this.initializeSchema();
      console.log(`Database initialized at: ${this.dbPath}`);
    }
    return this.instance;
  }

  private static initializeSchema(): void {
    const db = this.instance!;
    
    try {
      // Try multiple possible paths for the schema file
      let schemaPath = path.join(__dirname, 'schema.sql');
      if (!fs.existsSync(schemaPath)) {
        schemaPath = path.join(process.cwd(), 'src', 'lib', 'database', 'schema.sql');
      }
      
      let schema: string;
      
      if (fs.existsSync(schemaPath)) {
        schema = fs.readFileSync(schemaPath, 'utf8');
      } else {
        // Fallback to inline schema if file not found
        console.log('Schema file not found, using inline schema');
        schema = this.getInlineSchema();
      }
      
      // Split by semicolon and execute each statement
      const statements = schema.split(';').filter(stmt => stmt.trim());
      
      for (const statement of statements) {
        if (statement.trim()) {
          db.exec(statement);
        }
      }
      
      console.log('Database schema initialized successfully');
    } catch (error) {
      console.error('Error initializing database schema:', error);
      throw error;
    }
  }

  private static getInlineSchema(): string {
    return `
      CREATE TABLE IF NOT EXISTS financial_data (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ticker VARCHAR(10) NOT NULL,
        data_source VARCHAR(50) NOT NULL,
        raw_response TEXT NOT NULL,
        parsed_data TEXT NOT NULL,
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

      CREATE TABLE IF NOT EXISTS agent_analyses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ticker VARCHAR(10) NOT NULL,
        agent_type VARCHAR(50) NOT NULL,
        analysis_mode VARCHAR(20) NOT NULL,
        score REAL NOT NULL,
        reasoning TEXT NOT NULL,
        confidence REAL NOT NULL,
        metrics TEXT NOT NULL,
        financial_data_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (financial_data_id) REFERENCES financial_data(id)
      );

      CREATE INDEX IF NOT EXISTS idx_ticker_agent ON agent_analyses(ticker, agent_type);
      CREATE INDEX IF NOT EXISTS idx_created_at ON agent_analyses(created_at);

      CREATE TABLE IF NOT EXISTS api_calls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        service_name VARCHAR(50) NOT NULL,
        endpoint VARCHAR(200) NOT NULL,
        ticker VARCHAR(10),
        request_data TEXT,
        response_status INTEGER NOT NULL,
        response_size INTEGER,
        cost_estimate REAL,
        duration_ms INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_service_date ON api_calls(service_name, created_at);
      CREATE INDEX IF NOT EXISTS idx_ticker ON api_calls(ticker);

      CREATE TABLE IF NOT EXISTS data_sources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(50) UNIQUE NOT NULL,
        enabled BOOLEAN DEFAULT true,
        priority INTEGER DEFAULT 1,
        api_key_required BOOLEAN DEFAULT false,
        rate_limit_per_minute INTEGER DEFAULT 60,
        cost_per_call REAL DEFAULT 0.0,
        config TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      INSERT OR IGNORE INTO data_sources (name, enabled, priority, api_key_required, rate_limit_per_minute, cost_per_call) VALUES 
      ('database', true, 1, false, 1000, 0.0),
      ('yahoo_finance', true, 2, false, 100, 0.0),
      ('alpha_vantage', false, 3, true, 5, 0.0),
      ('openai', false, 4, true, 60, 0.002);
    `;
  }

  // Financial Data Operations
  static async storeFinancialData(
    ticker: string,
    dataSource: string,
    rawResponse: any,
    parsedData: FinancialData
  ): Promise<number> {
    const db = this.getInstance();
    
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO financial_data (
        ticker, data_source, raw_response, parsed_data,
        market_cap, price, pe_ratio, pb_ratio, debt_to_equity,
        dividend_yield, price_to_sales, ev_to_ebitda,
        revenue_growth, earnings_growth, beta, peg_ratio,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    const result = stmt.run(
      ticker.toUpperCase(),
      dataSource,
      JSON.stringify(rawResponse),
      JSON.stringify(parsedData),
      parsedData.marketCap,
      parsedData.price,
      parsedData.peRatio,
      parsedData.pbRatio,
      parsedData.debtToEquity,
      parsedData.dividendYield,
      parsedData.priceToSales,
      parsedData.evToEbitda,
      parsedData.revenueGrowth,
      parsedData.earningsGrowth,
      parsedData.beta,
      parsedData.pegRatio
    );

    console.log(`Stored financial data for ${ticker} from ${dataSource} (ID: ${result.lastInsertRowid})`);
    return Number(result.lastInsertRowid);
  }

  static getStoredFinancialData(ticker: string, dataSource?: string): StoredFinancialData | null {
    const db = this.getInstance();
    
    let query = `
      SELECT * FROM financial_data 
      WHERE ticker = ?
    `;
    const params: any[] = [ticker.toUpperCase()];

    if (dataSource) {
      query += ` AND data_source = ?`;
      params.push(dataSource);
    }

    query += ` ORDER BY updated_at DESC LIMIT 1`;

    const stmt = db.prepare(query);
    const row = stmt.get(...params) as any;

    if (!row) return null;

    return {
      id: row.id,
      ticker: row.ticker,
      dataSource: row.data_source,
      rawResponse: row.raw_response,
      price: row.price,
      marketCap: row.market_cap,
      peRatio: row.pe_ratio,
      pbRatio: row.pb_ratio,
      debtToEquity: row.debt_to_equity,
      dividendYield: row.dividend_yield,
      priceToSales: row.price_to_sales,
      evToEbitda: row.ev_to_ebitda,
      revenueGrowth: row.revenue_growth,
      earningsGrowth: row.earnings_growth,
      beta: row.beta,
      pegRatio: row.peg_ratio,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  static getAllStoredTickers(): string[] {
    const db = this.getInstance();
    const stmt = db.prepare(`
      SELECT DISTINCT ticker FROM financial_data 
      ORDER BY ticker
    `);
    
    const rows = stmt.all() as { ticker: string }[];
    return rows.map(row => row.ticker);
  }

  // Agent Analysis Operations
  static async storeAgentAnalysis(analysis: Omit<AgentAnalysisRecord, 'id' | 'createdAt'>): Promise<number> {
    const db = this.getInstance();
    
    const stmt = db.prepare(`
      INSERT INTO agent_analyses (
        ticker, agent_type, analysis_mode, score, reasoning,
        confidence, metrics, financial_data_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      analysis.ticker.toUpperCase(),
      analysis.agentType,
      analysis.analysisMode,
      analysis.score,
      analysis.reasoning,
      analysis.confidence,
      JSON.stringify(analysis.metrics),
      analysis.financialDataId || null
    );

    console.log(`Stored ${analysis.agentType} analysis for ${analysis.ticker} (ID: ${result.lastInsertRowid})`);
    return Number(result.lastInsertRowid);
  }

  static getAgentAnalyses(ticker: string, agentType?: string): AgentAnalysisRecord[] {
    const db = this.getInstance();
    
    let query = `
      SELECT * FROM agent_analyses 
      WHERE ticker = ?
    `;
    const params: any[] = [ticker.toUpperCase()];

    if (agentType) {
      query += ` AND agent_type = ?`;
      params.push(agentType);
    }

    query += ` ORDER BY created_at DESC`;

    const stmt = db.prepare(query);
    const rows = stmt.all(...params) as any[];

    return rows.map(row => ({
      id: row.id,
      ticker: row.ticker,
      agentType: row.agent_type,
      analysisMode: row.analysis_mode,
      score: row.score,
      reasoning: row.reasoning,
      confidence: row.confidence,
      metrics: JSON.parse(row.metrics),
      financialDataId: row.financial_data_id,
      createdAt: row.created_at
    }));
  }

  // API Call Tracking
  static async logApiCall(call: Omit<ApiCallRecord, 'id' | 'createdAt'>): Promise<number> {
    const db = this.getInstance();
    
    const stmt = db.prepare(`
      INSERT INTO api_calls (
        service_name, endpoint, ticker, request_data,
        response_status, response_size, cost_estimate, duration_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      call.serviceName,
      call.endpoint,
      call.ticker?.toUpperCase() || null,
      call.requestData ? JSON.stringify(call.requestData) : null,
      call.responseStatus,
      call.responseSize || null,
      call.costEstimate || null,
      call.durationMs || null
    );

    return Number(result.lastInsertRowid);
  }

  static getApiCallStats(serviceName?: string, days?: number): any {
    const db = this.getInstance();
    
    let query = `
      SELECT 
        service_name,
        COUNT(*) as total_calls,
        SUM(COALESCE(cost_estimate, 0)) as total_cost,
        AVG(duration_ms) as avg_duration_ms,
        COUNT(DISTINCT ticker) as unique_tickers
      FROM api_calls
    `;
    
    const params: any[] = [];
    const conditions: string[] = [];

    if (serviceName) {
      conditions.push('service_name = ?');
      params.push(serviceName);
    }

    if (days) {
      conditions.push(`created_at >= datetime('now', '-${days} days')`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` GROUP BY service_name ORDER BY total_calls DESC`;

    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  // Data Source Configuration
  static getDataSourceConfig(name: string): any {
    const db = this.getInstance();
    const stmt = db.prepare(`
      SELECT * FROM data_sources WHERE name = ? AND enabled = true
    `);
    
    const row = stmt.get(name) as any;
    if (!row) return null;

    return {
      name: row.name,
      enabled: row.enabled,
      priority: row.priority,
      apiKeyRequired: row.api_key_required,
      rateLimitPerMinute: row.rate_limit_per_minute,
      costPerCall: row.cost_per_call,
      config: row.config ? JSON.parse(row.config) : {}
    };
  }

  static getAllEnabledDataSources(): any[] {
    const db = this.getInstance();
    const stmt = db.prepare(`
      SELECT * FROM data_sources 
      WHERE enabled = true 
      ORDER BY priority ASC
    `);
    
    const rows = stmt.all() as any[];
    return rows.map(row => ({
      name: row.name,
      enabled: row.enabled,
      priority: row.priority,
      apiKeyRequired: row.api_key_required,
      rateLimitPerMinute: row.rate_limit_per_minute,
      costPerCall: row.cost_per_call,
      config: row.config ? JSON.parse(row.config) : {}
    }));
  }

  // Utility methods
  static close(): void {
    if (this.instance) {
      this.instance.close();
      this.instance = null;
      console.log('Database connection closed');
    }
  }

  static getStats(): any {
    const db = this.getInstance();
    
    const financialDataCount = db.prepare('SELECT COUNT(*) as count FROM financial_data').get() as { count: number };
    const analysesCount = db.prepare('SELECT COUNT(*) as count FROM agent_analyses').get() as { count: number };
    const apiCallsCount = db.prepare('SELECT COUNT(*) as count FROM api_calls').get() as { count: number };
    const uniqueTickers = db.prepare('SELECT COUNT(DISTINCT ticker) as count FROM financial_data').get() as { count: number };

    return {
      financialDataRecords: financialDataCount.count,
      agentAnalyses: analysesCount.count,
      apiCalls: apiCallsCount.count,
      uniqueTickers: uniqueTickers.count,
      databasePath: this.dbPath
    };
  }
}

// Export types
export * from '@/types';
