"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CalendarDays, ChevronDown, CircleHelp, ExternalLink, Filter, Gift, Github, Globe2, Moon, Search, Sparkles, Sun, X } from "lucide-react";
import type { Offer } from "./types";

const REPO = "https://github.com/hoangsvit/google-ai-offer-hub";
const current = new Set(["active","expiring_soon","invitation_only","redeem_only"]);
const archive = new Set(["closed","expired"]);
type Lang = "en" | "vi";
const dict = {
 en: {headline:"Find your next AI offer",intro:"Discover official Google AI promotions worldwide. Compare benefits, eligibility and deadlines before you subscribe.", all:"All offers", live:"Current offers", pending:"Needs verification", archive:"Archive", search:"Search offers, devices or brands…", market:"All markets", plan:"All plans", partner:"All partners", type:"All requirements", duration:"Any duration", sort:"Sort", newest:"Recently checked", longest:"Longest duration", ending:"Redemption deadline", name:"Name A–Z", free:"Zero subscription price", reset:"Clear filters", results:"offers found", source:"Official source", redeem:"Redeem offer", details:"Eligibility & terms", deadline:"Redeem by", reported:"Reported deadline", unknown:"Not confirmed", months:"months", varies:"Duration varies", updated:"Catalog updated", no:"No matching offers", try:"Try changing your filters or search.", note:"Independent directory. Published offers are not a guarantee of individual eligibility. A free subscription may require a paid device or membership.", submit:"Submit offer", report:"Report an issue", purchase:"Purchase required", payment:"Payment method", student:"Student required", newUser:"New users only", renew:"Auto-renewal", family:"Family sharing", age:"Minimum age", verify:"Verification", method:"Redemption method", limit:"Redemption limit", storage:"Storage", devices:"Eligible devices", countries:"Markets", window:"Campaign window", checked:"Last checked", renewal:"Renewal price", partial:"Partial list", yes:"Yes", noValue:"No", unknownPrice:"See official pricing", sourceNotes:"Source notes (English)", theme:"Toggle theme", language:"Change language", filter:"Filters", offerPrice:"Subscription price", status:"Status", allStatus:"All statuses", restrictions:"Trial benefits may differ from paid subscriptions.", disclaimer:"Not affiliated with Google.", close:"Close"},
 vi: {headline:"Khám phá ưu đãi AI",intro:"Tổng hợp ưu đãi Google AI chính thức trên toàn cầu. So sánh quyền lợi, điều kiện và thời hạn trước khi đăng ký.",all:"Tất cả",live:"Đang có ưu đãi",pending:"Cần xác minh",archive:"Lưu trữ",search:"Tìm ưu đãi, thiết bị hoặc thương hiệu…",market:"Tất cả quốc gia",plan:"Tất cả gói",partner:"Tất cả đối tác",type:"Mọi điều kiện",duration:"Mọi thời lượng",sort:"Sắp xếp",newest:"Vừa kiểm tra",longest:"Thời lượng dài nhất",ending:"Hạn đổi ưu đãi",name:"Tên A–Z",free:"Giá đăng ký 0 đồng",reset:"Xóa bộ lọc",results:"ưu đãi tìm thấy",source:"Nguồn chính thức",redeem:"Nhận ưu đãi",details:"Điều kiện & điều khoản",deadline:"Hạn đổi",reported:"Hạn được báo cáo",unknown:"Chưa xác nhận",months:"tháng",varies:"Thời lượng tùy chương trình",updated:"Cập nhật danh mục",no:"Không tìm thấy ưu đãi",try:"Thử thay đổi bộ lọc hoặc từ khóa.",note:"Danh mục độc lập. Ưu đãi được công bố không đảm bảo tài khoản đủ điều kiện. Gói miễn phí có thể yêu cầu mua thiết bị hoặc gói dịch vụ.",submit:"Đóng góp ưu đãi",report:"Báo cáo sai sót",purchase:"Yêu cầu mua",payment:"Phương thức thanh toán",student:"Yêu cầu sinh viên",newUser:"Chỉ người dùng mới",renew:"Tự động gia hạn",family:"Chia sẻ gia đình",age:"Tuổi tối thiểu",verify:"Xác minh",method:"Cách nhận",limit:"Giới hạn số lần",storage:"Dung lượng",devices:"Thiết bị đủ điều kiện",countries:"Quốc gia",window:"Thời gian chương trình",checked:"Lần kiểm tra",renewal:"Giá gia hạn",partial:"Danh sách chưa đầy đủ",yes:"Có",noValue:"Không",unknownPrice:"Xem giá chính thức",sourceNotes:"Ghi chú nguồn (tiếng Anh)",theme:"Đổi giao diện",language:"Đổi ngôn ngữ",filter:"Bộ lọc",offerPrice:"Giá đăng ký",status:"Trạng thái",allStatus:"Mọi trạng thái",restrictions:"Quyền lợi dùng thử có thể khác gói trả phí.",disclaimer:"Không liên kết với Google.",close:"Đóng"}
};
const statuses: Record<string,[string,string]> = {active:["Published","Đang công bố"],expiring_soon:["Expiring soon","Sắp hết hạn"],invitation_only:["Account eligible","Theo tài khoản"],redeem_only:["Redeem only","Chỉ còn hạn đổi"],unverified:["Unverified","Chưa xác minh"],closed:["Closed","Đã đóng"],expired:["Expired","Hết hạn"]};
const conditions: Record<string,[string,string]> = {account:["Account eligibility","Điều kiện tài khoản"],device:["Device required","Yêu cầu thiết bị"],student:["Student verification","Xác minh sinh viên"],education:["Education program","Chương trình giáo dục"],"paid membership":["Paid membership","Hội viên trả phí"],"carrier subscription":["Carrier subscription","Gói nhà mạng"],"paid discount":["Paid discount","Giảm giá trả phí"]};
function countryName(code:string,lang:Lang){try{return new Intl.DisplayNames([lang],{type:"region"}).of(code)||code;}catch{return code;}}
function label(map:Record<string,[string,string]>,value:string,lang:Lang){return map[value]?.[lang==="en"?0:1]||value;}
function price(value:number|null,currency:string|null,lang:Lang,unknown:string){if(value===null)return unknown;if(value===0)return lang==="en"?"Free":"Miễn phí";if(!currency)return new Intl.NumberFormat(lang).format(value);try{return new Intl.NumberFormat(lang,{style:"currency",currency}).format(value);}catch{return value+" "+currency;}}
function safeUrl(url:string|null){if(!url)return null;try{const u=new URL(url);return u.protocol==="https:"?u.href:null;}catch{return null;}}
function Select({value,onChange,label:caption,options}:{value:string;onChange:(v:string)=>void;label:string;options:[string,string][]}){return <label className="select-field"><span>{caption}</span><span className="select-wrap"><select value={value} onChange={e=>onChange(e.target.value)} aria-label={caption}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><ChevronDown size={15} aria-hidden/></span></label>;}
function OfferCard({offer:o,lang}:{offer:Offer;lang:Lang}){
 const t=dict[lang];const [expanded,setExpanded]=useState(false);
 const bool=(x:boolean|null)=>x===true?t.yes:x===false?t.noValue:t.unknown;
 const money=price(o.offer_price,o.currency,lang,t.unknownPrice);
 const free=o.offer_price===0;
 const source=safeUrl(o.source_url),redeem=safeUrl(o.redeem_url);
 const deadline=o.redeem_before??o.reported_deadline;
 const region=o.countries?.length?o.countries.length>3?o.countries.length+" "+(lang==="en"?"listed markets":"thị trường"):o.countries.map(c=>countryName(c,lang)).join(", "):t.unknown;
 const fields:[string,string][]=[
 [t.offerPrice,money],[t.renewal,price(o.renewal_price,o.currency,lang,t.unknown)],
 [t.storage,o.storage_gb===null?t.unknown:o.storage_gb+" GB"],[t.purchase,bool(o.purchase_required)],[t.payment,bool(o.payment_required)],
 [t.student,bool(o.student_required)],[t.newUser,bool(o.new_user_only)],[t.renew,bool(o.auto_renew)],[t.family,bool(o.family_sharing)],
 [t.age,o.minimum_age?.toString()??t.unknown],[t.verify,o.verification_method??t.unknown],[t.method,o.redemption_method??t.unknown],
 [t.limit,o.redemption_limit?.toString()??t.unknown],[t.window,(o.starts_at??"—")+" → "+(o.ends_at??"—")],[t.checked,o.last_verified_at??t.unknown]];
 return <article className="offer-card">
 <div className="card-top"><div className="partner"><span className="brand-icon" aria-hidden>{o.partner.slice(0,1)}</span><span>{o.partner}</span></div><span className={"status "+o.status}>{label(statuses,o.status,lang)}</span></div>
 <div className="card-title"><h3>{o.title}</h3><span className="plan">{o.plan}</span></div>
 <div className="benefit">{o.duration_months!==null?<><strong>{o.duration_months}</strong> {t.months}</>:t.varies}</div>
 <div className={"price "+(free?"free":"")}>{money}{o.offer_type==="discount"&&o.offer_price!==null?" / "+(lang==="en"?"month":"tháng"):""}</div>
 <div className="meta"><span><Globe2 size={16}/>{region}{o.countries?.length&&!o.countries_complete?" · "+t.partial:""}</span><span><Gift size={16}/>{label(conditions,o.eligibility_type??t.unknown,lang)}</span><span><CalendarDays size={16}/>{o.redeem_before?t.deadline:t.reported}: {deadline??t.unknown}</span></div>
 <div className="card-actions">{source&&<a className="action primary" href={source} target="_blank" rel="noopener noreferrer">{t.source}<ArrowUpRight size={16}/></a>}{redeem&&current.has(o.status)&&<a className="action" href={redeem} target="_blank" rel="noopener noreferrer">{t.redeem}<ExternalLink size={15}/></a>}</div>
 <button className="detail-toggle" type="button" onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded} aria-controls={"details-"+o.id}>{t.details}<ChevronDown size={16} className={expanded?"rotate":""}/></button>
 {expanded&&<div id={"details-"+o.id} className="details"><dl>{fields.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><h4>{t.countries}</h4><p>{o.countries?.map(c=>countryName(c,lang)).join(", ")||t.unknown}{o.countries?.length&&!o.countries_complete?" · "+t.partial:""}</p><h4>{t.devices}</h4><p>{o.eligible_devices?.join(", ")||t.unknown}</p><h4>{t.sourceNotes}</h4><p>{o.notes}</p></div>}
 </article>;
}
export default function Directory({offers,updated}:{offers:Offer[];updated:string}){
 const [lang,setLang]=useState<Lang>("en");const [dark,setDark]=useState(false);
 const [query,setQuery]=useState("");const [scope,setScope]=useState("live");const [market,setMarket]=useState("");const [plan,setPlan]=useState("");const [partner,setPartner]=useState("");const [type,setType]=useState("");const [duration,setDuration]=useState("");const [status,setStatus]=useState("");const [sort,setSort]=useState("newest");const [free,setFree]=useState(false);
 const t=dict[lang];
 useEffect(()=>{try{const l=localStorage.getItem("offer-lang");if(l==="vi"||l==="en")setLang(l);const d=localStorage.getItem("offer-theme");setDark(d?d==="dark":matchMedia("(prefers-color-scheme: dark)").matches);}catch{}},[]);
 useEffect(()=>{document.documentElement.classList.toggle("dark",dark);document.documentElement.lang=lang;},[dark,lang]);
 const changeLang=()=>{const next=lang==="en"?"vi":"en";setLang(next);try{localStorage.setItem("offer-lang",next);}catch{}};
 const changeTheme=()=>{setDark(!dark);try{localStorage.setItem("offer-theme",!dark?"dark":"light");}catch{}};
 const counts={all:offers.length,live:offers.filter(o=>current.has(o.status)).length,pending:offers.filter(o=>!current.has(o.status)&&!archive.has(o.status)).length,archive:offers.filter(o=>archive.has(o.status)).length};
 const tabs=[["live",t.live,counts.live],["all",t.all,counts.all],["pending",t.pending,counts.pending],["archive",t.archive,counts.archive]] as const;
 const countries=[...new Set(offers.flatMap(o=>o.countries??[]))].sort((a,b)=>countryName(a,lang).localeCompare(countryName(b,lang),lang));
 const partners=[...new Set(offers.map(o=>o.partner))].sort();
 const types=[...new Set(offers.map(o=>o.eligibility_type).filter((v):v is string=>!!v))].sort();
 const durations=[...new Set(offers.map(o=>o.duration_months).filter((v):v is number=>v!==null))].sort((a,b)=>a-b);
 const reset=()=>{setQuery("");setMarket("");setPlan("");setPartner("");setType("");setDuration("");setStatus("");setFree(false);setSort("newest");};
 const filtered=useMemo(()=>offers.filter(o=>{
 if(scope==="live"&&!current.has(o.status)||scope==="pending"&&(current.has(o.status)||archive.has(o.status))||scope==="archive"&&!archive.has(o.status))return false;
 if(market&&!o.countries?.includes(market)||plan&&!o.plan.split(/\s*\/\s*/).includes(plan)||partner&&o.partner!==partner||type&&o.eligibility_type!==type||duration&&String(o.duration_months)!==duration||status&&o.status!==status||free&&o.offer_price!==0)return false;
 return [o.title,o.partner,o.plan,o.notes,...(o.eligible_devices??[]),...(o.countries??[]),...(o.countries??[]).map(c=>countryName(c,lang))].join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
 }).sort((a,b)=>{if(sort==="longest")return (b.duration_months??-1)-(a.duration_months??-1);if(sort==="ending")return (a.redeem_before??"9999").localeCompare(b.redeem_before??"9999");if(sort==="name")return a.title.localeCompare(b.title);return (b.last_verified_at??"").localeCompare(a.last_verified_at??"")||a.title.localeCompare(b.title);}),[offers,scope,market,plan,partner,type,duration,status,free,sort,query,lang]);
 return <>
 <header className="header"><div className="shell nav"><a className="logo" href="/"><span className="logo-icon"><Sparkles size={23}/></span><span>Google AI <b>Offer Hub</b></span></a><div className="nav-actions"><button type="button" className="icon-button" aria-label={t.language} onClick={changeLang}>{lang==="en"?"VI":"EN"}</button><button type="button" className="icon-button" onClick={changeTheme} aria-label={t.theme}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button><a className="icon-button" href={REPO} aria-label="GitHub" target="_blank" rel="noopener noreferrer"><Github size={20}/></a></div></div></header>
 <main className="shell"><section className="hero"><div className="eyebrow"><Sparkles size={15}/> GOOGLE AI · OFFER DIRECTORY</div><h1>{t.headline}</h1><p>{t.intro}</p><div className="hero-links"><a className="action primary" href={REPO+"/issues/new?template=submit-offer.yml"} target="_blank" rel="noopener noreferrer">{t.submit}<ArrowUpRight size={15}/></a><span className="updated">{t.updated}: {updated}</span></div></section>
 <section className="stats" aria-label={t.status}>{tabs.map(([key,title,count])=><button type="button" key={key} onClick={()=>{setScope(key);setStatus("");}} className={"stat "+(scope===key?"selected":"")} aria-pressed={scope===key}><span>{title}</span><strong>{count}</strong></button>)}</section>
 <section className="filters" aria-label={t.filter}><div className="search-row"><label className="search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search} aria-label={t.search}/>{query&&<button className="clear" onClick={()=>setQuery("")} aria-label={t.reset}><X size={16}/></button>}</label><button className="reset" type="button" onClick={reset}><X size={15}/>{t.reset}</button></div>
 <div className="filter-grid">
 <Select label={t.market} value={market} onChange={setMarket} options={[["",t.market],...countries.map(c=>[c,countryName(c,lang)] as [string,string])]}/>
 <Select label={t.plan} value={plan} onChange={setPlan} options={[["",t.plan],...["Plus","Pro","Ultra"].map(p=>[p,p] as [string,string])]}/>
 <Select label={t.partner} value={partner} onChange={setPartner} options={[["",t.partner],...partners.map(p=>[p,p] as [string,string])]}/>
 <Select label={t.type} value={type} onChange={setType} options={[["",t.type],...types.map(x=>[x,label(conditions,x,lang)] as [string,string])]}/>
 <Select label={t.duration} value={duration} onChange={setDuration} options={[["",t.duration],...durations.map(x=>[String(x),x+" "+t.months] as [string,string])]}/>
 <Select label={t.status} value={status} onChange={setStatus} options={[["",t.allStatus],...Object.keys(statuses).map(x=>[x,label(statuses,x,lang)] as [string,string])]}/>
 </div><div className="filter-bottom"><label className="check"><input type="checkbox" checked={free} onChange={e=>setFree(e.target.checked)}/>{t.free}</label><Select label={t.sort} value={sort} onChange={setSort} options={[["newest",t.newest],["longest",t.longest],["ending",t.ending],["name",t.name]]}/></div></section>
 <div className="notice"><CircleHelp size={19}/><div>{t.note} <a href="https://support.google.com/googleone/answer/16105039" target="_blank" rel="noopener noreferrer">{t.restrictions}</a></div></div>
 <div className="result-heading"><h2><Filter size={18}/> {filtered.length} {t.results}</h2></div>
 {filtered.length?<div className="offers">{filtered.map(o=><OfferCard key={o.id} offer={o} lang={lang}/>)}</div>:<div className="empty"><Search size={32}/><h2>{t.no}</h2><p>{t.try}</p><button className="action" onClick={()=>{reset();setScope("all");}}>{t.reset}</button></div>}
 </main><footer className="shell footer"><span>Google AI Offer Hub · {t.disclaimer}</span><a href={REPO+"/issues/new?template=report-offer.yml"} target="_blank" rel="noopener noreferrer">{t.report}<ArrowUpRight size={14}/></a></footer></>;
}
