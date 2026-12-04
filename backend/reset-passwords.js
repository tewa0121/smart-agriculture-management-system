require("dotenv").config();
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

const ACCOUNTS = [
  { email: "admin@smartagriculture.com", password: "Admin@123", name: "System Administrator", role: "admin" },
  { email: "farmer@smartagriculture.com", password: "Farmer@123", name: "Abebe Farmer", role: "farmer" },
];

(async () => {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  console.log("Connected to", process.env.DB_NAME, "on port", process.env.DB_PORT);

  const [before] = await db.query("SELECT id, email, role, is_active FROM users");
  console.table(before);

  for (const a of ACCOUNTS) {
    const hash = await bcrypt.hash(a.password, 10);
    const [r] = await db.query(
      "UPDATE users SET password = ?, is_active = 1 WHERE email = ?",
      [hash, a.email]
    );
    if (!r.affectedRows) {
      await db.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [a.name, a.email, hash, a.role]
      );
      console.log("Account created:", a.email);
    } else {
      console.log("Password reset:", a.email);
    }
  }

  await db.end();
})().catch((e) => { console.error("Error:", e.message); process.exit(1); });
