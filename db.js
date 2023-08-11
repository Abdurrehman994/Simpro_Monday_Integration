// In db.js
const mysql = require("mysql2/promise");

async function getConnection() {
  const pool = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
  });
  return pool;
}
// pool.connect((err) => {
//   if (err) throw err.message;
//   console.log("Connected to MySQL Server!");
// });

module.exports = getConnection;
