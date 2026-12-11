#!/usr/bin/env node
// Create a reimbursement invoice link (e.g. food costs a bandmate paid for)
// on the deployed server, using the sync token the local app already saved.
//
//   node scripts/expense-link.mjs --title "Food - Ottawa/Montreal run" --date 2026-09-14 \
//     --item "Sep 4|Chick-fil-A, Toronto|16.15" \
//     --item "Sep 14|Subway, Ottawa|14.28"
//
// Prints the share link (amount locked to the item total). Add --dry-run to
// preview the payload without creating anything.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const args = process.argv.slice(2);
const items = [];
let title = "Food reimbursement";
let date = new Date().toISOString().slice(0, 10);
let venue;
let dryRun = false;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--item") items.push(args[++i]);
  else if (a === "--title") title = args[++i];
  else if (a === "--date") date = args[++i];
  else if (a === "--venue") venue = args[++i];
  else if (a === "--dry-run") dryRun = true;
  else {
    console.error(`Unknown argument: ${a}`);
    process.exit(1);
  }
}
if (!items.length) {
  console.error('Add at least one --item "Date|Vendor|Amount"');
  process.exit(1);
}

const parsed = items.map((raw) => {
  const [d, vendor, amt] = raw.split("|").map((s) => s?.trim());
  const amount = Number(String(amt ?? "").replace(/[$,]/g, ""));
  if (!d || !vendor || !Number.isFinite(amount) || amount <= 0) {
    console.error(`Bad --item "${raw}" (want "Date|Vendor|Amount")`);
    process.exit(1);
  }
  return { d, vendor, amount };
});
const cents = parsed.reduce((s, it) => s + Math.round(it.amount * 100), 0);
const total = cents / 100;

const lines = parsed.map((it) => `${it.d} - ${it.vendor} - $${it.amount.toFixed(2)}`);
const paymentDescription = `Reimbursement:\n${lines.join("\n")}\nTotal: $${total.toFixed(2)}`;
if (paymentDescription.length > 500) {
  console.error("Too many items for one link (description is capped at 500 chars). Split it.");
  process.exit(1);
}

// Payee (you) comes from .env.local, same values that prefill the admin form.
const env = {};
const envPath = path.join(root, ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].trim().replace(/^"(.*)"$/, "$1").replace(/\\n/g, "\n");
  }
}
const settings = JSON.parse(fs.readFileSync(path.join(root, "data/local-settings.json"), "utf8"));
const remoteUrl = process.env.REMOTE_SYNC_URL || settings.remoteUrl || env.REMOTE_SYNC_URL;
const remoteToken = process.env.REMOTE_SYNC_TOKEN || settings.remoteToken || env.REMOTE_SYNC_TOKEN;
if (!remoteUrl || !remoteToken) {
  console.error("No server URL / sync token. Connect the local app first.");
  process.exit(1);
}

const body = {
  payeeName: env.BUSINESS_NAME,
  payeeContact: env.BUSINESS_CONTACT || undefined,
  payeeEmail: env.BUSINESS_EMAIL,
  payeeAddress: env.BUSINESS_ADDRESS || undefined,
  payeePhone: env.BUSINESS_PHONE || undefined,
  eventName: title,
  eventDate: date,
  venue,
  paymentDescription,
  amountLocked: true,
  defaultAmount: total,
};

if (dryRun) {
  console.log(JSON.stringify(body, null, 2));
  process.exit(0);
}

const res = await fetch(`${remoteUrl.replace(/\/$/, "")}/api/sync/links`, {
  method: "POST",
  headers: { Authorization: `Bearer ${remoteToken}`, "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const json = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(`Server said ${res.status}:`, JSON.stringify(json));
  process.exit(1);
}
console.log(`Total: $${total.toFixed(2)}`);
console.log(json.url);
