import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "94.136.188.24", // MySQL is running locally
  user: "saas", // default XAMPP user
  password: "X29S*q[4Aw5u", // XAMPP MySQL has no password by default (unless you set one)
  database: "ema", // replace with your database name
  port: 3306,
  waitForConnections: true,
  connectionLimit: 20, // adjust as needed
  queueLimit: 0,
});
export default pool;
