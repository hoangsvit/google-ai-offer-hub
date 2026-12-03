import type { Metadata } from "next";
import type { ReactNode } from "react";
import { readPreferences } from "./preferences";
import "./globals.css";
export const metadata: Metadata = {
 title: "Google AI Offer Hub | Official AI promotions",
 description: "Independent directory of Google AI Plus, Pro and Ultra promotions, eligibility, deadlines and official sources.",
};
// Static script; no user input. Apply OS preference before paint.
const bootstrap = '(function(){var root=document.documentElement;if(root.dataset.theme==="system"){root.classList.toggle("dark",window.matchMedia("(prefers-color-scheme: dark)").matches);}})();';
export default async function RootLayout({ children }: { children: ReactNode }) {
 const {lang,theme}=await readPreferences();
 return <html lang={lang} className={theme==="dark"?"dark":undefined} data-theme={theme} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:bootstrap}}/></head><body>{children}</body></html>;
}
