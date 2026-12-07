#!/usr/bin/env node
/**
 * Adds bookings.status value `completed` and seeds shoot_completed email template.
 * Usage: node scripts/migrate-booking-completed.js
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

  const dbName = process.env.MYSQL_DATABASE || "velvet_keepsake";
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    database: dbName,
    multipleStatements: true,
  });

  await connection.query(`
    ALTER TABLE bookings
    MODIFY status ENUM(
      'pending_payment',
      'deposit_paid',
      'confirmed',
      'completed',
      'declined',
      'cancelled'
    ) NOT NULL DEFAULT 'pending_payment'
  `);

  await connection.query(
    `INSERT INTO email_templates (template_key, subject, body_html) VALUES
     ('shoot_completed', 'Your shoot is complete',
      '<p>Hi {{name}},</p><p>Your {{packageName}} shoot on {{eventDate}} (booking #{{bookingId}}) is marked complete.</p><p>{{paymentNote}}</p><p><a href="{{accountUrl}}">View booking</a></p>')
     ON DUPLICATE KEY UPDATE template_key = template_key`
  );

  await connection.end();
  console.log("migrate-booking-completed applied to", dbName);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { main };
