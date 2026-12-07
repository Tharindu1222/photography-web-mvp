#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Applies scripts/migrate-proposal-gaps.sql and idempotent column additions
 * using MYSQL_* from .env.local / .env.
 */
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

async function addColumnIfMissing(conn, db, table, column, definition) {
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

  const sqlPath = path.join(__dirname, "migrate-proposal-gaps.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");
  const db = process.env.MYSQL_DATABASE || "velvet_keepsake";
  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    database: db,
    multipleStatements: true,
  });

  try {
    await conn.query(sql);

    await addColumnIfMissing(
      conn,
      db,
      "availability_blocks",
      "block_type",
      "`block_type` ENUM('blocked','tentative') NOT NULL DEFAULT 'blocked'"
    );
    await addColumnIfMissing(
      conn,
      db,
      "bookings",
      "discount_id",
      "`discount_id` INT UNSIGNED NULL"
    );
    await addColumnIfMissing(
      conn,
      db,
      "bookings",
      "discount_label",
      "`discount_label` VARCHAR(255) NOT NULL DEFAULT ''"
    );
    await addColumnIfMissing(
      conn,
      db,
      "bookings",
      "discount_amount",
      "`discount_amount` DECIMAL(12,2) NOT NULL DEFAULT 0"
    );
    await addColumnIfMissing(
      conn,
      db,
      "customers",
      "google_sub",
      "`google_sub` VARCHAR(255) NULL UNIQUE"
    );

    await conn.query(
      `INSERT INTO site_settings (setting_key, setting_value) VALUES ('deposit_percent', '30')
       ON DUPLICATE KEY UPDATE setting_key = setting_key`
    );
    await conn.query(
      `INSERT INTO email_templates (template_key, subject, body_html) VALUES
       ('welcome', 'Welcome to Velvet Keepsake', '<p>Hi {{name}},</p><p>Your account is ready.</p>'),
       ('booking_created_customer', 'Booking received', '<p>Hi {{name}},</p><p>Booking #{{bookingId}} for {{eventDate}}.</p>'),
       ('booking_created_admin', 'New booking', '<p>New booking #{{bookingId}} from {{name}}.</p>'),
       ('deposit_received', 'Deposit received', '<p>Deposit received for booking #{{bookingId}}.</p>'),
       ('booking_confirmed', 'Booking confirmed', '<p>Your booking #{{bookingId}} is confirmed.</p>'),
       ('booking_declined', 'Booking update', '<p>Booking #{{bookingId}} was declined.</p>'),
       ('balance_paid', 'Balance paid', '<p>Balance paid for booking #{{bookingId}}.</p>')
       ON DUPLICATE KEY UPDATE template_key = template_key`
    );
  } finally {
    await conn.end();
  }

  console.log("migrate-proposal-gaps.sql applied to", db);
}

module.exports = { main };

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
