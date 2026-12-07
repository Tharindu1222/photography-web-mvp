#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * One-command production start for a fresh machine:  npm install && npm start
 *
 *   1. loads .env.local / .env
 *   2. checks the required settings are present
 *   3. waits for MySQL, then creates the database + tables (idempotent)
 *   4. seeds starter content (only into empty tables, idempotent)
 *   5. builds the site if there is no build yet, or the sources are newer than it
 *   6. starts `next start`
 *
 * Safe to run every time. Set SKIP_DB_BOOTSTRAP=1 to skip steps 3-4.
 */
const fs = require("fs");
const path = require("path");
const net = require("net");
const { spawn, spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
process.chdir(root);

const { loadEnvFile, main: setupDb } = require("./setup-db");
const { main: migrateProposalGaps } = require("./migrate-proposal-gaps");
const { main: migrateBookingCompleted } = require("./migrate-booking-completed");
const { main: seedContent } = require("./seed-content");

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");

function fail(message) {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

function checkEnv() {
  const envFiles = [".env.local", ".env"].filter((f) => fs.existsSync(path.join(root, f)));
  const required = ["JWT_SECRET", "MYSQL_HOST", "MYSQL_USER", "MYSQL_DATABASE"];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    fail(
      `Missing settings: ${missing.join(", ")}.\n` +
        (envFiles.length
          ? `Add them to ${envFiles.join(" or ")} (see .env.example).`
          : "No .env file found. Copy .env.example to .env and fill it in.")
    );
  }
  const jwtSecret = process.env.JWT_SECRET || "";
  if (jwtSecret.length < 32) {
    fail("JWT_SECRET must be at least 32 characters. See .env.example.");
  }
}

function waitForPort(host, port, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const socket = net.connect({ host, port });
      socket.setTimeout(2000);
      const retry = () => {
        socket.destroy();
        if (Date.now() > deadline) {
          reject(new Error(`MySQL is not reachable at ${host}:${port}. Install/start MySQL and check MYSQL_HOST / MYSQL_PORT.`));
        } else {
          setTimeout(attempt, 1500);
        }
      };
      socket.once("connect", () => {
        socket.destroy();
        resolve();
      });
      socket.once("timeout", retry);
      socket.once("error", retry);
    };
    attempt();
  });
}

function newestMtime(target) {
  let newest = 0;
  const stat = fs.statSync(target, { throwIfNoEntry: false });
  if (!stat) return 0;
  if (!stat.isDirectory()) return stat.mtimeMs;
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    newest = Math.max(newest, newestMtime(path.join(target, entry.name)));
  }
  return newest;
}

function needsBuild() {
  const buildId = path.join(root, ".next", "BUILD_ID");
  const built = fs.statSync(buildId, { throwIfNoEntry: false });
  if (!built) return "no build found";
  const sources = ["app", "components", "lib", "public", "package.json", "next.config.ts", "next.config.js", "next.config.mjs", "proxy.ts"];
  const newest = Math.max(...sources.map((s) => newestMtime(path.join(root, s))));
  return newest > built.mtimeMs ? "sources changed since last build" : null;
}

async function main() {
  loadEnvFile(path.join(root, ".env.local"));
  loadEnvFile(path.join(root, ".env"));
  checkEnv();

  if (process.env.SKIP_DB_BOOTSTRAP === "1") {
    console.log("• SKIP_DB_BOOTSTRAP=1, skipping database setup");
  } else {
    const host = process.env.MYSQL_HOST || "127.0.0.1";
    const port = Number(process.env.MYSQL_PORT || 3306);
    console.log(`• Waiting for MySQL at ${host}:${port} ...`);
    await waitForPort(host, port, 30000);
    await setupDb();
    await migrateProposalGaps();
    await migrateBookingCompleted();
    await seedContent();
  }

  const reason = needsBuild();
  if (reason) {
    console.log(`• Building site (${reason}) ...`);
    const build = spawnSync(process.execPath, [nextBin, "build"], { stdio: "inherit", env: process.env });
    if (build.status !== 0) fail("next build failed");
  } else {
    console.log("• Build is up to date");
  }

  console.log("• Starting server ...");
  const child = spawn(process.execPath, [nextBin, "start", ...process.argv.slice(2)], {
    stdio: "inherit",
    env: process.env,
  });
  for (const sig of ["SIGINT", "SIGTERM"]) {
    process.on(sig, () => child.kill(sig));
  }
  child.on("exit", (code) => process.exit(code ?? 0));
}

main().catch((err) => fail(err.message));
