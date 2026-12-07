#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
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

async function addColumnIfMissing(conn, table, column, definition) {
  const db = process.env.MYSQL_DATABASE || "velvet_keepsake";
  const [rows] = await conn.query(
    `SELECT COUNT(*) AS c FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [db, table, column]
  );
  if (Number(rows[0].c) > 0) {
    console.log(`- ${table}.${column}: already exists`);
    return;
  }
  await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN ${definition}`);
  console.log(`- ${table}.${column}: added`);
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));
  loadEnvFile(path.join(process.cwd(), ".env"));
  const db = process.env.MYSQL_DATABASE || "velvet_keepsake";
  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    database: db,
  });

  await addColumnIfMissing(
    conn,
    "bookings",
    "contact_name",
    "`contact_name` VARCHAR(255) NOT NULL DEFAULT '' AFTER `event_date`"
  );
  await addColumnIfMissing(
    conn,
    "bookings",
    "contact_phone",
    "`contact_phone` VARCHAR(64) NOT NULL DEFAULT '' AFTER `contact_name`"
  );
  await addColumnIfMissing(
    conn,
    "bookings",
    "contact_email",
    "`contact_email` VARCHAR(255) NOT NULL DEFAULT '' AFTER `contact_phone`"
  );
  await addColumnIfMissing(
    conn,
    "bookings",
    "event_city",
    "`event_city` VARCHAR(128) NOT NULL DEFAULT '' AFTER `event_location`"
  );
  await addColumnIfMissing(
    conn,
    "bookings",
    "event_province",
    "`event_province` VARCHAR(128) NOT NULL DEFAULT '' AFTER `event_city`"
  );

  await conn.end();
  console.log("migrate-booking-contact done");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
