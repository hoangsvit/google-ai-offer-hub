import {readFile, writeFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";

export function compareOffers(a,b){
 const statuses=["expiring_soon","active","redeem_only","invitation_only","unverified","closed","expired"];
 const plans=["Ultra","Pro","Plus","Varies"];
 const rank=o=>Math.min(...o.plan.split(/\s*\/\s*/).map(p=>{const i=plans.indexOf(p);return i<0?plans.length:i}));
 const cmp=(x,y)=>x<y?-1:x>y?1:0;
 return statuses.indexOf(a.status)-statuses.indexOf(b.status)||cmp(b.added_at??"",a.added_at??"")||rank(a)-rank(b)||(b.duration_months??0)-(a.duration_months??0)||cmp(a.title.toLowerCase(),b.title.toLowerCase())||cmp(a.id,b.id);
}

export function redeemCell(o){
 if(["closed","expired","unverified"].includes(o.status))return "—";
 if(o.redeem_url)return `[Redeem](${o.redeem_url})`;
 const method=o.redemption_method??"";
 if(!method)return "—";
 if(/e-?mail/i.test(method))return "Email";
 if(/app|gemini|google one offer/i.test(method))return "App";
 if(/device/i.test(method))return "Device";
 if(/course|certificate/i.test(method))return "Course";
 if(/account|subscriber|participant/i.test(method))return "Account";
 return "See details";
}

export function offerGroup(o){
 if(o.offer_type==="discount"||o.eligibility_type==="paid discount"||o.offer_price>0)return "discounts";
 if(o.eligibility_type==="student"||o.eligibility_type==="education")return "education";
 if(o.eligibility_type==="device")return "devices";
 if(o.eligibility_type==="account"&&o.partner==="Google")return "direct";
 return "partners";
}

export function offerFee(o){
 if(o.offer_price===0)return "No AI fee";
 if(o.offer_price==null)return "Price varies / unknown";
 return `${o.currency??""} ${o.offer_price}`.trim()+" (promo)";
}

export function renderReadme(d){
 const published=["expiring_soon","active","redeem_only","invitation_only"];
 const live=d.offers.filter(o=>published.includes(o.status)).sort(compareOffers);
 const pending=d.offers.filter(o=>o.status==="unverified").sort(compareOffers);
 const archive=d.offers.filter(o=>["expired","closed"].includes(o.status)).sort(compareOffers);
 const safe=s=>String(s??"").replace(/\|/g,"\\|").replace(/\r?\n/g," ");
 const title=s=>safe(s).replace(/[\[\]]/g,"\\$&");
 const status={expiring_soon:"Ending soon",active:"Active",redeem_only:"Redeem only",invitation_only:"Eligible only",unverified:"Unverified",closed:"Closed",expired:"Expired"};
 const eligibility={account:"Account",student:"Student",education:"Course / education",device:"Eligible device","paid membership":"Membership","carrier subscription":"Carrier plan","paid discount":"Paid discount"};
 const deadline=o=>o.redeem_before??(o.reported_deadline?o.reported_deadline+"†":"—");
 const benefit=o=>`${safe(o.plan)}${o.duration_months!=null?` · ${o.duration_months}m`:""}`;
 const market=o=>o.countries?.length?o.countries.slice(0,3).join(", ")+(o.countries.length>3?` +${o.countries.length-3}`:"")+(!o.countries_complete?" (partial)":""):"Check market";
 const requirement=o=>`${eligibility[o.eligibility_type]??"Check eligibility"}${o.purchase_required===true?" · purchase / paid plan":""}`;
 const table=list=>list.length?`| Offer / markets | Plan & promo fee | Eligibility / status | Deadline | Claim |\n|---|---|---|---|---|\n`+list.map(o=>`| [${title(o.title)}](${o.source_url})<br><sub>${safe(market(o))}</sub> | ${benefit(o)}<br><sub>${safe(offerFee(o))}</sub> | ${safe(requirement(o))}<br><sub>${status[o.status]}</sub> | ${deadline(o)} | ${redeemCell(o)} |`).join("\n"):"_No offers in this category._";
 const groups=[
 ["direct","Google account offers","Check your signed-in account; public terms do not guarantee an offer."],
 ["education","Students & education","Student verification, qualifying courses or certificates may be required."],
 ["devices","Device bundles","Requires an eligible device; hardware may cost extra."],
 ["partners","Carrier & partner benefits","May require a paid subscription, membership or eligible customer account."],
 ["discounts","Paid discounts","Reduced-price plans or credits, not necessarily free at checkout."]
 ].map(([key,name,description])=>({key,name,description,items:live.filter(o=>offerGroup(o)===key)}));
 const latest=live.slice().sort((a,b)=>(b.added_at??"").localeCompare(a.added_at??"")||compareOffers(a,b)).slice(0,5);
 const day=Date.parse(d.as_of+"T00:00:00Z");
 const soon=live.filter(o=>o.redeem_before&&Date.parse(o.redeem_before+"T00:00:00Z")>=day&&Date.parse(o.redeem_before+"T00:00:00Z")<=day+7*86400000).sort((a,b)=>a.redeem_before.localeCompare(b.redeem_before)||compareOffers(a,b));
 const link=o=>`[${title(o.title)}](${o.source_url})`;
 const latestLines=latest.map(o=>`- ${link(o)} — **${benefit(o)}**, ${safe(offerFee(o))} · ${safe(requirement(o))} · ${o.added_at??"Date unknown"}`).join("\n")||"_No published offers._";
 const soonLines=soon.map(o=>`- **${o.redeem_before}** — ${link(o)} (${benefit(o)})`).join("\n")||"_No confirmed redemption deadlines in the next 7 days._";
 const sections=groups.map(g=>`### ${g.name}\n\n${g.description}\n\n${g.items.length>8?`<details>\n<summary>View ${g.items.length} offers</summary>\n\n${table(g.items)}\n\n</details>`:table(g.items)}`).join("\n\n");
 const details=[...live,...pending,...archive].map(o=>{
  const markets=o.countries?.length?o.countries.join(", ")+(o.countries_complete?"":" (partial list)"):"Not confirmed; check local terms";
  const sources=`[Source](${o.source_url})`+(o.redemption_source_url&&o.redemption_source_url!==o.source_url?` · [Claim instructions](${o.redemption_source_url})`:"");
  const renewal=o.renewal_price==null?"Not confirmed":`${o.currency??""} ${o.renewal_price}`.trim();
  const claim=o.redemption_method??"No confirmed claim method.";
  return `- **${o.title}** — ${o.eligibility_type??"Unknown eligibility"}; markets: ${markets}.${o.excluded_countries?.length?" Excluded: "+o.excluded_countries.join(", ")+".":""} ${o.notes??"Check official terms."}${o.eligible_devices?.length?" Devices: "+o.eligible_devices.join("; ")+".":""}\n  - Promo: ${offerFee(o)} · Renewal: ${renewal} · Verified: ${o.last_verified_at??"Not confirmed"}\n  - Claim: ${claim}${o.redeem_url&&published.includes(o.status)?` · [Redeem / check eligibility](${o.redeem_url})`:""}\n  - ${sources}`;
 }).join("\n");
 return `# Google AI Offer Hub\n\nDiscover official Google AI Plus, Pro and Ultra promotions worldwide. Compare free trials, device bundles and discounted plans before subscribing.\n\n<!-- Generated by npm run readme; edit data/offers.json instead. -->\n\n| Total offers | Published | Unverified | Archived |\n|:---:|:---:|:---:|:---:|\n| **${d.offers.length}** | **${live.length}** | **${pending.length}** | **${archive.length}** |\n\n**Catalog updated:** ${d.as_of} · [JSON catalog](data/offers.json) · [Submit an offer](https://github.com/hoangsvit/google-ai-offer-hub/issues/new/choose)\n\n[Latest additions](#latest-additions) · [Ending soon](#ending-soon) · [Browse offers](#browse-offers) · [Verification & archive](#verification--archive)\n\n> A free AI subscription does not mean a free device, carrier plan or membership. Eligibility varies; check the official checkout and renewal terms. No private codes or checkout automation.\n\n## Latest additions\n\n${latestLines}\n\n## Ending soon\n\nConfirmed redemption deadlines within 7 days of the catalog date.\n\n${soonLines}\n\n## Browse offers\n\n${groups.map(g=>`[${g.name} (${g.items.length})](#${g.name.toLowerCase().replace(/&/g,"").replace(/ +/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"").replace(/students-education/,"students--education").replace(/carrier-partner-benefits/,"carrier--partner-benefits")})`).join(" · ")}\n\n${sections}\n\n**Reading the tables:** m = months; No AI fee = promotional AI charge is zero, not necessarily zero total cost; partial = country coverage is incomplete; † = reported deadline. **Redeem** links to a public claim or eligibility page, not guaranteed checkout. Other claim labels describe the required route. Active = published eligibility window; Eligible only = restricted/account-specific; Redeem only = previously eligible users. Unknown prices and deadlines are not assumed free or unlimited.\n\n## Verification & archive\n\n<details>\n<summary>Candidates requiring verification (${pending.length})</summary>\n\n${table(pending)}\n\n</details>\n\n<details>\n<summary>Historical and closed offers (${archive.length})</summary>\n\n${table(archive)}\n\n</details>\n\n<details>\n<summary>Eligibility & claim instructions (${d.offers.length} offers)</summary>\n\n${details}\n\n</details>\n\n<details>\n<summary>Sorting & verification policy</summary>\n\nLatest additions are ordered by date added. Within each category: status priority, date added (newest first), plan (Ultra, Pro, Plus, Varies), duration (longest first), title (A–Z), ID (tie-breaker). Ending soon uses confirmed redemption dates only. Unknown durations sort last. Date added is distinct from last verification. Unknown market coverage is not worldwide eligibility. Reported dates and launch prices may be outdated. No successful redemption is implied.\n\n</details>\n\n## Trial benefit restrictions\n\nTrials may restrict Antigravity, Colab and YouTube benefits; premium device trials may differ. Verify current localized policy; do not infer full paid entitlements. [Official Google policy](${d.benefits_policy_url??"https://support.google.com/googleone/answer/16105039?hl=en"}).\n\n## Resources\n\n- [Full JSON catalog](data/offers.json)\n- [Project requirements](REQUIREMENTS.md)\n- [Google One trial directory (community)](https://support.google.com/googleone/community-guide/458301653/directory-of-google-one-trial-offers?hl=en)\n\nTrials do not necessarily stack. Check all requirements and renewal terms before subscribing.\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
 const catalog=JSON.parse(await readFile(new URL("../data/offers.json",import.meta.url),"utf8"));
 const target=new URL("../README.md",import.meta.url);
 const expected=renderReadme(catalog);
 if(process.argv.includes("--check")) {
  if(await readFile(target,"utf8")!==expected){console.error("README is out of sync. Run npm run readme.");process.exitCode=1;}
 } else {await writeFile(target,expected,"utf8");}
}
