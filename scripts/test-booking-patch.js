#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { SignJWT } = require("jose");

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
  loadEnvFile(path.join(process.cwd(), ".env.local"));
  loadEnvFile(path.join(process.cwd(), ".env"));

  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  const token = await new SignJWT({
    id: 1,
    email: "dilshantharindu0612@gmail.com",
    role: "customer",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("2h")
    .sign(secret);

  const body = {
    contact_name: "Tharindu Dilshan",
    contact_phone: "0704608282",
    contact_email: "dilshantharindu0612@gmail.com",
    event_location: "299/2, new road, sitinamaluwa, beliatta",
    event_city: "Beliatta",
    event_province: "southern",
    event_notes: "updated via patch test",
  };

  const res = await fetch("http://127.0.0.1:3000/api/bookings/5", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: `vk_customer_session=${token}`,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  console.log(res.status, text.slice(0, 500));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
