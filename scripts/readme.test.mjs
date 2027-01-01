import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {compareOffers,renderReadme,redeemCell,offerFee,marketCell,requirementCell} from "./generate-readme.mjs";
const catalog=JSON.parse(await readFile(new URL("../data/offers.json",import.meta.url),"utf8"));
const sample={id:"a",title:"Alpha",status:"active",added_at:"2026-12-03",plan:"Pro",duration_months:3};
test("README ordering uses status, added date, plan, duration, title, ID",()=>{
 for(const [first,second] of [
 [{status:"expiring_soon"},{status:"active",added_at:"2026-12-08"}],
 [{status:"active"},{status:"redeem_only"}],
 [{status:"redeem_only"},{status:"invitation_only"}],
 [{added_at:"2026-12-08",plan:"Plus"},{added_at:"2026-12-03",plan:"Ultra"}],
 [{plan:"Ultra"},{plan:"Pro",duration_months:12}],
 [{plan:"Pro / Plus"},{plan:"Plus"}],
 [{duration_months:12},{duration_months:3}],
 [{duration_months:3},{duration_months:null}],
 [{title:"Alpha"},{title:"Beta"}],
 [{id:"a"},{id:"b"}]
 ]) assert.ok(compareOffers({...sample,...first},{...sample,...second})<0);
});
test("every offer has a valid historical added date",()=>{
 for(const o of catalog.offers){assert.match(o.added_at,/^\d{4}-\d{2}-\d{2}$/);assert.equal(new Date(o.added_at+"T00:00:00Z").toISOString().slice(0,10),o.added_at);assert.ok(o.added_at<=catalog.as_of);}
});
test("README is reproducible, complete and independent of JSON record order",async()=>{
 const expected=renderReadme(catalog);
 assert.equal(expected,await readFile(new URL("../README.md",import.meta.url),"utf8"));
 assert.equal(expected,renderReadme({...catalog,offers:[...catalog.offers].reverse()}));
 assert.equal(expected.split("\n").filter(line=>line.startsWith("| [")).length,catalog.offers.length);
});

test("compact table preserves sources and safe claim links",()=>{
 const o={status:"active",source_url:"https://one.google.com/offer/terms-and-conditions/example",redeem_url:null,redemption_method:null};
 assert.equal(redeemCell(o),"—");
 assert.equal(redeemCell({...o,redemption_method:"MyASUS app"}),"App");
 assert.equal(redeemCell({...o,redemption_method:"Link sent by email"}),"Email");
 assert.equal(redeemCell({...o,redeem_url:"https://one.google.com/ai-student"}),"[Redeem](https://one.google.com/ai-student)");
 for(const status of ["expired","closed","unverified"])assert.equal(redeemCell({...o,status,redeem_url:"https://one.google.com/ai-student"}),"—");
 const md=renderReadme(catalog);
 const lines=md.split("\n").filter(l=>l.startsWith("| ["));
 assert.equal(lines.length,catalog.offers.length);
 assert.ok(lines.every(l=>l.replaceAll("\\|","").split("|").length===7));
 for(const o of catalog.offers){assert.ok(md.includes("]("+o.source_url+")"));assert.ok(md.includes("**"+o.title+"**"));if(o.redemption_method)assert.ok(md.includes(o.redemption_method));}
 assert.ok(md.includes("<summary>Eligibility & claim instructions"));
 assert.ok(md.includes("<summary>Candidates requiring verification"));
 assert.ok(md.includes("<summary>Historical and closed offers"));
});

test("compact cells distinguish unknown prices and partial markets",()=>{
 assert.equal(offerFee({offer_price:0}),"0");
 assert.equal(offerFee({offer_price:null}),"—");
 assert.equal(offerFee({offer_price:2420,currency:"JPY"}),"JPY 2420");
 assert.equal(marketCell({countries:["VN","US","JP"],countries_complete:false}),"VN, US +1*");
 assert.equal(marketCell({countries:["JP"],countries_complete:true}),"JP");
 assert.equal(marketCell({countries:null}),"—");
 assert.equal(requirementCell({eligibility_type:"device",purchase_required:true}),"Device");
 assert.equal(requirementCell({eligibility_type:"student"}),"Student");
});
test("all published offers are visible in a single plain Markdown table",()=>{
 const md=renderReadme(catalog);
 const current=md.split("## Current published offers")[1].split("## Verification & archive")[0];
 assert.equal(current.split("\n").filter(l=>l.startsWith("| [")).length,catalog.offers.filter(o=>["expiring_soon","active","redeem_only","invitation_only"].includes(o.status)).length);
 assert.equal(current.split("\n").filter(l=>l.startsWith("| Offer |")).length,1);
 assert.doesNotMatch(current,/<details>|<br>|<sub>/);
 assert.doesNotMatch(md,/## Latest additions|## Browse offers/);
});

test("fee guidance precedes rows and restricted offers stay labeled",()=>{
 const md=renderReadme(catalog);
 assert.ok(md.indexOf("**No AI fee**")>=0 && md.indexOf("**No AI fee**")<md.indexOf("| Offer |"));
 for(const [status,label] of [["invitation_only","Eligible only"],["redeem_only","Redeem only"]]){
  const row=renderReadme({...catalog,offers:[{...sample,status}]}).split("\n").find(l=>l.startsWith("| ["));
  assert.ok(row.includes(label));
 }
 assert.equal(redeemCell({redemption_method:"Follow the KT registration SMS"}),"SMS");
 assert.equal(redeemCell({redemption_method:"Apply for course"}),"Course");
});

test("confirmed December 2026 expiry rows remain archived with sources and no active claim",()=>{
 const md=renderReadme(catalog);
 const current=md.split("## Current published offers")[1].split("## Verification & archive")[0];
 const archived=md.split("<summary>Historical and closed offers")[1].split("</details>")[0];
 for(const id of ["lennys","momo-google-play-first-payment-dec2026","momo-google-play-returning-payment-dec2026"]){
  const o=catalog.offers.find(o=>o.id===id);
  assert.ok(o,id);
  assert.equal(o.status,"expired");
  assert.equal(o.redeem_url,null);
  assert.equal(redeemCell(o),"—");
  assert.ok(!current.includes(o.title),id);
  const row=archived.split("\n").find(line=>line.includes(o.title));
  assert.ok(row?.includes("**Expired**") && row.includes(o.source_url) && row.endsWith(" · — |"),id);
 }
 assert.doesNotMatch(md,/\[Redeem(?: \/ check eligibility)?\]\(https:\/\/www\.lennysproductpass\.com\//);
});
