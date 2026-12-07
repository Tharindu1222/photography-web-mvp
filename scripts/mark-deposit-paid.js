#!/usr/bin/env node
/**
 * Usage: node scripts/mark-deposit-paid.js <bookingId>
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

async function main() {
  const bookingId = Number(process.argv[2]);
  if (!Number.isInteger(bookingId) || bookingId < 1) {
    throw new Error("Pass booking id: node scripts/mark-deposit-paid.js 5");
  }

  loadEnvFile(path.join(process.cwd(), ".env.local"));
  loadEnvFile(path.join(process.cwd(), ".env"));
  const c = await mysql.createConnection({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    database: process.env.MYSQL_DATABASE || "velvet_keepsake",
    dateStrings: true,
  });

  const [bookings] = await c.query(
    "SELECT id, event_date, status FROM bookings WHERE id = ? LIMIT 1",
    [bookingId]
  );
  const booking = bookings[0];
  if (!booking) throw new Error("Booking not found");

  const [pays] = await c.query(
    "SELECT id FROM payments WHERE booking_id = ? ORDER BY id DESC LIMIT 1",
    [bookingId]
  );
  if (pays[0]) {
    await c.query("UPDATE payments SET status = 'success' WHERE id = ?", [
      pays[0].id,
    ]);
  }

  await c.query(
    "UPDATE bookings SET status = 'deposit_paid' WHERE id = ? AND status IN ('pending_payment', 'deposit_paid')",
    [bookingId]
  );
  await c.query(
    "UPDATE bookings SET status = 'cancelled' WHERE event_date = ? AND status = 'pending_payment' AND id <> ?",
    [booking.event_date, bookingId]
  );

  const [again] = await c.query(
    "SELECT id, status, deposit_amount, total_amount, event_date FROM bookings WHERE id = ?",
    [bookingId]
  );
  console.log(again[0]);
  await c.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
