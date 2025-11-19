require('dotenv').config();
const { Client } = require('pg');

async function createDatabase() {
  // Connect to postgres database to create tinylink database
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    database: 'postgres'
  });

  try {
    await client.connect();
    await client.query('CREATE DATABASE tinylink');
    console.log('Database "tinylink" created successfully');
  } catch (error) {
    if (error.code === '42P04') {
      console.log('Database "tinylink" already exists');
    } else {
      console.error('Error creating database:', error.message);
    }
  } finally {
    await client.end();
  }
}

createDatabase();