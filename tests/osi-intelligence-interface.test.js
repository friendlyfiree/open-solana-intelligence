// Dependency-free regression contract for the integrated intelligence interface.
// Run: node tests/osi-intelligence-interface.test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const index = read('index.html');
const baseCss = read('assets/css/00-theme-base.css');
const css = read('assets/css/70-intelligence-redesign.css');
const sectionsCss = read('assets/css/20-sections.css');
const shell = read('assets/js/94-navigation-shell.js');
const signal = read('assets/js/95-signal-interactions.js');
const routeStyles = read('assets/js/02-route-styles.js');
const walletWorkspace = read('assets/js/60-wallet-workspace.js');
const supportTransfer = read('assets/js/70-support-transfer.js');
const amountDialog = read('assets/js/72-amount-dialog.js');
const favicon = read('assets/favicon.svg');
const vercel = JSON.parse(read('vercel.json'));
const records = read('assets/js/84-public-records.js');
const cases = read('assets/js/v2-case-integration.js');
const safety = read('assets/js/20-safety-consensus.js');
const home = index.slice(index.indexOf('<section class="osi-home osi-home-hero"'), index.indexOf('<section class="sec" id="records-hero"'));

let assertions = 0;
function ok(value, message) {
  assertions += 1;
  if (!value) throw new Error('not ok ' + assertions + ' - ' + message);
  console.log('ok ' + assertions + ' - ' + message);
}

ok(index.includes('<header class="osi-global-header"'), 'one global navigation shell is integrated into index.html');
const globalHeader = index.slice(index.indexOf('<header class="osi-global-header"'), index.indexOf('</header>'));
ok((globalHeader.match(/data-global-view="registry"/g) || []).length === 1 && globalHeader.includes('>Home</button>'), 'global navigation exposes one explicit Home route');
ok(!/>How It Works<\/button>/.test(globalHeader) && shell.includes("hash === 'how-it-works'") && shell.includes("navigateSection('registry', 'how-osi-works', 'how-it-works', true)"), 'How It Works is a Home section with backward-compatible deep linking, not a duplicate global route');
ok(index.includes('<main id="main-content" tabindex="-1">') && index.includes('class="skip-link"'), 'main landmark and keyboard skip link are present');
ok((index.match(/data-osi-route-style/g) || []).length === 10 && index.includes('./assets/js/02-route-styles.js'), 'route-only CSS is preloaded behind the shared activation guard');
ok(routeStyles.includes("window.addEventListener('pointerdown'") && routeStyles.includes("window.addEventListener('keydown'") && routeStyles.includes("window.addEventListener('hashchange'") && routeStyles.includes("link.setAttribute('media', 'all')") && shell.includes('window.osiActivateRouteStyles()'), 'route CSS activates for direct, programmatic, pointer and keyboard navigation');
ok(walletWorkspace.includes("if(v!=='registry' && typeof window.osiActivateRouteStyles==='function')") && walletWorkspace.includes('function openWalletMenu()'), 'canonical view and wallet-menu paths expose their shared activation controls');
ok(shell.includes("identity: 'identity'") && shell.includes("workspace: 'workspace'") && walletWorkspace.includes("osiNavigate('identity')") && !walletWorkspace.includes("showView('identity')"), 'user and role workspaces participate in canonical history-aware navigation');
ok(!index.includes('id="tip-modal"') && index.includes('assets/js/70-support-transfer.js')
  && supportTransfer.includes("endsWith('/legacy.html')"),
  'primary app excludes the legacy OSI1 direct-tip modal while shared community helpers keep direct tips fail-closed');
ok(index.includes('id="sol-ask" role="dialog" aria-modal="true" aria-labelledby="sol-ask-h" aria-describedby="sol-ask-note" aria-hidden="true"') && index.includes('aria-label="Cancel transfer"'), 'V2 SOL support uses a named amount dialog with an accessible close control');
ok(baseCss.includes('.ap-modal:not(.open)') && baseCss.includes('.sol-ask:not(.open)') && baseCss.includes('.wb-menu:not(.open){display:none!important}'), 'closed analyst and SOL dialogs stay absent on the Home first paint before route CSS activates');
ok(amountDialog.includes("event.key === 'Escape'") && amountDialog.includes("event.key !== 'Tab'") && amountDialog.includes('returnFocus') && amountDialog.includes("m.setAttribute('aria-hidden', 'false')"), 'V2 amount dialog traps focus, closes on Escape, and restores focus');
ok(supportTransfer.includes("endsWith('/legacy.html')"), 'legacy OSI1 direct-tip runtime remains fail-closed outside legacy.html');
ok(index.indexOf('70-intelligence-redesign.css') > index.indexOf('v2-activation.css'), 'redesign CSS is the final cascade layer');
ok(index.indexOf('94-navigation-shell.js') > index.indexOf('99-app.js'), 'navigation enhancement loads after the existing application');
ok(index.indexOf('95-signal-interactions.js') > index.indexOf('94-navigation-shell.js'), 'signal enhancement loads after navigation without replacing product behavior');
ok(!index.includes('90-stream-canvas.js') && !index.includes('92-reveal-anim.js'), 'retired root-only animation runtimes are no longer loaded');
const externalScripts = [...index.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map((match) => match[0]);
ok(externalScripts.length > 1 && externalScripts.filter((tag) => !tag.includes('02-route-styles.js')).every((tag) => /\bdefer\b/.test(tag)), 'application scripts preserve order without blocking HTML parsing');
ok(Buffer.byteLength(index, 'utf8') < 150000 && !index.includes('data:image/'), 'primary document excludes the retired inline image payload');

for (const width of [640, 960, 1536]) {
  for (const extension of ['avif', 'webp']) {
    ok(fs.existsSync(path.join(root, 'assets', 'images', 'osi-intelligence-desk-' + width + '.' + extension)),
      width + 'px ' + extension + ' hero asset exists');
  }
}
ok(fs.existsSync(path.join(root, 'assets/images/osi-intelligence-desk-1536.jpg')), 'JPEG hero fallback exists');
ok(home.includes('<picture>') && home.includes('fetchpriority="high"') && home.includes('width="1536" height="1024"'), 'hero uses a responsive, dimensioned local picture');
ok(!/https?:\/\//.test(home) && !/data:image\//.test(home), 'new homepage has no remote or embedded image payload');
ok(index.includes('class="osi-eye-emblem" id="osi-about-emblem"') && index.includes('aria-labelledby="osi-eye-title osi-eye-desc"'), 'About uses a scalable, accessible OSI emblem without a boxed raster background');
ok(index.includes('Never used as a proof or verification seal.') && css.includes('.osi-about-wordmark .osi-eye-emblem'), 'About keeps the brand emblem visually distinct from proof status');

const homeSections = [...home.matchAll(/<section\b[^>]*class="[^"]*\bosi-home\b/g)];
const homeWords = home
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&[a-z0-9#]+;/gi, ' ')
  .trim()
  .split(/\s+/)
  .filter(Boolean);
ok(homeSections.length === 3, 'Home is limited to three strong product sections');
ok(homeWords.length <= Math.floor(866 * .45), 'Home copy remains at least 55 percent shorter than the 866-word baseline');
ok(!/osi-home-(?:perspectives|workspaces|network|records|boundaries)/.test(home), 'retired newspaper-style Home sections are absent from markup');

ok(home.includes('>Open a Case</button>') && home.includes('onclick="osiBrowsePublicCases()">Browse Public Cases</button>'), 'hero exposes the primary Case intake and public Case registry routes');
ok(home.includes('onclick="osiV2OpenMyReports()"') && home.includes('onclick="osiNavigate(\'prooflog\')"'), 'workflow controls call real Report and Proof Log routes');
ok(home.includes('class="art-manifest"') && home.includes('class="art-version art-version-current"') && home.includes('class="art-hash-ring"') && home.includes('Build a Versioned Report'), 'Report route visibly binds evidence manifest, immutable version and hash lock');
ok(home.includes('<strong>Review</strong>') && home.includes('onclick="osiV2OpenReviewQueue()"'), 'Home review step opens the authorized Review Queue');
ok(home.includes('No custody') && home.includes('Support never changes review, ranking, or governance'), 'money and governance boundaries are explicit');
ok(!/SAS|durable record fields|<span>Planned<\/span>/i.test(home), 'premature SAS and planned durable-record claims are absent');
ok(!home.includes('data-action-contract='), 'Home stays explanatory instead of duplicating the live action-contract surface');
ok(home.includes('Only when an eligible transfer confirms') && home.includes('<strong>After confirmation</strong>'), 'static proof model uses conditional verification language');
for (const action of ['case', 'report', 'wire', 'analyst', 'review', 'governance', 'money', 'proof', 'operations']) {
  ok((index.match(new RegExp(`data-action-contract="${action}"`, 'g')) || []).length === 1,
    `${action} action contract appears exactly once`);
}
const platformMenuStart = index.indexOf('id="platform-menu"');
const platformMenu = index.slice(platformMenuStart, index.indexOf('<button class="osi-nav-link"', platformMenuStart));
const walletMenu = index.slice(index.indexOf('id="wbMenu"'), index.indexOf('</header>'));
ok((platformMenu.match(/data-action-contract=/g) || []).length === 5, 'Platform menu owns its five public and governance action contracts');
ok((walletMenu.match(/data-action-contract=/g) || []).length === 4, 'wallet menu owns its four private and maintainer action contracts');
ok(/id="maintainerAccessMenu"[^>]*style="display:none"[^>]*data-action-contract="operations"/.test(walletMenu), 'Operations stays hidden behind the maintainer capability gate');

ok(shell.includes("op: 'list_public_cases'") && shell.includes("op: 'list_public_profiles'"), 'homepage reads only dedicated public endpoints');
ok(!/(details_private|summary_private|restricted_detail|private_note)/.test(shell), 'homepage bundle does not request or render restricted fields');
ok(shell.includes('homeCache.cases = null;') && shell.includes('homeCache.analysts = null;')
  && shell.includes('renderHomeCasesError();') && shell.includes('renderAnalystError();'),
  'a failed public read clears the lists used to redraw Home after a language switch');
ok(shell.includes("event.key === 'Escape'") && shell.includes("event.key !== 'Tab'"), 'menus implement Escape and mobile focus trapping');
ok(shell.includes('window.addEventListener(\'popstate\'') && shell.includes('window.history.pushState'), 'navigation supports browser history');
ok(signal.includes('requestAnimationFrame') && signal.includes('IntersectionObserver'), 'signal motion is frame-throttled and viewport-scoped');
ok(signal.includes('prefers-reduced-motion: reduce') && signal.includes('(pointer: fine)'), 'pointer illumination respects motion and input capabilities');
ok(signal.includes('var SIGNAL_TIMING = { step: 2200 }') && signal.includes('var SIGNAL_STATES = ['), 'hero signal sequence uses one named calm timing contract');
for (const state of ['WALLET_SIGNED', 'REVIEW_QUORUM', 'CHALLENGE_WINDOW', 'MEMO_ANCHORED', 'SOL_TRANSFER_VERIFIED']) {
  ok(signal.includes(`'${state}'`), `signal sequence includes truthful ${state} state`);
}

ok(css.includes('@media (prefers-reduced-motion: reduce)'), 'reduced-motion behavior is defined');
ok(css.includes('@media (max-width: 390px)'), '390px mobile layout is explicitly covered');
ok(/@media \(max-width: 980px\)[\s\S]*?\.fb-btn\s*\{\s*display:\s*none !important/.test(css), 'mobile and tablet content are not obscured by the duplicate floating Feedback control');
ok(/@media \(max-width: 980px\)[\s\S]*?\.osi-platform-menu\s*\{[\s\S]*?max-height:\s*none;[\s\S]*?overflow-y:\s*visible/.test(css), 'mobile Platform navigation uses the drawer scroll instead of a nested scrollbar');
ok(/\.ap-modal-x\{[^}]*width:44px;[^}]*height:44px/.test(sectionsCss), 'analyst profile close control preserves a 44px touch target');
ok(/\.cr-copy\{[^}]*min-width:40px;[^}]*min-height:40px/.test(sectionsCss)
  && /#prooflog \.plc-copy\{[^}]*min-width:40px;[^}]*min-height:40px/.test(sectionsCss),
  'public record and Proof Log copy controls preserve 40px touch targets');
ok(index.includes('<button type="button" onclick="copyContact(event)" aria-label="Copy feedback contact email">Feedback</button>')
  && index.includes('<button class="fb-btn" type="button" onclick="copyContact(event)" aria-label="Copy feedback contact email"'),
  'Feedback copy actions use button semantics and identify their effect');
ok(/\.osi-brand\s*\{[\s\S]*?min-height:\s*44px/.test(css)
  && /\.osi-language-control\s*\{[\s\S]*?min-height:\s*44px/.test(css)
  && /\.osi-language-control select\s*\{[\s\S]*?min-height:\s*44px/.test(css)
  && /\.osi-header-case,[\s\S]*?\.wallet-btn\s*\{[\s\S]*?min-height:\s*44px !important/.test(css)
  && /@media \(max-width: 980px\)[\s\S]*?\.osi-mobile-nav-toggle\s*\{[\s\S]*?width:\s*44px;[\s\S]*?height:\s*44px/.test(css),
  'header controls preserve the 44px touch target floor');
ok(!/transition\s*:\s*all/i.test(css), 'redesign avoids transition-all');
ok(!/#ff7a3d|#ff5a1f|#f97316|#ea580c/i.test(css), 'redesign introduces no orange or red-orange primary color');
ok(favicon.includes('#08090d') && favicon.includes('#ff4d5f') && favicon.includes('#f5f0e8'), 'favicon follows the red signal and platinum identity');
ok(vercel.redirects.some((redirect) => redirect.source === '/favicon.ico'
  && redirect.destination === '/assets/favicon.svg'
  && redirect.permanent === true), 'the conventional favicon path resolves to the existing OSI icon');
ok(css.includes(':focus-visible') && css.includes('outline: 2px solid'), 'visible keyboard focus is preserved');
ok(/\.osi-hero-lede\s*\{[\s\S]*?font-size:\s*clamp\(16px,\s*1\.25vw,\s*18px\)/.test(css), 'hero body copy preserves a comfortable reading size');
ok(shell.includes("document.documentElement.classList.add('nav-open')") && shell.includes("document.documentElement.classList.remove('nav-open')"), 'mobile drawer locks and releases the document root');
for (const marker of [
  'class="cr-aside" aria-label="Public Records trust console" tabindex="0"',
  'class="lb-aside" aria-label="Reputation system" tabindex="0"',
  'class="pl-aside" aria-label="Proof log reference" tabindex="0"',
  'class="wire-side" aria-label="Wire guide" tabindex="0"'
]) {
  ok(index.includes(marker), 'mobile horizontal reference region remains keyboard scrollable');
}
ok(index.includes('id="pl-dash" role="region" aria-label="Proof Log summary" tabindex="0"'), 'mobile Proof Log summary strip is a named keyboard-scrollable region');
const about = index.slice(index.indexOf('<section class="sec osi-about"'), index.indexOf('<div class="fo-modal" id="apx-modal"'));
ok(about.includes('Product boundary') && about.includes('Proof vocabulary') && about.includes('Protocol principles') && !/\babt-|\bab-/.test(about), 'About uses the shared design system without repeating the Home lifecycle card wall');
ok(about.includes('Wallet-signed and server-verified. Never labeled on-chain.') && about.includes('Memo-anchored on Solana only after the exact transaction confirms.') && about.includes('Verified SOL'), 'About preserves distinct and truthful proof vocabulary');
ok(about.includes('class="osi-about-record-model" aria-label="OSI public record contract"')
  && ['Attributable input', 'Exact artifact', 'Independent review', 'Open disagreement'].every((label) => about.includes(label)),
  'About hero explains the record contract instead of using the emblem as empty decoration');
ok(about.includes('aria-label="Core OSI commitments"')
  && about.includes('<dd>Public evidence</dd>')
  && about.includes('<dd>Count and weight gates</dd>')
  && about.includes('<dd>Challengeable record</dd>'),
  'About makes source, review, and outcome boundaries scannable without invented metrics');
ok(css.includes('--about-accent: var(--amber)')
  && css.includes('#about-hero .osi-button-primary')
  && css.includes('.osi-about-model-steps'),
  'About uses the accepted amber identity for navigation while preserving the crimson signal as a boundary mark');
ok(!about.includes('\u2014') && about.includes('Process, not verdict'), 'About copy stays concise and preserves the process-not-verdict boundary');
ok(css.includes('.osi-about-hero') && css.includes('.osi-about-proof-grid') && css.includes('@keyframes osi-report-bind'), 'About and Report illustration have shared responsive visual styling');
ok(index.includes('<form class="adm-card" onsubmit="event.preventDefault();admLogin()">') && index.includes('id="admMsg" role="status" aria-live="polite"'), 'maintainer sign-in is keyboard-submittable and reports status accessibly');
ok(!/onclick="[^"]*showView\(/.test(index), 'visible document actions use canonical navigation instead of bypassing history state');

ok(!records.includes('reports.updated_at') && !records.includes('created_at,updated_at'), 'legacy public record query does not request a missing column');
const idContext = { Math };
vm.runInNewContext(records.slice(records.indexOf('function crStableIdHash'), records.indexOf('function crCountTokens')), idContext);
const legacyRefA = idContext.osiCaseId('rep_1782886895974');
const legacyRefB = idContext.osiCaseId('rep_1782633406125');
ok(legacyRefA !== legacyRefB && /^OSI-[A-Z0-9]{6}-[A-F0-9]{8}$/.test(legacyRefA), 'legacy fallback references are stable and do not collapse records with a shared prefix');
ok(records.includes("return '<article class=\"'+cls+'\" data-cid=\"'+crAttr(r.id)+'\">'") && !records.includes('role="button" tabindex="0" onclick="openCaseRecord'), 'public record cards avoid nested interactive controls');
ok(index.includes('id="cr-drawer" aria-hidden="true" hidden') && index.includes('aria-modal="true" aria-labelledby="cr-drawer-title"'), 'public record drawer starts hidden and exposes modal semantics');
ok(records.includes("event.key==='Escape'") && records.includes('crDrawerReturnFocus') && records.includes("event.key!=='Tab'"), 'public record drawer closes on Escape, traps focus and restores the trigger');
ok(records.includes("crT('Copy transaction signature {signature}',{signature:displayedSigShort})")
  && records.includes('crCopyTx(&quot;\'+crAttr(displayedSig)+\'&quot;,this)')
  && records.includes("button.textContent=crT('Copied')")
  && records.includes("crT('Transaction signature copied {signature}',{signature:compact})"),
  'public record copy controls identify their target and expose confirmed copy feedback');
ok(records.includes("if(!copied) throw new Error('copy_command_failed')")
  && records.includes("crT('Could not copy automatically. Select the transaction signature and copy it manually.')"),
  'public record copy fallback never reports success when the browser copy command fails');
ok(records.includes('Imported test material') && records.includes('Treat certainty claims as unverified.'), 'legacy test and certainty language is visibly qualified');
ok(!index.includes('Recently updated</option>'), 'unsupported recently-updated sort is not exposed');
ok(!safety.includes('setTimeout(welcomeShow, 800)'), 'first load no longer forces an unsolicited briefing modal');
ok(!index.includes('12-demo-briefing.js') && !index.includes('id="demo-root"'), 'production document contains no briefing or demo runtime');
ok(cases.includes("setReviewNavigationVisibility(state.capabilities.analyst_eligible===true||state.capabilities.maintainer_access===true)"), 'review navigation is revealed only from server-derived capability');

const ids = [...index.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = ids.filter((id, position) => ids.indexOf(id) !== position);
ok(duplicateIds.length === 0, 'integrated document has no duplicate IDs');
ok((index.match(/How a record becomes public/g) || []).length === 1, 'public-record explanation remains unique');

console.log('1..' + assertions);
