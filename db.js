// In db.js
const mysql = require("mysql2");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  connectionLimit: 10, // Adjust the pool size as needed
  connectTimeout: 15000,
});

function executeQuery(query, params = []) {
  return pool.promise().execute(query, params);
}

module.exports = {
  executeQuery,
};
