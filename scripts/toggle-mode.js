#!/usr/bin/env node

/**
 * Quick CLI utility to toggle between database and API mode
 * Usage: node scripts/toggle-mode.js [database|api]
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

async function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (error) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function getCurrentConfig() {
  try {
    const response = await makeRequest('GET', '/api/config/toggle');
    if (response.status === 200) {
      return response.data;
    } else {
      console.error('❌ Failed to get current config:', response.data);
      return null;
    }
  } catch (error) {
    console.error('❌ Server not running or unreachable:', error.message);
    return null;
  }
}

async function toggleMode(useDatabaseOnly) {
  try {
    const response = await makeRequest('POST', '/api/config/toggle', { useDatabaseOnly });
    if (response.status === 200) {
      return response.data;
    } else {
      console.error('❌ Failed to toggle mode:', response.data);
      return null;
    }
  } catch (error) {
    console.error('❌ Error toggling mode:', error.message);
    return null;
  }
}

async function main() {
  const arg = process.argv[2];
  
  console.log('🔧 AgentVest Mode Toggle Utility\n');

  // Get current configuration
  const currentConfig = await getCurrentConfig();
  if (!currentConfig) {
    console.log('💡 Make sure your development server is running: npm run dev');
    process.exit(1);
  }

  console.log('📊 Current Configuration:');
  console.log(`   Mode: ${currentConfig.useDatabaseOnly ? '🗄️  Database Only' : '🌐 Live API'}`);
  console.log(`   Data Mode: ${currentConfig.dataMode}`);
  console.log('');

  if (!arg) {
    console.log('🔄 Available commands:');
    console.log('   node scripts/toggle-mode.js database  # Switch to database-only mode');
    console.log('   node scripts/toggle-mode.js api       # Switch to live API mode');
    console.log('   node scripts/toggle-mode.js toggle    # Toggle current mode');
    console.log('   node scripts/toggle-mode.js status    # Show current status');
    return;
  }

  let newMode;
  switch (arg.toLowerCase()) {
    case 'database':
    case 'db':
      newMode = true;
      break;
    case 'api':
    case 'live':
      newMode = false;
      break;
    case 'toggle':
      newMode = !currentConfig.useDatabaseOnly;
      break;
    case 'status':
      console.log('✅ Current status shown above');
      return;
    default:
      console.log('❌ Invalid argument. Use: database, api, toggle, or status');
      return;
  }

  if (newMode === currentConfig.useDatabaseOnly) {
    console.log(`✅ Already in ${newMode ? 'database-only' : 'live API'} mode`);
    return;
  }

  console.log(`🔄 Switching to ${newMode ? 'database-only' : 'live API'} mode...`);
  
  const result = await toggleMode(newMode);
  if (result) {
    console.log('✅ Success!');
    console.log(`   New Mode: ${result.useDatabaseOnly ? '🗄️  Database Only' : '🌐 Live API'}`);
    console.log(`   Data Mode: ${result.dataMode}`);
    console.log('');
    console.log('💡 You can now test your agents with the new data source');
  }
}

if (require.main === module) {
  main().catch(console.error);
}
