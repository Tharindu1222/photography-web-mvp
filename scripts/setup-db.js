#!/usr/bin/env node
/**
 * Applies scripts/schema.sql using MYSQL_* from .env.local / process.env
 * Usage: npm run db:setup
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

  const sqlPath = path.join(__dirname, "schema.sql");
  let sql = fs.readFileSync(sqlPath, "utf8");

  // schema.sql is written for "velvet_keepsake"; honour MYSQL_DATABASE if it differs.
  const dbName = process.env.MYSQL_DATABASE || "velvet_keepsake";
  if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
    throw new Error("MYSQL_DATABASE may only contain letters, digits and underscores");
  }
  sql = sql.replace(/velvet_keepsake/g, dbName);

  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    multipleStatements: true,
  });

  await connection.query(sql);
  await connection.end();
  console.log(`✓ MySQL schema applied (${dbName})`);
}

module.exports = { main, loadEnvFile };

if (require.main === module) {
  main().catch((err) => {
    console.error("MySQL setup failed:", err.message);
    process.exit(1);
  });
}
