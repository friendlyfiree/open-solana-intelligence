// Documentation integrity.
//
// OSI's public claim is that anything it asserts can be checked. That standard
// has to apply to the documentation too, otherwise the verification path a
// reader is pointed down ends at a 404 and the claim quietly becomes trust.
//
// This suite holds the docs to the same rules the product obeys:
//
//   * every internal link resolves to a file that exists;
//   * the on-chain identifiers a reader is told to check are identical in
//     every place they appear, so no page can send someone to the wrong
//     account;
//   * the maintainer track record's headline counts equal the number of
//     pieces of evidence actually listed underneath them;
//   * the English and Turkish entry points stay reachable from each other;
//   * house style holds.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");
let passed = 0;
function ok(name, condition) {
  assert.equal(Boolean(condition), true, name);
  passed += 1;
  process.stdout.write(`ok ${passed} - ${name}\n`);
}

const markdownFiles = [
  "README.md",
  "README.tr.md",
  "AGENTS.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "CODE_OF_CONDUCT.md",
  ...fs.readdirSync(path.join(root, "docs"))
    .filter((name) => name.endsWith(".md"))
    .map((name) => `docs/${name}`),
];

// 1. Every internal link resolves.
const broken = [];
for (const file of markdownFiles) {
  const source = read(file);
  const dir = path.dirname(path.join(root, file));
  for (const match of source.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = match[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const [pathPart] = target.split("#");
    if (!pathPart) continue;
    if (!fs.existsSync(path.resolve(dir, pathPart))) broken.push(`${file} -> ${target}`);
  }
}
ok(`every internal documentation link resolves (${markdownFiles.length} files checked)`,
  broken.length === 0 || assert.fail(`broken links:\n${broken.join("\n")}`));

// 2. The identifiers a reader is told to verify are the same everywhere.
// A reader who checks the wrong account has been misled just as effectively as
// one who was given no account at all.
const ONCHAIN = {
  "SAS program": "22zoJMtdu4tQc2PzL74ZUT7FrwgB1Udec8DdW4yw4BdG",
  "OSI Credential": "D2tsrEHEXYPL82chv5PuwsQtALv1i5hXrWZorqyefJgX",
  "OSI_VERIFIED_ANALYST schema": "897TYTVN9aQfLWj2BJyhByQawsSuydLZcTpanZWCtxKz",
};
const publicSurface = ["README.md", "README.tr.md", "docs/VERIFY.md"].map(read).join("\n");
for (const [label, address] of Object.entries(ONCHAIN)) {
  ok(`the published ${label} address is present and unambiguous`,
    publicSurface.includes(address));
}
// A base58 pubkey that appears in the verification guide but is not one of the
// documented accounts, an analyst wallet, or the issuer is a typo waiting to
// send someone to the wrong place.
const KNOWN_KEYS = new Set([
  ...Object.values(ONCHAIN),
  "FcwxSJJY6x7K4fPBzTVVtvaeYpg3E472ZNXL97aFmUkG",
  "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d",
  // The maintainer wallet, named as the Credential authority.
  "42VqbY8JghJuf4TcyzaQ9nzQ446W9L3zYTUL3no6XU4y",
]);
const verifyGuide = read("docs/VERIFY.md");
const strayKeys = [...verifyGuide.matchAll(/\b[1-9A-HJ-NP-Za-km-z]{43,44}\b/g)]
  .map((match) => match[0])
  .filter((key) => !KNOWN_KEYS.has(key));
ok("the verification guide contains no unexplained base58 account key",
  strayKeys.length === 0 || assert.fail(`unexplained keys: ${strayKeys.join(", ")}`));
// A credential is only as independent as whoever can issue it, so the guide
// names that party instead of leaving the issuer as a bare address.
ok("the verification guide states who controls credential issuance",
  /Who controls issuance/.test(verifyGuide)
  && verifyGuide.includes("42VqbY8JghJuf4TcyzaQ9nzQ446W9L3zYTUL3no6XU4y"));

// 2b. The default-deny proof in the verification guide names tables that exist.
//
// This check exists because the guide once told readers to expect 401 from a
// table called `reports_v2`, which has never existed. Production answered 404,
// and a reader following the page step by step got a result the page did not
// predict. On a project whose entire claim is "check it yourself", a
// verification instruction that does not reproduce is worse than no
// instruction: it spends the reader's trust rather than earning it.
const schemaSql = read("supabase/migrations/20260711092711_osi_v2_additive_schema.sql");
const declaredTables = new Set(
  [...schemaSql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z0-9_]+)/gi)]
    .map((match) => match[1].toLowerCase()));
ok(`the V2 additive schema declares its domain tables (${declaredTables.size} found)`,
  declaredTables.size >= 30 && declaredTables.has("cases") && declaredTables.has("event_receipts"));
// The entry points once said 32 after `wallet_profiles` made it 33. The domain
// model states the authoritative count, so every summary is held to it.
const domainTableCount = (read("docs/OSI_V2_DOMAIN_MODEL.md")
  .match(/Authoritative domain-table count: (\d+)/) || [])[1];
ok(`the entry points state the blueprint's domain-table count (${domainTableCount})`,
  Boolean(domainTableCount)
  && read("README.md").includes(`${domainTableCount} domain tables`)
  && read("README.tr.md").includes(`${domainTableCount} alan tablosu`)
  && read("docs/ARCHITECTURE.md").includes(`${domainTableCount} domain tables`));

// The guide's loop spans several backslash-continued lines; join them first.
const denyLoop = verifyGuide.replace(/\\\n\s*/g, " ").match(/for\s+T\s+in\s+([^;]+?);\s*do/);
ok("the verification guide contains a default-deny table loop", Boolean(denyLoop));
const denyTables = (denyLoop?.[1] || "").trim().split(/\s+/).filter(Boolean);
const undeclared = denyTables.filter((name) => !declaredTables.has(name.toLowerCase()));
ok(`every table the guide tells a reader to probe actually exists (${denyTables.length} probed)`,
  denyTables.length >= 5
  && (undeclared.length === 0
    || assert.fail(`the guide names tables that are not in the schema: ${undeclared.join(", ")}`)));

// The frozen V1 tables retain compatibility reads. Putting one of them in a
// list captioned "expect 401 on all of these" would manufacture a false
// failure in the reader's terminal.
const V1_LEGACY_TABLES = ["reports", "analysts", "profiles", "vouches", "requests", "bounty_boosts", "config"];
const leakedLegacy = denyTables.filter((name) => V1_LEGACY_TABLES.includes(name.toLowerCase()));
ok("the default-deny loop contains no frozen V1 table that would answer 200",
  leakedLegacy.length === 0 || assert.fail(`V1 tables in the deny list: ${leakedLegacy.join(", ")}`));
ok("the guide warns about the V1 tables that do answer 200, rather than leaving them to surprise a reader",
  V1_LEGACY_TABLES.every((name) => new RegExp(`\`${name}\``).test(verifyGuide))
  && /looks like a failure and is not/i.test(verifyGuide));
ok("the guide records the non-empty legacy config exception instead of claiming every V1 table is empty",
  /`config` retained two non-secret compatibility rows/.test(verifyGuide)
  && !/they hold no rows/.test(verifyGuide));

// 3. The track record's counts equal the evidence listed under them.
const proofOfWork = read("docs/PROOF_OF_WORK.md");
const sections = proofOfWork.split(/^# Appendix /m);
const countLinks = (text, pattern) => (text.match(pattern) || []).length;
const bountyLinks = countLinks(sections[1] || "", /arkm\.com\/explorer\/tx\//g);
const salesLinks = countLinks(sections[2] || "", /arkm\.com\/explorer\/tx\//g);
const listingLinks = countLinks(sections[3] || "", /arkm\.com\/marketplace\/listings\//g);
// The counts are read from the appendices, so the page can grow without this
// test being edited, but every stated number must still equal what is listed.
const listingSection = sections[3] || "";
const soldStart = listingSection.indexOf("## Purchased by buyers");
const listedStart = listingSection.indexOf("## Currently listed");
const soldLinks = soldStart < 0 ? -1 : countLinks(
  listingSection.slice(soldStart, listedStart < 0 ? undefined : listedStart),
  /arkm\.com\/marketplace\/listings\//g);
const listedLinks = listedStart < 0 ? 0 : countLinks(
  listingSection.slice(listedStart), /arkm\.com\/marketplace\/listings\//g);
const totalTransactions = bountyLinks + salesLinks;
const allTxLinks = [...`${sections[1] || ""}${sections[2] || ""}`.matchAll(
  /arkm\.com\/explorer\/tx\/(0x[0-9a-f]{64})/g)].map((m) => m[1]);
ok(`bounty payout count matches the transactions listed (${bountyLinks})`,
  bountyLinks > 0 && new RegExp(`\\| ${bountyLinks} \\| Bounty payout`).test(proofOfWork));
ok(`paid report sale count matches the transactions listed (${salesLinks})`,
  salesLinks > 0 && new RegExp(`\\| ${salesLinks} \\| Paid intelligence report sale`).test(proofOfWork));
ok("no payout or sale transaction is listed twice",
  new Set(allTxLinks).size === allTxLinks.length);
// Sold named listings settle as sale transactions, so the two rows genuinely
// overlap. A reader who adds them up must be told that, or the page inflates
// itself without meaning to.
ok("the track record states the overlap between sale transactions and named listings",
  /The second and third rows overlap/.test(proofOfWork)
  && /counts each transaction once/.test(proofOfWork)
  && proofOfWork.includes(`${totalTransactions} transactions tied to real, paid intelligence work`));
ok(`the verified totals count the same ${totalTransactions} transactions`,
  proofOfWork.replace(/\s+/g, " ").includes(`the ${totalTransactions} transactions in Appendices A and B`)
  && proofOfWork.includes(`All ${totalTransactions} succeeded`));
ok(`marketplace listing count matches the listings shown (${listingLinks})`,
  listingLinks === soldLinks + listedLinks
  && proofOfWork.includes(`| ${listingLinks} | Named marketplace research listings: ${soldLinks} sold, ${listedLinks} currently listed |`));
ok("the track record discloses its own lost submission rather than omitting it",
  /Disclosure on the X ICOs submission/.test(proofOfWork));
// The first place is the one placement a reader should not have to take from
// this page alone, so the sponsor's own announcement stays linked next to it.
// The last three sales settled in blocks dated 20, 20 and 25 August 2026, and
// an earlier revision placed them in September.
const proofOfWorkProse = proofOfWork.replace(/\s+/g, " ");
ok("the first place links to the sponsor's own announcement",
  /range\.org\/blog\/winners-of-solana-hackathon-bounty/.test(proofOfWork));
ok("the last three sales carry their settlement dates",
  proofOfWorkProse.includes("cleared on 20, 20 and 25 August 2026")
  && !proofOfWorkProse.includes("August and September 2026"));

// 4. Network status is stated, not implied, and both entry points carry it.
const readme = read("README.md");
const readmeTr = read("README.tr.md");
ok("the README states the real network size instead of describing it",
  /1 publication through an independent analyst quorum/.test(readme)
  && readme.includes("docs/NETWORK_STATUS.md"));
ok("the Turkish README carries the same network statement",
  /bağımsız analist yeter sayısı ile 1 yayımlama/.test(readmeTr)
  && readmeTr.includes("docs/NETWORK_STATUS.md"));
ok("network status records the bootstrap channel rather than hiding it",
  /maintainer_bootstrap/.test(read("docs/NETWORK_STATUS.md")));
const networkStatus = read("docs/NETWORK_STATUS.md");
ok("the dated public network snapshot matches the reproduced 2026-09-18 counts",
  networkStatus.includes("**Observed:** 2026-09-18")
  && /\| Public Cases \| 3 \|/.test(networkStatus)
  && /\| Cases sealed \| 1 \|/.test(networkStatus)
  && /\| Published Case Reports \| 2 \|/.test(networkStatus)
  && /\| Published Wire Reports \| 0 \|/.test(networkStatus)
  && /\| Analysts with an active profile \| 3 \|/.test(networkStatus)
  && /\| Publications through independent analyst quorum \| 1 \|/.test(networkStatus)
  && /\| Seals \| 1 \|/.test(networkStatus)
  && /All three live analysts/.test(networkStatus));
// The first seal was anchored a month after its challenge window closed. Both
// dates are on chain, so the gap is derivable whether or not the page mentions
// it. Accounting for it is pinned here so it cannot quietly drop out later.
ok("the snapshot accounts for the month between the window closing and the seal",
  /Why the seal is dated a month after its window closed/.test(networkStatus)
  && /closed on 2026-08-19/.test(networkStatus)
  && /anchored on 2026-09-18/.test(networkStatus)
  && /It was held for two\s+reasons/.test(networkStatus));
// The strongest thing the record can say about itself is also the one claim a
// reader cannot check, so the attribution and the no-recovery boundary are
// pinned with it. An outcome the owner relayed is never an OSI finding, and
// this project does not get to let that distinction erode quietly.
// Matched against whitespace-normalised prose. Pinning a sentence that a later
// reflow can split across lines fails for a reason that has nothing to do with
// the claim, which is how a guard rail teaches people to delete it.
const networkStatusProse = networkStatus.replace(/\s+/g, " ");
ok("the reported outcome on the sealed Case stays an owner report, not a finding",
  networkStatusProse.includes("The Case owner reports taking the published Report")
  && networkStatusProse.includes("OSI has not verified it")
  && networkStatusProse.includes(
    "approached no exchange and no authority and represented nobody")
  && networkStatusProse.includes("It is not a recovery, and OSI promises none")
  && networkStatusProse.includes(
    "rather than a finding of wrongdoing by anyone"));
// The single quorum publication cleared a weight gate that D21 calibrated for a
// floor-weight roster. A page whose whole purpose is refusing to flatter itself
// has to carry that qualifier next to the number, not in a migration only.
ok("the snapshot qualifies its one quorum publication with the D21 calibration",
  /20260807154829_osi_v2_cold_start_weight_gate_calibration\.sql/.test(networkStatus)
  && /has not yet run at\s+earned weight/.test(networkStatus));
// Every analyst on the live roster was invited from the maintainer's own
// network. "Independent" in this project is a database rule about authorship,
// not a claim about relationships, and a reader has to be told both.
ok("the snapshot discloses how the analyst roster formed",
  /\| Analysts invited from the maintainer's own network \| 3 \|/.test(networkStatus)
  && /\| Analysts who joined through public outreach \| 0 \|/.test(networkStatus)
  && networkStatusProse.includes(
    "It does not mean a reviewer with no relationship to the maintainer")
  && networkStatusProse.includes(
    "written and submitted from one of the maintainer's own wallets")
  && networkStatusProse.includes("but they are not investigative findings"));
ok("both READMEs carry the roster disclosure",
  readme.replace(/\s+/g, " ").includes(
    "colleagues from the maintainer's own analyst network")
  && readmeTr.replace(/\s+/g, " ").includes(
    "sürdürücünün kendi analist ağından"));
ok("both READMEs carry the current bounded private-read session lifetime",
  /30-minute inactivity window, 8-hour absolute lifetime/.test(readme)
  && /30 dakika hareketsizlik, 8 saat mutlak ömür/.test(readmeTr)
  && !/one signature per 5 minutes/.test(readme)
  && !/5 dakikada bir imza/.test(readmeTr));

// 4b. Public proof copy must preserve the transport boundary. A wallet
// signature is attributable proof, but it is not a mainnet transaction.
const userGuide = read("docs/USER_GUIDE.md");
const securityPolicy = read("SECURITY.md");
ok("the README opening distinguishes wallet signatures from Memo anchoring",
  /Actor-authored writes are wallet-signed and server-verified/.test(readme)
  && /public governance outcomes are anchored to Solana mainnet/.test(readme)
  && !/Every meaningful action[^\n]+anchored to Solana mainnet/.test(readme));
ok("the public work guide never invents a chain link for a wallet-signed review",
  /wallet-signed reviews remain explicitly off-chain/.test(userGuide)
  && /carry no invented block-explorer link/.test(userGuide));
ok("continuity copy distinguishes durable governance proof from record storage",
  /The governance proof/.test(securityPolicy)
  && /a Memo is provenance, not a content backup/.test(securityPolicy)
  && /Public record bodies still depend on the deployed database/.test(readme));
ok("the V2 blueprint index describes the running implementation rather than a design-only stage",
  /accepted constitutional and technical baseline for the\s+running V2 system/.test(read("docs/OSI_V2_README.md"))
  && !/Nothing here is implemented/.test(read("docs/OSI_V2_README.md")));

// 5. The two entry points stay reachable from each other.
ok("English and Turkish entry points cross-link",
  readme.includes("README.tr.md") && readmeTr.includes("README.md"));

// 6. The problem statement carries a number and a citable source.
for (const [label, source] of [["README.md", readme], ["README.tr.md", readmeTr]]) {
  ok(`${label} states the problem with a figure and a named source`,
    /chainalysis\.com\/blog\/crypto-hacking-stolen-funds-2026/.test(source)
    && /ic3\.gov\/AnnualReport/.test(source)
    && /26,500|26\.500/.test(source));
}

// 7. A named subject is told how to answer, and it does not require a wallet.
const rightOfReply = read("docs/RIGHT_OF_REPLY.md");
ok("the right-of-reply route for someone without a wallet is explicit",
  /You do not need a wallet, an account, or a\s+lawyer/.test(rightOfReply));
ok("erasure is reconciled with append-only storage rather than left contradictory",
  /Personal data, immutability, and erasure/.test(rightOfReply)
  && /never putting personal data\s+where it cannot be reached/.test(rightOfReply));

// 8. House style, on the reader-facing set.
//
// The `docs/OSI_V2_*` blueprints predate this rule and are specification
// documents rather than reader copy, so they are deliberately out of scope
// here. Everything a person actually lands on is in scope.
const READER_FACING = [
  "README.md",
  "README.tr.md",
  "AGENTS.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "CODE_OF_CONDUCT.md",
  "docs/ARCHITECTURE.md",
  "docs/USER_GUIDE.md",
  "docs/SELF_HOSTING.md",
  "docs/VERIFY.md",
  "docs/NETWORK_STATUS.md",
  "docs/PROOF_OF_WORK.md",
  "docs/RIGHT_OF_REPLY.md",
  "docs/OSI_PRODUCTION_FEATURE_STATUS.md",
];
for (const file of READER_FACING) {
  ok(`${file} contains no em dash`, !/—|&mdash;|&#8212;/.test(read(file)));
}

process.stdout.write(`Documentation integrity tests: ${passed} passed\n`);
