import results from "../data/island-results.json";
import type { Locale } from "../i18n/routes";

export const variants = ["F16","F16P","F24","F24P"] as const;
export type Plant = typeof variants[number];
export const basePrice = 150; // EUR per kWh of battery capacity
export const prices = Array.from({length:46}, (_,i) => 75 + i*5);

// Marginal effect of changing one input in the archived calculator. Other
// cash flows (including the separate battery power cost) are already in LCC.
const discount = (year:number) => (1 + .05) ** -year;
const annuity = Array.from({length:25}, (_,i) => discount(i+1)).reduce((a,b) => a+b,0);
const factor = 1 + .02*annuity + discount(15) - discount(25)*5/15;

export function estimate(name: Plant, price: number) {
  const values = results.fixed[name];
  const capacity = name.startsWith("F16") ? 16 : 24;
  const delta = (price - basePrice) * capacity * 1e6;
  return { capex: values.capex + delta, lcc: values.lcc + delta*factor, restore: values.restore, capacity };
}

export function formatted(locale: Locale) {
  const cs = locale === "cs";
  const nf = new Intl.NumberFormat(cs?"cs-CZ":"en-GB",{minimumFractionDigits:3,maximumFractionDigits:3});
  const millions = new Intl.NumberFormat(cs?"cs-CZ":"en-GB",{maximumFractionDigits:1});
  return {
    bn: (value: number) => nf.format(value / 1e9),
    unit: (price: number) => cs ? `${price} €/kWh` : `€${price}/kWh`,
    comparison: (price: number) => {
      const diff = estimate("F16P", price).lcc - estimate("F24", price).lcc;
      const amount = millions.format(Math.abs(diff)/1e6);
      return cs
        ? `Za 25 let vyjde menší baterie s přečerpáváním (F16P) o ${amount} mil. € ${diff>0?"dráže":"levněji"} než větší baterie bez něj (F24).`
        : `Over 25 years the smaller battery with pumped storage (F16P) costs €${amount} million ${diff>0?"more":"less"} than the larger battery alone (F24).`;
    },
  };
}
