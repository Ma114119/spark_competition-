const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { Pool } = require('pg');

// Create a direct pool connection for migrations
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'online_shopping',
  user: process.env.DB_USER || 'postgres',
  password: String(process.env.DB_PASSWORD || ''), // Ensure password is always a string
});

const query = async (text, params) => {
  try {
    const res = await pool.query(text, params);
    return res;
  } catch (error) {
    console.error('Query error:', error.message);
    throw error;
  }
};

const runMigrations = async () => {
  try {
    console.log('\n🔄 Starting database migrations...\n');
    console.log('Database Configuration:');
    console.log(`  Host: ${process.env.DB_HOST || 'localhost'}`);
    console.log(`  Port: ${process.env.DB_PORT || 5432}`);
    console.log(`  Database: ${process.env.DB_NAME || 'online_shopping'}`);
    console.log(`  User: ${process.env.DB_USER || 'postgres'}`);
    console.log(`  Password: ${process.env.DB_PASSWORD ? '***SET***' : '❌ NOT SET'}\n`);

    if (!process.env.DB_PASSWORD) {
      console.error('❌ ERROR: DB_PASSWORD is not set in .env file!');
      console.error('Please check your .env file in the backend folder.\n');
      process.exit(1);
    }

    // Test connection first
    try {
      const testResult = await query('SELECT NOW() as time, current_database() as db');
      console.log('✅ Database connection successful!');
      console.log(`   Current time: ${testResult.rows[0].time}`);
      console.log(`   Database: ${testResult.rows[0].db}\n`);
    } catch (connError) {
      console.error('❌ Database connection failed!');
      console.error(`   Error: ${connError.message}\n`);
      console.error('Please check:');
      console.error('   1. PostgreSQL is running');
      console.error('   2. Database "online_shopping" exists');
      console.error('   3. Credentials in .env are correct');
      console.error('   4. Password is: ansi114119\n');
      process.exit(1);
    }

    const migrationsDir = path.join(__dirname);
    const files = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql') && file.match(/^\d+_/))
      .sort();

    if (files.length === 0) {
      console.log('ℹ️  No migration files found.\n');
      await pool.end();
      process.exit(0);
    }

    console.log(`📋 Found ${files.length} migration file(s):\n`);

    for (const file of files) {
      console.log(`📝 Running: ${file}`);
      try {
        const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
        await query(sql);
        console.log(`✅ Completed: ${file}\n`);
      } catch (error) {
        console.error(`❌ Error in ${file}:`);
        console.error(`   ${error.message}`);
        if (error.code) {
          console.error(`   Error code: ${error.code}`);
        }
        console.error('');
        await pool.end();
        throw error;
      }
    }

    // List all created tables
    const tables = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

    console.log('✅ All migrations completed successfully!\n');
    console.log(`📊 Created ${tables.rows.length} table(s):\n`);
    tables.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. ${row.table_name}`);
    });
    console.log('');

    // List sequences
    const sequences = await query(`
      SELECT sequence_name 
      FROM information_schema.sequences 
      WHERE sequence_schema = 'public'
      ORDER BY sequence_name
    `);

    if (sequences.rows.length > 0) {
      console.log(`📊 Created ${sequences.rows.length} sequence(s):\n`);
      sequences.rows.forEach((row, index) => {
        console.log(`   ${index + 1}. ${row.sequence_name}`);
      });
      console.log('');
    }

    console.log('🎉 Database setup complete!\n');
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    if (error.stack) {
      console.error('\nStack trace:');
      console.error(error.stack);
    }
    await pool.end();
    process.exit(1);
  }
};

runMigrations();
