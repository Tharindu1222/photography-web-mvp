#!/usr/bin/env node
/**
 * Applies scripts/migrate-booking.sql using MYSQL_* from .env.local / .env
 * Usage: node scripts/migrate-booking.js
 */
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const text = fs.readFileSync(filePath, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith("'") && value.endsWith("'")) ||
      (value.startsWith('"') && value.endsWith('"'))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));
  loadEnvFile(path.join(process.cwd(), ".env"));

  const sqlPath = path.join(__dirname, "migrate-booking.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");
  const dbName = process.env.MYSQL_DATABASE || "velvet_keepsake";

  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    database: dbName,
    multipleStatements: true,
  });

  await connection.query(sql);
  await connection.end();
  console.log("migrate-booking.sql applied to", dbName);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
