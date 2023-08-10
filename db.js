// In db.js
const mysql = require("mysql");

const pool = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
// pool.connect((err) => {
//   if (err) throw err;
//   console.log("Connected to MySQL Server!");
// });

module.exports = pool;
