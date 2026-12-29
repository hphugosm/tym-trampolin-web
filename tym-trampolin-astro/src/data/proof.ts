// Compatibility exports for legacy components. Current public content lives in site.ts.
import { contact } from './site';
import { members as team, sources } from './evidence';
export const PROOF_AS_OF = 'prosinec 2026';
export interface Metric { value: string; suffix?: string; label: string; context: string; source?: string; gold?: boolean; }
export const METRICS: Metric[] = [
  { value: '1', suffix: '.', label: 'místo v celostátním online kole', context: 'Energetická olympiáda, říjen 2026', source: sources.school, gold: true },
  { value: '19', suffix: '.', label: 'místo ve finále z 26 týmů', context: 'Energetická olympiáda, listopad 2026', source: sources.final },
  { value: '2', suffix: '.', label: 'místo na EVOHACKS', context: 'Hugo Kubíček, ClearMessage, říjen 2026', source: 'https://devpost.com/software/clearmessage-ai-phishing-detection', gold: true },
  { value: '3', suffix: '.', label: 'místo v ČR', context: 'DemocraTICon 2026, finále v Olomouci', source: sources.democracy },
  { value: '6', label: 'realitních videí', context: '3 projekty pro makléřku RE/MAX, květen až září 2026' },
  { value: '10', label: 'skladeb alba', context: 'soutěžní archiv' },
];
export interface SponsorPackage { name: string; pitch: string; outputs: string[]; }
// Support is discussed per project; no unapproved sponsorship benefits are offered.
export const SPONSOR_PACKAGES: SponsorPackage[] = [];
export interface MediaFact { label: string; value: string; }
export const MEDIA_FACTS: MediaFact[] = [
  { label: 'Název', value: 'Tým Trampolín' },
  { label: 'Založení', value: 'Leden 2026' },
  { label: 'Členové', value: team.map(member => member.name).join(', ') },
  { label: 'Škola', value: 'Gymnázium Amazon, Praha' },
  { label: 'Výsledky', value: 'Energetická olympiáda 2026 – 1. online, 19. ve finále. DemocraTICon 2026 – 3. ve finále. Hugo Kubíček – 2. na EVOHACKS 2026.' },
  { label: 'Zaměření', value: 'Kyberbezpečnost, AI, weby, hry, vzdělávání a video' },
  { label: 'Kontakt pro média', value: `${contact.email}, ${contact.phone}` },
];
export const CONTACT = { ...contact, phoneHref: 'tel:+420731544015' };
