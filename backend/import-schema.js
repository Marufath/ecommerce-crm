// One-time script to import schema.sql into your Aiven MySQL database.
// Run from the backend folder with: node import-schema.js

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function main() {
  const sqlPath = path.resolve(__dirname, 'schema.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  const ssl = process.env.DB_SSL_CA_PATH
    ? { ca: fs.readFileSync(path.resolve(process.env.DB_SSL_CA_PATH)), rejectUnauthorized: true }
    : undefined;

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true, // schema.sql has many statements in one file
    ssl,
  });

  console.log('Connected. Running schema.sql...');
  await connection.query(sql);
  console.log('Done! Tables created and seed data inserted.');
  await connection.end();
}

main().catch((err) => {
  console.error('Import failed:', err.message);
  process.exit(1);
});
