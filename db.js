import mysql from "mysql2/promise";
const pool = mysql.createPool({
  host: "localhost", // MySQL is running locally
  user: "root", // default XAMPP user
  password: "", // XAMPP MySQL has no password by default (unless you set one)
  database: "ema", // replace with your database name
  waitForConnections: true,
  connectionLimit: 10, // adjust as needed
  queueLimit: 0,
});
export default pool;
