import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {compareOffers,renderReadme,redeemCell,offerGroup,offerFee} from "./generate-readme.mjs";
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

test("offer groups and promo fees avoid implying free total cost",()=>{
 assert.equal(offerGroup({eligibility_type:"account",partner:"Google",offer_price:0}),"direct");
 assert.equal(offerGroup({eligibility_type:"account",partner:"Itaú",offer_price:0}),"partners");
 assert.equal(offerGroup({eligibility_type:"device",offer_price:0}),"devices");
 assert.equal(offerGroup({eligibility_type:"student",offer_type:"discount"}),"discounts");
 assert.equal(offerGroup({eligibility_type:"student",offer_price:0}),"education");
 assert.equal(offerFee({offer_price:0}),"No AI fee");
 assert.equal(offerFee({offer_price:null}),"Price varies / unknown");
 assert.equal(offerFee({offer_price:2420,currency:"JPY"}),"JPY 2420 (promo)");
});
test("directory highlights newest offers and only confirmed imminent deadlines",()=>{
 const example={id:"a",title:"Example",partner:"Google",plan:"Pro",status:"active",eligibility_type:"account",offer_price:0,source_url:"https://example.org",added_at:"2026-12-14"};
 const md=renderReadme({as_of:"2026-12-14",offers:[{...example,title:"Confirmed",redeem_before:"2026-12-21"},{...example,id:"b",title:"Reported",reported_deadline:"2026-12-15"},{...example,id:"c",title:"Later",redeem_before:"2026-12-22"},{...example,id:"d",title:"Expired",status:"expired",redeem_before:"2026-12-15"}]});
 const soon=md.split("## Ending soon\n")[1].split("## Browse offers")[0];
 assert.match(soon,/Confirmed/);
 assert.doesNotMatch(soon,/Reported|Later|Expired/);
 assert.match(md,/## Latest additions/);
 assert.match(md,/### Google account offers/);
});
