/**
 * Test PostgreSQL Connection
 * Quick script to verify database connectivity
 */

import dotenv from 'dotenv';
import { PostgresConnection } from './src/database/PostgresConnection';
import { DatabaseConfig } from './src/database/types';

dotenv.config();

async function testConnection() {
  console.log('🔍 Testing PostgreSQL connection...\n');
  
  const config: DatabaseConfig = {
    type: 'postgres',
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432'),
    database: process.env.POSTGRES_DATABASE || 'energise',
    username: process.env.POSTGRES_USERNAME || 'default',
    password: process.env.POSTGRES_PASSWORD || 'secret',
    schema: process.env.POSTGRES_SCHEMA || 'public',
    poolSize: parseInt(process.env.POSTGRES_POOL_SIZE || '10'),
  };

  console.log('📋 Configuration:');
  console.log(`   Host: ${config.host}`);
  console.log(`   Port: ${config.port}`);
  console.log(`   Database: ${config.database}`);
  console.log(`   Username: ${config.username}`);
  console.log(`   Schema: ${config.schema}`);
  console.log(`   Password: ${'*'.repeat(config.password.length)}\n`);

  const connection = new PostgresConnection(config);

  try {
    console.log('🔌 Attempting to connect...');
    await connection.connect();
    console.log('✅ Connection successful!\n');

    console.log('📊 Fetching tables...');
    const tables = await connection.getTables();
    console.log(`✅ Found ${tables.length} tables:\n`);
    
    if (tables.length > 0) {
      tables.forEach((table, index) => {
        console.log(`   ${index + 1}. ${table.name} (${table.schema})`);
      });
      
      // Get schema for first table
      if (tables.length > 0) {
        console.log(`\n📋 Schema for table "${tables[0].name}":`);
        const schema = await connection.getTableSchema(tables[0].name);
        schema.forEach(col => {
          console.log(`   - ${col.name}: ${col.type}${col.nullable ? ' (nullable)' : ''}`);
        });
      }
    } else {
      console.log('   No tables found in the database.');
    }

    await connection.disconnect();
    console.log('\n✅ Test completed successfully!');
    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Connection failed!');
    console.error(`   Error: ${error.message}`);
    
    if (error.code) {
      console.error(`   Code: ${error.code}`);
    }
    
    console.error('\n💡 Troubleshooting tips:');
    console.error('   1. Check if PostgreSQL is running');
    console.error('   2. Verify host and port are correct');
    console.error('   3. Confirm database exists');
    console.error('   4. Check username and password');
    console.error('   5. Ensure user has access to the database');
    
    process.exit(1);
  }
}

testConnection();
