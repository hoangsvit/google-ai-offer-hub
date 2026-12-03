import type { Offer } from "./types";
export const current = new Set(["active","expiring_soon","invitation_only","redeem_only"]);
export const archive = new Set(["closed","expired"]);
export function inScope(status:string,scope:string):boolean {
 if(scope==="live") return current.has(status);
 if(scope==="archive") return archive.has(status);
 if(scope==="pending") return !current.has(status)&&!archive.has(status);
 return true;
}
export function deadlineFor(offer:Pick<Offer,"redeem_before"|"reported_deadline">):string|null {
 return offer.redeem_before??offer.reported_deadline;
}
export function compareDeadline(a:Pick<Offer,"redeem_before"|"reported_deadline">,b:Pick<Offer,"redeem_before"|"reported_deadline">):number {
 return (deadlineFor(a)??"9999").localeCompare(deadlineFor(b)??"9999");
}
