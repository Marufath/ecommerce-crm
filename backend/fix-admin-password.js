// One-time script to fix the admin account's password hash on Aiven.
// Run from the backend folder with: node fix-admin-password.js

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function main() {
  const ssl = process.env.DB_SSL_CA_PATH
    ? { ca: fs.readFileSync(path.resolve(process.env.DB_SSL_CA_PATH)), rejectUnauthorized: true }
    : undefined;

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl,
  });

  const newHash = await bcrypt.hash('Admin123!', 10);
  const [result] = await connection.execute(
    'UPDATE users SET password_hash = ? WHERE email = ?',
    [newHash, 'admin@shop.com']
  );

  console.log(`Rows updated: ${result.affectedRows}`);
  console.log('Admin password reset to: Admin123!');
  await connection.end();
}

main().catch((err) => {
  console.error('Fix failed:', err.message);
  process.exit(1);
});
