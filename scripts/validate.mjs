import { readFile } from "node:fs/promises";
const { offers, as_of } = JSON.parse(await readFile(new URL("../data/offers.json", import.meta.url), "utf8"));
const errors = [];
const ids = new Set();
const statuses = new Set(["active","expiring_soon","invitation_only","redeem_only","unverified","closed","expired"]);
if (!Array.isArray(offers) || !offers.length) throw Error("Empty catalog");
if (!/^\d{4}-\d{2}-\d{2}$/.test(as_of)) errors.push("Invalid catalog date");
for (const o of offers) {
 if (!o.id || ids.has(o.id)) errors.push("Duplicate/missing ID: "+o.id);
 ids.add(o.id);
 if (!o.title || !o.partner || !o.plan || !statuses.has(o.status)) errors.push("Invalid metadata: "+o.id);
 for (const key of ["source_url","redeem_url"]) {
  if (key==="redeem_url" && !o[key]) continue;
  try { if (new URL(o[key]).protocol!=="https:") throw Error(); } catch { errors.push("Invalid "+key+": "+o.id); }
 }
 if (o.duration_months!==null && (!Number.isInteger(o.duration_months)||o.duration_months<=0)) errors.push("Invalid duration: "+o.id);
 if (o.countries!==null && (!Array.isArray(o.countries)||o.countries.some(c=>!(/^[A-Z]{2}$/.test(c))))) errors.push("Invalid countries: "+o.id);
 if (o.offer_price!==null && (typeof o.offer_price!=="number"||o.offer_price<0)) errors.push("Invalid price: "+o.id);
 for (const key of ["starts_at","ends_at","redeem_before","reported_deadline","last_verified_at"]) {
  if (o[key]!=null && !/^\d{4}-\d{2}-\d{2}$/.test(o[key])) errors.push("Invalid "+key+": "+o.id);
 }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Validated "+offers.length+" unique offer records.");
