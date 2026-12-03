import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {deadlineFor,compareDeadline,inScope} from "../src/app/directory-logic.ts";
const catalog=JSON.parse(await readFile(new URL("../data/offers.json",import.meta.url),"utf8")).offers;
test("deadline sort uses the displayed reported fallback and puts unknown last",()=>{
 const reported={redeem_before:null,reported_deadline:"2026-12-31"};
 const confirmed={redeem_before:"2027-03-01",reported_deadline:null};
 const unknown={redeem_before:null,reported_deadline:null};
 assert.equal(deadlineFor(reported),"2026-12-31");
 assert.deepEqual([unknown,confirmed,reported].sort(compareDeadline),[reported,confirmed,unknown]);
 assert.equal(deadlineFor({redeem_before:"2027-04-01",reported_deadline:"2026-01-01"}),"2027-04-01");
 const sorted=[...catalog].sort(compareDeadline);
 assert.ok(sorted.every((o,i)=>i===0||compareDeadline(sorted[i-1],o)<=0));
});
test("status options are compatible with each tab",()=>{
 for(const s of ["active","expiring_soon","invitation_only","redeem_only","unverified","closed","expired"]){
  assert.equal(["live","pending","archive"].filter(scope=>inScope(s,scope)).length,1);
  assert.equal(inScope(s,"all"),true);
 }
 assert.equal(inScope("closed","live"),false);
 assert.equal(inScope("active","archive"),false);
});
