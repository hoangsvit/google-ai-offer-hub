import { readFile } from "node:fs/promises";
const { offers, as_of } = JSON.parse(await readFile(new URL("../data/offers.json", import.meta.url), "utf8"));
const errors = [];
const ids = new Set();
const plans = new Set(["Plus","Pro","Ultra","Varies"]);
const eligibility = new Set(["account","student","education","paid membership","device","carrier subscription","paid discount"]);
const validDate = value => {if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+"T00:00:00Z");return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===value;};
const statuses = new Set(["active","expiring_soon","invitation_only","redeem_only","unverified","closed","expired"]);
if (!Array.isArray(offers) || !offers.length) throw Error("Empty catalog");
if (!validDate(as_of)) errors.push("Invalid catalog date");
for (const o of offers) {
 if (!o.id || ids.has(o.id)) errors.push("Duplicate/missing ID: "+o.id);
 ids.add(o.id);
 if (!o.title || !o.partner || !o.plan || !statuses.has(o.status)) errors.push("Invalid metadata: "+o.id);
 const tokens=typeof o.plan==="string"?o.plan.split(/\s*\/\s*/):[];
 if(!tokens.length||tokens.some(x=>!plans.has(x))||new Set(tokens).size!==tokens.length||(tokens.includes("Varies")&&tokens.length!==1)) errors.push("Invalid plan: "+o.id);
 if(o.eligibility_type!==null&&!eligibility.has(o.eligibility_type)) errors.push("Invalid eligibility type: "+o.id);
 if(typeof o.countries_complete!=="boolean") errors.push("Invalid countries_complete: "+o.id);
 if(o.countries_complete===true&&(!Array.isArray(o.countries)||!o.countries.length)) errors.push("Complete country list missing: "+o.id);
 if(o.starts_at&&o.ends_at&&o.ends_at<o.starts_at) errors.push("Campaign ends before start: "+o.id);
 for (const key of ["source_url","redeem_url","redemption_source_url"]) {
  if (key!=="source_url" && !o[key]) continue;
  try { if (new URL(o[key]).protocol!=="https:") throw Error(); } catch { errors.push("Invalid "+key+": "+o.id); }
 }
 if(o.redeem_url && (/\/offer\/(?:terms-and-conditions(?:\/|$)|freetrial(?:[?#]|$)|specialoffer(?:[?#]|$))/.test(o.redeem_url))) errors.push("Terms URL cannot be a redeem URL: "+o.id);
 if (o.duration_months!==null && (!Number.isInteger(o.duration_months)||o.duration_months<=0)) errors.push("Invalid duration: "+o.id);
 if (o.countries!==null && (!Array.isArray(o.countries)||o.countries.some(c=>!(/^[A-Z]{2}$/.test(c))))) errors.push("Invalid countries: "+o.id);
 if (o.offer_price!==null && (typeof o.offer_price!=="number"||o.offer_price<0)) errors.push("Invalid price: "+o.id);
 for (const key of ["starts_at","ends_at","redeem_before","reported_deadline","last_verified_at"]) {
  if (o[key]!=null && !validDate(o[key])) errors.push("Invalid "+key+": "+o.id);
 }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Validated "+offers.length+" unique offer records.");
