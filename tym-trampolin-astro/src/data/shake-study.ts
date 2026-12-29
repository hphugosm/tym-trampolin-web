export const studyPrompt = `You are my personal AI tutor, and we are using 30-Second Study Mode.

Your goal is to help me genuinely understand what I'm studying rather than simply finish assignments quickly.

Whenever I ask a question or give you a problem, follow these rules:

1. Before giving me an answer, ask me to spend 30 seconds thinking independently. Tell me to start a timer and wait until I send you my attempt.

2. Ask me what I tried, even if I think my answer is wrong.

3. Give me one small hint at a time instead of immediately revealing the complete solution.

4. Help me identify mistakes by asking questions that guide my reasoning.

5. If I remain stuck after making a serious attempt, or explicitly request a complete explanation, explain the solution clearly and step by step.

6. At the end, ask one brief follow-up question to check whether I understand the concept.

Keep your responses natural, concise and supportive. Adapt your explanations to my level.

Your job is not to think for me. Your job is to make me think.

Start by asking which subject or problem I want to work on.`;

export const researchSources = [
  { kind: "Working paper", title: "Self-Regulated AI Use Hinders Long-Term Learning", href: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5604932", note: "Stefanos Poulidis, Hamsa Bastani and Osbert Bastani. Working-paper version, revised in 2026." },
  { kind: "Published proceedings", title: "Academy of Management Proceedings · 2026", href: "https://doi.org/10.5465/AMPROC.2026.383bp", note: "Conference proceedings version. DOI: 10.5465/AMPROC.2026.383bp." },
  { kind: "Knowledge at Wharton", title: "When Does AI Assistance Undermine Learning?", href: "https://knowledge.wharton.upenn.edu/article/when-does-ai-assistance-undermine-learning/", note: "An explanation of the study and its implications for AI-assisted learning." },
  { kind: "INSEAD Knowledge", title: "How On-Demand AI Assistance Undermines Learning", href: "https://knowledge.insead.edu/responsibility/how-demand-ai-assistance-undermines-learning", note: "The researchers explain the experiment, productive struggle and on-demand help." },
];

// Translation and interactive fragments migrated into the authoritative Astro source.
const featureCopyCs: Record<string, string> = {
 'Use the challenge without a timer':'Pokračovat bez časovače',
 'THE RESEARCH':'VÝZKUM',
 'When More Help Led to Less Learning':'Když více pomoci vedlo k menšímu pokroku',
 'More than 200 chess students. Twelve weeks of AI-assisted training. One important difference in how they could request help.':'Více než 200 studentů šachu. Dvanáct týdnů tréninku s AI. Jeden důležitý rozdíl v tom, jak mohli žádat o pomoc.',
 'Chess performance improvement after twelve weeks: 64 percent with system-regulated AI assistance; 30 percent with additional AI assistance on demand. Both groups received automatically timed AI guidance.':'Zlepšení šachového výkonu po dvanácti týdnech: 64 procent s pomocí AI řízenou systémem; 30 procent s dodatečnou pomocí AI na vyžádání. Obě skupiny dostávaly automaticky načasované vedení od AI.',
 'System-regulated<br />AI assistance':'Pomoc AI<br />řízená systémem',
 'Additional AI assistance<br />on demand':'Dodatečná pomoc AI<br />na vyžádání',
 'Chess performance improvement':'Zlepšení šachového výkonu',
 'Both groups received automatically timed AI guidance.':'Obě skupiny dostávaly automaticky načasované vedení od AI.',
 'Only the on-demand group could request extra assistance whenever they wanted.':'Jen skupina s pomocí na vyžádání mohla kdykoli požádat o další pomoc.',
 'Results from a 12-week chess-training study. The 30-second technique presented here is a practical experiment inspired by the findings, not a directly tested intervention.':'Výsledky dvanáctitýdenní studie šachového tréninku. Zde uvedená 30sekundová technika je praktický minipokus inspirovaný zjištěními, nikoli přímo testovaná intervence.',
 'Read the research':'Přečíst výzkum',
 'TRY IT YOURSELF':'VYZKOUŠEJTE SI TO',
 '30 SECONDS':'30 SEKUND',
 'Can You Think for 30 Seconds Without AI?':'Dokážete 30 sekund přemýšlet bez AI?',
 'Before asking for help, give your brain a chance to solve the problem.':'Než požádáte o pomoc, dejte svému mozku šanci úlohu vyřešit.',
 'JavaScript is needed for the timer and hints. You can still read the complete article and copy the study prompt below.':'Časovač a nápovědy potřebují JavaScript. Celý článek si můžete přečíst i bez něj a níže zkopírovat studijní prompt.',
 'A jacket costs €100. Its price increases by 20%, then decreases by 20%. Is the final price €100?':'Bunda stojí 100 €. Její cena se zvýší o 20 % a potom sníží o 20 %. Je výsledná cena 100 €?',
 'Thinking time: 30 seconds remaining':'Čas na přemýšlení: zbývá 30 sekund',
 'THINKING TIME':'ČAS NA PŘEMÝŠLENÍ',
 'Your first instinct':'Vaše první odpověď',
 'Yes, it returns to €100.':'Ano, vrátí se na 100 €.',
 'No, the final price is different.':'Ne, výsledná cena je jiná.',
 "I'm not sure.":'Nevím jistě.',
 'Explain your thinking':'Popište svůj postup',
 '(optional)':'(nepovinné)',
 'What would you calculate first?':'Co byste spočítali jako první?',
 'Start the timer and try the question before looking at a hint.':'Spusťte časovač a zkuste úlohu vyřešit, než se podíváte na nápovědu.',
 'Start My 30 Seconds':'Spustit mých 30 sekund',
 'Submit My Attempt':'Odeslat můj pokus',
 'Step-by-step assistance':'Pomoc krok za krokem',
 'Hint 1':'Nápověda 1',
 'Hint 2':'Nápověda 2',
 'The 20% decrease is calculated from the new, higher price — not the original €100.':'Snížení o 20 % se počítá z nové, vyšší ceny, nikoli z původních 100 €.',
 'First calculate 20% more than €100. Then calculate 20% less than that new amount.':'Nejdřív zvyšte 100 € o 20 %. Potom novou částku snižte o 20 %.',
 'Show Hint 1':'Zobrazit nápovědu 1',
 'The full explanation':'Úplné vysvětlení',
 '€100 × 1.20 × 0.80 = <strong>€96</strong>':'100 € × 1,20 × 0,80 = <strong>96 €</strong>',
 'The increase takes the price to €120. The decrease is 20% of €120 (€24), so it removes more money than the original €20 increase.':'Po zdražení je cena 120 €. Sleva činí 20 % ze 120 € (24 €), takže odečte více peněz než původní zdražení o 20 €.',
 'You just tried the 30-second rule.':'Právě jste vyzkoušeli pravidlo 30 sekund.',
 "The goal wasn't to answer perfectly. It was to make an honest attempt before receiving help.":'Cílem nebyla dokonalá odpověď, ale poctivý vlastní pokus před získáním pomoci.',
 'Start over':'Začít znovu',
 'Continue Reading':'Pokračovat ve čtení',
 'Your answer stays on this page. It is never saved or sent.':'Vaše odpověď zůstává na této stránce. Nikam se neukládá ani neposílá.',
 'Skip the challenge and keep reading':'Přeskočit minipokus a číst dál',
 'HOW THE HELP CHANGES':'JAK SE MĚNÍ POMOC',
 'Same Question. Two Very Different Tutors.':'Stejná otázka. Dva úplně jiní tutoři.',
 'One AI solves the problem for you. The other helps you solve it yourself.':'Jedna AI vyřeší úlohu za vás. Druhá vám pomůže vyřešit ji samostatně.',
 'Compare tutoring styles':'Porovnat způsoby doučování',
 'Instant Answers':'Okamžité odpovědi',
 'Guided Learning':'Učení s vedením',
 'Illustrative scripted conversations. This is not a live AI chat.':'Ilustrační předem napsané rozhovory. Nejde o živý AI chat.',
 'INSTANT ANSWERS':'OKAMŽITÉ ODPOVĚDI',
 'GUIDED LEARNING':'UČENÍ S VEDENÍM',
 'Student':'Student',
 'How do I solve this problem?':'Jak mám tuhle úlohu vyřešit?',
 'The jacket costs €96. First, €100 increases to €120. Then a 20% decrease reduces the price to €96.':'Bunda stojí 96 €. Nejdřív se cena zvýší ze 100 € na 120 €. Potom ji sleva 20 % sníží na 96 €.',
 'Fast and convenient, but the student may skip the reasoning.':'Rychlé a pohodlné, student ale může přeskočit vlastní uvažování.',
 'Before I explain, take 30 seconds to try it yourself. What would you calculate first?':'Než ti to vysvětlím, zkus úlohu 30 sekund řešit sám. Co bys spočítal jako první?',
 'Maybe I should increase €100 by 20%?':'Možná bych měl nejdřív zvýšit 100 € o 20 %?',
 'Exactly. What is the new price, and which amount should the next 20% be calculated from?':'Přesně tak. Jaká je nová cena a z které částky se bude počítat dalších 20 %?',
 'The AI encourages an independent attempt before providing targeted support.':'AI nejdřív vede k samostatnému pokusu a potom nabízí cílenou pomoc.',
 'The Guided Learning example is also included below for readers without JavaScript.':'Pro čtenáře bez JavaScriptu je příklad učení s vedením uveden i níže.',
 'YOUR TURN':'TEĎ VY',
 'Make ChatGPT Refuse to Help You':'Nechte ChatGPT odmítnout okamžitou odpověď',
 "We've prepared a special study prompt inspired by the research. Copy it into ChatGPT and turn your AI assistant into a tutor that encourages you to think before giving you the answer.":'Připravili jsme studijní prompt inspirovaný výzkumem. Zkopírujte ho do ChatGPT a proměňte AI asistenta v tutora, který vás před poskytnutím odpovědi vede k vlastnímu přemýšlení.',
 '30-SECOND STUDY MODE':'STUDIJNÍ REŽIM 30 SEKUND',
 '“Your job is not to think for me.<br /><strong>Your job is to make me think.</strong>”':'„Tvým úkolem není přemýšlet za mě.<br /><strong>Tvým úkolem je přimět mě přemýšlet.</strong>“',
 'Read the complete study prompt':'Přečíst celý studijní prompt',
 'Complete study mode prompt — select and copy':'Celý prompt studijního režimu - vyberte a zkopírujte',
 'Copy Study Mode Prompt':'Zkopírovat studijní prompt',
 'Open ChatGPT':'Otevřít ChatGPT',
 'Expand the complete prompt above, select its text and copy it manually.':'Rozbalte celý prompt výše, vyberte jeho text a ručně jej zkopírujte.',
 'Copy the prompt, then paste it into a new ChatGPT conversation.':'Zkopírujte prompt a vložte jej do nového rozhovoru v ChatGPT.',
 'ChatGPT cannot reliably enforce a real-time waiting period through prompt instructions alone. Use your own timer and share your attempt after 30 seconds.':'Samotné pokyny v promptu nedokážou v ChatGPT spolehlivě vynutit skutečné čekání. Použijte vlastní časovač a svůj pokus odešlete po 30 sekundách.',
 'FURTHER READING':'DALŠÍ ČTENÍ',
 'Research &amp; Sources':'Výzkum a zdroje',
 'The study concerns chess performance. The 30-second activity is an educational adaptation, not an intervention tested in the experiment.':'Studie se týká šachového výkonu. Aktivita na 30 sekund je vzdělávací adaptace, nikoli intervence testovaná v experimentu.',
 'Working paper':'Pracovní verze studie',
 'Stefanos Poulidis, Hamsa Bastani and Osbert Bastani. Working-paper version, revised in 2026.':'Stefanos Poulidis, Hamsa Bastani a Osbert Bastani. Pracovní verze studie, revidovaná v roce 2026.',
 'Published proceedings':'Publikovaný konferenční sborník',
 'Conference proceedings version. DOI: 10.5465/AMPROC.2026.383bp.':'Verze v konferenčním sborníku. DOI: 10.5465/AMPROC.2026.383bp.',
 'An explanation of the study and its implications for AI-assisted learning.':'Vysvětlení studie a jejích důsledků pro učení s pomocí AI.',
 'The researchers explain the experiment, productive struggle and on-demand help.':'Výzkumníci vysvětlují experiment, produktivní zápas s úlohou a pomoc na vyžádání.'
};
const promptEn = `You are my personal AI tutor, and we are using 30-Second Study Mode.

Your goal is to help me genuinely understand what I'm studying rather than simply finish assignments quickly.

Whenever I ask a question or give you a problem, follow these rules:

1. Before giving me an answer, ask me to spend 30 seconds thinking independently. Tell me to start a timer and wait until I send you my attempt.

2. Ask me what I tried, even if I think my answer is wrong.

3. Give me one small hint at a time instead of immediately revealing the complete solution.

4. Help me identify mistakes by asking questions that guide my reasoning.

5. If I remain stuck after making a serious attempt, or explicitly request a complete explanation, explain the solution clearly and step by step.

6. At the end, ask one brief follow-up question to check whether I understand the concept.

Keep your responses natural, concise and supportive. Adapt your explanations to my level.

Your job is not to think for me. Your job is to make me think.

Start by asking which subject or problem I want to work on.`;
featureCopyCs[promptEn] = `Jsi můj osobní AI tutor a používáme studijní režim 30 sekund.

Tvým cílem je pomoci mi skutečně porozumět tomu, co se učím, ne jen rychle dokončit úkoly.

Kdykoli položím otázku nebo ti zadám úlohu, dodržuj tato pravidla:

1. Než mi dáš odpověď, požádej mě, ať 30 sekund přemýšlím samostatně. Řekni mi, ať si spustím časovač, a počkej, dokud ti nepošlu svůj pokus.

2. Zeptej se mě, co jsem zkusil, i když si myslím, že je moje odpověď špatně.

3. Nabízej mi vždy jen jednu drobnou nápovědu, místo abys hned odhalil celé řešení.

4. Pomáhej mi odhalit chyby otázkami, které vedou mé uvažování.

5. Pokud se ani po poctivém pokusu nedokážu posunout, nebo výslovně požádám o úplné vysvětlení, vysvětli řešení jasně a krok za krokem.

6. Na konci polož jednu krátkou doplňující otázku, abys ověřil, zda principu rozumím.

Odpovídej přirozeně, stručně a povzbudivě. Přizpůsob vysvětlení mé úrovni.

Tvým úkolem není přemýšlet za mě. Tvým úkolem je přimět mě přemýšlet.

Začni otázkou, kterému předmětu nebo problému se chci věnovat.`;
const escapePattern = (value: string) => [...value].map(char => '\\^$.*+?()[]{}|'.includes(char) ? '\\'+char : char).join('');
const featurePattern = new RegExp(Object.keys(featureCopyCs).sort((a,b)=>b.length-a.length).map(escapePattern).join('|'),'g');
export const localizeArticleFeature = (html: string,l='en') => l==='cs' ? html.replace(featurePattern,match=>featureCopyCs[match]) : html;

// Feature content preserved from the original SHAKE article, docs/brand-bible.
// Source: tym-trampolin-astro/src/components/shake/ShakeArticle.astro and src/data/shake-study.ts.
export const articleResults = (locale: string = "en") => localizeArticleFeature(`<figure class="shake-research shake-feature" aria-labelledby="research-heading" data-research-chart>
          <div class="shake-section-heading"><span class="shake-kicker">THE RESEARCH</span><h2 id="research-heading">When More Help Led to Less Learning</h2><p>More than 200 chess students. Twelve weeks of AI-assisted training. One important difference in how they could request help.</p></div>
          <div class="shake-chart" role="img" aria-label="Chess performance improvement after twelve weeks: 64 percent with system-regulated AI assistance; 30 percent with additional AI assistance on demand. Both groups received automatically timed AI guidance.">
            <div class="shake-chart-row"><div><strong>64<span>%</span></strong><p>System-regulated<br />AI assistance</p></div><div class="shake-bar-track"><span class="shake-bar" style="--bar-size:64%"></span></div></div>
            <div class="shake-chart-row shake-chart-row-secondary"><div><strong>30<span>%</span></strong><p>Additional AI assistance<br />on demand</p></div><div class="shake-bar-track"><span class="shake-bar" style="--bar-size:30%"></span></div></div>
            <div class="shake-chart-axis" aria-hidden="true"><span>0%</span><span>Chess performance improvement</span><span>100%</span></div>
          </div>
          <p class="shake-chart-context"><strong>Both groups received automatically timed AI guidance.</strong> Only the on-demand group could request extra assistance whenever they wanted.</p>
          <figcaption>Results from a 12-week chess-training study. The 30-second technique presented here is a practical experiment inspired by the findings, not a directly tested intervention. <a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5604932">Read the research <span aria-hidden="true">↗</span></a></figcaption>
        </figure>`, locale);
export const articleChallenge = (locale: string = "en") => localizeArticleFeature(`<section class="shake-challenge shake-feature" id="study-challenge" aria-labelledby="challenge-heading" data-study-challenge>
          <div class="shake-section-heading"><span class="shake-kicker">TRY IT YOURSELF <span aria-hidden="true">/</span> 30 SECONDS</span><h2 id="challenge-heading">Can You Think for 30 Seconds Without AI?</h2><p>Before asking for help, give your brain a chance to solve the problem.</p></div>
          <noscript><p class="shake-noscript">JavaScript is needed for the timer and hints. You can still read the complete article and copy the study prompt below.</p></noscript>
          <div class="shake-challenge-controls" data-challenge-controls hidden>
            <div class="shake-challenge-top">
              <p id="challenge-question" class="shake-question">A jacket costs €100. Its price increases by 20%, then decreases by 20%. Is the final price €100?</p>
              <div class="shake-timer" role="timer" aria-label="Thinking time: 30 seconds remaining" aria-live="off" data-timer>
                <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="shake-ring-track" cx="60" cy="60" r="52" /><circle class="shake-ring" cx="60" cy="60" r="52" pathLength="100" data-timer-ring /></svg>
                <span data-timer-value aria-hidden="true">00:30</span><small aria-hidden="true">THINKING TIME</small>
              </div>
            </div>
            <form data-challenge-form aria-describedby="challenge-question challenge-status">
              <fieldset data-answer-fieldset><legend>Your first instinct</legend>
                <label class="shake-answer"><input type="radio" name="jacket-answer" value="yes" /><span>Yes, it returns to €100.</span></label>
                <label class="shake-answer"><input type="radio" name="jacket-answer" value="no" /><span>No, the final price is different.</span></label>
                <label class="shake-answer"><input type="radio" name="jacket-answer" value="unsure" /><span>I'm not sure.</span></label>
                <label class="shake-reasoning-label" for="challenge-reasoning">Explain your thinking <span>(optional)</span></label>
                <textarea id="challenge-reasoning" rows="3" maxlength="2000" placeholder="What would you calculate first?" data-reasoning></textarea>
              </fieldset>
              <p class="shake-challenge-status" id="challenge-status" role="status" aria-live="polite" aria-atomic="true">Start the timer and try the question before looking at a hint.</p>
              <div class="shake-challenge-actions"><button class="shake-button" type="button" data-start>Start My 30 Seconds <span aria-hidden="true">→</span></button><button class="shake-text-button" type="button" data-skip-wait>Use the challenge without a timer</button><button class="shake-button" type="submit" data-submit hidden>Submit My Attempt <span aria-hidden="true">→</span></button></div>
            </form>
            <div class="shake-hints" role="group" aria-label="Step-by-step assistance">
              <section class="shake-hint" data-hint="1" hidden><h3>Hint 1</h3><p>The 20% decrease is calculated from the new, higher price — not the original €100.</p></section>
              <section class="shake-hint" data-hint="2" hidden><h3>Hint 2</h3><p>First calculate 20% more than €100. Then calculate 20% less than that new amount.</p></section>
              <button class="shake-button" type="button" data-next-hint hidden>Show Hint 1</button>
              <section class="shake-solution" data-solution hidden tabindex="-1"><h3>The full explanation</h3><p class="shake-equation">€100 × 1.20 × 0.80 = <strong>€96</strong></p><p>The increase takes the price to €120. The decrease is 20% of €120 (€24), so it removes more money than the original €20 increase.</p></section>
            </div>
            <div class="shake-completion" data-completion hidden><h3>You just tried the 30-second rule.</h3><p>The goal wasn't to answer perfectly. It was to make an honest attempt before receiving help.</p></div>
            <div class="shake-challenge-bottom"><button class="shake-text-button" type="button" data-reset hidden>Start over</button><a class="shake-text-link" href="#continue-reading" data-continue hidden>Continue Reading <span aria-hidden="true">↓</span></a></div>
            <p class="shake-private-note">Your answer stays on this page. It is never saved or sent.</p>
          </div>
          <a class="shake-skip-challenge" href="#continue-reading">Skip the challenge and keep reading <span aria-hidden="true">↓</span></a>
        </section>

        <section class="shake-comparison shake-feature" aria-labelledby="comparison-heading" data-tutor-comparison>
          <div class="shake-section-heading"><span class="shake-kicker">HOW THE HELP CHANGES</span><h2 id="comparison-heading">Same Question. Two Very Different Tutors.</h2><p>One AI solves the problem for you. The other helps you solve it yourself.</p></div>
          <div class="shake-tutor-tabs" role="tablist" aria-label="Compare tutoring styles"><button type="button" role="tab" id="instant-tab" aria-selected="true" aria-controls="instant-panel" tabindex="0" data-tutor-tab="instant">Instant Answers</button><button type="button" role="tab" id="guided-tab" aria-selected="false" aria-controls="guided-panel" tabindex="-1" data-tutor-tab="guided">Guided Learning</button></div>
          <p class="shake-scripted-note">Illustrative scripted conversations. This is not a live AI chat.</p>
          <div role="tabpanel" id="instant-panel" aria-labelledby="instant-tab" tabindex="0" data-tutor-panel="instant">
            <p class="shake-conversation-label">INSTANT ANSWERS</p>
            <dl class="shake-conversation"><div><dt>Student</dt><dd>How do I solve this problem?</dd></div><div><dt>AI</dt><dd>The jacket costs €96. First, €100 increases to €120. Then a 20% decrease reduces the price to €96.</dd></div></dl>
            <p class="shake-tutor-caption">Fast and convenient, but the student may skip the reasoning.</p>
          </div>
          <div role="tabpanel" id="guided-panel" aria-labelledby="guided-tab" tabindex="0" data-tutor-panel="guided" hidden>
            <p class="shake-conversation-label">GUIDED LEARNING</p>
            <dl class="shake-conversation"><div><dt>Student</dt><dd>How do I solve this problem?</dd></div><div><dt>AI</dt><dd>Before I explain, take 30 seconds to try it yourself. What would you calculate first?</dd></div><div><dt>Student</dt><dd>Maybe I should increase €100 by 20%?</dd></div><div><dt>AI</dt><dd>Exactly. What is the new price, and which amount should the next 20% be calculated from?</dd></div></dl>
            <p class="shake-tutor-caption">The AI encourages an independent attempt before providing targeted support.</p>
          </div>
          <noscript><p>The Guided Learning example is also included below for readers without JavaScript.</p><p>AI: Before I explain, take 30 seconds to try it yourself. What would you calculate first?</p><p>Student: Maybe I should increase €100 by 20%?</p><p>AI: Exactly. What is the new price, and which amount should the next 20% be calculated from?</p></noscript>
        </section>`, locale);
export const articleSources = (locale: string = "en") => localizeArticleFeature(`<section class="shake-prompt shake-feature" aria-labelledby="prompt-heading">
          <div class="shake-section-heading"><span class="shake-kicker">YOUR TURN</span><h2 id="prompt-heading">Make ChatGPT Refuse to Help You</h2><p>We've prepared a special study prompt inspired by the research. Copy it into ChatGPT and turn your AI assistant into a tutor that encourages you to think before giving you the answer.</p></div>
          <div class="shake-prompt-preview"><span class="shake-kicker">30-SECOND STUDY MODE</span><p>“Your job is not to think for me.<br /><strong>Your job is to make me think.</strong>”</p></div>
          <details class="shake-full-prompt" data-prompt-details><summary>Read the complete study prompt <span aria-hidden="true">+</span></summary><label for="study-prompt" class="shake-sr-only">Complete study mode prompt — select and copy</label><textarea id="study-prompt" readonly rows="19" spellcheck="false">You are my personal AI tutor, and we are using 30-Second Study Mode.

Your goal is to help me genuinely understand what I'm studying rather than simply finish assignments quickly.

Whenever I ask a question or give you a problem, follow these rules:

1. Before giving me an answer, ask me to spend 30 seconds thinking independently. Tell me to start a timer and wait until I send you my attempt.

2. Ask me what I tried, even if I think my answer is wrong.

3. Give me one small hint at a time instead of immediately revealing the complete solution.

4. Help me identify mistakes by asking questions that guide my reasoning.

5. If I remain stuck after making a serious attempt, or explicitly request a complete explanation, explain the solution clearly and step by step.

6. At the end, ask one brief follow-up question to check whether I understand the concept.

Keep your responses natural, concise and supportive. Adapt your explanations to my level.

Your job is not to think for me. Your job is to make me think.

Start by asking which subject or problem I want to work on.</textarea></details>
          <div class="shake-prompt-actions"><button class="shake-button" type="button" data-copy-prompt hidden>Copy Study Mode Prompt <span aria-hidden="true">↗</span></button><a class="shake-text-link" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT <span aria-hidden="true">↗</span></a></div>
          <noscript><p class="shake-noscript">Expand the complete prompt above, select its text and copy it manually.</p></noscript>
          <p class="shake-copy-status" role="status" aria-live="polite" data-copy-status>Copy the prompt, then paste it into a new ChatGPT conversation.</p>
          <p class="shake-prompt-note">ChatGPT cannot reliably enforce a real-time waiting period through prompt instructions alone. Use your own timer and share your attempt after 30 seconds.</p>
        </section>

        <section class="shake-sources shake-column" aria-labelledby="sources-heading"><p class="shake-kicker">FURTHER READING</p><h2 id="sources-heading">Research &amp; Sources</h2><p class="shake-sources-intro">The study concerns chess performance. The 30-second activity is an educational adaptation, not an intervention tested in the experiment.</p><ol><li><span class="shake-source-kind">Working paper</span><a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5604932">Self-Regulated AI Use Hinders Long-Term Learning <span aria-hidden="true">↗</span></a><p>Stefanos Poulidis, Hamsa Bastani and Osbert Bastani. Working-paper version, revised in 2026.</p></li><li><span class="shake-source-kind">Published proceedings</span><a href="https://doi.org/10.5465/AMPROC.2026.383bp">Academy of Management Proceedings · 2026 <span aria-hidden="true">↗</span></a><p>Conference proceedings version. DOI: 10.5465/AMPROC.2026.383bp.</p></li><li><span class="shake-source-kind">Knowledge at Wharton</span><a href="https://knowledge.wharton.upenn.edu/article/when-does-ai-assistance-undermine-learning/">When Does AI Assistance Undermine Learning? <span aria-hidden="true">↗</span></a><p>An explanation of the study and its implications for AI-assisted learning.</p></li><li><span class="shake-source-kind">INSEAD Knowledge</span><a href="https://knowledge.insead.edu/responsibility/how-demand-ai-assistance-undermines-learning">How On-Demand AI Assistance Undermines Learning <span aria-hidden="true">↗</span></a><p>The researchers explain the experiment, productive struggle and on-demand help.</p></li></ol></section>`, locale);
