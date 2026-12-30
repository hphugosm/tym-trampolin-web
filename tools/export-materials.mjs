import {brand, contact, pageCopy} from "../tym-trampolin-astro/src/data/site.ts";
import {members, results, sources, editionsAsOf, printDate} from "../tym-trampolin-astro/src/data/evidence.ts";
import {portfolio} from "../tym-trampolin-astro/src/data/portfolio.ts";
import paths from "../tym-trampolin-astro/src/i18n/paths.json" with { type: "json" };
process.stdout.write(JSON.stringify({
  dates:{cv:printDate(editionsAsOf.cv),press:printDate(editionsAsOf.press)},
  brand,contact:{email:contact.email},pageCopy,projects:portfolio,team:members,results,sources,paths
}));
