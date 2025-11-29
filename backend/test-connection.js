require('dotenv').config();
const db = require('./config/database');

async function testConnection() {
  try {
    console.log('\n🔄 Testing database connection...\n');
    console.log('Database Configuration:');
    console.log(`  Host: ${process.env.DB_HOST}`);
    console.log(`  Port: ${process.env.DB_PORT}`);
    console.log(`  Database: ${process.env.DB_NAME}`);
    console.log(`  User: ${process.env.DB_USER}\n`);

    // Test basic connection
    const result = await db.query('SELECT NOW() as current_time, current_database() as database_name');
    console.log('✅ Database connection successful!');
    console.log(`   Current time: ${result.rows[0].current_time}`);
    console.log(`   Database: ${result.rows[0].database_name}\n`);

    // Check if database has tables
    const tables = await db.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    if (tables.rows.length === 0) {
      console.log('ℹ️  No tables found in database.');
      console.log('   Design your database schema manually in pgAdmin first.\n');
    } else {
      console.log(`📊 Found ${tables.rows.length} table(s) in database:\n`);
      tables.rows.forEach((row, index) => {
        console.log(`   ${index + 1}. ${row.table_name}`);
      });
      console.log('');
    }

    console.log('✅ Connection test completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database connection failed!\n');
    console.error(`Error: ${error.message}\n`);
    console.error('Please check:');
    console.error('   1. PostgreSQL is running');
    console.error('   2. Database "online_shopping" exists');
    console.error('   3. Credentials in .env are correct');
    console.error('   4. Database name matches: online_shopping\n');
    process.exit(1);
  }
}

testConnection();

