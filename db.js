// In db.js
const { Pool } = require("pg");

// The secret connection string you copied earlier
const connectionString =
  "postgresql://postgres:oPkiJLl5SoIsJF425bVY@containers-us-west-100.railway.app:6616/railway";

const pool = new Pool({
  connectionString,
});

module.exports = pool;
