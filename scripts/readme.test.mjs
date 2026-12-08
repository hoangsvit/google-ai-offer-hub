import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {compareOffers,renderReadme,redeemCell} from "./generate-readme.mjs";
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
 assert.equal(expected.split("\n").filter(line=>line.startsWith("| ")&&line.includes("[Official source](")).length,catalog.offers.length);
});

test("claim routes never fall back to terms or enable archived and unverified offers",()=>{
 const o={status:"active",source_url:"https://one.google.com/offer/terms-and-conditions/example",redeem_url:null,redemption_method:null};
 assert.equal(redeemCell(o),"No public claim link confirmed");
 assert.equal(redeemCell({...o,redemption_method:"MyASUS"}),"MyASUS");
 assert.match(redeemCell({...o,redeem_url:"https://one.google.com/ai-student"}),/Claim \/ check eligibility/);
 assert.equal(redeemCell({...o,status:"expired",redeem_url:"https://one.google.com/ai-student"}),"Closed / expired");
 assert.equal(redeemCell({...o,status:"unverified",redeem_url:"https://one.google.com/ai-student"}),"No verified claim route");
});
