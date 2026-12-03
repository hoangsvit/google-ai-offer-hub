import catalog from "../../data/offers.json";
import Directory from "./directory";
import type { Offer } from "./types";
export default function Page() {
  return <Directory offers={catalog.offers as Offer[]} updated={catalog.as_of} />;
}
