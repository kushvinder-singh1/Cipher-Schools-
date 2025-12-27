require('dotenv').config();
const { Pool } = require('pg');

const adminPool = new Pool({
  host: process.env.PG_HOST || 'localhost',
  port: process.env.PG_PORT || 5432,
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD,
  database: 'postgres', // Connect to default database
});

const dbName = process.env.PG_DATABASE || 'sql_sandbox';

console.log('Setting up PostgreSQL database...');
console.log('Database name:', dbName);

adminPool.query(`CREATE DATABASE ${dbName}`, (err, res) => {
  if (err) {
    if (err.code === '42P04') {
      console.log(`✅ Database "${dbName}" already exists`);
    } else {
      console.error('❌ Error creating database:', err.message);
      adminPool.end();
      process.exit(1);
      return;
    }
  } else {
    console.log(`✅ Database "${dbName}" created successfully`);
  }

  adminPool.end();

  const dbPool = new Pool({
    host: process.env.PG_HOST || 'localhost',
    port: process.env.PG_PORT || 5432,
    user: process.env.PG_USER || 'postgres',
    password: process.env.PG_PASSWORD,
    database: dbName,
  });

  console.log('\nRunning setup SQL script...');
  
  const fs = require('fs');
  const path = require('path');
  const setupSQL = fs.readFileSync(path.join(__dirname, 'setup-postgres.sql'), 'utf8');

  dbPool.query(setupSQL, (err, res) => {
    if (err) {
      console.error('❌ Error running setup script:', err.message);
      dbPool.end();
      process.exit(1);
    } else {
      console.log('✅ Setup script executed successfully');
      console.log('✅ PostgreSQL is ready to use!');
      dbPool.end();
      process.exit(0);
    }
  });
});

