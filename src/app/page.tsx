import catalog from "../../data/offers.json";
import Directory from "./directory";
import type { Offer } from "./types";
import { readPreferences } from "./preferences";
export default async function Page() {
 const {lang,theme}=await readPreferences();
 return <Directory offers={catalog.offers as Offer[]} updated={catalog.as_of} initialLang={lang} initialTheme={theme} />;
}
