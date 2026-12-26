const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const WALLET = '11111111111111111111111111111111';
const OTHER = '11111111111111111111111111111112';
const TX = '2'.repeat(88);
const CASE_REF = 'OSI-E1B2C3D4E5F60718';
const AI_CASE_REF = 'OSI-A1B2C3D4E5F6';
const AI_PACK_REF = 'OSI-AP-A1B2C3D4E5F6';
const AI_VERSION_REF = 'OSI-APV-A1B2C3D4E5F60718';
const AI_REVIEW_REF = 'OSI-APR-A1B2C3D4E5F60718';
const PRIVATE_REF = 'OSI-C-PRIVATE000000001';
const LEGACY_IMPORT_REF = 'OSI-C-LEGACYIMPORT001';
const REPORT_REF = 'OSI-RPT-A1B2C3D4E5F6';
const VERSION_REF = 'OSI-RV-A1B2C3D4E5F60718';
const RESOLUTION_REPORT_REF = 'OSI-RPT-111111111111';
const RESOLUTION_LEADER_VERSION_REF = 'OSI-RV-1111111111111111';
const RESOLUTION_CURRENT_VERSION_REF = 'OSI-RV-1111111111111112';
const NO_PARENT_REPORT_REF = 'OSI-RPT-333333333333';
const NO_PARENT_VERSION_REF = 'OSI-RV-3333333333333333';
const WIRE_REPORT_REF = 'OSI-WR-A1B2C3D4E5F6';
const WIRE_VERSION_REF = 'OSI-WV-A1B2C3D4E5F60718';
const CHALLENGE_EVIDENCE_ID = '88888888-8888-4888-8888-888888888888';
const MY_CHALLENGE_REF = 'OSI-CHL-A1B2C3D4E5F60718';
const PRIVATE_SENTINEL = 'PRIVATE_FIXTURE_SENTINEL';
const WIRE_PRIVATE_SENTINEL = 'WIRE_PRIVATE_FIXTURE_SENTINEL';
const AI_RESTRICTED_SENTINEL = 'AI_RESTRICTED_FIXTURE_SENTINEL';
const AI_LONG_TOKEN = '3'.repeat(240);
const ROLE_WALLETS = Object.freeze({
  legacy: WALLET,
  ordinary_wallet: WALLET,
  analyst_candidate: '11111111111111111111111111111115',
  verified_analyst: '11111111111111111111111111111116',
  maintainer: '11111111111111111111111111111117',
  maintainer_wallet_only: '11111111111111111111111111111117',
  maintainer_auth_only: '11111111111111111111111111111118',
  report_author: OTHER,
});
const APPLICATION_ID = '55555555-5555-4555-8555-555555555555';
const APPLICATION_VERSION_ID = '66666666-6666-4666-8666-666666666666';
const APPLICATION_VERSION_REF = 'OSI-APP-B1B2C3D4E5F6';
const now = Date.now();
const iso = (offsetDays) => new Date(now + offsetDays * 86_400_000).toISOString();

const proofRows = [
  { event_type: 'CASE_REVIEWED', label: 'Wallet-signed and server-verified', actor_wallet: OTHER, actor_role: 'analyst', decision: 'approve', occurred_at: iso(-8) },
  { event_type: 'CASE_OPENED', label: 'Memo-anchored on Solana', actor_wallet: OTHER, actor_role: 'analyst', decision: 'open', occurred_at: iso(-7), tx_sig: TX, solscan_url: `https://solscan.io/tx/${TX}` },
  { event_type: 'CASE_REPORT_REVIEW_CAST', public_ref: VERSION_REF, label: 'Wallet-signed and server-verified', actor_wallet: OTHER, actor_role: 'analyst', decision: 'approve', occurred_at: iso(-6) },
  { event_type: 'CASE_REPORT_REVIEW_CAST', public_ref: VERSION_REF, label: 'Wallet-signed and server-verified', actor_wallet: ROLE_WALLETS.verified_analyst, actor_role: 'analyst', decision: 'approve', occurred_at: iso(-5) },
  { event_type: 'REPORT_PUBLISHED', public_ref: VERSION_REF, label: 'Memo-anchored on Solana', actor_wallet: OTHER, actor_role: 'analyst', decision: 'publish', occurred_at: iso(-4), tx_sig: TX, solscan_url: `https://solscan.io/tx/${TX}` },
  {
    event_type: 'REWARD_PAYMENT_CONFIRMED', label: 'SOL transfer verified on Solana',
    actor_wallet: WALLET, actor_role: 'case_owner', decision: 'paid', occurred_at: iso(-1),
    tx_sig: TX, solscan_url: `https://solscan.io/tx/${TX}`,
    payment_proof: {
      cluster: 'mainnet-beta', finality: 'finalized', payer_wallet: WALLET,
      recipient_manifest: [{ wallet: OTHER, amount_lamports: '1000000000', recipient_type: 'report_author', target_ref: VERSION_REF }],
      total_lamports: '1000000000', target_public_ref: CASE_REF,
      memo_verified: true, transfers_verified: true, slot: '123456', block_time: iso(-1),
    },
  },
  { event_type: 'CHALLENGE_WINDOW_OPENED', label: 'System event', actor_wallet: '', actor_role: 'system', decision: 'recorded', occurred_at: iso(-2) },
];

const reviews = [
  { reviewer_wallet: OTHER, reviewer_role: 'analyst', decision: 'approve_open', reason_code: 'public_scope_clear', weight: .5, is_active: true, proof_label: 'Wallet-signed and server-verified', created_at: iso(-8) },
];

const richCase = {
  public_ref: CASE_REF,
  title: 'Reviewed transfer-path investigation',
  summary: 'Public-safe evidence is attached to an independently reviewed and challengeable process.',
  category: 'exploit', risk_tier: 'high', visibility: 'public', stage: 'in_challenge_window',
  created_at: iso(-9), submitted_by_wallet: WALLET,
  evidence: [{ kind: 'onchain_tx', ref: TX, sha256: 'a'.repeat(64) }],
  challenge_evidence: [{
    kind: 'onchain_tx', ref: TX, sha256: 'a'.repeat(64),
    challenge_evidence_id: CHALLENGE_EVIDENCE_ID,
  }],
  reviews,
  reports: [{
    public_ref: REPORT_REF,
    current_version: { version_ref: VERSION_REF, version_no: 1, lifecycle_state: 'published', published_at: iso(-4) },
    content_public_safe: 'Public-safe Report summary for the exact current published version.',
    published: true,
    versions: [{ version_ref: VERSION_REF, lifecycle_state: 'published' }],
  }],
  governance: {
    resolution: {
      state: 'in_challenge_window', winning_report_version_ref: VERSION_REF,
      challenge_window_opens_at: iso(-1), challenge_window_closes_at: iso(6),
      selection_quorum: { leader_version_ref: VERSION_REF, leader_count: 3, leader_weight: 4.75, required_count: 3, required_weight: 4.5, tie_unresolved: false },
      seal_quorum: { approve_count: 0, approve_weight: 0, required_count: 3, required_weight: 4.5, ready: false },
      reviews: [{ phase: 'selection', target_version_ref: VERSION_REF, reviewer_wallet: OTHER, decision: 'select', weight: 1.5, public_rationale: 'The exact version has the strongest reviewed evidence manifest.', proof_label: 'Wallet-signed and server-verified', created_at: iso(-2) }],
    },
    challenges: [{
      public_ref: 'OSI-CH-A1B2C3D4E5F6', state: 'under_review', blocking: true,
      challenger_wallet: OTHER, public_safe_summary: 'A cited transfer needs additional independent context.',
      admissibility_deadline_at: iso(1), review_deadline_at: iso(4),
      reviews: [{ phase: 'adjudication', reviewer_wallet: WALLET, decision: 'accept', weight: .5, public_rationale: 'Additional evidence review is warranted.', proof_label: 'Wallet-signed and server-verified', created_at: iso(-.5) }],
      outcome_quorum: { accept_count: 1, accept_weight: .5, reject_count: 0, reject_weight: 0, required_count: 3, required_weight: 4.5 },
    }],
  },
  money: {
    reward: {
      state: 'pledged', status: 'partially_fulfilled', amount_lamports: '3000000000',
      confirmed_lamports: '1000000000', outstanding_lamports: '2000000000',
      winning_report_author_wallet: OTHER, winning_report_version_ref: VERSION_REF,
      payments: [{ amount_lamports: '1000000000', state: 'confirmed', confirmed_at: iso(-1), solscan_url: `https://solscan.io/tx/${TX}` }],
    },
    support_options: [{ target_type: 'report_version', target_ref: VERSION_REF, wallet: OTHER, label: 'Published Report author' }],
    confirmed_support: [{ support_type: 'voluntary', amount_lamports: '100000000', state: 'confirmed', confirmed_at: iso(-1), solscan_url: `https://solscan.io/tx/${TX}` }],
  },
  proof_log: proofRows,
};

const aiCase = {
  ...richCase,
  public_ref: AI_CASE_REF,
  title: 'AI Pack evidence-layer fixture',
  summary: 'A fixture Case with approved evidence for the native AI Pack drawer.',
  stage: 'open_public',
  submitted_by_wallet: OTHER,
  governance: {},
  money: {},
  reports: [],
  proof_log: [],
};

const publicCases = [
  richCase,
  aiCase,
  { ...richCase, public_ref: 'OSI-C-PLEDGED00000001', title: 'Pledged reward state', stage: 'open_public', money: { reward: { status: 'pledged' } }, governance: {}, reports: [], proof_log: [] },
  { ...richCase, public_ref: 'OSI-C-FULFILLED000001', title: 'Fulfilled reward state', stage: 'sealed', money: { reward: { status: 'fulfilled' } }, governance: {}, reports: [], proof_log: proofRows },
];

const resolutionSelectionCase = {
  ...richCase,
  public_ref: 'OSI-C-1111111111111111',
  title: 'Resolution selection control fixture',
  stage: 'resolution_selection',
  submitted_by_wallet: OTHER,
  reports: [{
    public_ref: RESOLUTION_REPORT_REF,
    current_version: { version_ref: RESOLUTION_CURRENT_VERSION_REF },
    versions: [
      { version_ref: RESOLUTION_LEADER_VERSION_REF, lifecycle_state: 'superseded' },
      { version_ref: RESOLUTION_CURRENT_VERSION_REF, lifecycle_state: 'published' },
    ],
  }],
  governance: {
    resolution: {
      public_ref: 'OSI-RES-1111111111111111',
      state: 'selection_open',
      selection_quorum: {
        leader_version_ref: RESOLUTION_LEADER_VERSION_REF,
        leader_count: 3,
        leader_weight: 4.75,
        required_count: 3,
        required_weight: 4.5,
        tie_unresolved: false,
      },
      reviews: [],
    },
    challenges: [],
  },
  money: {},
  proof_log: [],
};

const noParentBootstrapCase = {
  ...richCase,
  public_ref: 'OSI-C-3333333333333333',
  title: 'No-parent D17 finalization fixture',
  stage: 'open_public',
  submitted_by_wallet: OTHER,
  reports: [{
    public_ref: NO_PARENT_REPORT_REF,
    current_version: { version_ref: NO_PARENT_VERSION_REF },
    versions: [{ version_ref: NO_PARENT_VERSION_REF, lifecycle_state: 'published' }],
  }],
  governance: {},
  money: {},
  proof_log: [],
};

const sealReadyCase = {
  ...richCase,
  public_ref: 'OSI-C-2222222222222222',
  title: 'Seal-ready lifecycle control fixture',
  stage: 'resolved',
  submitted_by_wallet: OTHER,
  governance: {
    resolution: {
      public_ref: 'OSI-RES-2222222222222222',
      state: 'in_challenge_window',
      winning_report_version_ref: VERSION_REF,
      challenge_window_opens_at: iso(-9),
      challenge_window_closes_at: iso(-2),
      selection_quorum: { leader_version_ref: VERSION_REF, leader_count: 3, leader_weight: 4.75, required_count: 3, required_weight: 4.5, tie_unresolved: false },
      seal_quorum: { approve_count: 3, approve_weight: 4.75, required_count: 3, required_weight: 4.5, ready: true },
      reviews: [],
    },
    challenges: [],
  },
  money: {},
  proof_log: [],
};

const privateCase = {
  ...richCase, public_ref: PRIVATE_REF, title: 'Private owner workspace', visibility: 'private', stage: 'submitted',
  details_restricted: PRIVATE_SENTINEL, governance: {}, reports: [], proof_log: [], money: {},
};
const rejectedCase = {
  ...privateCase,
  title: 'Rejected Case ready for owner appeal',
  stage: 'initial_rejected',
  reviews: [
    { reviewer_wallet: OTHER, reviewer_role: 'analyst', decision: 'reject', reason_code: 'duplicate_or_out_of_scope', weight: 1, is_active: true, proof_label: 'Wallet-signed and server-verified', created_at: iso(-2) },
    { reviewer_wallet: ROLE_WALLETS.verified_analyst, reviewer_role: 'analyst', decision: 'reject', reason_code: 'duplicate_or_out_of_scope', weight: 1, is_active: true, proof_label: 'Wallet-signed and server-verified', created_at: iso(-1) },
  ],
  proof_log: [{ event_type: 'CASE_INITIAL_REVIEW_REJECTED', actor_wallet: OTHER, actor_role: 'analyst', decision: 'reject', label: 'Memo-anchored on Solana', occurred_at: iso(-1), solscan_url: `https://solscan.io/tx/${TX}` }],
};
const legacyImportPrivateDraft = {
  ...privateCase,
  public_ref: LEGACY_IMPORT_REF,
  title: 'Hidden legacy import fixture',
  category: 'legacy_import',
  stage: 'draft',
};
const maintainerOperationalCases = [richCase, legacyImportPrivateDraft].filter((item) => (
  item.category !== 'legacy_import' && !item.archived_at
));

function version(no, state, decisions) {
  return {
    id: `33333333-3333-3333-3333-33333333333${no}`,
    version_ref: `${VERSION_REF.slice(0, -1)}${no}`, version_no: no, lifecycle_state: state,
    body_private: `Restricted version ${no} narrative for authorized fixture rendering.`,
    content_public_safe: `Public-safe version ${no} summary.`, evidence_snapshot_hash: String(no).repeat(64),
    submitted_at: iso(-6 + no), evidence: [{ ordinal: 1, kind: 'onchain_tx', ref: TX }],
    // Production shape: a version's proof is its submission receipt, and the
    // server stamps every non-bootstrap receipt with decision_channel standard.
    proof: { event_type: 'CASE_REPORT_VERSION_SUBMITTED', decision_channel: 'standard', decision_channel_label: null, proof_type: 'solana_memo', server_verified: true, tx_sig: TX, occurred_at: iso(-6 + no) },
    quorum: { approve_count: 3, approve_weight: 4.75, required_count: 3, required_weight: 4.5, approve_ready: true },
    publication_capability: {
      standard_quorum_ready: state === 'in_review',
      standard_publication_reason_code: state === 'in_review' ? null : 'standard_quorum_not_ready',
      maintainer_bootstrap_reason_code: null,
      bootstrap: {
        enabled: true, active: true, tier: 'bootstrap_tier_1',
        eligible_analyst_count: 1, required_analyst_count: 1, required_analyst_weight: 0,
      },
    },
    reviews: decisions.map((decision, index) => ({
      reviewer_wallet: index ? WALLET : OTHER, reviewer_handle: `reviewer${index + 1}`,
      decision, reason_code: 'evidence_reviewed', public_rationale: `${decision} rationale remains attributable in immutable history.`,
      private_note: `Restricted ${decision} note.`, weight: index ? .5 : 1.5, tier_snapshot: index ? 'probationary' : 'verified',
      is_active: index === decisions.length - 1, created_at: iso(-3 + index / 10), proof: { proof_type: 'wallet_signed_server_verified' },
    })),
  };
}

const reportFixture = {
  case_public_ref: CASE_REF, report_public_ref: REPORT_REF, author_wallet: OTHER,
  current_version_ref: `${VERSION_REF.slice(0, -1)}3`, current_version_no: 3,
  current_published_version_ref: `${VERSION_REF.slice(0, -1)}1`, revision_eligible: true,
  review_mutations_enabled: true, access: 'analyst',
  can_cast_analyst_review: true,
  can_publish_via_maintainer_bootstrap: false,
  versions: [
    version(1, 'published', ['approve']),
    version(2, 'in_review', ['reject', 'request_revision']),
    version(3, 'submitted', ['abstain']),
  ],
};

const aiPackFixture = {
  viewer_role: 'analyst',
  packs: [{
    public_ref: AI_PACK_REF,
    case_public_ref: AI_CASE_REF,
    pack_type: 'exchange',
    current_version_ref: AI_VERSION_REF,
    versions: [{
      version_ref: AI_VERSION_REF,
      version_no: 1,
      lifecycle_state: 'review_required',
      created_at: iso(-1),
      created_by_wallet: OTHER,
      created_by_role: 'analyst',
      content_public_brief: `Public evidence-layer fixture ${AI_LONG_TOKEN}`,
      content_owner_safe: `Owner-safe fixture ${AI_LONG_TOKEN}`,
      content_analyst_restricted: `${AI_RESTRICTED_SENTINEL} lawful context ${AI_LONG_TOKEN}`,
      confidence_profile: {
        public_verifiability: { label: 'High', basis: 'All public citations are independently retrievable.' },
        onchain_reproducibility: { value: 2, denominator: 2, basis: 'Both cited transactions resolve on mainnet.' },
        evidence_coverage: { status: 'partial', basis: 'One open Case question remains.' },
        source_consistency: { label: 'Corroborated', basis: 'Two independent sources agree.' },
        analyst_attestation: { value: 1.5, basis: 'Count gate remains unmet.' },
      },
      staleness: {
        public: { stale: false },
        owner_safe: { stale: true, stale_at: iso(-.25), reason: 'Owner-safe evidence changed after generation.' },
        analyst_restricted: { stale: false },
      },
      quorum: { approve_count: 1, approve_weight: 1.5, required_count: 2, required_weight: 2.5, ready: false },
      reviews: [{
        review_public_ref: AI_REVIEW_REF,
        reviewer_wallet: WALLET,
        decision: 'support',
        weight: 1.5,
        public_rationale: 'The artifact remains evidence-bound but needs one more independent analyst.',
        proof_label: 'Wallet-signed and server-verified',
        created_at: iso(-.5),
      }],
      can_review_exact_version: true,
      review_prerequisite: null,
      can_finalize: false,
      finalize_prerequisite: 'Needs one more independent analyst and 1.00 counted weight.',
    }],
  }],
};

const wireFixture = {
  wire_report_public_ref: WIRE_REPORT_REF,
  status: 'active',
  current_version_ref: `${WIRE_VERSION_REF.slice(0, -1)}2`,
  current_version_no: 2,
  current_published_version_ref: null,
  revision_eligible: true,
  versions: [1, 2].map((no) => ({
    version_ref: `${WIRE_VERSION_REF.slice(0, -1)}${no}`,
    version_no: no,
    lifecycle_state: 'submitted',
    title_public_safe: `Wire fixture version ${no}`,
    content_public_safe: `Public-safe Wire fixture summary ${no} remains private before independent publication.`,
    body_private: `${WIRE_PRIVATE_SENTINEL} restricted analysis version ${no} records transaction order, alternatives, and source limits.`,
    uncertainties_private: `Attribution remains uncertain for Wire fixture version ${no}.`,
    evidence_snapshot_hash: String(no).repeat(64),
    revision_reason_code: no === 1 ? null : 'clarification',
    supersedes_version_ref: no === 1 ? null : `${WIRE_VERSION_REF.slice(0, -1)}1`,
    submitted_at: iso(-3 + no),
    evidence: [{ ordinal: 1, kind: 'onchain_tx', ref: TX, sha256: 'a'.repeat(64) }],
    proof: { proof_type: 'solana_memo', server_verified: true, tx_sig: TX, occurred_at: iso(-3 + no) },
  })),
};

const publicWireListItem = {
  wire_report_public_ref: WIRE_REPORT_REF,
  version_public_ref: WIRE_VERSION_REF,
  version_no: 1,
  title: 'Published Wire governance fixture',
  summary: 'A reviewed standalone finding remains attributable, challengeable, and exact-version bound.',
  author: { wallet: OTHER, handle: 'wire-author', display_name: 'Wire author fixture' },
  evidence_count: 1, review_count: 2, challenge_count: 1,
  support_lamports: '100000000', promoted: true, is_current_published: true,
  challenge_state: 'challenge_upheld_under_re_review',
  publication_channel: 'maintainer_bootstrap', published_at: iso(-2),
  publication_proof: { event_type: 'WIRE_REPORT_PUBLISHED', label: 'Memo-anchored on Solana', proof_type: 'solana_memo', tx_sig: TX, occurred_at: iso(-2), decision_channel: 'maintainer_bootstrap' },
  proof_log: [
    { event_type: 'WIRE_REPORT_REVIEW_CAST', label: 'Wallet-signed and server-verified', proof_type: 'wallet_signed_server_verified', actor_wallet: WALLET, actor_role: 'analyst', decision: 'approve', weight: 1.5, occurred_at: iso(-3) },
    { event_type: 'WIRE_REPORT_PUBLISHED', label: 'Memo-anchored on Solana', proof_type: 'solana_memo', actor_wallet: WALLET, actor_role: 'maintainer', decision: 'publish', decision_channel: 'maintainer_bootstrap', tx_sig: TX, occurred_at: iso(-2) },
    { event_type: 'SUPPORT_PAYMENT_CONFIRMED', label: 'Memo-anchored on Solana', proof_type: 'solana_memo', actor_wallet: WALLET, actor_role: 'supporter', decision: 'sent', tx_sig: TX, occurred_at: iso(-1) },
  ],
};

const publicWireDetail = {
  ...publicWireListItem,
  is_current_published: true,
  analysis: 'The detailed published analysis follows the exact transaction sequence and records alternative explanations.',
  uncertainties: 'Wallet control and attribution remain uncertain after independent review.',
  evidence: [{ ordinal: 1, kind: 'onchain_tx', ref: TX, sha256: 'a'.repeat(64) }],
  reviews: [
    { review_public_ref: 'OSI-WRV-A1B2C3D4E5F6', reviewer: { wallet: WALLET, handle: 'reviewer-one', display_name: 'Reviewer one' }, actor_role: 'analyst', decision: 'approve', weight: 1.5, tier_snapshot: 'verified', public_rationale: 'The exact evidence supports publication with the stated uncertainty.', proof_type: 'wallet_signed_server_verified', active: true, created_at: iso(-3) },
    { review_public_ref: 'OSI-WRV-B1B2C3D4E5F6', reviewer: { wallet: '11111111111111111111111111111113', handle: 'reviewer-two', display_name: 'Reviewer two' }, actor_role: 'analyst', decision: 'approve', weight: .5, tier_snapshot: 'probationary', public_rationale: 'The limits are explicit and evidence remains independently inspectable.', proof_type: 'wallet_signed_server_verified', active: true, created_at: iso(-2.5) },
  ],
  challenges: [{
    challenge_public_ref: 'OSI-CHL-A1B2C3D4E5F60718', challenger_wallet: '11111111111111111111111111111114', state: 'accepted',
    public_safe_summary: 'The exact published version omitted material transaction context.', created_at: iso(-1.5), terminal_at: iso(-1),
    reviews: [{ review_public_ref: 'OSI-CRV-A1B2C3D4E5F6', reviewer: { wallet: WALLET, handle: 'challenge-reviewer', display_name: 'Challenge reviewer' }, actor_role: 'analyst', decision: 'accept', weight: 1.5, public_rationale: 'The linked evidence confirms a material omission.', proof_type: 'wallet_signed_server_verified', active: true, created_at: iso(-1) }],
  }],
  support: [{ amount_lamports: '100000000', from_wallet: WALLET, proof_type: 'solana_memo', tx_sig: TX, confirmed_at: iso(-1) }],
  publication: publicWireListItem.publication_proof,
};

const wireQueueItem = {
  wire_report_public_ref: 'OSI-WR-B1B2C3D4E5F6',
  version_public_ref: 'OSI-WV-B1B2C3D4E5F60718',
  title: 'Wire queue fixture', summary: 'A public-safe queue summary for exact review.',
  analysis: 'Restricted queue analysis remains available only through the signed analyst projection and has sufficient detail.',
  uncertainties: 'Attribution remains uncertain pending independent review.',
  author_wallet: OTHER, lifecycle_state: 'in_review',
  evidence: [{ ordinal: 1, kind: 'onchain_tx', ref: TX, sha256: 'b'.repeat(64) }],
  quorum: { approve_count: 1, approve_weight: .5, required_count: 2, required_weight: 2 },
};

const analystFixture = {
  wallet: OTHER, handle: 'public-analyst', display_name: 'Public analyst fixture',
  bio: 'A public-safe profile returned by the analyst projection.', status: 'verified', tier_code: 'verified', weight: 1.5,
  expertise: ['onchain_tracing'], links: [], contributions: [{ kind: 'report', subject_type: 'report_version', subject_id: VERSION_REF, created_at: iso(-2) }], proof_history: [],
};

const analystWorkspace = {
  ok: true,
  profile: { ...analystFixture, weight_cached: 1.5, expertise_public: analystFixture.expertise, links_public: [] },
  applications: [{
    id: '44444444-4444-4444-4444-444444444444', status: 'revision_requested',
    versions: [{ version_no: 2, version_ref: 'OSI-APP-A1B2C3D4E5F6', details_restricted: { motivation: PRIVATE_SENTINEL, experience: 'Public evidence review experience.', proof_urls: [] }, expertise_public: ['onchain_tracing'] }],
    reviews: [{ decision: 'request_revision', reason_code: 'more_public_work_samples', weight: 0, created_at: iso(-1) }],
  }],
};

const candidateApplication = {
  id: APPLICATION_ID,
  status: 'in_review',
  applicant_wallet: ROLE_WALLETS.analyst_candidate,
  profile: {
    wallet: ROLE_WALLETS.analyst_candidate,
    handle: 'candidate-fixture',
    display_name: 'Analyst candidate fixture',
    bio: 'Contributor applying through the immutable analyst-candidacy path.',
  },
  version: {
    id: APPLICATION_VERSION_ID,
    version_ref: APPLICATION_VERSION_REF,
    version_no: 1,
    expertise_public: ['onchain_tracing'],
    details_restricted: {
      motivation: 'Contribute reproducible public Solana incident research.',
      experience: 'Published wallet-flow notes with explicit uncertainty.',
      proof_urls: ['https://example.org/candidate-proof'],
    },
  },
  reviews: [],
};

function token(origin, wallet = WALLET) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const issuedAt = Math.floor(Date.now() / 1000) - 360;
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
    v: 1, iss: 'osi-v2-case-read', aud: origin, sub: wallet,
    iat: issuedAt, exp: Math.floor(Date.now() / 1000) + 1440,
    sid_iat: issuedAt, abs_exp: issuedAt + 28800,
    jti: 'fixture-session-jti-00000000000000000001',
    scp: ['case:mine', 'challenge:mine', 'case:detail', 'case:review', 'case:maintainer', 'report:mine', 'report:review', 'wire:mine', 'wire:queue', 'analyst:workspace', 'analyst:maintainer', 'aipack:detail'],
    auth_sub: null,
  })}.fixture-signature`;
}

async function installFixtureNetwork(page, options = {}) {
  const role = options.role || 'legacy';
  const connected = role !== 'anonymous';
  const wallet = ROLE_WALLETS[role] || WALLET;
  page.__fixtureRole = role;
  page.__fixtureOps = [];
  let expiredSolanaPayPolls = Number.isInteger(options.expiredSolanaPayPolls)
    ? options.expiredSolanaPayPolls : options.expiredSolanaPayOnce ? 1 : 0;
  await page.addInitScript(({ wallet: fixtureWallet, connected: initiallyConnected, maintainer }) => {
    const count = (name) => Number(sessionStorage.getItem(`fixture_provider_${name}`) || 0);
    const bump = (name) => sessionStorage.setItem(`fixture_provider_${name}`, String(count(name) + 1));
    const listeners = {};
    const publicKey = { toString: () => fixtureWallet };
    const provider = {
      isPhantom: true, isConnected: initiallyConnected,
      publicKey: initiallyConnected ? publicKey : null,
      connect: async (connectOptions) => {
        bump(connectOptions && connectOptions.onlyIfTrusted ? 'trustedConnect' : 'connect');
        if (!initiallyConnected && window.__fixtureAllowExplicitConnect !== true) throw new Error(connectOptions && connectOptions.onlyIfTrusted ? 'not trusted' : 'not connected');
        provider.isConnected = true;
        provider.publicKey = publicKey;
        return { publicKey };
      },
      disconnect: async () => {
        provider.isConnected = false;
        provider.publicKey = null;
        (listeners.disconnect || []).forEach((fn) => fn());
      },
      signMessage: async () => { bump('signMessage'); return { signature: new Uint8Array(64).fill(7) }; },
      signAndSendTransaction: async () => { bump('transaction'); return { signature: '2'.repeat(88) }; },
      on: (name, fn) => { (listeners[name] || (listeners[name] = [])).push(fn); },
      off: (name, fn) => { listeners[name] = (listeners[name] || []).filter((item) => item !== fn); },
      __emit: (name, payload) => { (listeners[name] || []).forEach((fn) => fn(payload)); },
    };
    window.phantom = { solana: provider };
    window.solana = provider;
    window.__fixtureProvider = provider;
    window.__fixtureProviderCounts = () => ({
      connect: count('connect'), trustedConnect: count('trustedConnect'),
      signMessage: count('signMessage'), transaction: count('transaction'),
    });
    if (maintainer) {
      const session = {
        access_token: 'fixture-maintainer-session',
        user: { id: '77777777-7777-4777-8777-777777777777', email: 'maintainer@example.org' },
      };
      window.supabase = {
        createClient: () => ({
          auth: {
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
            getSession: async () => ({ data: { session }, error: null }),
            signInWithPassword: async () => ({ data: { session }, error: null }),
            signOut: async () => ({ error: null }),
          },
        }),
      };
    }
  }, {
    wallet,
    connected,
    maintainer: role === 'maintainer' || role === 'maintainer_auth_only',
  });

  const roleAudit = role !== 'legacy';
  const lifecycle = options.lifecycle === true;
  const empty = options.empty === true;
  const publicFailure = options.publicFailure === true;
  const caseReadFailureOnly = options.caseReadFailureOnly === true;
  const analystEligible = role === 'verified_analyst' || role === 'report_author';
  const reportReviewEligible = analystEligible || role === 'legacy';
  const maintainerAccess = role === 'maintainer';
  const maintainerWalletOnly = role === 'maintainer_wallet_only';
  const maintainerAuthOnly = role === 'maintainer_auth_only';
  const writesEnabled = Object.prototype.hasOwnProperty.call(options, 'writesEnabled')
    ? options.writesEnabled === true
    : connected;
  let submittedCase = false;
  let caseReviewed = false;
  let openedCase = false;
  let appealedCase = false;
  let applicationReviewed = false;
  let applicationActivated = false;
  let wireReviewed = false;
  let wirePublished = false;
  let challengeWithdrawn = false;
  let expireReportReviewOnce = options.expireReportReviewOnce === true;
  let publicationCommitIndexingLagOnce = options.publicationCommitIndexingLagOnce === true;
  let publicProfileRequestCount = 0;

  await page.route(/https:\/\/(?:bundle\.run|unpkg\.com|cdn\.jsdelivr\.net)\/.*/, (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await page.route('https://api.coingecko.com/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ solana: { usd: 0, usd_24h_change: 0 }, bitcoin: { usd: 0, usd_24h_change: 0 }, ethereum: { usd: 0, usd_24h_change: 0 } }),
  }));
  await page.route('**/rest/v1/**', (route) => {
    const requestUrl = new URL(route.request().url());
    const rows = (maintainerAccess || maintainerWalletOnly || maintainerAuthOnly)
      && requestUrl.pathname.endsWith('/osi_config')
      ? [{
        key: 'admin_wallet',
        value: maintainerAuthOnly ? ROLE_WALLETS.maintainer : wallet,
      }]
      : [];
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rows) });
  });
  await page.route('**/functions/v1/**', async (route) => {
    const request = route.request();
    let body = {};
    try { body = request.postDataJSON() || {}; } catch (_) {}
    const endpoint = new URL(request.url()).pathname.split('/').pop();
    page.__fixtureOps.push({
      endpoint,
      op: body.op || '',
      action: body.action || '',
      phase: body.payload && body.payload.phase || '',
      target: body.target_ref || body.version_public_ref || body.case_ref || '',
      reference: body.reference || '',
      payloadEvidenceId: body.payload && body.payload.evidence_item_id || '',
      payloadReportVersionRef: body.payload && body.payload.report_version_ref || '',
      evidenceCount: body.report && Array.isArray(body.report.evidence) ? body.report.evidence.length
        : body.wire && Array.isArray(body.wire.evidence) ? body.wire.evidence.length : null,
      route: body.route || '',
      recipients: Array.isArray(body.recipients) ? body.recipients : null,
      hasReadSession: typeof body.read_session === 'string' && body.read_session.length > 0,
    });
    let responseStatus = 200;
    let response = { ok: true };
    if (endpoint === 'osi-v2-case-read') {
      const openedFixture = { ...privateCase, visibility: 'public', stage: 'open_public', details_restricted: undefined };
      const lifecycleRichCase = lifecycle ? {
        ...richCase,
        governance: {
          ...richCase.governance,
          challenges: richCase.governance.challenges.map((challenge) => ({
            ...challenge,
            outcome_quorum: { accept_count: 3, accept_weight: 4.75, reject_count: 0, reject_weight: 0, required_count: 3, required_weight: 4.5 },
          })),
        },
      } : richCase;
      const baseCases = publicCases.map((item) => item.public_ref === CASE_REF ? lifecycleRichCase : item);
      const auditCases = (roleAudit ? baseCases.concat(resolutionSelectionCase, sealReadyCase) : baseCases)
        .concat(options.governanceBootstrapAudit ? [noParentBootstrapCase] : []);
      if (body.op === 'list_public_cases') {
        if (publicFailure || caseReadFailureOnly) responseStatus = 503;
        response = publicFailure || caseReadFailureOnly
          ? { ok: false, error: 'read_failed' }
          : { ok: true, cases: empty ? [] : (openedCase ? auditCases.concat(openedFixture) : auditCases) };
      }
      else if (body.op === 'get_public_case') response.case = (openedCase && body.public_ref === PRIVATE_REF)
        ? openedFixture
        : auditCases.find((item) => item.public_ref === body.public_ref) || richCase;
      else if (body.op === 'list_my_cases') {
        const ownerCase = options.initialRejected
          ? (appealedCase ? {
            ...rejectedCase, stage: 'initial_review',
            evidence: [{ kind: 'url', ref: 'https://example.org/appeal-proof', sha256: 'e'.repeat(64) }],
            proof_log: rejectedCase.proof_log.concat({ event_type: 'CASE_APPEAL_SUBMITTED', actor_wallet: wallet, actor_role: 'owner', decision: 'appeal', label: 'Wallet-signed and server-verified', occurred_at: iso(0) }),
          } : rejectedCase)
          : privateCase;
        response.cases = [ownerCase];
      }
      else if (body.op === 'list_my_challenges') response.challenges = [{
        public_ref: MY_CHALLENGE_REF,
        target_kind: 'resolution',
        target_public_ref: 'OSI-RES-A1B2C3D4E5F60718',
        case_public_ref: CASE_REF,
        state: challengeWithdrawn ? 'withdrawn' : 'under_review',
        blocking: !challengeWithdrawn,
        can_withdraw: !challengeWithdrawn,
        reason_code: 'material_evidence_challenge',
        public_safe_summary: 'A cited transfer needs additional independent context.',
        restricted_detail: PRIVATE_SENTINEL,
        created_at: iso(-1),
        admissibility_deadline_at: iso(1),
        review_deadline_at: challengeWithdrawn ? null : iso(4),
        terminal_at: challengeWithdrawn ? iso(0) : null,
      }];
      else if (body.op === 'list_reviewable_cases') {
        const reviewedFixture = caseReviewed ? {
          ...privateCase,
          reviews: privateCase.reviews.concat({
            reviewer_wallet: wallet,
            reviewer_role: analystEligible ? 'analyst' : 'maintainer',
            decision: 'approve_open',
            reason_code: 'public_scope_clear',
            weight: analystEligible ? .5 : 0,
            is_active: true,
            proof_label: 'Wallet-signed and server-verified',
            created_at: iso(0),
          }),
        } : privateCase;
        const standardResolutionCapability = maintainerAccess ? {
          action: 'resolution_finalize',
          target_public_ref: resolutionSelectionCase.governance.resolution.public_ref,
          report_version_ref: RESOLUTION_LEADER_VERSION_REF,
          standard: { quorum_ready: true, can_finalize: true },
          bootstrap: {
            enabled: true, active: true, tier: 'maintainer_only', eligible_analyst_count: 12,
            required_support_count: 0, required_support_weight: 0,
            actual_support_count: 0, actual_support_weight: 0,
            actor_conflicted: false, can_finalize: false, reason_code: 'standard_quorum_ready',
          },
        } : null;
        const standardSealCapability = maintainerAccess ? {
          action: 'seal_finalize',
          target_public_ref: sealReadyCase.governance.resolution.public_ref,
          report_version_ref: VERSION_REF,
          standard: { quorum_ready: true, can_finalize: true },
          bootstrap: {
            enabled: true, active: true, tier: 'maintainer_only', eligible_analyst_count: 12,
            required_support_count: 0, required_support_weight: 0,
            actual_support_count: 3, actual_support_weight: 4.75,
            actor_conflicted: false, can_finalize: false, reason_code: 'standard_quorum_ready',
          },
        } : null;
        const noParentBootstrapCapability = maintainerAccess ? {
          action: 'resolution_finalize',
          target_public_ref: noParentBootstrapCase.public_ref,
          report_version_ref: NO_PARENT_VERSION_REF,
          standard: { quorum_ready: false, can_finalize: false },
          bootstrap: {
            enabled: true, active: true, tier: 'maintainer_only', eligible_analyst_count: 12,
            required_support_count: 0, required_support_weight: 0,
            actual_support_count: 0, actual_support_weight: 0,
            actor_conflicted: false, can_finalize: true, reason_code: 'ready',
          },
        } : null;
        const reviewCases = [reviewedFixture, resolutionSelectionCase, sealReadyCase]
          .concat(options.governanceBootstrapAudit ? [noParentBootstrapCase] : []);
        const resolutionTasks = [{
          target_kind: 'case', case_ref: resolutionSelectionCase.public_ref,
          exact_target: RESOLUTION_LEADER_VERSION_REF, stage: 'resolution_selection',
          next_action: 'Finalize the superseded exact version selected by the completed analyst quorum',
          finalization_capability: standardResolutionCapability,
        }].concat(options.governanceBootstrapAudit ? [{
          target_kind: 'case', case_ref: noParentBootstrapCase.public_ref,
          exact_target: NO_PARENT_VERSION_REF, stage: 'open_public',
          next_action: 'Finalize exact published Report via maintainer bootstrap (not independent analyst quorum)',
          next_action_code: 'finalize_resolution_via_maintainer_bootstrap',
          finalization_capability: noParentBootstrapCapability,
        }] : []);
        response = roleAudit && !(analystEligible || maintainerAccess)
          ? { ok: false, error: 'not_eligible_reviewer' }
          : options.reviewQueueEmpty ? {
            ok: true,
            actor_role: maintainerAccess ? 'maintainer' : 'analyst',
            cases: [],
            review_tasks: {
              initial_open: [],
              resolution_selection: [],
              challenge_admissibility: [],
              challenge_adjudication: [],
              seal_reviews: [],
            },
          }
          : {
            ok: true,
            actor_role: maintainerAccess ? 'maintainer' : 'analyst',
            cases: reviewCases,
            review_tasks: {
              initial_open: [{
                target_kind: 'case', case_ref: PRIVATE_REF, exact_target: PRIVATE_REF,
                stage: reviewedFixture.stage, next_action: 'Review private Case for public opening',
              }],
              resolution_selection: resolutionTasks,
              challenge_admissibility: [{
                target_kind: 'case', case_ref: CASE_REF,
                exact_target: richCase.governance.challenges[0].public_ref, stage: 'admissibility_review',
                next_action: 'Review challenge admissibility', deadline_at: iso(1),
                submitter_conflict: true,
              }],
              challenge_adjudication: [{
                target_kind: 'case', case_ref: CASE_REF,
                exact_target: richCase.governance.challenges[0].public_ref, stage: 'under_review',
                next_action: 'Review challenge merits', deadline_at: iso(4),
              }],
              seal_reviews: [{
                target_kind: 'case', case_ref: sealReadyCase.public_ref,
                exact_target: sealReadyCase.public_ref, stage: 'resolved',
                next_action: 'Review process seal',
                finalization_capability: standardSealCapability,
              }],
            },
          };
      }
      else if (body.op === 'issue_read_session_challenge') response.challenge = 'OSI private read fixture challenge';
      else if (body.op === 'create_read_session' || body.op === 'renew_read_session') response.read_session = token(new URL(page.url()).origin, wallet);
      else if (body.op === 'maintainer_case_overview') response = maintainerAccess ? {
          ok: true,
          overview: {
            totals: {
              cases: maintainerOperationalCases.length,
              cases_by_visibility: { public: maintainerOperationalCases.length },
              migration_manual_queue_rows: 0,
            },
            cases: maintainerOperationalCases,
            flags: { OSI_V2_WRITES_ENABLED: 'false' },
          },
        } : { ok: false, error: maintainerAuthOnly ? 'half_maintainer_auth_only' : 'half_maintainer_wallet_only' };
    } else if (endpoint === 'osi-v2-case-write') {
      if (body.op === 'actor_capabilities') response = {
        ok: true,
        case_writes_enabled: writesEnabled,
        report_writes_enabled: writesEnabled,
        analyst_eligible: analystEligible,
        maintainer_access: maintainerAccess,
        maintainer_gate: maintainerAccess ? 'full' : 'denied',
        prerequisite: writesEnabled ? null : 'Connect a wallet to continue.',
      };
      else if (body.op === 'prepare_case') response = { ok: true, nonce: 'case-nonce', memo: 'OSI CASE_SUBMITTED fixture memo' };
      else if (body.op === 'commit_case') {
        submittedCase = true;
        response = { ok: true, case: privateCase };
      } else if (body.op === 'prepare_review') response = { ok: true, nonce: 'case-review-nonce', message: 'OSI CASE_REVIEWED fixture message' };
      else if (body.op === 'commit_review') {
        caseReviewed = true;
        response = { ok: true, actor_open_ready: false };
      }
      else if (body.op === 'prepare_open') response = { ok: true, nonce: 'case-open-nonce', memo: 'OSI CASE_OPENED fixture memo' };
      else if (body.op === 'commit_open') {
        openedCase = true;
        response = { ok: true, case: { ...privateCase, visibility: 'public', stage: 'open_public' } };
      }
      else if (body.op === 'prepare_appeal') response = { ok: true, nonce: 'case-appeal-nonce', message: 'OSI CASE_APPEAL_SUBMITTED fixture message' };
      else if (body.op === 'commit_appeal') {
        appealedCase = true;
        response = { ok: true, case: { ...rejectedCase, stage: 'initial_review' } };
      }
    } else if (endpoint === 'osi-v2-governance-write') {
      if (body.op === 'actor_capabilities') response = {
        ok: true,
        resolution_lifecycle_writes_enabled: writesEnabled,
        analyst_eligible: analystEligible,
        maintainer_access: maintainerAccess,
      };
      else if (body.op === 'prepare') {
        const memoActions = ['resolution_finalize', 'seal_finalize', 'challenge_finalize'];
        response = {
          ok: true,
          nonce: `governance-${body.action}-nonce`,
          proof_text: `OSI ${body.action} fixture proof`,
          proof_type: memoActions.includes(body.action) ? 'solana_memo' : 'wallet_signed_server_verified',
          purpose: body.action,
        };
      } else if (body.op === 'commit') {
        if (body.action === 'challenge_withdraw') challengeWithdrawn = true;
        response = { ok: true, action: body.action };
      }
    } else if (endpoint === 'osi-v2-report-write') {
      if (body.op === 'capabilities') response = {
        ok: true,
        report_writes_enabled: writesEnabled,
        case_eligible: true,
        prerequisite: writesEnabled ? null : 'Connect a wallet to continue.',
      };
      else if (body.op === 'prepare_report') response = {
        ok: true,
        nonce: 'report-submit-nonce',
        memo: 'OSI CASE_REPORT_VERSION_SUBMITTED fixture memo',
      };
      else if (body.op === 'commit_report') response = {
        ok: true,
        report_public_ref: REPORT_REF,
        version_public_ref: VERSION_REF,
        version_no: 1,
        lifecycle_state: 'submitted',
      };
      else if (body.op === 'prepare_publication' && body.route === 'maintainer_bootstrap' && !maintainerAccess) response = {
        ok: false,
        error: maintainerAuthOnly ? 'half_maintainer_auth_only' : 'maintainer_double_gate_required',
      };
      else if (body.op === 'prepare_publication') response = {
        ok: true,
        nonce: 'report-publication-nonce',
        memo: `OSI2|1|REPORT_PUBLISHED|t=report_version|id=${body.version_public_ref}|a=${wallet}|r=${body.route === 'maintainer_bootstrap' ? 'maintainer' : 'analyst'}|d=publish|n=report-publication-nonce|h=${'a'.repeat(64)}|ts=${Math.floor(Date.now() / 1000)}|exp=${Math.floor(Date.now() / 1000) + 300}`,
        expires_at: Math.floor(Date.now() / 1000) + 300,
        decision_channel: body.route === 'maintainer_bootstrap' ? 'maintainer_bootstrap' : 'standard_analyst_quorum',
      };
      else if (body.op === 'list_publication_recovery') response = {
        ok: true,
        version_public_ref: body.version_public_ref,
        candidates: options.publicationRecoveryCandidate ? [{
          route: 'maintainer_bootstrap',
          version_public_ref: body.version_public_ref,
          nonce: 'historical-publication-nonce',
          memo: `OSI2|1|REPORT_PUBLISHED|t=report_version|id=${body.version_public_ref}|a=${wallet}|r=maintainer|d=publish|n=historical-publication-nonce|h=${'b'.repeat(64)}|ts=${Math.floor(Date.now() / 1000) - 600}|exp=${Math.floor(Date.now() / 1000) - 300}`,
          issued_at: Math.floor(Date.now() / 1000) - 600,
          expires_at: Math.floor(Date.now() / 1000) - 300,
          idempotency_key: 'report-publish:historical-recovery-fixture',
        }] : [],
      };
      else if (body.op === 'commit_publication' && publicationCommitIndexingLagOnce) {
        publicationCommitIndexingLagOnce = false;
        responseStatus = 409;
        response = { ok: false, error: 'transaction_not_indexed' };
      } else if (body.op === 'commit_publication') response = {
          ok: true,
          version_public_ref: body.version_public_ref,
          decision_channel: maintainerAccess ? 'maintainer_bootstrap' : 'standard_analyst_quorum',
        };
    } else if (endpoint === 'osi-v2-report-read') {
      if (body.op === 'list_review_queue' && Number(options.reportQueueDelayMs || 0) > 0) {
        await new Promise((resolve) => setTimeout(
          resolve,
          Number(options.reportQueueDelayMs),
        ));
      }
      if (body.op === 'list_public_reports' && publicFailure) { responseStatus = 503; response = { ok: false, error: 'read_failed' }; }
      else if (body.op === 'list_public_reports' && empty) response.reports = [];
      else if (body.op === 'list_public_reports') response.reports = [{
        report_public_ref: REPORT_REF, version_public_ref: VERSION_REF, version_no: 1, state: 'published',
        content_public_safe: options.nullableReportSummary
          ? null
          : `Public-safe Report summary for ${body.case_ref}.`,
        evidence: [], review_timeline: [],
        quorum: { approve_count: 3, approve_weight: 4.75, required_count: 3, required_weight: 4.5 },
        publication_proof: {
          tx_sig: TX,
          decision_channel: 'maintainer_bootstrap',
          decision_channel_label: 'Maintainer bootstrap publication',
        },
        process_notice: 'Publication does not resolve the Case.',
      }];
      else if (body.op === 'list_my_reports' && role === 'report_author') response = {
        ok: true,
        actor_role: 'author',
        reports: [{
          ...reportFixture,
          access: 'author',
          can_cast_analyst_review: false,
          can_publish_via_maintainer_bootstrap: false,
          versions: reportFixture.versions.map((item) => ({
            ...item,
            can_cast_analyst_review: false,
            can_publish_via_maintainer_bootstrap: false,
          })),
        }],
      };
      else if (body.op === 'list_review_queue' && options.reportQueueFailure) {
        responseStatus = 503;
        response = { ok: false, error: 'read_failed' };
      }
      else if (body.op === 'list_review_queue' && options.reviewQueueEmpty) response = {
        ok: true,
        reports: [],
        can_cast_analyst_review: analystEligible,
        can_publish_via_maintainer_bootstrap: maintainerAccess,
      };
      else if (body.op === 'list_review_queue' && role === 'report_author') response = {
        ok: true,
        reports: [],
        can_cast_analyst_review: false,
        analyst_review_reason_code: 'report_author_conflict',
        can_publish_via_maintainer_bootstrap: false,
      };
      else if (body.op === 'list_review_queue' && expireReportReviewOnce) {
        expireReportReviewOnce = false;
        responseStatus = 401;
        response = { ok: false, error: 'read_session_expired' };
      }
      else if (body.op === 'list_review_queue' && roleAudit && !(analystEligible || maintainerAccess)) response = { ok: false, error: 'not_eligible_or_full_maintainer' };
      else {
        const reportForRole = {
          ...reportFixture,
          access: maintainerAccess ? 'maintainer' : 'analyst',
          can_cast_analyst_review: reportReviewEligible,
          can_publish_via_maintainer_bootstrap: maintainerAccess,
          versions: reportFixture.versions.map((item) => ({
            ...item,
            can_cast_analyst_review: reportReviewEligible && item.version_ref === reportFixture.current_version_ref,
            can_publish_via_maintainer_bootstrap: maintainerAccess && item.version_ref === reportFixture.current_version_ref,
          })),
        };
        response = {
          ok: true,
          reports: [reportForRole],
          can_cast_analyst_review: reportReviewEligible,
          can_publish_via_maintainer_bootstrap: maintainerAccess,
        };
      }
    } else if (endpoint === 'osi-v2-ai-pack') {
      if (body.op === 'capabilities') {
        const owner = body.case_ref === CASE_REF || body.case_ref === PRIVATE_REF;
        const aiMaintainerAccess = maintainerAccess && typeof body.read_session === 'string' && body.read_session.length > 0;
        response = roleAudit ? {
          ok: true,
          ai_pack_access_mode: 'maintainer_only',
          ai_pack_writes_enabled: writesEnabled,
          ai_pack_review_writes_enabled: false,
          wallet_connected: connected,
          viewer_role: aiMaintainerAccess ? 'maintainer' : (analystEligible ? 'analyst' : (connected ? 'owner' : 'public')),
          analyst_eligible: analystEligible,
          maintainer_access: aiMaintainerAccess,
          can_generate: aiMaintainerAccess && writesEnabled,
          generation_prerequisite: aiMaintainerAccess
            ? null
            : 'AI Pack is private and requires both maintainer gates.',
        } : {
          ok: true,
          ai_pack_access_mode: 'maintainer_only',
          ai_pack_writes_enabled: true,
          ai_pack_review_writes_enabled: false,
          wallet_connected: true,
          viewer_role: owner ? 'owner' : 'analyst',
          analyst_eligible: !owner,
          maintainer_access: false,
          can_generate: false,
          generation_prerequisite: 'AI Pack is private and requires both maintainer gates.',
        };
      } else if (body.op === 'get_case_packs') {
        if (!body.read_session) {
          responseStatus = 401;
          response = { ok: false, error: 'read_session_required' };
        } else {
          const roleVersion = {
            ...aiPackFixture.packs[0].versions[0],
            can_review_exact_version: analystEligible,
            review_prerequisite: analystEligible ? null : 'Only an independently eligible analyst may review this exact version.',
            can_finalize: maintainerAccess,
            finalize_prerequisite: maintainerAccess ? null : 'Full maintainer double-gate and analyst quorum are required.',
            quorum: maintainerAccess
              ? { approve_count: 2, approve_weight: 2.5, required_count: 2, required_weight: 2.5, ready: true }
              : aiPackFixture.packs[0].versions[0].quorum,
          };
          response = roleAudit
            ? { ok: true, viewer_role: maintainerAccess ? 'maintainer' : (analystEligible ? 'analyst' : 'owner'), packs: [{ ...aiPackFixture.packs[0], versions: [roleVersion] }] }
            : { ok: true, ...aiPackFixture };
        }
      } else if (body.op === 'list_public_case_packs') {
        response = { ok: true, viewer_role: 'public', packs: [] };
      } else if (body.op === 'operations_status') {
        if (!maintainerAccess || !body.read_session) {
          responseStatus = 403;
          response = { ok: false, error: 'maintainer_read_proof_required' };
        } else response = {
          ok: true,
          access_mode: 'maintainer_only',
          writes_enabled: true,
          review_writes_enabled: false,
          provider_configured: true,
          private_draft_count: 1,
          pack_count: 1,
          in_progress_generation_count: 0,
          eligible_cases: [{
            public_ref: AI_CASE_REF,
            title: aiCase.title,
            stage: aiCase.stage,
            can_generate: true,
            generation_prerequisite: null,
          }, {
            public_ref: 'OSI-C-OWNERCONFLICT01',
            title: 'Maintainer-owned Case conflict',
            stage: 'open_public',
            can_generate: false,
            generation_prerequisite: 'A Case owner cannot generate an AI Pack for their own Case in maintainer-only mode.',
          }],
        };
      } else if (body.op === 'prepare_generation') {
        if (!body.read_session) {
          responseStatus = 401;
          response = { ok: false, error: 'read_session_required' };
        } else if (lifecycle) response = { ok: true, nonce: 'ai-generation-nonce', message: 'OSI AI PACK generation fixture message' };
        else {
          await new Promise((resolve) => setTimeout(resolve, 180));
          response = {
            ok: false,
            error: 'ai_pack_case_cooldown_active',
            details: { retry_after_seconds: 90 },
          };
        }
      } else if (body.op === 'commit_generation') response = { ok: true, version_ref: AI_VERSION_REF };
      else if (body.op === 'prepare_review') response = { ok: true, nonce: 'ai-review-nonce', message: 'OSI AI PACK review fixture message' };
      else if (body.op === 'commit_review') response = { ok: true, review_ref: AI_REVIEW_REF };
      else if (body.op === 'prepare_approval') response = { ok: true, nonce: 'ai-approval-nonce', memo: 'OSI AI_PACK_APPROVED fixture memo' };
      else if (body.op === 'commit_approval') response = { ok: true, version_ref: AI_VERSION_REF };
    } else if (endpoint === 'osi-v2-wire') {
      if (body.op === 'capabilities') response = roleAudit ? {
        ok: true, wire_writes_enabled: writesEnabled, publication_enabled: analystEligible || maintainerAccess,
        payment_writes_enabled: writesEnabled, challenge_enabled: writesEnabled, support_enabled: writesEnabled,
        analyst_eligible: analystEligible, maintainer_access: maintainerAccess, promotion_enabled: analystEligible || maintainerAccess,
        review_enabled: analystEligible, wallet_connected: connected,
        prerequisite: connected ? null : 'Connect a wallet to continue.',
      } : {
        ok: true, wire_writes_enabled: true, publication_enabled: true,
        payment_writes_enabled: true, challenge_enabled: true, support_enabled: true,
        analyst_eligible: true, maintainer_access: false, promotion_enabled: true,
        wallet_connected: true, prerequisite: null,
      };
      else if (body.op === 'list_my_wire_reports') response = {
        ok: true, reports: [wireFixture], private_projection: true,
      };
      else if (body.op === 'list_public_wire_reports') response = {
        ok: !publicFailure,
        error: publicFailure ? 'read_failed' : undefined,
        reports: empty ? [] : [{ ...publicWireListItem, promoted: lifecycle ? false : publicWireListItem.promoted }],
        public_projection: true,
      };
      else if (body.op === 'get_public_wire_report') response = {
        ok: true, report: { ...publicWireDetail, promoted: lifecycle ? false : publicWireDetail.promoted }, public_projection: true,
      };
      else if (body.op === 'list_wire_review_queue' && role === 'report_author') response = {
        ok: true,
        reports: [],
        private_projection: true,
        excluded_reason_code: 'wire_author_conflict',
      };
      else if (body.op === 'list_wire_review_queue' && options.reviewQueueEmpty) response = {
        ok: true,
        reports: [],
        private_projection: true,
      };
      else if (body.op === 'list_wire_review_queue') response = {
        ok: !(roleAudit && !(analystEligible || maintainerAccess)),
        error: roleAudit && !(analystEligible || maintainerAccess) ? 'not_eligible_or_full_maintainer' : undefined,
        reports: [{
          ...wireQueueItem,
          lifecycle_state: wirePublished ? 'published' : wireQueueItem.lifecycle_state,
          quorum: { ...wireQueueItem.quorum, approve_ready: wireReviewed },
          my_active_review: wireReviewed ? { decision: 'approve' } : null,
        }],
        private_projection: true,
      };
      else if (body.op === 'prepare_wire') response = { ok: true, nonce: 'wire-submit-nonce', memo: 'OSI WIRE_REPORT_VERSION_SUBMITTED fixture memo' };
      else if (body.op === 'commit_wire') response = {
        ok: true,
        wire_report_public_ref: WIRE_REPORT_REF,
        version_public_ref: WIRE_VERSION_REF,
        version_no: 1,
        lifecycle_state: 'submitted',
      };
      else if (body.op === 'prepare_wire_review') response = { ok: true, nonce: 'wire-review-nonce', message: 'OSI WIRE review fixture message' };
      else if (body.op === 'commit_wire_review') {
        wireReviewed = true;
        response = { ok: true, review_ref: 'OSI-WRV-C1B2C3D4E5F6' };
      } else if (body.op === 'prepare_wire_publication') response = { ok: true, nonce: 'wire-publication-nonce', memo: 'OSI WIRE_REPORT_PUBLISHED fixture memo' };
      else if (body.op === 'commit_wire_publication') {
        wirePublished = true;
        response = { ok: true, version_public_ref: body.version_public_ref };
      } else if (body.op === 'prepare_wire_promotion') response = { ok: true, nonce: 'wire-promotion-nonce', proof_text: 'OSI WIRE promoted fixture message', proof_type: 'wallet_signed_server_verified', purpose: 'wire_promote' };
      else if (body.op === 'commit_wire_promotion') response = { ok: true, case_public_ref: 'OSI-C-3333333333333333' };
      else if (body.op === 'prepare_wire_challenge') response = { ok: true, nonce: 'wire-challenge-nonce', proof_text: `OSI ${body.action} fixture message`, proof_type: 'wallet_signed_server_verified', purpose: body.action };
      else if (body.op === 'commit_wire_challenge') response = { ok: true, action: body.action };
    } else if (endpoint === 'osi-v2-proof' && body.mode === 'sas_verify') {
      const verified = [OTHER, ROLE_WALLETS.verified_analyst].includes(body.wallet);
      response = {
        ok: true,
        valid: verified,
        state: verified ? 'verified' : 'not_found',
        reason: verified ? null : 'No current OSI analyst credential.',
        source: 'fixture_sas_public_verifier',
        credential: verified ? OTHER : null,
        schema: verified ? ROLE_WALLETS.verified_analyst : null,
        checked_at: iso(0),
      };
    } else if (endpoint === 'osi-v2-analyst') {
      const roleAnalystProfile = { ...analystFixture, wallet, handle: 'verified-role-fixture', display_name: 'Verified analyst role fixture' };
      const candidateWorkspaceApplication = {
        id: APPLICATION_ID,
        status: applicationActivated ? 'probationary' : 'in_review',
        versions: [{
          id: APPLICATION_VERSION_ID,
          version_no: 1,
          version_ref: APPLICATION_VERSION_REF,
          details_restricted: candidateApplication.version.details_restricted,
          expertise_public: candidateApplication.version.expertise_public,
        }],
        reviews: [],
      };
      if (body.op === 'list_public_profiles') {
        publicProfileRequestCount += 1;
        const delayMs = options.coldAnalystDirectory && publicProfileRequestCount === 1
          ? Number(options.analystProfileDelayMs || 900)
          : (!options.coldAnalystDirectory ? Number(options.analystProfileDelayMs || 0) : 0);
        if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
        const publicAnalystFixture = options.nullAnalystHandle
          ? { ...analystFixture, handle: null }
          : analystFixture;
        response = publicFailure
          ? { ok: false, error: 'read_failed' }
          : { ok: true, analysts: empty ? [] : (analystEligible ? [publicAnalystFixture, roleAnalystProfile] : [publicAnalystFixture]) };
      }
      else if (body.op === 'my_workspace') {
        if (!roleAudit) response = analystWorkspace;
        else if (analystEligible) response = { ...analystWorkspace, profile: { ...roleAnalystProfile, weight_cached: 1.5, expertise_public: ['onchain_tracing'], links_public: [] } };
        else if (role === 'analyst_candidate') response = { ok: true, profile: null, applications: [candidateWorkspaceApplication] };
        else response = { ok: true, profile: null, applications: [] };
      } else if (body.op === 'maintainer_queue' && !maintainerAccess) {
        response = {
          ok: false,
          error: maintainerAuthOnly ? 'half_maintainer_auth_only' : 'full_maintainer_required',
        };
      } else if (body.op === 'maintainer_queue' && options.reviewQueueEmpty) {
        response = { ok: true, applications: [] };
      } else if (body.op === 'maintainer_queue') {
        const reviews = applicationReviewed ? [{
          reviewer_wallet: wallet,
          decision: 'approve',
          reason_code: 'meets_probationary_baseline',
          is_active: true,
          created_at: iso(-.1),
        }] : [];
        response.applications = applicationActivated ? [] : [{ ...candidateApplication, reviews }];
      } else if (body.op === 'prepare_application') response = { ok: true, nonce: 'application-nonce', message: 'OSI analyst application fixture message', version_ref: APPLICATION_VERSION_REF };
      else if (body.op === 'commit_application') response = {
        ok: true,
        application: { id: APPLICATION_ID, version_ref: APPLICATION_VERSION_REF, version_no: 1, status: 'in_review' },
      };
      else if (body.op === 'prepare_review') response = { ok: true, nonce: 'application-review-nonce', message: 'OSI analyst application review fixture message' };
      else if (body.op === 'commit_review') {
        applicationReviewed = true;
        response = { ok: true, activation_ready: true };
      } else if (body.op === 'prepare_activation') response = { ok: true, nonce: 'application-activation-nonce', memo: 'OSI ANALYST_PROBATION fixture memo' };
      else if (body.op === 'commit_activation') {
        applicationActivated = true;
        response = { ok: true, analyst: { wallet: ROLE_WALLETS.analyst_candidate, tier: 'probationary', weight: .5 } };
      } else if (body.op === 'get_maintainer_profile') {
        response = options.noMaintainerProfile
          ? { ok: true, profile: null }
          : {
            ok: true,
            profile: {
              wallet: ROLE_WALLETS.maintainer,
              display_name: 'Deployment maintainer fixture',
              bio: 'Operates this deployment and holds no analyst standing.',
              expertise_public: ['blockchain_forensics', 'attribution'],
              links_public: [{ label: 'Source', url: 'https://example.org/source' }],
              proof_of_work_url: 'https://example.org/proof',
              avatar_url: null,
              contributions: [],
              proof_history: [],
              support_eligible: options.staleMaintainerSupport !== true,
              support_unavailable_reason: options.staleMaintainerSupport === true
                ? 'maintainer_profile_not_current_admin' : null,
            },
          };
      }
    } else if (endpoint === 'osi-v2-payment') {
      if (body.op === 'capabilities') response = {
        ok: true,
        payment_writes_enabled: true,
        wire_writes_enabled: true,
        solana_pay_enabled: true,
        solana_pay_single_recipient_only: true,
        solana_pay_reference_bound: true,
        solana_pay_finality: 'finalized',
      };
      else if (body.op === 'prepare_payment') {
        const maintainerSupport = body.recipients?.[0]?.target_type === 'maintainer';
        const recipientWallet = maintainerSupport ? ROLE_WALLETS.maintainer : body.recipients[0].target_ref;
        const targetPublicRef = maintainerSupport ? 'OSI-MAINTAINER' : 'OSI-AN-A1B2C3D4E5F60718';
        const preparedNonce = (options.expiredSolanaPayOnce || options.expiredSolanaPayPolls)
          ? 'solana-pay-fresh-browser-fixture-nonce-20260811'
          : 'solana-pay-browser-fixture-nonce-20260728';
        const preparedReference = (options.expiredSolanaPayOnce || options.expiredSolanaPayPolls)
          ? '11111111111111111111111111111114'
          : '11111111111111111111111111111113';
        const preparedExpiresAt = Number.isFinite(options.solanaPayExpiresInMs)
          ? new Date(Date.now() + options.solanaPayExpiresInMs).toISOString() : iso(1);
        response = {
        ok: true,
        payment_id: '77777777-7777-4777-8777-777777777777',
        payment_kind: 'support',
        purpose: 'SUPPORT_PAYMENT_CONFIRMED',
        network: 'mainnet-beta',
        payer_wallet: body.wallet,
        actor_role: 'wallet',
        target_public_ref: targetPublicRef,
        recipient_manifest: [{
          ordinal: 0,
          wallet: recipientWallet,
          recipient_type: maintainerSupport ? 'maintainer' : 'analyst',
          target_ref: targetPublicRef,
          amount_lamports: '100000000',
          amount_sol: '0.1',
        }],
        recipient_count: 1,
        manifest_hash: 'a'.repeat(64),
        total_lamports: '100000000',
        total_sol: '0.1',
        nonce: preparedNonce,
        payload_hash: 'b'.repeat(64),
        memo: `OSI2|1|SUPPORT_PAYMENT_CONFIRMED|t=support|id=${targetPublicRef}|a=${body.wallet}|r=wallet|d=sent|n=${preparedNonce}|h=${'b'.repeat(64)}|ts=1785268800`,
        issued_at: iso(0),
        expires_at: preparedExpiresAt,
        direct_wallet_to_wallet: true,
        osi_custody: false,
        irreversible: true,
        solana_pay: {
          enabled: true,
          reference: preparedReference,
          expires_at: preparedExpiresAt,
          idempotent_replay: false,
        },
        };
      }
      else if (body.op === 'poll_solana_pay' && expiredSolanaPayPolls > 0) {
        expiredSolanaPayPolls -= 1;
        responseStatus = 410;
        response = { ok: false, error: 'solana_pay_intent_expired', state: 'expired', paid: false };
      } else if (body.op === 'poll_solana_pay') response = {
          ok: true,
          state: 'awaiting_payment',
          paid: false,
          retryable: true,
          reference: body.reference,
          expires_at: iso(1),
        };
      else if (body.op === 'recover_payment' || body.op === 'recover_solana_pay') response = {
        ok: true,
        payment_id: '77777777-7777-4777-8777-777777777777',
        payment_kind: 'reward',
        state: 'confirmed',
        paid: true,
        historical_reverification: true,
        receipt: {
          id: '88888888-8888-4888-8888-888888888888',
          tx_sig: TX,
          finality: 'finalized',
          total_sol: '2',
          total_lamports: '2000000000',
          slot: 123456,
          block_time: iso(-1),
          solscan_url: `https://solscan.io/tx/${TX}`,
        },
      };
    } else if (body.op === 'actor_capabilities' || body.op === 'capabilities') {
      response = roleAudit ? {
        ok: true,
        case_writes_enabled: writesEnabled,
        report_writes_enabled: writesEnabled,
        resolution_lifecycle_writes_enabled: writesEnabled,
        payment_writes_enabled: writesEnabled,
        analyst_eligible: analystEligible,
        maintainer_access: maintainerAccess,
        prerequisite: connected ? null : 'Connect a wallet to continue.',
      } : {
        ok: true, case_writes_enabled: false, report_writes_enabled: false,
        resolution_lifecycle_writes_enabled: false, payment_writes_enabled: false,
        analyst_eligible: true, maintainer_access: false,
        prerequisite: 'Fixture keeps production writes disabled.',
      };
    }
    if (publicFailure && ((endpoint === 'osi-v2-wire' && body.op === 'list_public_wire_reports') || (endpoint === 'osi-v2-analyst' && body.op === 'list_public_profiles'))) responseStatus = 503;
    const reportDelay = endpoint === 'osi-v2-report-read' && body.op === 'list_public_reports'
      ? Number(options.reportPublicDelayByCase && options.reportPublicDelayByCase[body.case_ref] || 0)
      : 0;
    if (reportDelay > 0) await new Promise((resolve) => setTimeout(resolve, reportDelay));
    await route.fulfill({ status: responseStatus, contentType: 'application/json', body: JSON.stringify(response) });
  });
}

async function ready(page, options = {}) {
  page.__issue26Errors = [];
  page.on('pageerror', (error) => page.__issue26Errors.push(`page: ${error.message}`));
  page.on('console', (message) => {
    if (!['error', 'warning'].includes(message.type())) return;
    const text = message.text();
    const fixtureSriBlock = text.includes("Failed to find a valid digest in the 'integrity' attribute")
      && /https:\/\/(?:bundle\.run|unpkg\.com|cdn\.jsdelivr\.net)\//.test(text)
      && text.includes("OLBgp1GsljhM2TJ+sbHjaiH9txEUvgdDTAzHv2P24donTt6/529l+9Ua0vFImLlb");
    const expectedPublicFailure = (options.publicFailure || options.caseReadFailureOnly)
      && message.type() === 'error'
      && /^Failed to load resource: the server responded with a status of 503 \(Service Unavailable\)$/.test(text);
    const expectedSessionExpiry = options.expireReportReviewOnce
      && message.type() === 'error'
      && /^Failed to load resource: the server responded with a status of 401 \(Unauthorized\)$/.test(text);
    const expectedReviewQueueFailure = options.reportQueueFailure
      && message.type() === 'error'
      && /^Failed to load resource: the server responded with a status of 503 \(Service Unavailable\)$/.test(text);
    const expectedPublicationIndexingLag = options.publicationCommitIndexingLagOnce
      && message.type() === 'error'
      && /^Failed to load resource: the server responded with a status of 409 \(Conflict\)$/.test(text);
    const expectedExpiredSolanaPay = (options.expiredSolanaPayOnce || options.expiredSolanaPayPolls)
      && message.type() === 'error'
      && /^Failed to load resource: the server responded with a status of 410 \(Gone\)$/.test(text);
    if (!fixtureSriBlock && !expectedPublicFailure && !expectedSessionExpiry && !expectedReviewQueueFailure && !expectedPublicationIndexingLag && !expectedExpiredSolanaPay) page.__issue26Errors.push(`console ${message.type()}: ${text}`);
  });
  page.on('requestfailed', (request) => {
    const failure = request.failure() && request.failure().errorText || 'unknown';
    if (!failure.includes('ERR_ABORTED')) page.__issue26Errors.push(`network: ${request.url()} ${failure}`);
  });
  page.on('response', (response) => {
    const expectedSessionExpiry = options.expireReportReviewOnce
      && response.status() === 401
      && response.url().includes('/functions/v1/osi-v2-report-read');
    const expectedReviewQueueFailure = options.reportQueueFailure
      && response.status() === 503
      && response.url().includes('/functions/v1/osi-v2-report-read');
    const expectedPublicationIndexingLag = options.publicationCommitIndexingLagOnce
      && response.status() === 409
      && response.url().includes('/functions/v1/osi-v2-report-write');
    const expectedCaseReadFailure = options.caseReadFailureOnly
      && response.status() === 503
      && response.url().includes('/functions/v1/osi-v2-case-read');
    const expectedExpiredSolanaPay = (options.expiredSolanaPayOnce || options.expiredSolanaPayPolls)
      && response.status() === 410
      && response.url().includes('/functions/v1/osi-v2-payment');
    if (response.status() >= 400 && !(options.publicFailure && response.status() === 503 && response.url().includes('/functions/v1/')) && !expectedCaseReadFailure && !expectedSessionExpiry && !expectedReviewQueueFailure && !expectedPublicationIndexingLag && !expectedExpiredSolanaPay) {
      page.__issue26Errors.push(`http: ${response.status()} ${response.url()}`);
    }
  });
  await installFixtureNetwork(page, options);
  await page.goto('/');
  await page.waitForFunction(() => typeof window.osiNavigate === 'function' && typeof window.osiV2OpenMyCases === 'function');
  if (options.publicFailure || options.caseReadFailureOnly) await expect(page.locator('#osi-home-live-state')).toContainText('Public Case index unavailable');
  else if (options.empty) await expect(page.locator('#osi-home-live-state')).toContainText('No public Cases are listed');
  else await expect(page.locator('#osi-home-live-state')).toContainText('Reviewed transfer-path investigation');
  const role = options.role || 'legacy';
  const wallet = ROLE_WALLETS[role] || WALLET;
  if (role === 'verified_analyst' || role === 'report_author') {
    await page.evaluate(({ actor }) => {
      window.VERIFIED_ANALYSTS = window.VERIFIED_ANALYSTS || {};
      window.ANALYST_WEIGHT = window.ANALYST_WEIGHT || {};
      window.VERIFIED_ANALYSTS[actor] = { wallet: actor, handle: 'verified-role-fixture', display_name: 'Verified analyst role fixture', tier: 'verified', weight: 1.5 };
      window.ANALYST_WEIGHT[actor] = 1.5;
      if (typeof updateWalletUI === 'function') updateWalletUI();
    }, { actor: wallet });
  }
  if (role === 'maintainer') {
    await page.evaluate(async ({ actor }) => {
      if (typeof SUPA_AUTH_READY !== 'undefined') await SUPA_AUTH_READY;
      if (typeof loadConfig === 'function') await loadConfig();
      OSI_ADMIN_WALLET = actor;
      if (typeof setMaintainerServerGate === 'function') setMaintainerServerGate(true, 'full');
      if (typeof updateWalletUI === 'function') updateWalletUI();
    }, { actor: wallet });
    await page.waitForFunction(() => typeof resolveMaintainerAccess === 'function' && resolveMaintainerAccess().allowed === true);
  }
  if (role === 'maintainer_wallet_only') {
    await page.evaluate(async ({ actor }) => {
      if (typeof loadConfig === 'function') await loadConfig();
      OSI_ADMIN_WALLET = actor;
      if (typeof setMaintainerServerGate === 'function') setMaintainerServerGate(false, 'half_maintainer_wallet_only');
      if (typeof updateWalletUI === 'function') updateWalletUI();
    }, { actor: wallet });
    await page.waitForFunction(() => typeof resolveMaintainerAccess === 'function' && resolveMaintainerAccess().allowed === false);
  }
  if (role === 'maintainer_auth_only') {
    await page.evaluate(async () => {
      if (typeof SUPA_AUTH_READY !== 'undefined') await SUPA_AUTH_READY;
      if (typeof loadConfig === 'function') await loadConfig();
      if (typeof setMaintainerServerGate === 'function') {
        setMaintainerServerGate(false, 'half_maintainer_auth_only');
      }
      if (typeof updateWalletUI === 'function') updateWalletUI();
    });
    await page.waitForFunction(() => (
      typeof resolveMaintainerAccess === 'function'
      && resolveMaintainerAccess().allowed === false
    ));
  }
}

function expectCleanRuntime(page) {
  expect(page.__issue26Errors).toEqual([]);
}

async function openPlatformItem(page, name) {
  const trigger = page.locator('#platform-menu-trigger');
  await trigger.click();
  await expect(page.locator('#platform-menu')).toBeVisible();
  const item = page.locator('#platform-menu').getByRole('button', { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) });
  await expect(item).toHaveCount(1);
  await item.click();
}

async function expectNoPageOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
}

async function auditPublicFilters(page) {
  await page.evaluate(() => window.osiNavigate('records'));
  for (const filter of ['all', 'reviewed', 'memo', 'challenged', 'sealed']) {
    const button = page.locator(`#cr-fils [data-f="${filter}"]`);
    await button.click();
    await expect(button).toHaveClass(/active/);
  }

  await page.evaluate(() => window.osiNavigate('prooflog'));
  for (const filter of ['all', 'case', 'report', 'vote', 'challenge', 'support', 'seal']) {
    const button = page.locator(`#pl-fils [data-f="${filter}"]`);
    await button.click();
    await expect(button).toHaveClass(/active/);
  }
}

const readinessRoles = [
  ['anonymous', 'Connect Wallet', false, false],
  ['ordinary_wallet', 'My OSI', false, false],
  ['analyst_candidate', 'My OSI', false, false],
  ['verified_analyst', 'Analyst Desk', true, false],
  ['maintainer', 'Maintainer workspace', false, true],
];

for (const [role, workspaceTitle, canReview, canMaintain] of readinessRoles) {
  test(`launch readiness: ${role} reaches every authorized top-level and role workspace surface`, async ({ page }) => {
    await ready(page, { role });

    await page.locator('#global-nav [data-global-view="registry"]').click();
    await expect(page.locator('body')).toHaveAttribute('data-view', 'registry');
    for (const [label, view] of [
      ['Field Office', 'field'],
      ['The Wire', 'wire'],
      ['Public Records', 'records'],
      ['Proof Log', 'prooflog'],
      ['Analyst Network', 'analysts'],
    ]) {
      await openPlatformItem(page, label);
      await expect(page.locator('body')).toHaveAttribute('data-view', view);
    }

    await page.locator('#global-nav > [data-global-view="methodology"]:not(.osi-nav-quick)').click();
    await expect(page.locator('#about-hero')).toBeVisible();
    await page.locator('#sas-verifier-wallet').fill(OTHER);
    await page.locator('#sas-verifier-form').getByRole('button', { name: 'Verify wallet' }).click();
    await expect(page.locator('#sas-verifier-status')).toContainText('Current SAS review authority:');

    await openPlatformItem(page, 'Resolution lifecycle');
    await expect(page.getByLabel('Filter by status')).toHaveValue('resolution_selection');
    await openPlatformItem(page, 'Reward & support');
    await expect(page.getByLabel('Filter by status')).toHaveValue('sealed');

    await auditPublicFilters(page);

    await openPlatformItem(page, 'My OSI');
    await expect(page.locator('#workspace-view')).toBeVisible();
    await expect(page.locator('#workspace-body')).toContainText(workspaceTitle);

    await openPlatformItem(page, 'Open a Case');
    if (role === 'anonymous') {
      await expect(page.locator('#fo-modal')).not.toHaveClass(/open/);
      await expect(page.locator('#stw-toast')).toContainText(/Connect (Wallet|Phantom first|a Solana wallet to continue)|Wallet not connected/);
      await expect(page.locator('#stw-toast')).toHaveAttribute('role', 'status');
      await expect(page.locator('#stw-toast')).toHaveAttribute('aria-live', 'polite');
    } else {
      await expect(page.locator('#fo-modal')).toHaveClass(/open/);
      await page.locator('#fo-modal .fo-x').click();
    }

    await openPlatformItem(page, 'Review Queue');
    if (canReview || canMaintain) {
      await expect(page.locator(`[data-case-ref="${PRIVATE_REF}"]`)).toBeVisible();
    } else {
      await expect(page.locator('#field-cases')).toContainText(/workspace unavailable|eligible V2 analyst|full maintainer|wallet not connected/i);
    }

    await page.evaluate(() => window.osiNavigate('identity'));
    if (role === 'anonymous') {
      await expect(page.locator('#identity-body')).toContainText('Wallet Required');
    } else {
      const tabs = page.locator('.identity-tabs [role="tab"]');
      await expect(tabs).toHaveCount(6);
      for (let index = 0; index < 6; index += 1) {
        await tabs.nth(index).click();
        await expect(page.locator('.identity-pane.active')).toBeVisible();
      }
    }

    if (role === 'analyst_candidate') {
      await page.evaluate(() => window.osiAnalystOpenWorkspace('applications'));
      await expect(page.locator('#identity-body')).toContainText('In review');
      await expect(page.locator('#identity-body')).toContainText('Current version 1');
    }

    if (role === 'ordinary_wallet') {
      const signaturesBeforeOpen = (await page.evaluate(() => window.__fixtureProviderCounts())).signMessage;
      await page.evaluate(() => window.apxOpen());
      await expect(page.locator('#apx-modal')).toHaveClass(/\bopen\b/);
      await expect(page.locator('#apx-modal')).toHaveAttribute('aria-hidden', 'false');
      await expect(page.locator('#an-bio')).toBeFocused();
      await expect(page.locator('#analyst-optional-details')).not.toHaveAttribute('open', '');
      await expect(page.locator('#an-handle')).toHaveValue('');
      await expect(page.locator('#an-x-handle')).toHaveValue('');
      expect((await page.evaluate(() => window.__fixtureProviderCounts())).signMessage).toBe(signaturesBeforeOpen);
      await page.locator('#an-bio').fill('I investigate public Solana activity with reproducible evidence.');
      // The smallest application still carries a handle. It is the only public
      // address the analyst's own record ever gets, so an application without
      // one produces an analyst whose verified work cannot be linked to.
      await page.locator('#an-handle').fill('minimal_analyst');
      await page.locator('#an-safety').check();
      await page.locator('#osi-application-title').scrollIntoViewIfNeeded();
      await captureRepairEvidence(page, '06-minimal-analyst-application');
      await page.setViewportSize({ width: 390, height: 844 });
      await expectNoPageOverflow(page);
      await captureRepairEvidence(page, '06-mobile-minimal-analyst-application');
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.locator('#an-submit').click();
      await expectFixtureOperation(page, 'osi-v2-analyst', 'commit_application');
      expect((await page.evaluate(() => window.__fixtureProviderCounts())).signMessage).toBe(signaturesBeforeOpen + 1);
      await expect(page.locator('#an-status')).toContainText('wallet-signed and server-verified');
      await expect(page.locator('#apx-modal')).toHaveClass(/\bopen\b/);
      await expect(page.locator('#osi-analyst-receipt')).toBeVisible();
      await expect(page.locator('#osi-analyst-receipt')).toContainText(APPLICATION_VERSION_REF);
      await expect(page.locator('#osi-analyst-receipt')).not.toContainText(APPLICATION_ID);
      await captureRepairEvidence(page, '06b-analyst-application-submitted');
      await page.locator('#osi-analyst-receipt [data-receipt-dismiss]').click();
    }

    if (canMaintain) {
      await page.locator('#walletBtn').click();
      const operations = page.locator('#maintainerAccessMenu');
      await expect(operations).toBeVisible();
      await operations.click();
      await expect(page.locator('#admPanel')).toBeVisible();
      await expect(page.locator('#osi-analyst-ops')).toContainText(APPLICATION_VERSION_REF);
      await expect(page.locator('#osi-analyst-ops')).toContainText('Analyst candidate fixture');
      await expect(page.locator('#osi-analyst-ops [data-analyst-decision]')).toHaveCount(3);
      await captureRepairEvidence(page, '07-maintainer-analyst-queue');
      await page.getByRole('button', { name: 'Refresh overview' }).click();
      await expect(page.locator('#osi-native-ops-overview')).toContainText('Cases');
    } else {
      await page.evaluate(() => window.osiNavigate('admin'));
      await expect(page.locator('#admLocked')).toContainText(/Access denied|Connect the configured|Connected wallet is not authorized/i);
      await expect(page.locator('#admPanel')).toBeHidden();
    }

    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 844 });
      for (const view of ['registry', 'field', 'wire', 'records', 'analysts', 'prooflog', 'methodology', 'identity', 'workspace', 'admin']) {
        await page.evaluate((target) => window.osiNavigate(target), view);
        await expectNoPageOverflow(page);
      }
    }
    expectCleanRuntime(page);
  });
}

test('My Challenges stays explicitly locked and never opens a wallet on navigation', async ({ page }) => {
  await ready(page, { role: 'anonymous' });
  const before = await page.evaluate(() => window.__fixtureProviderCounts());
  await page.evaluate(() => window.osiV2OpenMyChallenges());
  await expect(page.locator('body')).toHaveAttribute('data-view', 'field');
  await expect(page.locator('[data-workspace-lock="challenges"]')).toBeVisible();
  await expect(page.locator('[data-workspace-lock="challenges"]')).toContainText('My Challenges is a private workspace');
  const after = await page.evaluate(() => window.__fixtureProviderCounts());
  expect(after.connect).toBe(before.connect);
  expect(after.signMessage).toBe(before.signMessage);
});

test('My Challenges reads only the signed wallet rows and withdraws through Stage-5', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiV2OpenMyChallenges());
  await expect(page.locator('#fo-title')).toHaveText('My Challenges');
  await expect(page.locator('#field-cases')).toContainText(MY_CHALLENGE_REF);
  await expect(page.locator('#field-cases')).toContainText(PRIVATE_SENTINEL);
  await expect(page.locator('[data-my-challenge-deadline]')).toContainText(/remaining/);
  await expectFixtureOperation(page, 'osi-v2-case-read', 'list_my_challenges');
  expect(page.__fixtureOps.some((entry) => entry.endpoint === 'osi-v2-case-read'
    && entry.op === 'list_my_challenges' && entry.hasReadSession)).toBe(true);

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Withdraw challenge' }).click();
  await expectFixtureOperation(page, 'osi-v2-governance-write', 'commit', 'challenge_withdraw');
  await expect(page.locator('#field-cases')).toContainText('Withdrawn');
  await expect(page.getByRole('button', { name: 'Withdraw challenge' })).toHaveCount(0);
  expect(fixtureOperationCount(page, 'osi-v2-governance-write', 'commit', 'challenge_withdraw')).toBe(1);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('wallet-required Case and Analyst intents resume exactly once after a later connection', async ({ page }) => {
  await ready(page, { role: 'anonymous', writesEnabled: true });
  await page.evaluate(() => window.osiNavigate('field'));
  await page.locator('#field-view .fo-cta').click();
  await expect(page.locator('#fo-modal')).not.toHaveClass(/open/);
  await expect(page.locator('#stw-toast')).toContainText('action is saved; use Connect Wallet to resume it once.');

  await page.evaluate(() => { window.__fixtureAllowExplicitConnect = true; });
  await page.locator('#walletBtn').click();
  await expect(page.locator('#fo-modal')).toHaveClass(/open/);
  await expect(page.locator('#v2-case-title')).toBeFocused();
  await page.locator('#fo-modal .fo-x').click();

  await page.evaluate(async () => {
    window.__fixtureAllowExplicitConnect = false;
    await window.__fixtureProvider.disconnect();
    window.osiNavigate('analysts');
  });
  await page.getByRole('button', { name: 'Start analyst application' }).click();
  await expect(page.locator('#apx-modal')).not.toHaveClass(/open/);
  await expect(page.locator('#stw-toast')).toContainText('action is saved; use Connect Wallet to resume it once.');

  await page.evaluate(() => { window.__fixtureAllowExplicitConnect = true; });
  await page.locator('#walletBtn').click();
  await expect(page.locator('#apx-modal')).toHaveClass(/open/);
  await expect(page.locator('#an-bio')).toBeFocused();
  await expect(page.locator('#stw-toast')).toContainText('Only the final exact message needs one wallet signature.');
  const provider = await page.evaluate(() => window.__fixtureProviderCounts());
  expect(provider.connect).toBe(4);
  expect(provider.signMessage).toBe(0);
  expectCleanRuntime(page);
});

test('legacy-import private drafts stay out of maintainer DOM counts and rows', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  await page.locator('#walletBtn').click();
  await page.locator('#maintainerAccessMenu').click();
  await page.getByRole('button', { name: 'Refresh overview' }).click();

  const operations = page.locator('#osi-native-ops-overview');
  await expect(operations.locator('.osi-native-metric').filter({ hasText: 'Cases' }).locator('strong')).toHaveText('1');
  await expect(operations.locator('.osi-native-metric').filter({ hasText: 'Public' }).locator('strong')).toHaveText('1');
  await expect(operations.locator('.osi-native-metric').filter({ hasText: 'Private' }).locator('strong')).toHaveText('0');
  await expect(operations).not.toContainText(LEGACY_IMPORT_REF);

  await page.evaluate(async () => {
    window.osiNavigate('field');
    await window.fieldMine(false);
    window.fieldFilter('all');
  });
  await expect(page.locator(`[data-case-ref="${CASE_REF}"]`)).toBeVisible();
  await expect(page.locator(`[data-case-ref="${LEGACY_IMPORT_REF}"]`)).toHaveCount(0);

  await page.evaluate(() => {
    window.osiNavigate('field');
    window.osiV2OpenReviewQueue();
  });
  await expect(page.locator(`[data-case-ref="${PRIVATE_REF}"]`)).toBeVisible();
  await expect(page.locator(`[data-case-ref="${LEGACY_IMPORT_REF}"]`)).toHaveCount(0);
  await expect(page.locator('#field-cases')).not.toContainText('Hidden legacy import fixture');
  expectCleanRuntime(page);
});

test('launch readiness: public empty states are explanatory and contain no raw sentinel values', async ({ page }) => {
  await ready(page, { role: 'anonymous', empty: true });
  await page.evaluate(() => window.osiNavigate('field'));
  await expect(page.locator('#field-cases')).toContainText('No public Cases yet');

  await page.evaluate(async () => {
    window.CASE_STUDIES = [];
    window.osiNavigate('wire');
    await window.wireOpenPublic();
  });
  await expect(page.locator('#wire-cases')).toContainText('The wire is quiet');

  await page.evaluate(() => window.osiNavigate('analysts'));
  await expect(page.locator('#lb-body')).toContainText('No activated analysts yet');
  await page.evaluate(() => window.osiNavigate('records'));
  await expect(page.locator('#case-records')).toContainText('No published or sealed records yet');
  await expect(page.locator('#case-records').getByRole('button', { name: 'Browse public Cases' })).toBeVisible();
  await page.evaluate(() => window.osiNavigate('prooflog'));
  await expect(page.locator('#pl-body')).toContainText(/No proof events|No matching proof/i);
  await expect(page.locator('#pl-body .pl-empty, #pl-body .pl-strip-retry')).toHaveCount(0);
  expect(await page.locator('#main-content').innerText()).not.toMatch(/\b(?:undefined|NaN)\b/);
  expectCleanRuntime(page);
});

test('launch readiness: public read failures stay retryable, fail closed, and avoid raw errors', async ({ page }) => {
  await ready(page, { role: 'anonymous', publicFailure: true });
  await expect(page.locator('#osi-home-live-state')).toContainText('Check your connection and retry');
  await expect(page.locator('#osi-home-live-state button')).toHaveText('Retry');
  await expect(page.locator('#osi-home-live-state .osi-live-label, .osi-live-list .osi-public-row')).toHaveCount(0);

  await page.evaluate(() => window.osiNavigate('field'));
  await expect(page.locator('#field-cases')).toContainText('Public registry unavailable');
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(page.locator('#field-cases [role="alert"]')).toContainText('Bağlantınızı kontrol edip biraz sonra tekrar deneyin.');
  await page.evaluate(() => window.osiSetLanguage('en'));
  await page.evaluate(() => window.osiNavigate('prooflog'));
  await expect(page.locator('#pl-body .pl-strip-retry')).toBeVisible();
  await expect(page.locator('#pl-body .pl-empty')).toHaveCount(0);
  await page.evaluate(async () => {
    window.CASE_STUDIES = [];
    window.osiNavigate('wire');
    await window.wireOpenPublic();
  });
  await expect(page.locator('#wire-cases')).toContainText('Live dispatches are temporarily unavailable');
  await expect(page.locator('#wire-cases').getByRole('button', { name: 'Retry live source' })).toBeVisible();
  await page.evaluate(() => window.osiNavigate('records'));
  await expect(page.locator('#case-records')).toContainText('Public records source unavailable');
  await expect(page.locator('#case-records').getByRole('button', { name: 'Try again' })).toBeVisible();
  expect(await page.locator('#main-content').innerText()).not.toMatch(/read[_ ]failed|undefined|NaN/i);
  expectCleanRuntime(page);
});

test('Public Records discloses a partial Case-registry outage while keeping verified sources visible', async ({ page }) => {
  await ready(page, { role: 'anonymous', caseReadFailureOnly: true });
  await page.evaluate(() => window.osiNavigate('records'));
  const records = page.locator('#case-records');
  await expect(records).toContainText('Some public record sources are temporarily unavailable');
  await expect(records).toContainText('Published Wire governance fixture');
  await expect(records.getByRole('button', { name: 'Retry all sources' })).toBeVisible();
  await expect(records).not.toContainText('No published or sealed records yet');
  expectCleanRuntime(page);
});

async function expectFixtureOperation(page, endpoint, op, action = '') {
  await expect.poll(() => page.__fixtureOps.some((entry) => entry.endpoint === endpoint && entry.op === op && (!action || entry.action === action))).toBe(true);
}

function fixtureOperationCount(page, endpoint, op, action = '', phase = '') {
  return page.__fixtureOps.filter((entry) => entry.endpoint === endpoint && entry.op === op
    && (!action || entry.action === action) && (!phase || entry.phase === phase)).length;
}

async function expectNewFixtureOperation(page, endpoint, op, action, phase, previousCount) {
  await expect.poll(() => fixtureOperationCount(page, endpoint, op, action, phase)).toBeGreaterThan(previousCount);
}

async function captureRepairEvidence(page, name) {
  if (!process.env.OSI_CORE_FLOW_SCREENSHOT_DIR) return;
  const directory = path.resolve(process.env.OSI_CORE_FLOW_SCREENSHOT_DIR);
  fs.mkdirSync(directory, { recursive: true });
  await page.screenshot({ path: path.join(directory, `${name}.png`), fullPage: false });
}

test('Case owner appeals a normal rejection quickly with one new evidence reference', async ({ page }) => {
  await ready(page, { role: 'legacy', initialRejected: true });
  await page.evaluate(() => window.osiV2OpenMyCases());
  const card = page.locator(`[data-case-ref="${PRIVATE_REF}"]`).first();
  await expect(card).toBeVisible();
  await card.click();
  await expect(page.locator('#osi-case-state')).toContainText('Initial review rejected');
  await page.getByRole('button', { name: 'Appeal with new evidence' }).click();
  await expect(page.locator('#osi-appeal-evidence-ref')).toBeFocused();
  await page.locator('#osi-appeal-evidence-ref').fill('https://example.org/appeal-proof');
  const before = await page.evaluate(() => window.__fixtureProviderCounts());
  await page.getByRole('button', { name: 'Sign and submit appeal' }).click();
  await expectFixtureOperation(page, 'osi-v2-case-write', 'prepare_appeal');
  await expectFixtureOperation(page, 'osi-v2-case-write', 'commit_appeal');
  await expect.poll(async () => (await page.evaluate(() => window.__fixtureProviderCounts())).signMessage)
    .toBe(before.signMessage + 1);
  await expect(page.locator('#osi-case-state')).toContainText('Initial review');
  await page.getByRole('tab', { name: 'Initial Review', exact: true }).click();
  await expect(page.locator('#osi-case-content')).toContainText('Previous review cycle');
  await captureRepairEvidence(page, '08-case-owner-appeal');
  expectCleanRuntime(page);
});

test('launch readiness: verified analyst controls traverse Case, Wire, governance, and challenge while AI Pack stays private', async ({ page }) => {
  test.setTimeout(180_000);
  page.on('dialog', (dialog) => dialog.accept(dialog.type() === 'prompt'
    ? 'The exact evidence and process prerequisites were independently reviewed.'
    : undefined));
  await ready(page, { role: 'verified_analyst', lifecycle: true });
  await page.evaluate((tx) => { window.castOnchainVote = async () => tx; }, TX);

  await openPlatformItem(page, 'Open a Case');
  await expect(page.locator('#v2-case-title')).toBeFocused();
  await page.locator('#v2-case-title').fill('Lifecycle fixture Case');
  await page.locator('#v2-case-summary').fill('A neutral public-safe Case summary with enough detail for independent review and publication.');
  await page.locator('#v2-case-details').fill('Restricted fixture context records transaction order, uncertainty, and review limits without prohibited data.');
  await page.locator('#v2-case-transactions').fill(TX);
  await page.locator('#v2-case-confirm').check();
  await page.locator('#v2-case-submit').click();
  await expectFixtureOperation(page, 'osi-v2-case-write', 'commit_case');
  await expect(page.locator('#fo-modal')).toHaveClass(/\bopen\b/);
  await expect(page.locator('#v2-case-receipt')).toBeVisible();
  await expect(page.locator('#v2-case-receipt')).toContainText(PRIVATE_REF);
  await page.locator('#v2-case-receipt [data-receipt-open]').click();
  await expect(page.locator('#fo-modal')).not.toHaveClass(/\bopen\b/);
  await expect(page.locator('#fo-title')).toHaveText('My Cases');

  await page.evaluate(() => window.osiV2OpenReviewQueue());
  const initialReview = page.locator(`[data-case-ref="${PRIVATE_REF}"]`).first();
  await expect(initialReview).toBeVisible();
  await initialReview.click();
  await expect(page.locator('#osi-case-drawer')).toBeVisible();
  await page.getByRole('button', { name: 'Record review' }).click();
  await page.locator('#osi-review-submit').click();
  await expectFixtureOperation(page, 'osi-v2-case-write', 'commit_review');
  const anchorOpen = page.getByRole('button', { name: 'Anchor public open' });
  await expect(anchorOpen).toBeVisible();
  await anchorOpen.click();
  await expectFixtureOperation(page, 'osi-v2-case-write', 'commit_open');
  await expect(page.locator('#osi-case-state')).toContainText('Public investigation');
  await page.evaluate(() => window.osiV2CloseCase());
  await expect(page.locator('#osi-case-drawer')).toBeHidden();

  await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), PRIVATE_REF);
  const reportAction = page.locator('#osi-case-drawer').getByRole('button', { name: 'Submit Report', exact: true });
  await expect(reportAction).toBeVisible();
  await captureRepairEvidence(page, '01-real-case-submit-report-action');
  await reportAction.click();
  await expect(page.locator('#osi-report-narrative')).toBeFocused();
  await expect(page.locator('#osi-case-drawer')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#osi-report-modal')).not.toHaveClass(/\bopen\b/);
  await expect(page.locator('#osi-case-drawer')).toBeVisible();
  await expect(reportAction).toBeFocused();
  await reportAction.click();
  await expect(page.locator('#osi-report-narrative')).toBeFocused();
  await page.locator('#osi-report-narrative').fill('This exact Report follows the public filing, transaction order, competing explanations, and material limits without asserting guilt or legal certainty.');
  await page.locator('#osi-report-summary').fill('A public-safe summary of the exact immutable Report version.');
  await expect(page.locator('#osi-report-wallets')).toHaveValue('');
  await expect(page.locator('#osi-report-transactions')).toHaveValue('');
  await expect(page.locator('#osi-report-urls')).toHaveValue('');
  await page.locator('#osi-report-safety').check();
  await captureRepairEvidence(page, '02-report-form-sec-evidence');
  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoPageOverflow(page);
  await captureRepairEvidence(page, '02b-report-form-mobile');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator('#osi-report-submit').click();
  await expectFixtureOperation(page, 'osi-v2-report-write', 'commit_report');
  expect(page.__fixtureOps.find((entry) => entry.endpoint === 'osi-v2-report-write' && entry.op === 'commit_report').evidenceCount).toBe(0);
  await expect(page.locator('#osi-report-form-status')).toContainText('Memo receipt');
  await expect(page.locator('#osi-report-modal')).toHaveClass(/\bopen\b/);
  await expect(page.locator('#osi-report-receipt')).toBeVisible();
  await expect(page.locator('#osi-report-receipt')).toContainText(REPORT_REF);
  await expect(page.locator('#osi-report-receipt')).toContainText(VERSION_REF);
  await page.setViewportSize({ width: 320, height: 844 });
  await expectNoPageOverflow(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await captureRepairEvidence(page, '03-report-submitted');
  await page.locator('#osi-report-receipt [data-receipt-open]').click();
  await expect(page.locator('#osi-report-modal')).not.toHaveClass(/\bopen\b/);
  await expect(page.locator('body')).not.toHaveClass(/\bosi-case-open\b/);
  await expect(page.locator('#fo-title')).toHaveText('My Reports');

  await page.evaluate(() => window.osiV2OpenWireForm());
  await expect(page.locator('#osi-wire-title')).toBeFocused();
  await page.locator('#osi-wire-title').fill('Lifecycle Wire fixture');
  await page.locator('#osi-wire-summary').fill('A public-safe standalone finding prepared for independent review and exact publication.');
  await page.locator('#osi-wire-analysis').fill('The detailed fixture analysis follows transaction order, competing explanations, and reproducible evidence limitations.');
  await page.locator('#osi-wire-safety').check();
  await captureRepairEvidence(page, '04-wire-minimal-form');
  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoPageOverflow(page);
  await captureRepairEvidence(page, '04b-wire-minimal-form-mobile');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator('#osi-wire-submit').click();
  await expectFixtureOperation(page, 'osi-v2-wire', 'commit_wire');
  await expect(page.locator('#osi-wire-modal')).toHaveClass(/\bopen\b/);
  await expect(page.locator('#osi-wire-receipt')).toBeVisible();
  await expect(page.locator('#osi-wire-receipt')).toContainText(WIRE_REPORT_REF);
  await expect(page.locator('#osi-wire-receipt')).toContainText(WIRE_VERSION_REF);
  await page.locator('#osi-wire-receipt [data-receipt-open]').click();
  await expect(page.locator('#osi-wire-modal')).not.toHaveClass(/\bopen\b/);
  await expect(page.locator('#wire-cases')).toContainText('Private author workspace');

  await page.evaluate(() => window.osiV2OpenWireQueue());
  await expect(page.locator('[data-wire-queue-card]')).toBeVisible();
  await page.locator('[data-wire-review-rationale]').fill('The exact evidence supports publication with the stated limits.');
  await page.locator('[data-wire-review-note]').fill('Restricted draft note preserved across a genuine private-session boundary.');
  await page.evaluate(() => window.osiV2ClearReadSession('expiry'));
  await page.evaluate(() => window.osiV2OpenWireQueue());
  await expect(page.locator('[data-wire-review-rationale]')).toHaveValue('The exact evidence supports publication with the stated limits.');
  await expect(page.locator('[data-wire-review-note]')).toHaveValue('Restricted draft note preserved across a genuine private-session boundary.');
  await page.locator('[data-wire-review]').click();
  await expectFixtureOperation(page, 'osi-v2-wire', 'commit_wire_review');
  await expect(page.locator('[data-wire-publish]')).toBeVisible();
  await page.locator('[data-wire-publish]').dispatchEvent('click');
  await expectFixtureOperation(page, 'osi-v2-wire', 'commit_wire_publication');
  await captureRepairEvidence(page, '05-wire-published');

  await page.evaluate((versionRef) => window.osiV2OpenWireReport(versionRef), WIRE_VERSION_REF);
  await page.locator('[data-wire-tab="challenges"]').click();
  await page.locator('#osi-wire-challenge-summary').fill('This exact publication requires additional material transaction context.');
  await page.locator('[data-wire-governance="submit"]').click();
  await expectFixtureOperation(page, 'osi-v2-wire', 'commit_wire_challenge', 'challenge_submit');
  await expect(page.locator('[data-wire-promote]')).toBeVisible();
  await page.locator('[data-wire-promote]').click();
  await expectFixtureOperation(page, 'osi-v2-wire', 'commit_wire_promotion', 'wire_promote');
  await page.waitForTimeout(200);
  await page.evaluate(() => window.osiV2CloseWireReport());

  await page.evaluate(() => window.osiV2OpenReviewQueue());
  await page.locator('[data-review-lane="resolution_selection"]').click();
  await page.locator('#osi-resolution-rationale').fill('This exact published version leads the independent count and weight gates.');
  const selectionReviewCount = fixtureOperationCount(page, 'osi-v2-governance-write', 'commit', 'resolution_review', 'selection');
  await page.getByRole('button', { name: 'Sign and record review' }).click();
  await expectNewFixtureOperation(page, 'osi-v2-governance-write', 'commit', 'resolution_review', 'selection', selectionReviewCount);
  await page.waitForTimeout(200);

  await page.evaluate(() => window.osiV2OpenReviewQueue());
  await page.locator('[data-review-lane="seal_reviews"]').click();
  const sealReviewCount = fixtureOperationCount(page, 'osi-v2-governance-write', 'commit', 'resolution_review', 'seal');
  await page.getByRole('button', { name: 'Sign seal review' }).click();
  await expectNewFixtureOperation(page, 'osi-v2-governance-write', 'commit', 'resolution_review', 'seal', sealReviewCount);
  await page.waitForTimeout(200);

  await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), CASE_REF);
  await page.locator('[data-tab="challenges"]').click();
  await page.locator('#osi-challenge-summary').fill('The selected exact version needs additional independent transaction context.');
  await expect(page.locator('select#osi-challenge-evidence')).toHaveCount(1);
  await expect(page.locator('input#osi-challenge-evidence')).toHaveCount(0);
  await page.locator('#osi-challenge-evidence').selectOption(CHALLENGE_EVIDENCE_ID);
  await page.getByRole('button', { name: 'Sign and submit challenge' }).click();
  await expectFixtureOperation(page, 'osi-v2-governance-write', 'commit', 'challenge_submit');
  expect(page.__fixtureOps.some((entry) => entry.endpoint === 'osi-v2-governance-write'
    && entry.op === 'prepare' && entry.action === 'challenge_submit'
    && entry.payloadEvidenceId === CHALLENGE_EVIDENCE_ID)).toBe(true);
  await page.waitForTimeout(200);
  await page.evaluate(() => window.osiV2OpenReviewQueue());
  await page.locator('[data-review-lane="challenge_adjudication"]').click();
  await page.getByRole('button', { name: 'Accept review' }).click();
  await expectFixtureOperation(page, 'osi-v2-governance-write', 'commit', 'challenge_review');
  await page.waitForTimeout(200);
  await page.locator('[data-tab="challenges"]').click();
  await page.getByRole('button', { name: 'Memo-anchor outcome: challenge accepted' }).click();
  await expectFixtureOperation(page, 'osi-v2-governance-write', 'commit', 'challenge_finalize');
  await page.waitForTimeout(200);

  await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), AI_CASE_REF);
  await expect(page.locator('[data-tab="ai_pack"]')).toHaveCount(0);
  expect(await fixtureOperationCount(page, 'osi-v2-ai-pack', 'get_case_packs')).toBe(0);
  expect(await fixtureOperationCount(page, 'osi-v2-ai-pack', 'commit_generation')).toBe(0);
  expectCleanRuntime(page);
});

test('launch readiness: full maintainer controls review candidacy and finalize only analyst-ready outcomes', async ({ page }) => {
  test.setTimeout(120_000);
  page.on('dialog', (dialog) => dialog.accept());
  await ready(page, { role: 'maintainer', lifecycle: true });
  await page.evaluate((tx) => { window.castOnchainVote = async () => tx; }, TX);

  await page.evaluate(() => window.admOpen());
  await expect(page.locator('#admPanel')).toBeVisible();
  await page.getByRole('button', { name: 'Refresh queue' }).click();
  const application = page.locator(`[data-application-id="${APPLICATION_ID}"]`);
  await expect(application).toBeVisible();
  await application.getByRole('button', { name: 'Approve' }).click();
  await expectFixtureOperation(page, 'osi-v2-analyst', 'commit_review');
  await expectFixtureOperation(page, 'osi-v2-analyst', 'commit_activation');
  await captureRepairEvidence(page, '07-maintainer-application-activated');

  await page.evaluate(() => window.osiV2OpenReviewQueue());
  const supersededLeaderTask = page.locator(
    `[data-review-lane="resolution_selection"][data-review-target="${RESOLUTION_LEADER_VERSION_REF}"]`,
  );
  await expect(supersededLeaderTask).toContainText('superseded exact version selected by the completed analyst quorum');
  await supersededLeaderTask.click();
  await expect(page.locator('#osi-case-content')).toContainText(RESOLUTION_LEADER_VERSION_REF);
  const resolutionQueueReloads = fixtureOperationCount(
    page,
    'osi-v2-case-read',
    'list_reviewable_cases',
  );
  await page.getByRole('button', { name: 'Finalize standard quorum leader' }).click();
  await expectFixtureOperation(page, 'osi-v2-governance-write', 'commit', 'resolution_finalize');
  await expect.poll(() => fixtureOperationCount(
    page,
    'osi-v2-case-read',
    'list_reviewable_cases',
  )).toBeGreaterThan(resolutionQueueReloads);
  await expect(page.locator('#osi-case-ref')).toHaveText(resolutionSelectionCase.public_ref);

  await page.evaluate(() => window.osiV2CloseCase());
  await expect(page.locator('#osi-case-drawer')).toBeHidden();
  await page.evaluate(() => window.osiV2OpenReviewQueue());
  await page.locator('[data-review-lane="seal_reviews"]').click();
  const sealQueueReloads = fixtureOperationCount(
    page,
    'osi-v2-case-read',
    'list_reviewable_cases',
  );
  await page.getByRole('button', { name: 'Memo-anchor standard process seal' }).click();
  await expectFixtureOperation(page, 'osi-v2-governance-write', 'commit', 'seal_finalize');
  await expect.poll(() => fixtureOperationCount(
    page,
    'osi-v2-case-read',
    'list_reviewable_cases',
  )).toBeGreaterThan(sealQueueReloads);

  await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), AI_CASE_REF);
  await page.locator('[data-tab="ai_pack"]').click();
  await expect(page.locator('#osi-ai-pack-root')).toContainText('Private draft only');
  await expect(page.locator('#osi-ai-review-submit')).toHaveCount(0);
  await expect(page.locator('#osi-ai-approve')).toHaveCount(0);
  await page.locator('#osi-ai-pack-generate').click();
  await expectFixtureOperation(page, 'osi-v2-ai-pack', 'commit_generation');
  expectCleanRuntime(page);
});

test('no-parent D17 task finalizes one exact published version through the server-derived bootstrap channel', async ({ page }) => {
  test.setTimeout(120_000);
  await ready(page, { role: 'maintainer', lifecycle: true, governanceBootstrapAudit: true });
  await page.evaluate((tx) => { window.castOnchainVote = async () => tx; }, TX);

  await page.evaluate(() => window.osiV2OpenReviewQueue());
  const task = page.locator(`.osi-review-task[data-case-ref="${noParentBootstrapCase.public_ref}"]`);
  await expect(task).toContainText('Finalize exact published Report via maintainer bootstrap');
  await task.click();
  await expect(page.locator('#osi-case-ref')).toHaveText(noParentBootstrapCase.public_ref);
  await expect(page.locator('#osi-case-content')).toContainText('Selection not started');
  await expect(page.locator('#osi-case-content')).toContainText('This channel is not an independent analyst quorum.');
  await page.getByRole('button', { name: 'Finalize exact version via D17' }).click();
  await expectFixtureOperation(page, 'osi-v2-governance-write', 'commit', 'resolution_finalize');

  const prepared = page.__fixtureOps.find((entry) => entry.endpoint === 'osi-v2-governance-write'
    && entry.op === 'prepare' && entry.action === 'resolution_finalize'
    && entry.target === noParentBootstrapCase.public_ref);
  expect(prepared).toBeTruthy();
  expect(prepared.payloadReportVersionRef).toBe(NO_PARENT_VERSION_REF);
  expectCleanRuntime(page);
});

test('Report publication survives RPC indexing lag and browser refresh without a second Phantom transaction', async ({ page }) => {
  test.setTimeout(120_000);
  await ready(page, { role: 'maintainer', publicationCommitIndexingLagOnce: true });
  await page.evaluate((tx) => {
    sessionStorage.setItem('fixture_publication_wallet_calls', '0');
    window.castOnchainVote = async () => {
      sessionStorage.setItem('fixture_publication_wallet_calls', String(Number(sessionStorage.getItem('fixture_publication_wallet_calls') || 0) + 1));
      return tx;
    };
    return window.osiV2OpenReportQueue();
  }, TX);
  const version = page.locator(`[data-report-version-ref="${reportFixture.current_version_ref}"]`);
  await expect(version.getByRole('button', { name: 'Publish via maintainer bootstrap' })).toBeVisible();
  await version.getByRole('button', { name: 'Publish via maintainer bootstrap' }).click();
  await expect.poll(() => fixtureOperationCount(page, 'osi-v2-report-write', 'commit_publication')).toBe(1);
  await expect(version.locator('[role="status"]')).toContainText('same transaction');
  await expect(version.locator('[role="status"]')).toContainText('Phantom will not open again');
  await expect.poll(() => page.evaluate((versionRef) => {
    const key = Object.keys(sessionStorage).find((item) => item.startsWith('osi_report_publication_pending_v1:') && item.endsWith(`:${versionRef}`));
    const pending = key && JSON.parse(sessionStorage.getItem(key));
    return pending && pending.txSig;
  }, reportFixture.current_version_ref)).toBe(TX);
  await expect(version.locator('[role="status"]')).not.toContainText('Memo-anchored and public');

  await page.reload();
  await page.waitForFunction(() => typeof window.osiV2OpenReportQueue === 'function');
  await page.evaluate(async ({ actor }) => {
    if (typeof SUPA_AUTH_READY !== 'undefined') await SUPA_AUTH_READY;
    if (typeof loadConfig === 'function') await loadConfig();
    OSI_ADMIN_WALLET = actor;
    if (typeof setMaintainerServerGate === 'function') setMaintainerServerGate(true, 'full');
    if (typeof updateWalletUI === 'function') updateWalletUI();
    return window.osiV2OpenReportQueue();
  }, { actor: ROLE_WALLETS.maintainer });
  const recoveredVersion = page.locator(`[data-report-version-ref="${reportFixture.current_version_ref}"]`);
  const recovery = recoveredVersion.locator('[data-publication-recovery]');
  await expect(recovery).toContainText('Recoverable pending transaction');
  await expect(recovery).toContainText('Phantom will not open again');
  await expect(recovery.getByRole('link', { name: /Open existing transaction/i })).toHaveAttribute('href', `https://solscan.io/tx/${TX}`);
  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoPageOverflow(page);
  const recoverButton = recovery.getByRole('button', { name: 'Recover publication' });
  await recoverButton.focus();
  await expect(recoverButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => fixtureOperationCount(page, 'osi-v2-report-write', 'commit_publication')).toBe(2);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('fixture_publication_wallet_calls'))).toBe('1');
  await expect.poll(() => page.evaluate(() => Object.keys(sessionStorage).filter((item) => item.startsWith('osi_report_publication_pending_v1:')).length)).toBe(0);
  expectCleanRuntime(page);
});

test('full maintainer can recover a historical prepared publication with an existing transaction and no Phantom call', async ({ page }) => {
  await ready(page, { role: 'maintainer', publicationRecoveryCandidate: true });
  await page.evaluate(() => window.osiV2OpenReportQueue());
  const version = page.locator(`[data-report-version-ref="${reportFixture.current_version_ref}"]`);
  const recovery = version.locator('[data-publication-recovery]');
  await expect(recovery).toContainText('Recover an existing transaction');
  await expect(recovery).toContainText('does not open Phantom');
  await recovery.getByLabel('Existing Solana transaction signature').fill(TX);
  const transactionCount = await page.evaluate(() => window.__fixtureProviderCounts().transaction);
  const recoverButton = recovery.getByRole('button', { name: 'Recover with existing transaction' });
  await recoverButton.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => fixtureOperationCount(page, 'osi-v2-report-write', 'commit_publication')).toBe(1);
  expect(await page.evaluate(() => window.__fixtureProviderCounts().transaction)).toBe(transactionCount);
  await expect.poll(() => page.evaluate(() => Object.keys(sessionStorage).filter((item) => item.startsWith('osi_report_publication_pending_v1:')).length)).toBe(0);
  expectCleanRuntime(page);
});

test('unified My Reviews composes all eight exact lanes, maintainer bootstrap, conflicts, and narrow reflow', async ({ page }) => {
  test.setTimeout(120_000);
  await ready(page, { role: 'maintainer', lifecycle: true });
  await page.evaluate((tx) => { window.castOnchainVote = async () => tx; }, TX);

  await page.evaluate(() => window.osiNavigate('field'));
  await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), CASE_REF);
  await page.locator('[data-tab="reports"]').click();
  await expect(page.locator('#osi-public-reports')).toContainText('Published Reports');
  await expect(page.locator('#osi-public-reports')).toContainText('Authorized submitted Reports');
  await expect(page.locator('#osi-public-reports')).toContainText('Restricted version 3 narrative');
  await expect(page.locator('#osi-public-reports')).toContainText('decision_channel=maintainer_bootstrap');
  await expect(page.locator('#osi-public-reports')).toContainText('It is not independent analyst quorum');
  await page.evaluate(() => window.osiV2CloseCase());

  await page.evaluate(() => window.osiV2OpenReviewQueue());
  await expect(page.locator('#fo-count')).toHaveText('8 review tasks');
  for (const lane of ['initial_open', 'report_publication', 'analyst_applications', 'wire_reviews', 'resolution_selection', 'challenge_admissibility', 'challenge_adjudication', 'seal_reviews']) {
    await expect(page.locator(`[data-review-lane-section="${lane}"]`)).toBeVisible();
  }
  await expect(page.locator('[data-review-lane="challenge_admissibility"]')).toContainText('Excluded');
  for (const size of [{ width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 390, height: 844 }, { width: 320, height: 844 }]) {
    await page.setViewportSize(size);
    await expectNoPageOverflow(page);
  }
  await page.setViewportSize({ width: 1280, height: 720 });

  await page.locator('[data-review-kind="report"]').click();
  const exactReportVersion = page.locator(`[data-report-version-ref="${reportFixture.current_version_ref}"]`);
  await expect(exactReportVersion).toBeFocused();
  await expect(exactReportVersion.locator('select').first()).toBeDisabled();
  await expect(exactReportVersion.getByRole('button', { name: 'Publish via maintainer bootstrap' })).toBeEnabled();
  await exactReportVersion.getByRole('button', { name: 'Publish via maintainer bootstrap' }).click();
  await expect.poll(() => page.__fixtureOps.find((entry) => entry.endpoint === 'osi-v2-report-write' && entry.op === 'prepare_publication')?.route).toBe('maintainer_bootstrap');
  await expect.poll(() => page.__fixtureOps.find((entry) => entry.endpoint === 'osi-v2-report-write' && entry.op === 'commit_publication')?.route).toBe('');
  await expect(exactReportVersion.locator('[role="status"]')).toContainText('decision_channel=maintainer_bootstrap');

  await page.evaluate(() => window.osiV2OpenReviewQueue());
  await page.locator('[data-review-kind="wire"]').click();
  const exactWireVersion = page.locator(`[data-wire-queue-card="${wireQueueItem.version_public_ref}"]`);
  await expect(exactWireVersion).toContainText(
    'Maintainer bootstrap is unavailable for this exact Wire version because the server did not explicitly authorize it.',
  );
  await expect(exactWireVersion.locator('[data-wire-publish]')).toHaveCount(0);
  expect(fixtureOperationCount(page, 'osi-v2-wire', 'prepare_wire_publication')).toBe(0);

  await page.evaluate(() => window.osiV2OpenReviewQueue());
  await page.locator('[data-review-lane="challenge_admissibility"]').click();
  await expect(page.locator('#osi-case-content')).toContainText('Conflict: this exact governance action is unavailable');
  await expect(page.locator('#osi-case-content').getByRole('button', { name: 'Admit', exact: true })).toHaveCount(0);
  expectCleanRuntime(page);
});

test('verified analyst sees authorized Case Reports without maintainer bootstrap controls', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  await page.evaluate(() => window.osiNavigate('field'));
  await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), CASE_REF);
  await page.locator('[data-tab="reports"]').click();
  await expect(page.locator('#osi-public-reports')).toContainText('Published Reports');
  await expect(page.locator('#osi-public-reports')).toContainText('Authorized submitted Reports');
  await expect(page.locator('#osi-public-reports')).toContainText('Restricted version 3 narrative');
  const exactReportVersion = page.locator(`[data-report-version-ref="${reportFixture.current_version_ref}"]`);
  await expect(exactReportVersion.locator('select').first()).toBeEnabled();
  await expect(exactReportVersion.getByRole('button', { name: 'Publish via maintainer bootstrap' })).toHaveCount(0);
  expectCleanRuntime(page);
});

for (const role of ['ordinary_wallet', 'maintainer_wallet_only', 'maintainer_auth_only']) {
  test(`${role} sees only the public Case Report projection`, async ({ page }) => {
    await ready(page, { role });
    await page.evaluate(() => window.osiNavigate('field'));
    await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), CASE_REF);
    await page.locator('[data-tab="reports"]').click();
    await expect(page.locator('#osi-public-reports')).toContainText('Public-safe Report summary');
    await expect(page.locator('#osi-public-reports')).not.toContainText('Authorized submitted Reports');
    await expect(page.locator('#osi-public-reports')).not.toContainText('Restricted version 3 narrative');
    await expect(page.locator('#osi-public-reports').getByRole('button', { name: 'Publish via maintainer bootstrap' })).toHaveCount(0);
    expectCleanRuntime(page);
  });
}

test('published Report with no public-safe summary stays honest and private', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet', nullableReportSummary: true });
  await page.evaluate(() => window.osiNavigate('field'));
  await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), CASE_REF);
  await page.locator('[data-tab="reports"]').click();
  const reports = page.locator('#osi-public-reports');
  await expect(reports).toContainText('No public-safe summary was provided.');
  await expect(reports).toContainText('The restricted Report body is not public.');
  await expect(reports).not.toContainText('Restricted version 3 narrative');
  await expect(reports).not.toContainText(PRIVATE_SENTINEL);
  expectCleanRuntime(page);
});

for (const role of ['maintainer_wallet_only', 'maintainer_auth_only']) {
  test(`${role} is denied restricted queues, bootstrap, and Operations`, async ({ page }) => {
    await ready(page, { role });
    await page.evaluate(() => window.osiV2OpenReviewQueue());
    const reportLane = page.locator('[data-review-lane-section="report_publication"]');
    const wireLane = page.locator('[data-review-lane-section="wire_reviews"]');
    await expect(reportLane).toContainText(/not eligible|full maintainer|not available/i);
    await expect(wireLane).toContainText(/not authorized|eligible analyst|full maintainer|not available/i);
    await expect(reportLane.locator('[data-review-kind="report"]')).toHaveCount(0);
    await expect(wireLane.locator('[data-review-kind="wire"]')).toHaveCount(0);
    await expect(page.locator('#field-cases')).not.toContainText('Restricted version 3 narrative');
    expect(fixtureOperationCount(page, 'osi-v2-report-write', 'prepare_publication')).toBe(0);
    expect(fixtureOperationCount(page, 'osi-v2-wire', 'prepare_wire_publication')).toBe(0);

    await page.evaluate(() => window.osiNavigate('admin'));
    await expect(page.locator('#admPanel')).toBeHidden();
    if (role === 'maintainer_wallet_only') {
      await expect(page.locator('#admLogin')).toBeVisible();
      await expect(page.locator('#admLogin')).toContainText(/Authority login|Sign in/i);
    } else {
      await expect(page.locator('#admLocked')).toContainText(
        /Access denied|configured maintainer wallet|not authorized/i,
      );
    }
    expect(fixtureOperationCount(page, 'osi-v2-case-read', 'maintainer_case_overview')).toBe(0);
    expectCleanRuntime(page);
  });
}

test('eligible Report and Wire author is excluded from reviewing or publishing own exact versions', async ({ page }) => {
  await ready(page, { role: 'report_author' });
  await page.evaluate(() => window.osiV2OpenReviewQueue());
  const reportLane = page.locator('[data-review-lane-section="report_publication"]');
  const wireLane = page.locator('[data-review-lane-section="wire_reviews"]');
  await expect(reportLane).toContainText('No authorized tasks in this lane');
  await expect(wireLane).toContainText('No authorized tasks in this lane');
  await expect(reportLane.locator('[data-review-kind="report"]')).toHaveCount(0);
  await expect(wireLane.locator('[data-review-kind="wire"]')).toHaveCount(0);

  await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), CASE_REF);
  await page.locator('[data-tab="reports"]').click();
  await expect(page.locator('#osi-public-reports')).toContainText('Public-safe Report summary');
  await expect(page.locator('#osi-public-reports')).not.toContainText('Restricted version 3 narrative');
  await expect(page.locator('#osi-public-reports').getByRole('button', { name: /Review|Publish/ })).toHaveCount(0);
  await page.evaluate(() => window.osiV2CloseCase());

  await page.evaluate(() => window.osiV2OpenMyReports());
  await expect(page.locator('#field-cases')).toContainText('Version history (3)');
  await expect(page.locator('#field-cases')).toContainText('Restricted version 3 narrative');
  await expect(page.locator('#field-cases').getByRole('button', { name: /Review|Publish/ })).toHaveCount(0);
  expect(fixtureOperationCount(page, 'osi-v2-report-write', 'prepare_publication')).toBe(0);
  expect(fixtureOperationCount(page, 'osi-v2-wire', 'prepare_wire_publication')).toBe(0);
  expectCleanRuntime(page);
});

for (const role of ['ordinary_wallet', 'report_author', 'verified_analyst']) {
  test(`${role} gets inspect-only governance controls outside an exact My Reviews task`, async ({ page }) => {
    await ready(page, { role, lifecycle: true });
    await page.evaluate(
      (caseRef) => window.osiV2OpenCase(caseRef),
      resolutionSelectionCase.public_ref,
    );
    await page.locator('[data-tab="resolution"]').click();
    await expect(page.getByRole('button', { name: 'Sign and record review' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Finalize server-derived leader' })).toHaveCount(0);
    if (role !== 'ordinary_wallet') {
      await expect(page.locator('#osi-case-content')).toContainText(
        'Open the exact server-authorized task from My Reviews to act',
      );
    }

    await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), CASE_REF);
    await page.locator('[data-tab="challenges"]').click();
    await expect(page.getByRole('button', { name: 'Admit', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Accept review' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Memo-anchor (quorum )?outcome/ })).toHaveCount(0);
    expect(fixtureOperationCount(page, 'osi-v2-governance-write', 'prepare')).toBe(0);
    expectCleanRuntime(page);
  });
}

test('unified queue distinguishes a genuine all-lane empty result from errors', async ({ page }) => {
  await ready(page, { role: 'maintainer', reviewQueueEmpty: true });
  await page.evaluate(() => window.osiV2OpenReviewQueue());
  await expect(page.locator('#fo-count')).toHaveText('0 review tasks');
  for (const lane of [
    'initial_open',
    'report_publication',
    'analyst_applications',
    'wire_reviews',
    'resolution_selection',
    'challenge_admissibility',
    'challenge_adjudication',
    'seal_reviews',
  ]) {
    const section = page.locator(`[data-review-lane-section="${lane}"]`);
    await expect(section).toContainText('No authorized tasks in this lane');
    await expect(section.locator('[role="alert"]')).toHaveCount(0);
  }
  expectCleanRuntime(page);
});

test('unified queue preserves a Report API failure and offers retry instead of claiming empty', async ({ page }) => {
  await ready(page, { role: 'maintainer', reportQueueFailure: true });
  await page.evaluate(() => window.osiV2OpenReviewQueue());
  const lane = page.locator('[data-review-lane-section="report_publication"]');
  await expect(lane.locator('[role="alert"]')).toContainText('This lane could not be loaded');
  await expect(lane).not.toContainText('No authorized tasks in this lane');
  await expect(lane.getByRole('button', { name: 'Try again' })).toBeVisible();
  expectCleanRuntime(page);
});

test('slow Report queue stays visibly loading until the authorized exact task arrives', async ({ page }) => {
  await ready(page, { role: 'maintainer', reportQueueDelayMs: 1800 });
  await page.evaluate(() => {
    window.osiV2OpenReviewQueue();
  });
  const lane = page.locator('[data-review-lane-section="report_publication"]');
  await expect(lane).toContainText('Loading authorized tasks');
  await expect(lane).not.toContainText('No authorized tasks in this lane');
  await expect(lane.locator('[data-review-kind="report"]')).toBeVisible();
  expectCleanRuntime(page);
});

test('expired private Report lane remains an error until explicit scoped recovery succeeds', async ({ page }) => {
  await ready(page, { role: 'verified_analyst', expireReportReviewOnce: true });
  await page.evaluate(() => window.osiV2OpenReviewQueue());
  const lane = page.locator('[data-review-lane-section="report_publication"]');
  await expect(lane).toContainText('genuinely lapsed');
  await expect(lane).not.toContainText('No authorized tasks in this lane');
  await lane.getByRole('button', { name: 'Refresh private access' }).click();
  await expect(lane.locator('[data-review-kind="report"]')).toBeVisible();
  await expect.poll(async () => (await page.evaluate(() => window.__fixtureProviderCounts())).signMessage).toBeGreaterThanOrEqual(2);
  expectCleanRuntime(page);
});

test('one shared analyst directory read serves the home panel and the profile modal', async ({ page }) => {
  test.setTimeout(120_000);
  await ready(page, {
    role: 'ordinary_wallet',
    coldAnalystDirectory: true,
    analystProfileDelayMs: 4000,
    nullAnalystHandle: true,
  });
  const profileButton = page.locator('#home-analyst-list').getByRole('button', { name: 'View profile' }).first();
  await expect(profileButton).toBeVisible();
  // The home panel already read the shared public directory, so opening a
  // profile renders it in the same frame. A loading flash here would be a
  // regression, not a feature: the answer is already known.
  const warmPaint = await page.evaluate((wallet) => {
    window.openAnalystProfile(wallet);
    const body = document.getElementById('ap-modal-body');
    return {
      open: document.getElementById('ap-modal').classList.contains('open'),
      busy: body.getAttribute('aria-busy'),
      text: body.textContent,
    };
  }, OTHER);
  expect(warmPaint.open).toBe(true);
  expect(warmPaint.busy).toBeNull();
  expect(warmPaint.text).toContain('Public analyst fixture');
  await expect(page.locator('#ap-modal-body')).not.toContainText('@null');
  // A contribution's public reference is the string a reader looks the work up
  // by, so it must be printed whole rather than shortened like a wallet.
  await expect(page.locator('#ap-modal-body')).toContainText(VERSION_REF);
  // The home panel and the profile modal read the same public directory, so
  // one page visit asks the gateway once rather than once per surface.
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'list_public_profiles')).toBe(1);

  // A genuinely cold open still paints the honest loading state before it
  // awaits anything, and it is read in the same frame rather than raced.
  const coldPaint = await page.evaluate(() => {
    window.osiPublicReadInvalidate();
    window.openAnalystProfile('4kL7pQvS2mNbXcVzAeRtYuIoPaSdFgHjKlZxCvBnMqWe');
    const body = document.getElementById('ap-modal-body');
    return { busy: body.getAttribute('aria-busy'), text: body.textContent };
  });
  expect(coldPaint.busy).toBe('true');
  expect(coldPaint.text).toContain('Loading the selected analyst profile');
  await expect(page.locator('#ap-modal-body')).toContainText('Analyst profile unavailable', { timeout: 10_000 });
  await expect.poll(() => fixtureOperationCount(page, 'osi-v2-analyst', 'list_public_profiles')).toBe(2);
  expectCleanRuntime(page);
});

test('Platform menu exercises hover intent, keyboard, click and touch behavior', async ({ page }) => {
  await ready(page);
  const trigger = page.locator('#platform-menu-trigger');
  const menu = page.locator('#platform-menu');
  await expect(menu).toBeHidden();
  const hoverTiming = await page.locator('.osi-platform-wrap').evaluate(async (wrap) => {
    const menuNode = document.getElementById('platform-menu');
    wrap.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    const immediate = menuNode.hidden;
    await new Promise((resolve) => setTimeout(resolve, 60));
    const at60 = menuNode.hidden;
    await new Promise((resolve) => setTimeout(resolve, 70));
    return { immediate, at60, at130: menuNode.hidden };
  });
  expect(hoverTiming).toEqual({ immediate: true, at60: true, at130: false });
  await page.locator('.osi-platform-wrap').dispatchEvent('pointerenter', { pointerType: 'mouse' });
  await expect(menu).toBeVisible();
  const leaveTiming = await page.locator('.osi-platform-wrap').evaluate(async (wrap) => {
    const menuNode = document.getElementById('platform-menu');
    wrap.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    await new Promise((resolve) => setTimeout(resolve, 120));
    const at120 = menuNode.hidden;
    await new Promise((resolve) => setTimeout(resolve, 130));
    return { at120, at250: menuNode.hidden };
  });
  expect(leaveTiming).toEqual({ at120: false, at250: true });

  await page.locator('.osi-brand').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#global-nav > [data-global-view="registry"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(menu).toBeVisible();
  await trigger.click();
  await expect(menu).toBeHidden();

  await page.evaluate(() => document.dispatchEvent(new Event('keydown')));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#mobile-nav-toggle').click();
  await expect(page.locator('#global-nav')).toBeVisible();
  await trigger.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#global-nav')).toBeHidden();
  expectCleanRuntime(page);
});

test('Home keeps a compact three-section product route with truthful live actions', async ({ page }) => {
  await ready(page);
  await expect(page.locator('#global-nav > [data-global-view="registry"]')).toHaveText('Home');
  await expect(page.locator('#global-nav > .osi-nav-link', { hasText: 'How It Works' })).toHaveCount(0);
  await expect(page.locator('link[data-osi-route-style][media="print"]')).toHaveCount(10);
  await expect(page.locator('link[rel="stylesheet"]:not([media])')).toHaveCount(2);
  await expect(page.locator('main > section.osi-home')).toHaveCount(3);
  const wordCount = await page.locator('main > section.osi-home').evaluateAll((sections) =>
    sections.reduce((count, section) => count + (section.textContent || '').trim().split(/\s+/).filter(Boolean).length, 0));
  expect(wordCount).toBeLessThanOrEqual(390);
  await expect(page.locator('[data-action-contract]')).toHaveCount(9);
  await expect(page.locator('main > section.osi-home [data-action-contract]')).toHaveCount(0);
  await expect(page.locator('.osi-route-gallery > .osi-route-card')).toHaveCount(4);
  await expect(page.locator('.osi-route-report .art-manifest')).toBeVisible();
  await expect(page.locator('.osi-route-report .art-version-current')).toBeVisible();
  await expect(page.locator('.osi-route-report .art-hash-ring')).toBeVisible();
  await expect(page.locator('#platform-menu [data-action-contract]')).toHaveCount(5);
  await expect(page.locator('#wbMenu [data-action-contract]')).toHaveCount(4);
  await expect(page.locator('#maintainerAccessMenu')).toBeHidden();
  for (const action of ['case', 'report', 'wire', 'analyst', 'review', 'governance', 'money', 'proof', 'operations']) {
    await expect(page.locator(`[data-action-contract="${action}"]`)).toHaveCount(1);
  }
  await page.evaluate(() => window.osiNavigate('field'));
  await page.waitForFunction(() => [...document.querySelectorAll('link[data-osi-route-style]')].every((link) => link.media === 'all' && link.sheet));
  await expect(page.locator('link[data-osi-route-style][media="all"]')).toHaveCount(10);
  await expect(page.locator('#platform-menu-trigger')).toHaveAttribute('aria-current', 'page');
  await page.evaluate(() => window.osiNavigate('registry'));
  await expect(page.locator('#platform-menu-trigger')).not.toHaveAttribute('aria-current', 'page');
  await page.locator('#global-nav > [data-global-view="methodology"]:not(.osi-nav-quick)').click();
  await expect(page.locator('#about-hero')).toBeVisible();
  await expect(page.locator('#osi-about-emblem')).toBeVisible();
  await expect(page.locator('.osi-about-wordmark figcaption')).toContainText('Never used as a proof or verification seal');
  await page.locator('#global-nav > [data-global-view="registry"]').click();
  await expect(page.locator('#osi-home-title')).toBeVisible();
  expectCleanRuntime(page);
});

test('direct workspace routes activate their styles before rendering', async ({ page }) => {
  await installFixtureNetwork(page);
  await page.goto('/#field-office');
  await page.waitForFunction(() => document.body.dataset.view === 'field' && [...document.querySelectorAll('link[data-osi-route-style]')].every((link) => link.media === 'all' && link.sheet));
  await expect(page.getByRole('heading', { name: 'The Field Office', level: 1 })).toBeVisible();
  await expect(page.locator('link[data-osi-route-style][media="all"]')).toHaveCount(10);
});

test('canonical workspace navigation and support dialog preserve keyboard access', async ({ page }) => {
  await ready(page);
  await expect(page.locator('link[data-osi-route-style][media="print"]')).toHaveCount(10);
  await page.evaluate(() => window.showView('wire'));
  await expect(page.locator('link[data-osi-route-style][media="all"]')).toHaveCount(10);
  await expect(page.locator('body')).toHaveAttribute('data-view', 'wire');

  await page.evaluate(() => window.showView('registry'));
  const walletButton = page.locator('#walletBtn');
  await walletButton.focus();
  await walletButton.press('ArrowDown');
  await expect(walletButton).toHaveAttribute('aria-expanded', 'true');
  // ArrowDown lands on the first item of the wallet menu, the My OSI overview.
  await expect(page.getByRole('menuitem', { name: 'My OSI overview' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(walletButton).toBeFocused();

  const opener = page.locator('.osi-hero-actions .osi-button-primary');
  await expect(opener).toBeVisible();
  await opener.focus();
  await page.evaluate((wallet) => {
    window.__fixtureAmountPromise = window.osiAskSolAmount({
      address: wallet,
      label: 'published analyst',
      amount: 0.1,
      title: 'Voluntary support',
    });
  }, OTHER);
  const dialog = page.getByRole('dialog', { name: 'Voluntary support' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('aria-hidden', 'false');
  await expect(page.locator('.sol-ask-card')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.sol-ask-x')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  expectCleanRuntime(page);
});

test('single-recipient analyst support renders exact Solana Pay QR and explicit desktop/mobile controls', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  const analystRow = page.locator(`[data-analyst-wallet="${OTHER}"]`);
  await expect(analystRow).toBeVisible();
  await analystRow.click();
  const supportButton = page.getByRole('button', { name: 'Solana Pay QR' });
  await expect(supportButton).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pay with Phantom' })).toBeVisible();

  async function openSolanaPay() {
    await supportButton.click();
    await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
    await page.locator('#sol-ask-go').click();
    await expect(page.locator('#osi-payment-review')).toHaveCount(0);
    const pay = page.locator('#osi-solana-pay');
    await expect(pay).toBeVisible();
    await expect(pay).toContainText('mainnet-beta');
    await expect(pay).toContainText('Purpose');
    await expect(pay).toContainText('Support');
    await expect(pay).toContainText('0.1 SOL / 100000000 lamports');
    await expect(pay).toContainText('no custody');
    await expect(pay).toContainText('irreversible');
  }

  await openSolanaPay();
  const desktopPay = page.locator('#osi-solana-pay');
  const desktopLink = desktopPay.locator('[data-solana-pay-open]');
  await expect(desktopLink).toHaveText('Open compatible wallet app');
  await expect(desktopLink).toHaveAttribute('href', new RegExp(`^solana:${OTHER}\\?`));
  await expect(desktopLink).toHaveAttribute('href', /reference=11111111111111111111111111111113/);
  const desktopQr = desktopPay.locator('[data-solana-pay-qr] svg');
  await expect(desktopQr).toHaveCount(1);
  const desktopQrBox = await desktopQr.boundingBox();
  expect(desktopQrBox.width).toBeGreaterThanOrEqual(220);
  expect(desktopQrBox.height).toBeGreaterThanOrEqual(220);
  expect(desktopQrBox.y).toBeGreaterThanOrEqual(0);
  expect(desktopQrBox.y + desktopQrBox.height).toBeLessThanOrEqual((await page.viewportSize()).height);
  await expect(desktopPay.locator('.osi-payment-review-card')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(desktopPay.locator('[data-solana-pay-open]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(desktopPay.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (value) => { window.__copiedSolanaPay = value; } },
    });
  });
  await desktopPay.getByRole('button', { name: 'Copy link' }).click();
  await expect(desktopPay.locator('[data-solana-pay-state]')).toContainText('Link copied');
  expect(await page.evaluate(() => window.__copiedSolanaPay)).toMatch(new RegExp(`^solana:${OTHER}\\?`));
  await desktopPay.getByRole('button', { name: 'Check payment' }).click();
  await expect(desktopPay.locator('[data-solana-pay-state]')).toContainText('Awaiting payment');
  await page.keyboard.press('Escape');
  await expect(desktopPay).toBeHidden();
  await expect(supportButton).toBeFocused();
  await page.selectOption('#osi-language-select', 'tr');
  await page.getByRole('button', { name: 'Solana Pay QR' }).click();
  await expect(page.locator('#sol-ask')).not.toHaveClass(/\bopen\b/);
  await expect(desktopPay).toBeVisible();
  await expect(desktopPay).toContainText('Amaç');
  await expect(desktopPay).toContainText('Destek');
  await expect(desktopPay.locator('[data-solana-pay-open]')).toHaveAttribute('href', /reference=11111111111111111111111111111113/);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(1);
  expect((await page.evaluate(() => window.__fixtureProviderCounts())).transaction).toBe(0);
  await page.keyboard.press('Escape');
  await expect(desktopPay).toBeHidden();
  await page.selectOption('#osi-language-select', 'en');
  await page.evaluate((wallet) => window.osiV2ClearPaymentState({ forgetRecovery: true, wallet }), WALLET);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => Object.defineProperty(navigator, 'userAgent', {
    configurable: true,
    get: () => 'Mozilla/5.0 Mobile OSI fixture',
  }));
  await openSolanaPay();
  const mobilePay = page.locator('#osi-solana-pay');
  await expect(mobilePay.locator('[data-solana-pay-open]')).toHaveText('Open compatible wallet');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const fit = await mobilePay.evaluate((modal) => {
      const card = modal.querySelector('.osi-payment-review-card');
      const qr = modal.querySelector('[data-solana-pay-qr] svg');
      const actions = modal.querySelector('.osi-payment-actions');
      return {
        document: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
        card: card.scrollWidth <= card.clientWidth + 1,
        qr: qr.getBoundingClientRect().right <= document.documentElement.clientWidth + 1,
        actions: actions.scrollWidth <= actions.clientWidth + 1,
      };
    });
    expect(fit).toEqual({ document: true, card: true, qr: true, actions: true });
  }
  await page.keyboard.press('Escape');
  await expect(mobilePay).toBeHidden();
  await expect(supportButton).toBeFocused();
  expectCleanRuntime(page);
});

test('expired restored Solana Pay intent preserves recovery until explicit replacement and then opens the analyst QR', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet', expiredSolanaPayPolls: 4 });
  await page.evaluate(({ wallet, recipient, reference, expiresAt }) => {
    localStorage.setItem(`osi:v2:payment-recovery:2:${wallet}`, JSON.stringify({
      wallet,
      method: 'solana_pay',
      recovery_state: 'prepared',
      prepared: {
        payer_wallet: wallet,
        payment_kind: 'support',
        target_public_ref: 'OSI-AN-A1B2C3D4E5F60718',
        recipient_manifest: [{
          wallet: recipient,
          recipient_type: 'analyst',
          amount_lamports: '100000000',
          amount_sol: '0.1',
        }],
        total_lamports: '100000000',
        total_sol: '0.1',
        nonce: 'restored-solana-pay-browser-fixture-nonce',
        expires_at: expiresAt,
        memo: 'OSI2|1|SUPPORT_PAYMENT_CONFIRMED|fixture-restored-request',
        solana_pay: { reference, expires_at: expiresAt },
      },
    }));
  }, { wallet: WALLET, recipient: OTHER, reference: '11111111111111111111111111111113', expiresAt: iso(1) });
  await page.reload();
  await page.waitForFunction(() => typeof window.osiNavigate === 'function');
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  const qrButton = page.getByRole('button', { name: 'Solana Pay QR' });
  await qrButton.click();
  const replacement = page.locator('#osi-payment-replacement');
  await expect(replacement).toBeVisible();
  await expect(replacement).toContainText('Check wallet activity before starting again');
  await expect(replacement).toContainText(OTHER);
  await expect(replacement).toContainText('0.1 SOL');
  await expect(replacement).toContainText('11111111111111111111111111111113');
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);

  const recoveryExists = () => page.evaluate((wallet) => localStorage.getItem(`osi:v2:payment-recovery:2:${wallet}`) !== null, WALLET);
  await replacement.getByRole('button', { name: 'Keep existing recovery record' }).click();
  await expect(replacement).toBeHidden();
  expect(await recoveryExists()).toBe(true);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);

  await qrButton.click();
  await expect(replacement).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(replacement).toBeHidden();
  expect(await recoveryExists()).toBe(true);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);

  await qrButton.click();
  await expect(replacement).toBeVisible();
  await replacement.click({ position: { x: 2, y: 2 } });
  await expect(replacement).toBeHidden();
  expect(await recoveryExists()).toBe(true);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);

  await qrButton.click();
  await expect(replacement).toBeVisible();
  await replacement.getByRole('button', { name: 'I checked, start a new payment request' }).click();
  expect(await recoveryExists()).toBe(false);
  await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
  await page.locator('#sol-ask-go').click();
  await expect(page.locator('#osi-payment-review')).toHaveCount(0);
  await expect(page.locator('#osi-solana-pay')).toBeVisible();
  await expect(page.locator('#osi-solana-pay')).toContainText('11111111111111111111111111111114');
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'poll_solana_pay')).toBe(4);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(1);
  const expiredPoll = page.__fixtureOps.find((entry) => entry.endpoint === 'osi-v2-payment' && entry.op === 'poll_solana_pay');
  expect(expiredPoll.reference).toBe('11111111111111111111111111111113');
  await page.locator('#osi-solana-pay').getByRole('button', { name: 'Close' }).click();
  await page.evaluate((wallet) => window.osiV2ClearPaymentState({ forgetRecovery: true, wallet }), WALLET);
  expectCleanRuntime(page);
});

test('an active QR expiry preserves its reference and blocks a second prepare until wallet-history confirmation', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet', expiredSolanaPayPolls: 2, solanaPayExpiresInMs: 300 });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  const qrButton = page.getByRole('button', { name: 'Solana Pay QR' });
  await qrButton.click();
  await page.locator('#sol-ask-go').click();

  const pay = page.locator('#osi-solana-pay');
  await expect(pay).toBeVisible();
  await expect(pay.locator('[data-solana-pay-state]')).toContainText('Expired: verification incomplete', { timeout: 5000 });
  await expect(pay.locator('[data-solana-pay-qr]')).toContainText('Expired: do not scan');
  await expect(pay.locator('[data-solana-pay-qr] svg')).toHaveCount(0);
  await expect(pay.getByRole('button', { name: 'Copy link' })).toBeDisabled();
  await expect(pay.getByRole('button', { name: 'Check payment' })).toBeDisabled();
  await expect(pay.locator('[data-solana-pay-open]')).toHaveAttribute('aria-disabled', 'true');
  await expect(pay.locator('[data-solana-pay-open]')).not.toHaveAttribute('href', /./);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(1);
  expect(await page.evaluate((wallet) => localStorage.getItem(`osi:v2:payment-recovery:2:${wallet}`) !== null, WALLET)).toBe(true);

  await pay.getByRole('button', { name: 'Close' }).click();
  await qrButton.click();
  const replacement = page.locator('#osi-payment-replacement');
  await expect(replacement).toBeVisible();
  await expect(replacement).toContainText('11111111111111111111111111111114');
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(1);
  await replacement.getByRole('button', { name: 'Keep existing recovery record' }).click();
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(1);
  expect(await page.evaluate((wallet) => localStorage.getItem(`osi:v2:payment-recovery:2:${wallet}`) !== null, WALLET)).toBe(true);
  await page.evaluate((wallet) => window.osiV2ClearPaymentState({ forgetRecovery: true, wallet }), WALLET);
  expectCleanRuntime(page);
});

test('a restored Solana Pay broadcast re-verifies its known signature before any expired-reference replacement', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet', expiredSolanaPayPolls: 1 });
  await page.evaluate(({ wallet, recipient, reference, txSig, expiresAt }) => {
    localStorage.setItem(`osi:v2:payment-recovery:2:${wallet}`, JSON.stringify({
      wallet,
      method: 'solana_pay',
      recovery_state: 'broadcast',
      txSig,
      prepared: {
        payer_wallet: wallet,
        payment_kind: 'support',
        target_public_ref: 'OSI-AN-A1B2C3D4E5F60718',
        recipient_manifest: [{ wallet: recipient, recipient_type: 'analyst', amount_lamports: '100000000', amount_sol: '0.1' }],
        total_lamports: '100000000',
        total_sol: '0.1',
        nonce: 'restored-solana-pay-known-signature-nonce',
        expires_at: expiresAt,
        solana_pay: { reference, expires_at: expiresAt },
      },
    }));
  }, { wallet: WALLET, recipient: OTHER, reference: '11111111111111111111111111111113', txSig: TX, expiresAt: iso(-1) });
  await page.reload();
  await page.waitForFunction(() => typeof window.osiNavigate === 'function');
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  await page.getByRole('button', { name: 'Solana Pay QR' }).click();

  await expect(page.locator('#osi-payment-receipt')).toBeVisible();
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'recover_solana_pay')).toBe(1);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'recover_payment')).toBe(0);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'poll_solana_pay')).toBe(0);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);
  await expect(page.locator('#osi-payment-replacement')).toHaveCount(0);
  expect(await page.evaluate((wallet) => localStorage.getItem(`osi:v2:payment-recovery:2:${wallet}`), WALLET)).toBeNull();
  await page.locator('#osi-payment-receipt').getByRole('button', { name: 'Done' }).click();
  expectCleanRuntime(page);
});

test('a restored Wire Solana Pay broadcast stays on strict reference polling instead of unsupported recovery', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(({ wallet, recipient, reference, txSig, expiresAt }) => {
    localStorage.setItem(`osi:v2:payment-recovery:2:${wallet}`, JSON.stringify({
      wallet,
      method: 'solana_pay',
      recovery_state: 'broadcast',
      txSig,
      wireVersionRef: 'OSI-WV-A1B2C3D4E5F60718',
      prepared: {
        payer_wallet: wallet,
        payment_kind: 'wire_support',
        target_public_ref: 'OSI-WV-A1B2C3D4E5F60718',
        recipient_manifest: [{ wallet: recipient, recipient_type: 'wire_author', amount_lamports: '100000000', amount_sol: '0.1' }],
        total_lamports: '100000000',
        total_sol: '0.1',
        nonce: 'restored-wire-solana-pay-known-signature-nonce',
        expires_at: expiresAt,
        solana_pay: { reference, expires_at: expiresAt },
      },
    }));
  }, { wallet: WALLET, recipient: OTHER, reference: '11111111111111111111111111111113', txSig: TX, expiresAt: iso(1) });
  await page.reload();
  await page.waitForFunction(() => typeof window.osiNavigate === 'function');
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  await page.getByRole('button', { name: 'Solana Pay QR' }).click();

  expect(fixtureOperationCount(page, 'osi-v2-payment', 'poll_solana_pay')).toBe(1);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'recover_solana_pay')).toBe(0);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'recover_payment')).toBe(0);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);
  await expect(page.locator('#osi-payment-replacement')).toHaveCount(0);
  expect(await page.evaluate((wallet) => localStorage.getItem(`osi:v2:payment-recovery:2:${wallet}`) !== null, WALLET)).toBe(true);
  await page.evaluate((wallet) => window.osiV2ClearPaymentState({ forgetRecovery: true, wallet }), WALLET);
  expectCleanRuntime(page);
});

test('a profile QR request can safely replace an unsigned interrupted Phantom intent only after explicit history confirmation', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(({ wallet, recipient, expiresAt }) => {
    localStorage.setItem(`osi:v2:payment-recovery:2:${wallet}`, JSON.stringify({
      wallet,
      method: 'phantom',
      recovery_state: 'awaiting_wallet',
      prepared: {
        payer_wallet: wallet,
        payment_kind: 'support',
        target_public_ref: 'OSI-AN-A1B2C3D4E5F60718',
        recipient_manifest: [{ wallet: recipient, recipient_type: 'analyst', amount_lamports: '100000000', amount_sol: '0.1' }],
        total_lamports: '100000000',
        total_sol: '0.1',
        nonce: 'unsigned-interrupted-phantom-fixture-nonce',
        expires_at: expiresAt,
      },
    }));
  }, { wallet: WALLET, recipient: OTHER, expiresAt: iso(1) });
  await page.reload();
  await page.waitForFunction(() => typeof window.osiNavigate === 'function');
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  const qrButton = page.getByRole('button', { name: 'Solana Pay QR' });
  await qrButton.click();

  const replacement = page.locator('#osi-payment-replacement');
  await expect(replacement).toContainText('No transaction signature was returned');
  await expect(replacement).toContainText(OTHER);
  await expect(replacement).toContainText('0.1 SOL');
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);
  await replacement.getByRole('button', { name: 'Keep existing recovery record' }).click();
  expect(await page.evaluate((wallet) => localStorage.getItem(`osi:v2:payment-recovery:2:${wallet}`) !== null, WALLET)).toBe(true);

  await qrButton.click();
  await replacement.getByRole('button', { name: 'I checked, start a new payment request' }).click();
  expect(await page.evaluate((wallet) => localStorage.getItem(`osi:v2:payment-recovery:2:${wallet}`), WALLET)).toBeNull();
  await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
  await page.locator('.sol-ask-x').click();
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);
  expectCleanRuntime(page);
});

test('connected Phantom can submit a prepared Solana Pay intent only once while verification is pending', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => {
    class PublicKey { constructor(value) { this.value = String(value); } toString() { return this.value; } }
    class Transaction {
      constructor() { this.instructions = []; }
      add(instruction) { this.instructions.push(instruction); return this; }
      serialize() { return new Uint8Array([1, 2, 3]); }
    }
    class TransactionInstruction { constructor(fields) { Object.assign(this, fields); } }
    class Connection { async getLatestBlockhash() { return { blockhash: 'fixture-mainnet-blockhash' }; } }
    window.solanaWeb3 = {
      PublicKey, Transaction, TransactionInstruction, Connection,
      SystemProgram: { transfer: () => ({ keys: [] }) },
    };
  });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  await page.getByRole('button', { name: 'Solana Pay QR' }).click();
  await page.locator('#sol-ask-go').click();

  const pay = page.locator('#osi-solana-pay');
  const phantom = pay.getByRole('button', { name: 'Use connected Phantom' });
  await expect(pay.locator('[data-solana-pay-state]')).toContainText('Awaiting payment');
  await expect(phantom).toBeEnabled();
  await phantom.click();
  await expect.poll(async () => (await page.evaluate(() => window.__fixtureProviderCounts())).transaction).toBe(1);
  await expect(pay.locator('[data-solana-pay-state]')).toContainText('Awaiting payment');
  await expect(phantom).toBeDisabled();
  expect((await page.evaluate(() => window.__fixtureProviderCounts())).transaction).toBe(1);
  await phantom.click({ force: true });
  expect((await page.evaluate(() => window.__fixtureProviderCounts())).transaction).toBe(1);
  await pay.getByRole('button', { name: 'Close' }).click();
  await page.evaluate((wallet) => window.osiV2ClearPaymentState({ forgetRecovery: true, wallet }), WALLET);
  expectCleanRuntime(page);
});

test('profile support rejects self-support and keeps maintainer support separately typed', async ({ page }) => {
  await ready(page, { role: 'report_author' });
  await page.evaluate(() => window.osiNavigate('analysts'));

  const ownProfileRow = page.locator('#lb-body').locator(`[data-analyst-wallet="${OTHER}"]`).first();
  await ownProfileRow.click();
  const ownProfile = page.locator('#ap-modal-body');
  const selfSupport = ownProfile.getByRole('button', { name: 'Self-support unavailable' });
  await expect(selfSupport).toBeDisabled();
  await expect(ownProfile).toContainText('The server rejects self-support');
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);

  await page.evaluate(() => window.closeAnalystProfile());
  const maintainerRow = page.locator('#osi-maintainer-profile [data-maintainer-wallet]');
  await maintainerRow.click();
  const maintainerProfile = page.locator('#ap-modal-body');
  await expect(maintainerProfile.locator('.osi-public-profile-maintainer')).toBeVisible();
  await expect(maintainerProfile.getByRole('button', { name: 'Pay with Phantom' })).toBeVisible();
  const maintainerQr = maintainerProfile.getByRole('button', { name: 'Solana Pay QR' });
  await expect(maintainerQr).toBeVisible();
  await expect(maintainerProfile.getByRole('button', { name: 'Self-support unavailable' })).toHaveCount(0);
  await maintainerQr.click();
  await page.locator('#sol-ask-go').click();
  const maintainerPay = page.locator('#osi-solana-pay');
  await expect(maintainerPay).toContainText('OSI-MAINTAINER');
  await expect(maintainerPay).toContainText(ROLE_WALLETS.maintainer);
  await maintainerPay.getByRole('button', { name: 'Close' }).click();
  const prepare = page.__fixtureOps.findLast((entry) => entry.endpoint === 'osi-v2-payment' && entry.op === 'prepare_payment');
  expect(prepare.recipients[0].target_type).toBe('maintainer');
  expect(prepare.recipients[0].target_ref).toBe(ROLE_WALLETS.maintainer);
  expect(prepare.recipients).toHaveLength(1);
  expectCleanRuntime(page);
});

test('a stale maintainer profile keeps both support methods visible but disabled with the exact prerequisite', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet', staleMaintainerSupport: true });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator('#osi-maintainer-profile [data-maintainer-wallet]').click();
  const profile = page.locator('#ap-modal-body');
  await expect(profile.getByRole('button', { name: 'Pay with Phantom' })).toBeDisabled();
  await expect(profile.getByRole('button', { name: 'Solana Pay QR' })).toBeDisabled();
  await expect(profile).toContainText('not the current configured maintainer wallet');
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);
  expectCleanRuntime(page);
});

test('signal enhancement fails open when its runtime is unavailable', async ({ page }) => {
  await installFixtureNetwork(page);
  await page.route('**/assets/js/95-signal-interactions.js', (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await page.goto('/');
  await page.waitForFunction(() => typeof window.osiNavigate === 'function');
  const opacity = await page.locator('main > [data-signal-reveal]').evaluateAll((nodes) =>
    nodes.map((node) => getComputedStyle(node).opacity));
  expect(opacity).toEqual(['1', '1', '1']);
});

test('real product DOM renders lifecycle fixtures and keeps one shared private signature', async ({ page }) => {
  await ready(page);
  await expect(page.locator('body')).not.toContainText(PRIVATE_SENTINEL);
  await expect(page.locator('#home-analyst-list')).toContainText('Public analyst fixture');

  await page.evaluate(() => window.osiNavigate('field'));
  await page.getByLabel('Filter by status').selectOption('all');
  await expect(page.locator(`[data-case-ref="${CASE_REF}"]`)).toBeVisible();
  await expect(page.locator('#field-cases')).toContainText('Pledged reward state');
  await expect(page.locator('#field-cases')).toContainText('Fulfilled reward state');
  await page.locator(`[data-case-ref="${CASE_REF}"]`).click();
  await expect(page.locator('#osi-case-drawer')).toBeVisible();

  await page.locator('[data-tab="reports"]').click();
  await expect(page.locator('#osi-public-reports')).toContainText('Public-safe Report summary');
  await page.locator('[data-tab="resolution"]').click();
  await expect(page.locator('#osi-case-content')).toContainText(VERSION_REF);
  await page.locator('[data-tab="challenges"]').click();
  await expect(page.locator('#osi-case-content')).toContainText('additional independent context');
  await page.locator('[data-tab="reward"]').click();
  // Server-derived status words read in sentence case, like every drawer label.
  await expect(page.locator('#osi-case-content')).toContainText('Partially fulfilled');
  await expect(page.locator('#osi-case-content')).toContainText('Voluntary support');
  await page.locator('[data-tab="proof"]').click();
  for (const label of ['Wallet-signed and server-verified', 'Memo-anchored on Solana', 'SOL transfer verified on Solana', 'System event']) {
    await expect(page.locator('#osi-case-content')).toContainText(label);
  }
  const solscan = page.locator(`#osi-case-content a[href="https://solscan.io/tx/${TX}"]`).first();
  await expect(solscan).toBeVisible();
  await expect(solscan).toHaveAttribute('target', '_blank');
  await expect(solscan).toHaveAttribute('rel', /noopener/);
  await page.locator('#osi-case-drawer .osi-case-close').click();

  await page.evaluate(() => window.osiNavigate('records'));
  await expect(page.locator('#case-records')).toContainText(CASE_REF);
  await expect(page.locator('#case-records')).toContainText('Reviewed');
  await expect(page.locator('#case-records')).toContainText('Published Case Report');
  // A record's headline verification is the record's own lifecycle proof. The
  // voluntary transfer is real and stays visible in the Case Proof Log and in
  // Rewards & Support, but it never becomes the record's proof claim: it would
  // otherwise outrank the confirmed Memo and point Verify on Solana at a tip.
  const publicRecordCard = page.locator(`[data-cid="${CASE_REF}"]`);
  const publicRecordProof = publicRecordCard.locator('.cr-card-proof');
  await expect(publicRecordProof).toContainText('Memo-anchored on Solana');
  await expect(publicRecordProof).not.toContainText('SOL transfer verified on Solana');
  await expect(publicRecordCard).toHaveJSProperty('tagName', 'ARTICLE');
  await expect(publicRecordCard).not.toHaveAttribute('role', 'button');
  const publishedReportCard = page.locator(`[data-cid="${VERSION_REF}"]`);
  const publishedReportOpener = publishedReportCard.getByRole('link', { name: 'Open published Report' });
  await publishedReportOpener.click();
  await expect(page).toHaveURL(new RegExp(`#case/${CASE_REF}$`));
  const publicRecordDrawer = page.locator('#osi-case-drawer');
  await expect(publicRecordDrawer).toBeVisible();
  await expect(page.locator('[data-tab="reports"]')).toHaveClass(/active/);
  await expect(page.locator('#osi-public-reports')).toContainText(VERSION_REF);
  await page.keyboard.press('Escape');
  await expect(publicRecordDrawer).toBeHidden();
  await expect(page).toHaveURL(/#public-records$/);
  await expect(publishedReportOpener).toBeFocused();

  const publicRecordOpener = publicRecordCard.getByRole('link', { name: 'Open Case' });
  await publicRecordOpener.focus();
  await publicRecordOpener.click();
  await expect(page).toHaveURL(new RegExp(`#case/${CASE_REF}$`));
  await expect(publicRecordDrawer).toBeVisible();
  await expect(publicRecordDrawer).toContainText('Reviewed transfer-path investigation');
  await expect(publicRecordDrawer.locator('.osi-case-close')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(publicRecordDrawer).toBeHidden();
  await expect(page).toHaveURL(/#public-records$/);
  await expect(publicRecordOpener).toBeFocused();
  await publicRecordOpener.click();
  await expect(publicRecordDrawer).toBeVisible();
  await page.evaluate(() => window.osiNavigate('field'));
  await expect(publicRecordDrawer).toBeHidden();

  await page.evaluate(() => window.osiNavigate('prooflog'));
  await expect(page.locator('#pl-dash .pl-stat.seal .pl-stat-val')).toHaveText('2');
  await expect(page.locator('#pl-dash .pl-stat.challenge')).toContainText('0');
  await expect(page.locator('#pl-body')).not.toContainText(PRIVATE_SENTINEL);

  await page.evaluate(() => window.osiV2OpenMyCases());
  await expect(page.locator(`[data-case-ref="${PRIVATE_REF}"]`)).toBeVisible();
  expect((await page.evaluate(() => window.__fixtureProviderCounts())).signMessage).toBe(1);
  await page.locator(`[data-case-ref="${PRIVATE_REF}"]`).click();
  await expect(page.locator('#osi-case-content')).toContainText(PRIVATE_SENTINEL);
  await page.locator('#osi-case-drawer .osi-case-close').click();

  await page.evaluate(() => window.osiV2OpenMyReports());
  await expect(page.locator('#field-cases')).toContainText('Version history (3)');
  await page.evaluate(() => window.osiV2OpenReportQueue());
  for (const decision of ['Approve', 'Reject', 'Request Revision', 'Abstain']) {
    await expect(page.locator('#field-cases')).toContainText(decision);
  }
  await page.locator(`[id^="osi-review-rationale-"]`).first().fill('Draft rationale survives a private-session boundary.');
  await page.locator(`[id^="osi-review-note-"]`).first().fill('Restricted draft note also survives.');
  await page.evaluate(() => window.osiV2ReportClearSession('expiry'));
  await page.evaluate(() => window.osiV2OpenReportQueue());
  await expect(page.locator(`[id^="osi-review-rationale-"]`).first()).toHaveValue('Draft rationale survives a private-session boundary.');
  await expect(page.locator(`[id^="osi-review-note-"]`).first()).toHaveValue('Restricted draft note also survives.');
  await page.evaluate(() => window.osiAnalystOpenWorkspace('profile'));
  expect(await page.evaluate(() => window.location.hash)).toBe('#identity');
  await expect(page.locator('#identity-body')).toContainText('Server-derived weight');
  const analystProfileTab = page.locator('#osi-workspace-tab-profile');
  const analystApplicationsTab = page.locator('#osi-workspace-tab-applications');
  await expect(analystProfileTab).toHaveAttribute('aria-selected', 'true');
  await expect(analystProfileTab).toHaveAttribute('tabindex', '0');
  await expect(analystApplicationsTab).toHaveAttribute('tabindex', '-1');
  await analystProfileTab.focus();
  await analystProfileTab.press('ArrowRight');
  await expect(analystApplicationsTab).toBeFocused();
  await expect(analystApplicationsTab).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#identity-body')).toContainText('Revision requested');
  await analystApplicationsTab.press('Home');
  await expect(analystProfileTab).toBeFocused();
  await analystProfileTab.press('End');
  await expect(analystApplicationsTab).toBeFocused();
  expect((await page.evaluate(() => window.__fixtureProviderCounts())).signMessage).toBe(1);
  await analystProfileTab.click();
  await expect(page.locator('#identity-body')).toContainText('Server-derived weight');
  await captureRepairEvidence(page, '08-working-session-over-old-window');

  await page.reload();
  await page.waitForFunction(() => typeof window.osiV2OpenMyCases === 'function');
  await page.evaluate(() => window.osiV2OpenMyCases());
  await expect(page.locator(`[data-case-ref="${PRIVATE_REF}"]`)).toBeVisible();
  expect((await page.evaluate(() => window.__fixtureProviderCounts())).signMessage).toBe(1);

  const validToken = await page.evaluate(() => sessionStorage.getItem('osi_v2_read_session_v1'));
  await page.evaluate(({ other }) => window.__fixtureProvider.__emit('accountChanged', { toString: () => other }), { other: OTHER });
  expect(await page.evaluate(() => sessionStorage.getItem('osi_v2_read_session_v1'))).toBeNull();
  await page.evaluate(() => window.__fixtureProvider.__emit('disconnect'));
  expect(await page.evaluate(() => sessionStorage.getItem('osi_v2_read_session_v1'))).toBeNull();

  await page.evaluate((record) => {
    const parsed = JSON.parse(record);
    const parts = parsed.token.split('.');
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    payload.exp = Math.floor(Date.now() / 1000) - 1;
    parts[1] = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    sessionStorage.setItem('osi_v2_read_session_v1', JSON.stringify({ token: parts.join('.') }));
  }, validToken);
  await page.reload();
  await page.waitForFunction(() => typeof window.osiV2OpenMyCases === 'function');
  expect(await page.evaluate(() => sessionStorage.getItem('osi_v2_read_session_v1'))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('osi_v2_read_session_expired_v1'))).toBe('1');
  expectCleanRuntime(page);
});

test('a delayed Report response cannot overwrite the drawer after switching Cases', async ({ page }) => {
  await ready(page, {
    role: 'ordinary_wallet',
    reportPublicDelayByCase: { [CASE_REF]: 300 },
  });
  await page.evaluate(() => window.osiNavigate('field'));
  await page.getByLabel('Filter by status').selectOption('all');
  await page.locator(`[data-case-ref="${CASE_REF}"]`).click();
  const firstRequest = page.waitForRequest((request) => {
    if (!request.url().includes('/functions/v1/osi-v2-report-read')) return false;
    try {
      const body = request.postDataJSON();
      return body.op === 'list_public_reports' && body.case_ref === CASE_REF;
    } catch (_) { return false; }
  });
  await page.locator('[data-tab="reports"]').click();
  await firstRequest;
  await page.evaluate(() => window.osiV2CloseCase());
  await page.locator(`[data-case-ref="${AI_CASE_REF}"]`).click();
  await page.locator('[data-tab="reports"]').click();
  const reports = page.locator('#osi-public-reports');
  await expect(reports).toContainText(`Public-safe Report summary for ${AI_CASE_REF}.`);
  await page.waitForTimeout(400);
  await expect(reports).not.toContainText(`Public-safe Report summary for ${CASE_REF}.`);
  expectCleanRuntime(page);
});

test('submitted payment survives reload and re-verifies the same signature before another payment', async ({ page }) => {
  await page.addInitScript(({ key, wallet, caseRef, signature }) => {
    localStorage.setItem(key, JSON.stringify({
      wallet,
      caseRef,
      wireVersionRef: '',
      txSig: signature,
      method: 'phantom',
      recovery_state: 'broadcast',
      prepared: {
        nonce: 'payment-recovery-nonce-1234567890',
        payer_wallet: wallet,
        payment_kind: 'reward',
        target_public_ref: caseRef,
        total_lamports: '2000000000',
        total_sol: '2',
        recipient_manifest: [],
      },
    }));
  }, {
    key: `osi:v2:payment-recovery:2:${WALLET}`,
    wallet: WALLET,
    caseRef: CASE_REF,
    signature: TX,
  });
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiNavigate('field'));
  await page.getByLabel('Filter by status').selectOption('all');
  await page.locator(`[data-case-ref="${CASE_REF}"]`).click();
  await page.locator('[data-tab="reward"]').click();
  const reward = page.locator('#osi-case-content');
  await expect(reward).toContainText('Do not start a second payment');
  await expect(reward).toContainText('Re-verify existing signature');
  await expect(reward.getByRole('button', { name: 'Review direct transfer' })).toHaveCount(0);
  await expect(reward.getByText('Support contributors')).toHaveCount(0);

  await page.reload();
  await page.waitForFunction(() => typeof window.osiNavigate === 'function');
  await page.evaluate(() => window.osiNavigate('field'));
  await page.getByLabel('Filter by status').selectOption('all');
  await page.locator(`[data-case-ref="${CASE_REF}"]`).click();
  await page.locator('[data-tab="reward"]').click();
  await page.getByRole('button', { name: 'Re-verify existing signature' }).click();
  await expect(page.locator('#osi-payment-receipt')).toBeVisible();
  await expect(page.locator('#osi-payment-receipt')).toContainText('Finalized payment receipt');
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key),
    `osi:v2:payment-recovery:2:${WALLET}`)).toBeNull();
  expectCleanRuntime(page);
});

test('restored Solana Pay browser data can only poll its server reference and never opens a wallet', async ({ page }) => {
  const recoveryKey = `osi:v2:payment-recovery:2:${WALLET}`;
  await page.addInitScript(({ key, wallet, caseRef }) => {
    localStorage.setItem(key, JSON.stringify({
      wallet,
      caseRef,
      wireVersionRef: '',
      method: 'solana_pay',
      recovery_state: 'prepared',
      prepared: {
        nonce: 'payment-recovery-poll-only-1234567890',
        payer_wallet: wallet,
        payment_kind: 'reward',
        target_public_ref: caseRef,
        recipient_manifest: [{
          ordinal: 0,
          wallet: '11111111111111111111111111111112',
          amount_lamports: '100000000',
          amount_sol: '0.1',
        }],
        solana_pay: { reference: '11111111111111111111111111111113' },
      },
    }));
  }, { key: recoveryKey, wallet: WALLET, caseRef: CASE_REF });
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => {
    window.__recoveryBuildUrlCalls = 0;
    window.osiSolanaPay.buildUrl = () => {
      window.__recoveryBuildUrlCalls += 1;
      throw new Error('restored record attempted to construct a transfer URL');
    };
  });
  await page.evaluate(() => window.osiNavigate('field'));
  await page.getByLabel('Filter by status').selectOption('all');
  await page.locator(`[data-case-ref="${CASE_REF}"]`).click();
  await page.locator('[data-tab="reward"]').click();
  await page.getByRole('button', { name: 'Resume Solana Pay' }).click();
  await expect(page.locator('#osi-payment-status')).toContainText('No exact finalized transfer is recorded yet');
  expect((await page.evaluate(() => window.__fixtureProviderCounts())).transaction).toBe(0);
  expect(await page.evaluate(() => window.__recoveryBuildUrlCalls)).toBe(0);
  expect(page.__fixtureOps.filter((entry) => entry.endpoint === 'osi-v2-payment' && entry.op === 'poll_solana_pay')).toHaveLength(1);
  expectCleanRuntime(page);
});

test('payment preparation fails before Phantom when durable recovery storage is unavailable', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (String(key).startsWith('osi:v2:payment-recovery:2:')) {
        throw new DOMException('fixture storage unavailable', 'QuotaExceededError');
      }
      return original.call(this, key, value);
    };
  });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  await page.getByRole('button', { name: 'Pay with Phantom' }).click();
  await page.locator('#sol-ask-go').click();
  await page.locator('#osi-payment-review').getByRole('button', { name: 'Pay with Phantom' }).click();
  await expect(page.locator('#stw-toast')).toContainText('cannot durably save');
  expect((await page.evaluate(() => window.__fixtureProviderCounts())).transaction).toBe(0);
  expectCleanRuntime(page);
});

test('AI Pack drawer preserves capability, keyboard, reduced-motion, and 390px contracts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page, { role: 'maintainer' });
  await page.evaluate(() => window.osiNavigate('field'));
  await page.getByLabel('Filter by status').selectOption('all');
  const opener = page.locator(`[data-case-ref="${AI_CASE_REF}"]`);
  await expect(opener).toBeVisible();
  await opener.click();
  await expect(page.locator('#osi-case-drawer')).toBeVisible();

  const aiTab = page.locator('[data-tab="ai_pack"]');
  await aiTab.click();
  await expect(page.locator('#osi-ai-pack-root')).toContainText(AI_RESTRICTED_SENTINEL);
  await expect(page.locator('#osi-ai-pack-root')).toContainText('Evidence Confidence Profile');
  await expect(page.locator('#osi-ai-pack-root')).toContainText('current at last server check');
  await expect(page.locator('#osi-ai-pack-generate')).toBeEnabled();
  await expect(page.locator('#osi-ai-pack-root')).toContainText('Private draft only');
  await expect(page.locator('#osi-ai-review-submit')).toHaveCount(0);
  await expect(page.locator('#osi-ai-feedback-submit')).toHaveCount(0);
  await expect(page.locator('#osi-ai-approve')).toHaveCount(0);
  await expect(page.locator('#osi-ai-layer option')).toHaveCount(3);
  await page.locator('#osi-ai-pack-generate').click();
  await expect(page.locator('#osi-ai-pack-generate')).toBeDisabled();
  await expect(page.locator('#osi-ai-pack-generation-status')).toContainText('Try again in 2 minutes.');
  await expect(page.locator('#osi-ai-pack-generate')).toBeEnabled();
  expect(page.__fixtureOps.some((entry) => (
    entry.endpoint === 'osi-v2-ai-pack'
      && entry.op === 'prepare_generation'
      && entry.hasReadSession === true
  ))).toBe(true);

  await aiTab.focus();
  await aiTab.press('ArrowRight');
  await expect(page.locator('[data-tab="resolution"]')).toBeFocused();
  await expect(page.locator('#osi-case-content')).toHaveAttribute('aria-labelledby', 'osi-case-tab-resolution');
  await page.locator('[data-tab="resolution"]').press('ArrowLeft');
  await expect(page.locator('[data-tab="ai_pack"]')).toBeFocused();
  await expect(page.locator('#osi-case-content')).toHaveAttribute('aria-labelledby', 'osi-case-tab-ai_pack');
  await expect(page.locator('#osi-ai-pack-root')).toContainText(AI_RESTRICTED_SENTINEL);

  await page.locator('#osi-ai-layer').selectOption('owner_safe');
  await expect(page.locator('#osi-ai-pack-root')).toContainText('Owner-safe fixture');
  await page.locator('#osi-ai-layer').selectOption('analyst_restricted');
  await expect(page.locator('#osi-ai-pack-root')).toContainText(AI_RESTRICTED_SENTINEL);

  const versionButton = page.locator('[data-ai-version]').first();
  await versionButton.focus();
  await expect(versionButton).toBeFocused();
  await expect(versionButton).toHaveAttribute('aria-current', 'true');
  const focusStyle = await versionButton.evaluate((node) => {
    const style = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    return { outline: parseFloat(style.outlineWidth), height: rect.height };
  });
  expect(focusStyle.outline).toBeGreaterThanOrEqual(2);
  expect(focusStyle.height).toBeGreaterThanOrEqual(40);
  expect(await page.locator('#osi-case-drawer .osi-case-panel').evaluate((node) => getComputedStyle(node).animationName)).toBe('none');

  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.locator('#osi-ai-pack-root')).toContainText(AI_LONG_TOKEN.slice(0, 80));
    const overflow = await page.locator('#osi-case-drawer').evaluate((drawer) => {
      const panel = drawer.querySelector('.osi-case-panel');
      const content = drawer.querySelector('.osi-case-content');
      return {
        document: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
        panel: panel.scrollWidth <= panel.clientWidth + 1,
        content: content.scrollWidth <= content.clientWidth + 1,
      };
    });
    expect(overflow).toEqual({ document: true, panel: true, content: true });
  }

  await page.locator('#osi-case-drawer .osi-case-close').click();
  await expect(page.locator('#osi-case-drawer')).toBeHidden();
  await expect(opener).toBeFocused();
  expectCleanRuntime(page);
});

test('AI Pack Operations status is proof-bound and owner-conflicted Cases fail closed', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  await page.evaluate(() => window.osiNavigate('admin'));
  await expect(page.locator('#admPanel')).toBeVisible();

  const operations = page.locator('#osi-native-ops-overview');
  await expect(operations).toContainText('Private AI Pack Operations');
  const conflict = operations.locator('.moc-feed-row').filter({ hasText: 'Maintainer-owned Case conflict' });
  await expect(conflict).toContainText('A Case owner cannot generate an AI Pack for their own Case');
  await expect(conflict.getByRole('button', { name: 'Open AI Pack' })).toBeDisabled();
  expect(page.__fixtureOps.some((entry) => (
    entry.endpoint === 'osi-v2-ai-pack'
      && entry.op === 'operations_status'
      && entry.hasReadSession === true
  ))).toBe(true);
  expectCleanRuntime(page);
});

test('Wire private fixture and revision form fit desktop and 390px', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.osiV2OpenMyWireReports());
  await expect(page.locator('#wire-cases')).toContainText(WIRE_REPORT_REF);
  await expect(page.locator('#wire-cases')).toContainText('Version history (2)');
  await expect(page.locator('#wire-cases')).toContainText(WIRE_PRIVATE_SENTINEL);
  await expect(page.locator('#wire-cases')).toContainText('Published content is exposed only through the public allowlist');
  expect((await page.evaluate(() => window.__fixtureProviderCounts())).signMessage).toBe(1);

  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate((reportRef) => window.osiV2OpenWireForm(reportRef), WIRE_REPORT_REF);
    const modal = page.locator('#osi-wire-modal');
    await expect(modal).toHaveClass(/open/);
    await expect(page.locator('#osi-wire-context')).toContainText('Next version 3');
    await expect(page.locator('#osi-wire-title')).toHaveValue('Wire fixture version 2');
    await expect(page.locator('#osi-wire-modal-copy')).toContainText('remain private');
    // The sheet slides in over 0.18s; a rect read mid-transform carries float
    // noise (390.00001px), so measure the settled layout.
    await page.locator('#osi-wire-modal .fo-form').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    const box = await page.locator('#osi-wire-modal .fo-form').boundingBox();
    expect(box).not.toBeNull();
    expect(box.width).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
    await expect(modal).not.toHaveClass(/open/);
  }
  await page.evaluate(({ other }) => window.__fixtureProvider.__emit('accountChanged', { toString: () => other }), { other: OTHER });
  await expect(page.locator('body')).not.toContainText(WIRE_PRIVATE_SENTINEL);
  expect(await page.evaluate(() => sessionStorage.getItem('osi_v2_read_session_v1'))).toBeNull();
  expectCleanRuntime(page);
});

test('published, challenged, supported, and promoted Wire states fit desktop and 390px', async ({ page }) => {
  await ready(page);
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate((versionRef) => window.osiV2OpenWireReport(versionRef), WIRE_VERSION_REF);
    const drawer = page.locator('#osi-wire-drawer');
    await expect(drawer).toHaveClass(/open/);
    await expect(page.locator('#osi-wire-detail-state')).toContainText('Challenge upheld, under re-review');
    await expect(page.locator('#osi-wire-detail-content')).toContainText('Wire author fixture');
    for (const [tab, text] of [
      ['evidence', TX.slice(0, 12)],
      ['reviews', 'Reviewer one'],
      ['challenges', 'material transaction context'],
      ['support', '100000000 lamports'],
      ['proof', /Wire Report Published/i],
    ]) {
      await page.locator(`[data-wire-tab="${tab}"]`).click();
      await expect(page.locator('#osi-wire-detail-content')).toContainText(text);
    }
    await expect(page.locator('#osi-wire-detail-actions')).toContainText('Support current author');
    await expect(page.locator('#osi-wire-detail-actions')).toContainText('already promoted');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    const box = await drawer.boundingBox();
    expect(box).not.toBeNull();
    expect(box.width).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
    await expect(drawer).not.toHaveClass(/open/);
  }

  await page.evaluate(() => window.osiV2OpenWireQueue());
  await expect(page.locator('#wire-cases')).toContainText('Wire queue fixture');
  await expect(page.locator('#wire-cases')).toContainText('Approve quorum 1 / 2 analysts');
  // The queue has to name both restrictions, not just the review one. Saying
  // only that self-review is rejected leaves an author hunting for a version
  // that is filtered out of this list entirely, which is exactly how a
  // maintainer ends up believing the publication route is broken.
  await expect(page.locator('#wire-cases')).toContainText('rejects reviewing your own Wire');
  await expect(page.locator('#wire-cases')).toContainText('rejects publishing it too');
  await expect(page.locator('#wire-cases')).toContainText('your own submissions never appear here');
  expectCleanRuntime(page);
});

test('user identity, analyst workspace and Operations gate use one accessible product system', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.osiNavigate('identity'));
  await expect(page.locator('#identity-view')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your Intelligence Passport', level: 1 })).toBeVisible();
  await expect(page.locator('.identity-tabs [role="tab"]')).toHaveCount(6);
  const identityFirstTab = page.locator('.identity-tabs [role="tab"]').first();
  const identityLastTab = page.locator('.identity-tabs [role="tab"]').last();
  await identityFirstTab.focus();
  await identityFirstTab.press('End');
  await expect(identityLastTab).toBeFocused();
  await expect(identityLastTab).toHaveAttribute('aria-selected', 'true');

  // Navigating to the private workspace never signs on its own: with no live
  // read session it states the cost, and only the explicit control unlocks it.
  await page.evaluate(() => window.osiAnalystOpenWorkspace('profile'));
  const unlockWorkspace = page.locator('#identity-body [data-ws-unlock]');
  await expect(unlockWorkspace).toBeVisible();
  await expect(page.locator('#identity-body')).toContainText('one wallet message signature and no Solana transaction');
  await unlockWorkspace.click();
  await expect(page.locator('#osi-workspace-tab-profile')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#identity-body')).toContainText('Server-derived weight');

  await page.evaluate(() => window.osiNavigate('admin'));
  expect(await page.evaluate(() => window.location.hash)).toBe('#admin');
  await expect(page.locator('#admin-view')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Operations Center/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Access denied' })).toBeVisible();
  await expect(page.locator('#admLocked')).toContainText('Connected wallet is not authorized');
  await expect(page.locator('#admLogin form.adm-card')).toBeHidden();
  await expect(page.locator('#admPanel')).toBeHidden();
  expectCleanRuntime(page);
});

// Naming every receipt by its exact registry event made the tags longer than
// the fixed column they used to sit in, and adding a counted-weight cell
// squeezed the proof claim until it ended in an ellipsis. Both are geometry
// regressions no text assertion can catch, so they are measured.
test('Field Office keeps the public and personal tabs and reward labels on screen', async ({ page }) => {
  await ready(page, { role: 'anonymous' });
  await page.evaluate(() => window.osiNavigate('field'));
  await expect(page.locator('#field-cases .osi-reward-chip').first()).toBeVisible();
  for (const locale of ['en', 'tr']) {
    await page.selectOption('#osi-language-select', locale);
    for (const width of [320, 375, 768]) {
      await page.setViewportSize({ width, height: 800 });
      const tabs = page.locator('#field-view .vsub [data-fo-nav]:visible');
      await expect(tabs).toHaveCount(6);
      const clipped = await page.locator('#field-view .vsub, #field-cases .osi-v2-title, #field-cases .osi-reward-chip')
        .evaluateAll(nodes => nodes.filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.className));
      expect(clipped, locale + ' at ' + width).toEqual([]);
    }
  }
  await page.locator('#field-view .vsub [data-fo-nav="reports"]').click();
  await expect(page.locator('#field-view .vsub [data-fo-nav="reports"]')).toHaveAttribute('aria-current', 'true');
  expectCleanRuntime(page);
});

test('the Proof Log states its proof claim in full and never collides tag with title', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.osiNavigate('prooflog'));
  await expect(page.locator('#pl-body .plc').first()).toBeVisible();
  for (const width of [1440, 1100, 900, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(150);
    const faults = await page.evaluate(() => {
      const bad = [];
      document.querySelectorAll('#pl-body .plc-head').forEach((head) => {
        if (head.scrollWidth > head.clientWidth + 1) bad.push('clipped header');
        const badge = head.querySelector('.plc-badge');
        const title = head.querySelector('.plc-title');
        if (!badge || !title) return;
        const b = badge.getBoundingClientRect();
        const t = title.getBoundingClientRect();
        // Only a same-row collision counts; a stacked layout puts the title below.
        if (t.top < b.bottom - 2 && t.left < b.right - 1) bad.push('collides:' + badge.textContent);
      });
      document.querySelectorAll('#pl-body .plc-meta-v').forEach((cell) => {
        // The wallet value is deliberately shortened and carries a copy control.
        if (cell.querySelector('.plc-wallet-id')) return;
        if (cell.scrollWidth > cell.clientWidth + 1) bad.push('truncated:' + cell.innerText.trim().slice(0, 30));
      });
      return bad;
    });
    expect(faults, `proof log geometry at ${width}px`).toEqual([]);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  expectCleanRuntime(page);
});

// Every meta cell on a public record card used to need more width than it was
// given, so the status ran into the neighbouring column and a heading clipped.
test('public record cards fit their own meta cells', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.osiNavigate('records'));
  await expect(page.locator('#case-records .cr-card').first()).toBeVisible();
  for (const width of [1440, 1100, 900]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(150);
    const overflowing = await page.evaluate(() => {
      const bad = [];
      document.querySelectorAll('#case-records .cr-card-meta > *').forEach((cell) => {
        if (cell.scrollWidth > cell.clientWidth + 1) bad.push(cell.innerText.split('\n')[0]);
      });
      return [...new Set(bad)];
    });
    expect(overflowing, `record card cells at ${width}px`).toEqual([]);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  expectCleanRuntime(page);
});

// The drawer carries more tabs than fit, so the strip scrolls. It used to
// scroll with no affordance at all: the last tab was simply cut off.
test('the Case drawer marks its tab strip when the tabs overflow', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.osiNavigate('field'));
  await page.getByLabel('Filter by status').selectOption('all');
  await page.locator(`[data-case-ref="${CASE_REF}"]`).click();
  const strip = page.locator('#osi-case-tabs');
  await expect(strip).toBeVisible();
  const state = await strip.evaluate((node) => ({
    scrolls: node.scrollWidth > node.clientWidth + 1,
    flag: node.getAttribute('data-osi-overflow'),
    lastTabRendered: !!node.lastElementChild && node.lastElementChild.offsetWidth > 0,
  }));
  expect(state.flag).toBe(state.scrolls ? 'true' : 'false');
  expect(state.lastTabRendered).toBe(true);
  expectCleanRuntime(page);
});

test('mobile Case reviews keep the active tab, decisions and action labels readable in both languages', async ({ page }) => {
  await ready(page, { role: 'anonymous' });
  await page.evaluate((ref) => window.osiV2OpenCase(ref), CASE_REF);
  const tabs = page.locator('#osi-case-tabs');
  const resolution = tabs.locator('[data-tab="resolution"]');
  const actions = page.locator('#osi-case-actions .osi-action');
  const review = page.locator('#osi-case-content .osi-governance-event').first();

  for (const language of ['en', 'tr']) {
    await page.setViewportSize({ width: 1280, height: 844 });
    await page.evaluate((lang) => window.osiSetLanguage(lang), language);
    await resolution.click();
    for (const width of [375, 320]) {
      await page.setViewportSize({ width, height: 844 });
      // Check before interacting with the strip. A click would scroll the tab into view.
      await expect(tabs.locator('[aria-selected="true"]')).toBeInViewport({ ratio: 0.99 });
      for (const tab of [resolution, tabs.locator('[data-tab="challenges"]')]) {
        await tab.click();
        await expect(review.locator('> .osi-proof-label')).toBeVisible();
        const layout = await review.evaluate((row) => ({
          width: row.clientWidth,
          decision: row.querySelector('b').clientWidth,
          rationale: row.querySelector('p[data-osi-user-content]').clientWidth,
        }));
        expect(layout.decision).toBeGreaterThan(layout.width * 0.9);
        expect(layout.rationale).toBeGreaterThan(layout.width * 0.9);
        await expect(actions.first()).toBeVisible();
        expect(await actions.evaluateAll((buttons) => buttons.every((b) => b.scrollWidth <= b.clientWidth + 1))).toBe(true);
      }
    }
  }
  expectCleanRuntime(page);
});

// Every failing SAS state renders as a bordered chip. The verified state is the
// only one that is also a link to the explanation, so it used to inherit the
// plain underlined link treatment: the single state meaning "review authority
// is verified on chain" was the one that read as a broken link.
// The maintainer used to render above the roster as a full-width block with its
// own layout, headings and facts grid. Nothing else on the page looked like it,
// so the one record a reader most needs to place in context read as foreign to
// the roster it introduces. It is now a peer row that opens the same profile
// modal an analyst row opens, marked MAINTAINER rather than given a separate
// visual language, and the modal still states the governance separation.
test('the maintainer reads as a roster peer and opens the shared profile modal', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  const row = page.locator('#osi-maintainer-profile [data-maintainer-wallet]');
  await expect(row).toBeVisible();

  // Same row component as the roster, so the columns line up with the table.
  await expect(row).toHaveClass(/osi-analyst-row/);
  const analystRow = page.locator('#lb-body .osi-analyst-row').first();
  const [maintainerBox, analystBox] = await Promise.all([
    row.boundingBox(), analystRow.boundingBox(),
  ]);
  expect(Math.abs(maintainerBox.x - analystBox.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(maintainerBox.width - analystBox.width)).toBeLessThanOrEqual(2);

  // Marked as the maintainer, and never as an analyst status.
  await expect(row.locator('.osi-status.maintainer')).toHaveText(/maintainer/i);
  await expect(row.locator('.osi-status.probationary_analyst')).toHaveCount(0);

  await row.click();
  const modal = page.locator('#ap-modal');
  await expect(modal).toHaveClass(/open/);
  const body = page.locator('#ap-modal-body');
  await expect(body.locator('.osi-public-profile-maintainer')).toBeVisible();
  await expect(body).toContainText('Deployment maintainer fixture');
  // The governance separation survives the move into the shared modal.
  await expect(body.locator('.osi-profile-facts')).toContainText('Analyst standing');
  await expect(body.locator('.osi-profile-facts')).toContainText('Review weight');
  await expect(body.locator('.osi-profile-facts')).toContainText('Quorum vote');
  await expect(body.locator('.osi-profile-facts')).not.toContainText(/Server-derived weight/);
  await expect(body.locator('.osi-profile-role-note')).toContainText('independent analyst quorum');
  // The same sections an analyst profile carries.
  await expect(body).toContainText('Expertise');
  await expect(body).toContainText('Safe public links');
  await expect(body).toContainText('Proof history');
  expectCleanRuntime(page);
});

test('the maintainer row and its modal fit desktop and 390px without overflow', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  const row = page.locator('#osi-maintainer-profile [data-maintainer-wallet]');
  await expect(row).toBeVisible();
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(row).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth
      - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  }
  await row.click();
  await expect(page.locator('#ap-modal-body .osi-public-profile-maintainer')).toBeVisible();
  const overflowInModal = await page.evaluate(() => document.documentElement.scrollWidth
    - document.documentElement.clientWidth);
  expect(overflowInModal).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1280, height: 720 });
  expectCleanRuntime(page);
});

// A public visitor with no published maintainer profile must see nothing at
// all, not an empty frame pretending a record exists.
test('no published maintainer profile renders no maintainer row', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet', noMaintainerProfile: true });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await expect(page.locator('#lb-body .osi-analyst-row').first()).toBeVisible();
  await expect(page.locator('#osi-maintainer-profile [data-maintainer-wallet]')).toHaveCount(0);
  await expect(page.locator('#osi-maintainer-profile')).toBeHidden();
  expectCleanRuntime(page);
});

// The Field Office toolbar and head row describe the public Case list: search
// Cases, filter by Case stage, sort Cases, and label the Case columns. The
// Report workspace renders into the same host but is not a Case list, so those
// controls used to sit above "My Reports is a private workspace" offering a
// stage filter that could not change a single thing below it.
test('the Report workspace does not carry the public Case list controls', async ({ page }) => {
  await ready(page);
  const toolbar = page.locator('#field-view .fo-toolbar');
  const head = page.locator('#field-view .fq-head');

  await page.evaluate(() => window.osiNavigate('field'));
  await expect(toolbar).toBeVisible();
  await expect(head).toBeVisible();

  await page.evaluate(() => window.osiV2OpenMyReports());
  await expect(page.locator('#field-cases')).not.toHaveClass(/osi-v2-skeleton/);
  await expect(toolbar).toBeHidden();
  await expect(head).toBeHidden();

  // Returning to the Case list restores exactly what it owns.
  await page.evaluate(() => window.fieldMine(false));
  await expect(toolbar).toBeVisible();
  await expect(head).toBeVisible();
  expectCleanRuntime(page);
});

// Resolutions and Challenges filter the same public Case list by stage, but
// they had no rail identity: clicking Challenges left "Cases" carrying the
// current marker while the list below was filtered to challenges, so two rail
// items read as current at once and neither told the reader where they were.
test('exactly one Field Office rail item is current, and it matches the stage shown', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.osiNavigate('field'));
  const current = page.locator('#field-view .fo-rail [data-fo-nav][aria-current="true"]');

  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute('data-fo-nav', 'cases');

  await page.evaluate(() => window.osiNavigateFieldStage('challenge_active'));
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute('data-fo-nav', 'challenges');
  await expect(page.getByLabel('Filter by status')).toHaveValue('challenge_active');

  await page.evaluate(() => window.osiNavigateFieldStage('resolution_selection'));
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute('data-fo-nav', 'resolutions');

  // Setting the stage from the dropdown marks the same item as the rail does.
  await page.getByLabel('Filter by status').selectOption('all');
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute('data-fo-nav', 'cases');
  expectCleanRuntime(page);
});

test('the verified SAS badge reads as a badge, not as a bare underlined link', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  const badge = page.locator('#ap-modal-body [data-sas-badge="verified"]');
  await expect(badge).toBeVisible();
  const shape = await badge.evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      underlined: style.textDecorationLine.includes('underline'),
      borderWidth: parseFloat(style.borderTopWidth),
      horizontalPadding: parseFloat(style.paddingLeft) + parseFloat(style.paddingRight),
      transparentBackground: style.backgroundColor === 'rgba(0, 0, 0, 0)' || style.backgroundColor === 'transparent',
      startsWithSpace: /^\s/.test(node.textContent),
    };
  });
  expect(shape.underlined).toBe(false);
  expect(shape.borderWidth).toBeGreaterThan(0);
  expect(shape.horizontalPadding).toBeGreaterThan(0);
  expect(shape.transparentBackground).toBe(false);
  expect(shape.startsWithSpace).toBe(false);
  expectCleanRuntime(page);
});

// The footer's standing boundary notice used the class name `warn`, which is
// also the state modifier several components use for an amber variant. Every
// one of those inherited a block notice's margin, border, padding and
// background, which is why the Open Challenges stat sat 22px below the four
// cards beside it.
test('an amber state modifier never inherits the boundary notice block', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.osiNavigate('records'));
  await expect(page.locator('#records-hero')).toBeVisible();
  const strip = page.locator('#cr-stats');
  await expect(strip).toBeVisible();
  const tops = await strip.evaluate((host) => Array.from(host.children).map((card) => {
    const badge = card.firstElementChild.getBoundingClientRect();
    return Math.round(badge.top - card.getBoundingClientRect().top);
  }));
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);

  const amber = await page.locator('#cr-stats .fo-op-ic.warn').evaluate((node) => {
    const style = getComputedStyle(node);
    return { marginTop: parseFloat(style.marginTop), borderRadius: style.borderTopLeftRadius };
  });
  expect(amber.marginTop).toBe(0);

  // The notice itself keeps its own block treatment under its own name.
  const notice = await page.locator('footer .disclaimer').first().evaluate((node) => {
    const style = getComputedStyle(node);
    return { marginTop: parseFloat(style.marginTop), borderWidth: parseFloat(style.borderTopWidth) };
  });
  expect(notice.marginTop).toBeGreaterThan(0);
  expect(notice.borderWidth).toBeGreaterThan(0);
  expectCleanRuntime(page);
});

test('mobile, reduced motion and 200 percent reflow preserve access without overflow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page, { writesEnabled: false });
  const duration = await page.locator('#osi-hero-signal-text').evaluate((node) => getComputedStyle(node, '::after').animationDuration);
  expect(parseFloat(duration)).toBeLessThanOrEqual(.02);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await expect(page.locator('.osi-home-hero .osi-button-primary')).toBeVisible();

  // A 1440px display at 200% browser zoom has a 720 CSS-pixel layout viewport.
  await page.setViewportSize({ width: 720, height: 500 });
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await expect(page.locator('#osi-home-title')).toBeVisible();

  const workspaces = [
    ['registry', '#osi-home-title'],
    ['field', '#field-view'],
    ['wire', '#wire-view'],
    ['records', '#records-hero'],
    ['analysts', '#analysts'],
    ['prooflog', '#prooflog'],
    ['methodology', '#about-hero'],
  ];
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const [view, selector] of workspaces) {
      await page.evaluate((route) => window.osiNavigate(route), view);
      await expect(page.locator(selector)).toBeVisible();
      expect(await page.evaluate(() =>
        document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    }
  }

  await page.evaluate(() => window.osiNavigate('field'));
  const cta = page.locator('#field-view .fo-cta');
  await expect(cta).toBeVisible();
  expect((await cta.boundingBox()).height).toBeGreaterThanOrEqual(40);
  await cta.click();
  await expect(page.locator('#fo-modal')).not.toHaveClass(/open/);
  await expect(page.locator('#stw-toast')).toContainText('Case intake is safely disabled while rollout checks are incomplete.');
  expectCleanRuntime(page);
});

test('capture every populated main workspace for preview QA', async ({ page }) => {
  test.skip(!process.env.OSI_QA_SCREENSHOT_DIR, 'Screenshot capture is enabled only for release QA.');
  const directory = path.resolve(process.env.OSI_QA_SCREENSHOT_DIR);
  fs.mkdirSync(directory, { recursive: true });
  const primeReveals = async () => page.evaluate(async () => {
    const height = document.documentElement.scrollHeight;
    for (let y = 0; y < height; y += Math.max(320, Math.floor(innerHeight * .72))) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 45));
    }
    scrollTo(0, 0);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const capture = async (name) => {
    await primeReveals();
    await page.screenshot({ path: path.join(directory, `${name}-desktop.png`), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await primeReveals();
    await page.screenshot({ path: path.join(directory, `${name}-mobile.png`), fullPage: true });
    await page.setViewportSize({ width: 1280, height: 720 });
  };
  await ready(page);
  await capture('home-populated');

  await page.evaluate(() => window.osiNavigate('field'));
  await page.getByLabel('Filter by status').selectOption('all');
  await capture('field-office-populated');
  await page.locator(`[data-case-ref="${CASE_REF}"]`).click();
  await page.locator('[data-tab="resolution"]').click();
  await capture('case-governance-populated');
  await page.locator('#osi-case-drawer .osi-case-close').click();

  await page.evaluate(() => window.osiNavigate('wire'));
  await page.waitForTimeout(120);
  await page.evaluate(({ other }) => {
    window.eval(`wireState.data=[${JSON.stringify({
      id: 'fixture-dispatch', subject: 'Fixture standalone finding',
      body: 'A public-safe standalone finding rendered only in release QA.', author: 'fixture analyst',
      wallet: other, created_at: new Date().toISOString(), premium: false,
    })}];drawWire();`);
  }, { other: OTHER });
  await capture('wire-populated');

  await page.evaluate(() => window.osiNavigate('records'));
  await page.waitForTimeout(120);
  await page.evaluate(() => {
    const row = { id: 'fixture-record', company: 'Fixture sealed record', summary: 'Reviewed public-safe record.', onchain: 'wallet reference', offchain: 'https://example.com/evidence', tx: '2'.repeat(88), wallet: '11111111111111111111111111111112', sealed: true, approved: true, created_at: new Date().toISOString() };
    window.__crList = [row]; window.__crRecords = { 'fixture-record': row }; window.__crPacks = {};
    window.__crChallenged = {}; window.__crChallengeCounts = {}; window.__crOpenChallengeCount = 0;
    window.__crSourceState = 'loaded'; window.__crVouchesLoaded = false; window.crPaint();
  });
  const recordLayout = await page.evaluate(() => {
    const main = document.querySelector('#records-hero .cr-maincol').getBoundingClientRect();
    const aside = document.querySelector('#records-hero .cr-aside').getBoundingClientRect();
    return { mainBottom: main.bottom, asideTop: aside.top };
  });
  expect(recordLayout.asideTop).toBeGreaterThanOrEqual(recordLayout.mainBottom - 1);
  await capture('public-records-populated');

  await page.evaluate(() => window.osiNavigate('analysts'));
  await expect(page.locator('#lb-body')).toContainText('Public analyst fixture');
  const sparseAnalystLayout = await page.evaluate(() => {
    const main = document.querySelector('#analysts .lb-maincol').getBoundingClientRect();
    const aside = document.querySelector('#analysts .lb-aside').getBoundingClientRect();
    return { mainBottom: main.bottom, asideTop: aside.top };
  });
  expect(sparseAnalystLayout.asideTop).toBeGreaterThanOrEqual(sparseAnalystLayout.mainBottom - 1);
  await capture('analyst-network-populated');

  await page.evaluate(() => window.osiNavigate('prooflog'));
  await page.waitForTimeout(120);
  await page.evaluate((rows) => {
    window.__plEvents = rows.map((row, index) => ({ ...row, item_type: 'case', item_id: `fixture-${index}`, created_at: new Date(Date.now() - index * 60000).toISOString(), tx_sig: index === 3 ? '' : '2'.repeat(88) }));
    window.__plSourceState = 'loaded'; window.plPaint();
  }, proofRows);
  await capture('proof-log-populated');

  await page.evaluate(() => window.osiNavigate('methodology'));
  await capture('about');

  await page.evaluate(() => window.osiV2OpenReportQueue());
  await expect(page.locator('#field-cases')).toContainText('Version history (3)');
  await capture('report-review-populated');
  expectCleanRuntime(page);
});

// ---- Item-6: SAS reconcile control in the native Operations Center ----
// The analyst endpoint fixture above answers sas_operations_status with an
// empty ledger. These tests register a narrower route after ready(), which
// Playwright consults first, so they own sas_operations_status and
// reconcile_sas and fall back to the shared fixture for every other call.
const SAS_FIRST = ROLE_WALLETS.verified_analyst;
const SAS_SECOND = ROLE_WALLETS.analyst_candidate;
const SAS_ATTESTATION = '11111111111111111111111111111119';
const SAS_SUBMITTED_TX = '5'.repeat(88);
const SAS_WAIT_STEP = 'Wait for confirmed on-chain state, then run this same idempotent reconciliation again.';
const SAS_NO_WRITE_STEP = 'No additional on-chain write is required.';
const SAS_REPAIR_STEP = 'Inspect the exact attestation account and use a focused issuer-authority repair; do not overwrite it blindly.';

async function installSasOperationsFixture(page, replies = [], options = {}) {
  const log = { statusCalls: 0, requests: [], headers: [] };
  const queue = replies.slice();
  await page.route('**/functions/v1/osi-v2-analyst', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'sas_operations_status') {
      log.statusCalls += 1;
      const submitted = log.requests.length > 0 && options.pendingAfterReconcile === true;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          settings: {
            configured: true,
            issuance_enabled: options.issuanceEnabled !== false,
            enforcement_enabled: true,
            program_id: '22222222222222222222222222222222',
            credential: '33333333333333333333333333333333',
            schema: '44444444444444444444444444444444',
            issuer: '66666666666666666666666666666666',
            stale_seconds: 600,
          },
          credentials: [
            { wallet: SAS_FIRST, verification_state: submitted ? 'pending_verification' : 'invalid', last_checked_at: iso(-1), last_error: null },
            { wallet: SAS_SECOND, verification_state: 'verified', last_checked_at: iso(-0.5), last_error: null },
          ],
          profiles: [
            { wallet: SAS_FIRST, status: 'verified_analyst' },
            { wallet: SAS_SECOND, status: 'probationary_analyst' },
          ],
          authority_source: 'live_sas_attestation',
          client_validity_accepted: false,
        }),
      });
    }
    if (body.op === 'reconcile_sas') {
      log.requests.push(body);
      log.headers.push(route.request().headers().authorization || '');
      const reply = queue.shift() || { status: 500, body: { ok: false, error: 'unexpected_reconcile_call' } };
      if (reply.delayMs) await new Promise((resolve) => setTimeout(resolve, reply.delayMs));
      if (reply.abort) return route.abort('failed');
      return route.fulfill({ status: reply.status || 200, contentType: 'application/json', body: JSON.stringify(reply.body) });
    }
    return route.fallback();
  });
  return log;
}

async function openSasOperations(page) {
  await page.evaluate(() => window.osiNavigate('admin'));
  await expect(page.locator('#admPanel')).toBeVisible();
  const operations = page.locator('#osi-native-ops-overview');
  await expect(operations.locator('.osi-native-sas')).toContainText('SAS Authority Operations');
  await expect(sasRow(page, SAS_FIRST)).toBeVisible();
  return operations;
}

function sasRow(page, wallet) {
  return page.locator(`#osi-native-ops-overview .osi-sas-row[data-ops-sas-wallet="${wallet}"]`);
}

async function captureSasEvidence(page, name) {
  const directory = process.env.OSI_SAS_SCREENSHOT_DIR;
  if (!directory) return;
  fs.mkdirSync(path.resolve(directory), { recursive: true });
  await page.screenshot({ path: path.join(path.resolve(directory), `i6-sas-${name}.png`), fullPage: false });
}

test('SAS reconcile: the inline confirmation is keyboard reachable and sends nothing until confirmed', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  const log = await installSasOperationsFixture(page, [{
    body: {
      ok: true, analyst_wallet: SAS_FIRST, server_derived_status: 'verified_analyst', action: 'satisfied',
      reason: 'already_verified', verification_state: 'verified', attestation: SAS_ATTESTATION,
      tx_sig: null, submitted_on_chain: false, next_step: SAS_NO_WRITE_STEP,
    },
  }]);
  await openSasOperations(page);
  const row = sasRow(page, SAS_FIRST);
  const reconcile = row.getByRole('button', { name: 'Reconcile with live SAS' });
  await expect(reconcile).toBeEnabled();
  await expect(reconcile).toHaveAttribute('aria-expanded', 'false');

  await reconcile.click();
  const confirmation = row.getByRole('group', { name: /Reconcile 1111\.\.\.1116 with its live SAS credential\?/ });
  await expect(confirmation).toBeVisible();
  await expect(confirmation).toBeFocused();
  await expect(confirmation).toContainText("The server checks that this wallet holds a valid live SAS credential if its status is an analyst tier, and none if it is not. If that does not hold, it may submit a Solana transaction signed by the OSI issuer. You cannot choose the result.");
  await expect(row.getByRole('button', { name: 'Reconcile with live SAS' })).toHaveAttribute('aria-expanded', 'true');
  await captureSasEvidence(page, 'confirm-desktop');

  await page.keyboard.press('Escape');
  await expect(row.locator('.osi-sas-confirm')).toHaveCount(0);
  await expect(row.getByRole('button', { name: 'Reconcile with live SAS' })).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(row.locator('.osi-sas-confirm')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(row.getByRole('button', { name: 'Confirm', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(row.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(row.locator('.osi-sas-confirm')).toHaveCount(0);
  await expect(row.getByRole('button', { name: 'Reconcile with live SAS' })).toBeFocused();
  expect(log.requests).toHaveLength(0);

  // Opening a second row's confirmation closes the first one.
  await row.getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await sasRow(page, SAS_SECOND).getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await expect(row.locator('.osi-sas-confirm')).toHaveCount(0);
  await expect(sasRow(page, SAS_SECOND).locator('.osi-sas-confirm')).toBeFocused();
  await sasRow(page, SAS_SECOND).getByRole('button', { name: 'Cancel', exact: true }).click();
  expect(log.requests).toHaveLength(0);

  await row.getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await row.getByRole('button', { name: 'Confirm', exact: true }).click();
  const result = row.getByRole('status');
  await expect(result).toContainText('A valid live SAS credential already exists for this wallet under the OSI credential, schema and issuer. The tier recorded inside it was not compared. No Solana transaction was sent.');
  await expect(result).toContainText(`Next step: ${SAS_NO_WRITE_STEP}`);
  await expect(result).toContainText('Server-derived analyst status: Verified analyst');
  await expect(result.locator('a')).toHaveCount(0);
  await expect(result).not.toContainText('Transaction submitted');
  expect(log.requests).toEqual([{ op: 'reconcile_sas', wallet: ROLE_WALLETS.maintainer, analyst_wallet: SAS_FIRST }]);
  expect(log.headers).toEqual(['Bearer fixture-maintainer-session']);
  await expect.poll(() => log.statusCalls).toBe(2);
  expectCleanRuntime(page);
});

test('SAS reconcile: a submitted transaction stays unconfirmed, links to Solscan, and survives the status refresh', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  const log = await installSasOperationsFixture(page, [{
    delayMs: 600,
    body: {
      ok: true, analyst_wallet: SAS_FIRST, server_derived_status: 'verified_analyst', action: 'issue',
      reason: 'analyst_tier', verification_state: 'pending_verification', attestation: SAS_ATTESTATION,
      tx_sig: SAS_SUBMITTED_TX, submitted_on_chain: true, next_step: SAS_WAIT_STEP,
    },
  }], { pendingAfterReconcile: true });
  await openSasOperations(page);
  const row = sasRow(page, SAS_FIRST);
  await expect(row.locator('.osi-native-title')).toHaveText('Invalid');
  await row.getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await row.getByRole('button', { name: 'Confirm', exact: true }).click();

  const busyButton = row.getByRole('button', { name: 'Reconcile with live SAS' });
  await expect(row).toHaveAttribute('aria-busy', 'true');
  await expect(busyButton).toBeDisabled();
  await expect(row.getByRole('status')).toHaveText('Checking live SAS state...');
  await expect(row.getByRole('status')).toBeFocused();
  await captureSasEvidence(page, 'running-desktop');

  const result = row.getByRole('status');
  await expect(result).toContainText('The server submitted a transaction to issue this wallet\'s SAS credential.');
  await expect(result).toContainText('Transaction submitted. Not yet confirmed on Solana.');
  const solscan = result.getByRole('link', { name: /View on Solscan/ });
  await expect(solscan).toHaveAttribute('href', `https://solscan.io/tx/${SAS_SUBMITTED_TX}`);
  await expect(solscan).toHaveAttribute('target', '_blank');
  await expect(solscan).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(result).toContainText(`Next step: ${SAS_WAIT_STEP}`);
  await expect(result).toContainText('Ledger credential state: Check pending');
  await expect(result).toContainText('Attestation account: 1111...1119');
  const resultText = await result.innerText();
  // "Verified analyst" is the server-derived status; nothing claims the
  // submitted transaction itself is verified, confirmed or anchored.
  expect(resultText).not.toMatch(/(?<!yet )confirmed on Solana|Memo-anchored|anchored on Solana|\bVerified\b(?! analyst)|transaction (?:is )?verified/i);

  // The panel re-reads the ledger and keeps this row's answer in place.
  await expect.poll(() => log.statusCalls).toBe(2);
  await expect(row.locator('.osi-native-title')).toHaveText('Check pending');
  await expect(row).not.toHaveAttribute('aria-busy', 'true');
  await expect(row.getByRole('button', { name: 'Reconcile with live SAS' })).toBeEnabled();
  await expect(row.getByRole('status')).toContainText('Transaction submitted. Not yet confirmed on Solana.');
  await expect(row.getByRole('status')).toBeFocused();
  expect(log.requests).toEqual([{ op: 'reconcile_sas', wallet: ROLE_WALLETS.maintainer, analyst_wallet: SAS_FIRST }]);
  await expectNoPageOverflow(page);
  await captureSasEvidence(page, 'submitted-desktop');

  // The full overview refresh keeps the answer too, and Turkish redraws it.
  await page.getByRole('button', { name: 'Refresh overview' }).click();
  await expect.poll(() => log.statusCalls).toBe(3);
  await expect(sasRow(page, SAS_FIRST).getByRole('status')).toContainText('Transaction submitted. Not yet confirmed on Solana.');
  await page.evaluate(() => window.osiSetLanguage('tr'));
  const turkish = sasRow(page, SAS_FIRST).getByRole('status');
  await expect(turkish).toContainText('İşlem gönderildi. Henüz Solana üzerinde onaylanmadı.');
  await expect(turkish).toContainText('Sonraki adım: Zincir üzerindeki durumun onaylanmasını bekleyin');
  await expect(turkish.getByRole('link', { name: /Solscan'de görüntüle/ })).toHaveAttribute('href', `https://solscan.io/tx/${SAS_SUBMITTED_TX}`);
  await expect(sasRow(page, SAS_FIRST).getByRole('button', { name: 'Canlı SAS ile uzlaştır' })).toBeVisible();
  await sasRow(page, SAS_FIRST).scrollIntoViewIfNeeded();
  await captureSasEvidence(page, 'submitted-tr-desktop');
  await page.evaluate(() => window.osiSetLanguage('en'));

  await page.setViewportSize({ width: 390, height: 844 });
  await sasRow(page, SAS_FIRST).scrollIntoViewIfNeeded();
  await expectNoPageOverflow(page);
  const buttonBox = await sasRow(page, SAS_FIRST).getByRole('button', { name: 'Reconcile with live SAS' }).boundingBox();
  expect(buttonBox.height).toBeGreaterThanOrEqual(44);
  await captureSasEvidence(page, 'submitted-mobile');
  await sasRow(page, SAS_SECOND).getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await sasRow(page, SAS_SECOND).scrollIntoViewIfNeeded();
  await expectNoPageOverflow(page);
  await captureSasEvidence(page, 'confirm-mobile');
  expectCleanRuntime(page);
});

test('SAS reconcile: no-write, repair, failed-submission and malformed-signature results read as plain sentences', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  const log = await installSasOperationsFixture(page, [
    { body: { ok: true, analyst_wallet: SAS_SECOND, server_derived_status: 'probationary_analyst', action: 'repair_required', reason: 'issuer_mismatch', verification_state: 'invalid', attestation: SAS_ATTESTATION, tx_sig: null, submitted_on_chain: false, next_step: SAS_REPAIR_STEP } },
    { body: { ok: true, analyst_wallet: SAS_FIRST, server_derived_status: 'verified_analyst', action: 'defer', reason: 'rpc_unavailable', verification_state: 'pending_verification', attestation: null, tx_sig: null, submitted_on_chain: false, next_step: 'Restore the trusted RPC or issuer secret and retry the same server-derived transition.' } },
    { body: { ok: true, analyst_wallet: SAS_FIRST, server_derived_status: 'verified_analyst', action: 'issue', reason: 'analyst_tier', verification_state: 'invalid', attestation: SAS_ATTESTATION, tx_sig: null, submitted_on_chain: false, next_step: SAS_NO_WRITE_STEP } },
    { body: { ok: true, analyst_wallet: SAS_FIRST, server_derived_status: 'verified_analyst', action: 'issue', reason: 'analyst_tier', verification_state: 'pending_verification', attestation: SAS_ATTESTATION, tx_sig: 'not-a-signature"><img src=x>', submitted_on_chain: true, next_step: SAS_WAIT_STEP } },
  ]);
  await openSasOperations(page);
  const first = sasRow(page, SAS_FIRST);
  const second = sasRow(page, SAS_SECOND);
  const runCheck = async (row) => {
    await row.getByRole('button', { name: 'Reconcile with live SAS' }).click();
    await row.getByRole('button', { name: 'Confirm', exact: true }).click();
  };

  await runCheck(second);
  await expect(second.getByRole('status')).toContainText('The live SAS account does not match what OSI expects, so the server left it unchanged. No Solana transaction was sent.');
  await expect(second.getByRole('status')).toContainText('Reason: The live account was signed by a different issuer.');
  await expect(second.getByRole('status')).toContainText(`Next step: ${SAS_REPAIR_STEP}`);

  await runCheck(first);
  await expect(first.getByRole('status')).toContainText('The live SAS state could not be read because the trusted Solana RPC is unavailable. No Solana transaction was sent.');
  // Each row keeps its own last answer, keyed by wallet.
  await expect(second.getByRole('status')).toContainText('Reason: The live account was signed by a different issuer.');

  await runCheck(first);
  await expect(first.getByRole('status')).toContainText('The server tried to issue this wallet\'s SAS credential, but the transaction could not be submitted. The ledger records the failure.');
  await expect(first.getByRole('status')).toContainText('Next step: Run this check again to read the live state before any repair.');
  await expect(first.getByRole('status')).not.toContainText(SAS_NO_WRITE_STEP);
  await expect(first.getByRole('status')).not.toContainText('Transaction submitted');

  await runCheck(first);
  await expect(first.getByRole('status')).toContainText('Transaction submitted. Not yet confirmed on Solana.');
  await expect(first.getByRole('status')).toContainText('The transaction signature has an unexpected format, so no explorer link is shown.');
  await expect(first.getByRole('status').locator('a')).toHaveCount(0);
  await expect(page.locator('#osi-native-ops-overview img')).toHaveCount(0);
  expect(log.requests.map((entry) => entry.analyst_wallet)).toEqual([SAS_SECOND, SAS_FIRST, SAS_FIRST, SAS_FIRST]);
  expect(log.requests.every((entry) => entry.op === 'reconcile_sas' && entry.wallet === ROLE_WALLETS.maintainer && Object.keys(entry).length === 3)).toBe(true);
  await captureSasEvidence(page, 'results-desktop');
  expectCleanRuntime(page);
});

test('SAS reconcile: server gate refusals, a missing profile, and an unreachable service fail closed in the row', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  const log = await installSasOperationsFixture(page, [
    { status: 403, body: { ok: false, error: 'half_maintainer_auth_only' } },
    { status: 404, body: { ok: false, error: 'analyst_profile_not_found' } },
    { abort: true },
  ]);
  await openSasOperations(page);
  const first = sasRow(page, SAS_FIRST);
  const second = sasRow(page, SAS_SECOND);

  await first.getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await first.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(first.getByRole('status')).toContainText('The server accepted the Supabase maintainer sign-in but not this wallet. Either credential alone is denied. Connect the configured admin wallet, then retry.');
  await expect(first.getByRole('status')).toHaveAttribute('data-tone', 'error');
  await expect(first.getByRole('status')).not.toContainText('half_maintainer');
  await captureSasEvidence(page, 'gate-403-desktop');

  await second.getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await second.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(second.getByRole('status')).toContainText('The server did not find an analyst profile for this wallet, or could not read it. Nothing was checked.');
  // Neither refusal re-reads the ledger.
  expect(log.statusCalls).toBe(1);

  await first.getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await first.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(first.getByRole('status')).toContainText('The analyst service did not answer. If the request arrived, the server may still have acted. Check again to read the live state.');
  await expect.poll(() => log.statusCalls).toBe(2);
  expect(log.requests).toHaveLength(3);

  const unexpected = page.__issue26Errors.filter((entry) => !(
    /^http: 40[34] .*\/functions\/v1\/osi-v2-analyst$/.test(entry)
    || /^console error: Failed to load resource: the server responded with a status of 40[34] /.test(entry)
    || /^network: .*\/functions\/v1\/osi-v2-analyst net::ERR_FAILED$/.test(entry)
    || entry === 'console error: Failed to load resource: net::ERR_FAILED'
  ));
  expect(unexpected).toEqual([]);
});

test('SAS reconcile: both maintainer gates are read again before the confirmation and before the request', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  const log = await installSasOperationsFixture(page, []);
  await openSasOperations(page);
  const row = sasRow(page, SAS_FIRST);

  // The server gate drops between drawing the panel and confirming.
  await row.getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await page.evaluate(() => { OSI_MAINTAINER_SERVER_GATE = false; OSI_MAINTAINER_GATE_REASON = 'checking'; });
  await row.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(row.getByRole('status')).toContainText('The server is still verifying both maintainer gates. Nothing was sent. Try again in a moment.');
  await expect(row.getByRole('status')).toBeFocused();
  await expect(row.locator('.osi-sas-confirm')).toHaveCount(0);

  // The Supabase sign-in disappears: the confirmation does not even open.
  await page.evaluate(() => { OSI_MAINTAINER_SERVER_GATE = true; OSI_MAINTAINER_GATE_REASON = 'full'; SUPA_AUTH_TOKEN = null; });
  await row.getByRole('button', { name: 'Reconcile with live SAS' }).click();
  await expect(row.locator('.osi-sas-confirm')).toHaveCount(0);
  await expect(row.getByRole('status')).toContainText('Sign in with the Supabase maintainer account to run this check. Nothing was sent.');
  expect(log.requests).toHaveLength(0);
  expectCleanRuntime(page);
});

test('SAS reconcile: issuance off disables the control with its prerequisite in visible text', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  const log = await installSasOperationsFixture(page, [], { issuanceEnabled: false });
  await openSasOperations(page);
  const row = sasRow(page, SAS_FIRST);
  const reconcile = row.getByRole('button', { name: 'Reconcile with live SAS' });
  await expect(reconcile).toBeDisabled();
  await expect(row).toContainText('Reconcile is unavailable while SAS credential issuance is off.');
  await expect(reconcile).toHaveAttribute('aria-describedby', `osi-sas-prerequisite-${SAS_FIRST}`);
  expect(log.requests).toHaveLength(0);
  expectCleanRuntime(page);
});

for (const role of ['maintainer_wallet_only', 'maintainer_auth_only', 'ordinary_wallet', 'verified_analyst']) {
  test(`SAS reconcile: ${role} never sees the control or reaches the SAS endpoints`, async ({ page }) => {
    await ready(page, { role });
    const log = await installSasOperationsFixture(page, []);
    await page.evaluate(() => window.osiNavigate('admin'));
    await expect(page.locator('#admin-view')).toBeVisible();
    await expect(page.locator('#admPanel')).toBeHidden();
    await expect(page.locator('.osi-sas-reconcile')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Reconcile with live SAS' })).toHaveCount(0);
    // A direct call is refused by the client gate before any request.
    const outcome = await page.evaluate(() => typeof window.osiNativeOpsRefresh === 'function' ? window.osiNativeOpsRefresh() : 'missing');
    expect(outcome).toBeNull();
    await expect(page.locator('.osi-sas-reconcile')).toHaveCount(0);
    expect(log.statusCalls).toBe(0);
    expect(log.requests).toHaveLength(0);
    expectCleanRuntime(page);
  });
}


// ---- HA-25: tier versus SAS credential wording --------------------------
// The SAS credential is issued to probationary, verified and senior analysts
// alike (reconcileIssuance), so a badge that said "SAS verified" beside a
// probationary analyst read as the "Verified analyst" tier. The badge now
// names on-chain review authority, and the profile shows the tier and the
// credential as two labelled facts.
const HA25_PROBATION = '1111111111111111111111111111111A';
const HA25_NO_SAS = '1111111111111111111111111111111B';

async function routeHa25Fixtures(page) {
  await page.route('**/functions/v1/**', async (route) => {
    const url = route.request().url();
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) { body = {}; }
    const profile = (wallet, handle, name) => ({
      wallet, handle, display_name: name, bio: 'HA-25 tier and credential fixture.',
      status: 'probationary_analyst', tier_code: 'probationary', weight: 0.5,
      expertise: ['onchain_tracing'], links: [], contributions: [], proof_history: [],
    });
    let payload = null;
    if (url.includes('/osi-v2-analyst') && body.op === 'get_public_profile' && body.handle === 'ha25_probation') {
      payload = { ok: true, analyst: profile(HA25_PROBATION, 'ha25_probation', 'Probationary credential holder') };
    } else if (url.includes('/osi-v2-analyst') && body.op === 'get_public_profile' && body.handle === 'ha25_nosas') {
      payload = { ok: true, analyst: profile(HA25_NO_SAS, 'ha25_nosas', 'Probationary without credential') };
    } else if (url.includes('/osi-v2-proof') && body.mode === 'sas_verify' && body.wallet === HA25_PROBATION) {
      payload = { ok: true, wallet: HA25_PROBATION, valid: true, state: 'verified', reason: 'valid', source: 'live', credential: OTHER, schema: ROLE_WALLETS.verified_analyst, checked_at: iso(0) };
    } else if (url.includes('/osi-v2-proof') && body.mode === 'sas_verify' && body.wallet === HA25_NO_SAS) {
      payload = { ok: true, wallet: HA25_NO_SAS, valid: false, state: 'invalid', reason: 'absent', source: 'live', credential: OTHER, schema: ROLE_WALLETS.verified_analyst, checked_at: iso(0) };
    } else if (url.includes('/osi-v2-analyst') && body.op === 'sas_operations_status') {
      payload = {
        ok: true,
        settings: { issuance_enabled: true, enforcement_enabled: true, program_id: OTHER, credential: OTHER, schema: ROLE_WALLETS.verified_analyst, issuer: ROLE_WALLETS.maintainer },
        credentials: [{ wallet: HA25_PROBATION, verification_state: 'verified', last_checked_at: iso(0) }],
        profiles: [{ wallet: HA25_PROBATION, status: 'probationary_analyst' }],
      };
    }
    if (!payload) return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(payload) });
  });
}

test('HA-25: a probationary analyst shows tier and on-chain review authority as two labelled facts', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await routeHa25Fixtures(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.evaluate(() => window.osiOpenAnalystByHandle('ha25_probation'));
  const body = page.locator('#ap-modal-body');
  const tier = body.locator('.osi-profile-fact-tier');
  const authority = body.locator('.osi-profile-fact-authority');
  await expect(tier).toContainText('Tier');
  await expect(tier).toContainText('Probationary analyst');
  await expect(tier).toContainText('Sets how much a review weighs');
  await expect(authority).toContainText('On-chain review authority');
  const badge = authority.locator('[data-sas-badge="verified"]');
  await expect(badge).toHaveText(/^SAS review authority · checked \d{2}:\d{2} UTC$/);
  await expect(badge).toHaveAttribute('aria-label', /separate from the analyst tier/);
  // The badge no longer sits beside the name, where it read as a tier.
  await expect(body.locator('h3 [data-sas-wallet], h3 [data-sas-badge]')).toHaveCount(0);
  // The two facts sit side by side, each with its own label.
  const [tierBox, authorityBox] = await Promise.all([tier.boundingBox(), authority.boundingBox()]);
  expect(Math.abs(tierBox.y - authorityBox.y)).toBeLessThanOrEqual(1);
  expect(authorityBox.x).toBeGreaterThan(tierBox.x);
  const text = await body.innerText();
  expect(text).not.toMatch(/SAS verified/i);
  expect(await tier.innerText()).not.toMatch(/verified/i);
  expect(await authority.innerText()).not.toMatch(/verified/i);
  await captureRepairEvidence(page, 'i6-wording-mock-profile-probation-en');

  // Turkish keeps the same two facts apart and never uses the tier's word
  // ("doğrulanmış") for the credential.
  await page.selectOption('#osi-language-select', 'tr');
  await expect(tier).toContainText('Kademe');
  await expect(tier).toContainText('Deneme sürecindeki analist');
  await expect(authority).toContainText('Zincir üstü inceleme yetkisi');
  await expect(authority.locator('[data-sas-badge="verified"]')).toHaveText(/^SAS inceleme yetkisi · kontrol: \d{2}:\d{2} UTC$/);
  expect(await authority.innerText()).not.toMatch(/doğrula/i);
  await captureRepairEvidence(page, 'i6-wording-mock-profile-probation-tr');
  await page.selectOption('#osi-language-select', 'en');
  await expect(authority.locator('[data-sas-badge="verified"]')).toHaveText(/^SAS review authority · checked /);

  // On a phone the facts stack without overflow.
  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  const [tierPhone, authorityPhone] = await Promise.all([tier.boundingBox(), authority.boundingBox()]);
  expect(authorityPhone.y).toBeGreaterThan(tierPhone.y);
  await captureRepairEvidence(page, 'i6-wording-mock-profile-probation-390');
  await page.setViewportSize({ width: 1280, height: 720 });
  expectCleanRuntime(page);
});

test('HA-25: a profile with no current credential keeps its tier and states missing review authority', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await routeHa25Fixtures(page);
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.evaluate(() => window.osiOpenAnalystByHandle('ha25_nosas'));
  const body = page.locator('#ap-modal-body');
  await expect(body.locator('.osi-profile-fact-tier')).toContainText('Probationary analyst');
  const authority = body.locator('.osi-profile-fact-authority');
  const chip = authority.locator('[data-sas-badge="invalid"]');
  await expect(chip).toHaveText(/^No current SAS review authority · /);
  await expect(chip).toHaveClass(/osi-chip warning/);
  await expect(authority.locator('[data-sas-badge="verified"]')).toHaveCount(0);
  expect(await authority.innerText()).not.toMatch(/verified/i);
  await captureRepairEvidence(page, 'i6-wording-mock-profile-nosas-en');
  expectCleanRuntime(page);
});

test('HA-25: the maintainer profile carries no analyst tier or on-chain review authority cell', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  const row = page.locator('#osi-maintainer-profile [data-maintainer-wallet]');
  await expect(row).toBeVisible();
  await row.click();
  const body = page.locator('#ap-modal-body');
  await expect(body.locator('.osi-public-profile-maintainer')).toBeVisible();
  await expect(body.locator('.osi-profile-facts')).toContainText('Analyst standing');
  await expect(body.locator('.osi-profile-fact-authority, .osi-profile-fact-tier, [data-sas-wallet]')).toHaveCount(0);
  await expect(body.locator('.osi-profile-facts-authority')).toHaveCount(0);
  expectCleanRuntime(page);
});

test('HA-25: the passport keeps roster membership, tier and on-chain review authority apart', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  await page.evaluate(() => window.osiNavigate('identity'));
  const overview = page.locator('#identity-panel-overview');
  await expect(overview.locator('.identity-role')).toHaveText('Analyst');
  await expect(overview.locator('.identity-status-row').filter({ hasText: 'Public analyst roster' })).toContainText('On the roster');
  const sasRow = overview.locator('.identity-sas-row');
  await expect(sasRow).toContainText('On-chain review authority');
  await expect(sasRow.locator('[data-sas-badge="verified"]')).toHaveText(/^SAS review authority · checked /);
  // The fixture's own display name is user content; the status rows and the
  // role chip are what the product says about the wallet.
  const statusText = (await overview.locator('.identity-status-row').allInnerTexts()).join('\n');
  expect(statusText).not.toMatch(/Verified analyst|Not verified|SAS verified/);
  await page.locator('#identity-tab-analyst').click();
  await expect(page.locator('#identity-panel-analyst .identity-note')).toHaveText('This wallet is on the public analyst roster.');
  await page.locator('#identity-tab-overview').click();
  await captureRepairEvidence(page, 'i6-wording-mock-passport-en');

  await page.selectOption('#osi-language-select', 'tr');
  await expect(overview.locator('.identity-role')).toHaveText('Analist');
  await expect(overview.locator('.identity-status-row').filter({ hasText: 'Kamusal analist listesi' })).toContainText('Listede');
  await expect(overview.locator('.identity-sas-row')).toContainText('Zincir üstü inceleme yetkisi');
  await captureRepairEvidence(page, 'i6-wording-mock-passport-tr');
  await page.selectOption('#osi-language-select', 'en');
  expectCleanRuntime(page);
});

test('HA-25: a wallet off the roster gets no review authority row in its passport', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiNavigate('identity'));
  const overview = page.locator('#identity-panel-overview');
  await expect(overview.locator('.identity-status-row').filter({ hasText: 'Public analyst roster' })).toContainText('Not on the roster');
  await expect(overview.locator('.identity-sas-row')).toHaveCount(0);
  await expect(overview.locator('[data-sas-wallet]')).toHaveCount(0);
  expectCleanRuntime(page);
});

test('HA-25: Operations counts current SAS credentials without calling them verified', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  await routeHa25Fixtures(page);
  await page.evaluate(() => window.osiNavigate('admin'));
  const operations = page.locator('#osi-native-ops-overview');
  const sas = operations.locator('.osi-native-sas');
  await expect(sas).toContainText('Credentials valid at last check');
  const row = sas.locator('.moc-feed-row').first();
  await expect(row).toContainText('Valid at last check');
  await expect(row).toContainText(/Probationary analyst/i);
  expect(await sas.innerText()).not.toMatch(/Verified credentials|SAS Verified|\bVerified\b/);
  await sas.scrollIntoViewIfNeeded();
  await captureRepairEvidence(page, 'i6-wording-mock-ops-sas-en');
  expectCleanRuntime(page);
});

// The SOL price feeds only the legacy support dialog, and the maintainer card
// is drawn only in the Analyst Network. Neither is read on a Home load, so the
// free price API's 429 answers no longer reach a V2 console.
test('Home reads neither the SOL price nor the maintainer profile until a view needs it', async ({ page }) => {
  const priceRequests = [];
  page.on('request', (request) => { if (request.url().startsWith('https://api.coingecko.com/')) priceRequests.push(request.url()); });
  await ready(page);
  await expect(page.locator('body')).toHaveAttribute('data-view', 'registry');
  await page.waitForTimeout(400);
  expect(priceRequests).toHaveLength(0);
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'get_maintainer_profile')).toBe(0);

  await page.evaluate(() => window.osiNavigate('analysts'));
  await expect(page.locator('#osi-maintainer-profile [data-maintainer-wallet]')).toBeVisible();
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'get_maintainer_profile')).toBe(1);
  await page.evaluate(() => window.osiNavigate('registry'));
  await page.evaluate(() => window.osiNavigate('analysts'));
  await expect(page.locator('#osi-maintainer-profile [data-maintainer-wallet]')).toBeVisible();
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'get_maintainer_profile')).toBe(1);
  expect(priceRequests).toHaveLength(0);
  expectCleanRuntime(page);
});

test('a maintainer profile link opened before the Analyst Network still resolves the maintainer', async ({ page }) => {
  await ready(page);
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'get_maintainer_profile')).toBe(0);
  await page.evaluate((wallet) => window.openAnalystProfile(wallet), ROLE_WALLETS.maintainer);
  const body = page.locator('#ap-modal-body');
  await expect(body.locator('.osi-public-profile-maintainer')).toBeVisible();
  await expect(body).not.toContainText('Analyst profile unavailable');
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'get_maintainer_profile')).toBe(1);
  expectCleanRuntime(page);
});

// On a phone a record card keeps every fact (kind, reference, status, title,
// summary, proof label, transaction, Copy, Verify and the open action) in a
// compact card, and the page uses the same 16px gutter as the Field Office.
test('Public Records cards stay compact on a phone without dropping a fact', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page);
  await page.evaluate(() => window.osiNavigate('records'));
  await expect(page.locator('#case-records')).toContainText(CASE_REF);
  const cards = page.locator('#case-records .cr-card');
  const count = await cards.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i += 1) {
    const card = cards.nth(i);
    const box = await card.boundingBox();
    expect(box.x).toBeLessThanOrEqual(17);
    expect(box.width).toBeGreaterThanOrEqual(356);
    expect(box.height).toBeLessThanOrEqual(520);
    await expect(card.locator('.cr-record-kind')).toBeVisible();
    await expect(card.locator('.cr-record-id')).toBeVisible();
    await expect(card.locator('.cr-title')).toBeVisible();
    await expect(card.locator('.cr-status').first()).toBeVisible();
    await expect(card.locator('.cr-proof-state')).toBeVisible();
    await expect(card.locator('.cr-actions .cr-btn')).toBeVisible();
  }
  const memoCard = page.locator(`[data-cid="${CASE_REF}"]`);
  const tx = memoCard.locator('.cr-proof-tx');
  const code = await tx.locator('code').boundingBox();
  const copy = await tx.locator('.cr-copy').boundingBox();
  // The In Case link keeps a 44px touch target that nothing paints over.
  const parentLinks = page.locator('#case-records .cr-parent-link');
  for (let i = 0; i < await parentLinks.count(); i += 1) {
    const link = parentLinks.nth(i);
    await link.scrollIntoViewIfNeeded();
    const linkBox = await link.boundingBox();
    expect(linkBox.height).toBeGreaterThanOrEqual(44);
    const covered = await link.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      const x = rect.left + Math.min(20, rect.width / 2);
      let misses = 0;
      for (let y = rect.top + 1; y < rect.bottom - 1; y += 2) {
        const hit = document.elementFromPoint(x, y);
        if (!hit || !node.contains(hit)) misses += 1;
      }
      return misses;
    });
    expect(covered).toBe(0);
  }
  // The transaction code and its Copy button never overlap.
  expect(code.x + code.width).toBeLessThanOrEqual(copy.x + 0.5);
  expect(copy.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expectCleanRuntime(page);
});

// Review findings on the item-6 pass, kept as regressions.
test('a maintainer link resolves the maintainer even when the analyst roster read fails', async ({ page }) => {
  await ready(page, { publicFailure: true });
  await page.evaluate(() => window.osiPublicReadInvalidate && window.osiPublicReadInvalidate());
  await page.evaluate((wallet) => window.openAnalystProfile(wallet), ROLE_WALLETS.maintainer);
  const body = page.locator('#ap-modal-body');
  await expect(body.locator('.osi-public-profile-maintainer')).toBeVisible();
  await expect(body).not.toContainText('Analyst profile unavailable');
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'get_maintainer_profile')).toBe(1);
  expectCleanRuntime(page);
});

test('a language switch after a private-cache clear never claims an empty public registry', async ({ page }) => {
  await ready(page, { role: 'legacy' });
  await page.evaluate(() => window.osiV2OpenMyCases());
  await expect(page.locator('#field-cases .osi-v2-row')).toHaveCount(1);
  await page.evaluate(() => window.osiV2ClearReadSession('wallet_changed'));
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await page.waitForTimeout(300);
  await expect(page.locator('#field-cases')).not.toContainText('Henüz kamusal Vaka yok');
  await expect(page.locator('#field-cases')).not.toContainText('No public Cases yet');
  await page.evaluate(() => window.osiSetLanguage('en'));
  expectCleanRuntime(page);
});

// A submission receipt carries decision_channel standard by default, so a
// version that was only submitted must never read as published.
test('a submitted Report version never says it was published through the analyst quorum', async ({ page }) => {
  await ready(page, { role: 'report_author' });
  await page.evaluate(() => window.osiV2OpenMyReports());
  await expect(page.locator('#field-cases')).toContainText('Version history (3)');
  await page.locator('#field-cases details summary').first().click();
  const versions = page.locator('#field-cases .osi-report-version');
  await expect(versions).toHaveCount(3);
  await expect(page.locator('#field-cases .osi-report-version .osi-report-proof').first()).toContainText('Memo-anchored on Solana');
  await expect(page.locator('#field-cases .osi-report-version [data-decision-channel]')).toHaveCount(0);
  await expect(page.locator('#field-cases .osi-report-version')).not.toContainText(['Published through the standard analyst quorum']);
  expectCleanRuntime(page);
});

// Only the version under review is reviewed or published from the queue. An
// older published or replaced version keeps its approvals, so its quorum can
// still read as reached; it must not offer to be published again.
test('the review queue offers review and publication only on the version under review', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  await page.evaluate(() => window.osiV2OpenReportQueue());
  const v1 = page.locator(`[data-report-version-ref="${reportFixture.versions[0].version_ref}"]`);
  const v2 = page.locator(`[data-report-version-ref="${reportFixture.versions[1].version_ref}"]`);
  const v3 = page.locator(`[data-report-version-ref="${reportFixture.current_version_ref}"]`);
  await expect(v1).toContainText('This version is published. Reviews go to the current version.');
  await expect(v2).toContainText('This version is no longer under review. Reviews go to the current version.');
  for (const old of [v1, v2]) {
    await expect(old.locator('.osi-report-ready')).toHaveCount(0);
    await expect(old.locator('select, .osi-report-review-jump')).toHaveCount(0);
    await expect(old).not.toContainText('ready to publish');
  }
  await expect(v3.locator('select[id^="osi-review-decision-"]')).toBeVisible();
  await expect(v3.locator('.osi-report-review-jump')).toHaveCount(1);
  expectCleanRuntime(page);
});

// Revising a review starts from the reviewer's own decision. It used to start
// on Approve, so revising a Reject only to edit its rationale cast Approve.
test('revising a Report review keeps the reviewer\'s current decision selected', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  const me = ROLE_WALLETS.verified_analyst;
  const current = reportFixture.versions[2];
  await page.route('**/functions/v1/osi-v2-report-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'list_review_queue') return route.fallback();
    const version = { ...current, lifecycle_state: 'in_review', can_cast_analyst_review: true, reviews: [{
      reviewer_wallet: me, reviewer_handle: 'me', decision: 'reject', reason_code: 'evidence_insufficient',
      public_rationale: 'The traced path skips one hop.', private_note: '', weight: 1, is_active: true,
      created_at: current.submitted_at, proof_label: 'Wallet-signed and server-verified',
    }] };
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      ok: true, can_cast_analyst_review: true, can_publish_via_maintainer_bootstrap: false,
      reports: [{ ...reportFixture, access: 'analyst', can_cast_analyst_review: true, versions: [version] }],
    }) });
  });
  await page.evaluate(() => window.osiV2OpenReportQueue());
  const decision = page.locator(`#osi-review-decision-${current.version_ref}`);
  await expect(decision).toHaveValue('reject');
  await expect(page.locator(`#osi-review-rationale-${current.version_ref}`)).toHaveValue('The traced path skips one hop.');
  await expect(page.locator(`[data-report-version-ref="${current.version_ref}"]`).getByRole('button', { name: 'Revise my review' })).toBeVisible();
  expectCleanRuntime(page);
});

// A challenge review is labelled as a challenge decision, and both outcome
// gates are shown, so an adjudicator can see which outcome a Memo would anchor.
test('challenge records name the challenge decision and show both outcome quorums', async ({ page }) => {
  await ready(page);
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'get_public_case' || body.public_ref !== CASE_REF) return route.fallback();
    const challenge = { ...richCase.governance.challenges[0],
      reviews: [{ ...richCase.governance.challenges[0].reviews[0], phase: 'merit', decision: 'reject', is_active: true }],
      outcome_quorum: { accept_count: 0, accept_weight: 0, reject_count: 3, reject_weight: 4.5, required_count: 3, required_weight: 4.5 } };
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, case: { ...richCase, governance: { ...richCase.governance, challenges: [challenge] } } }) });
  });
  await page.evaluate((ref) => window.osiV2OpenCase(ref), CASE_REF);
  await page.locator('#osi-case-tabs [data-tab="challenges"]').click();
  const record = page.locator('#osi-case-content .osi-challenge-record').first();
  await expect(record).toContainText('Reject challenge, keep the selected Report');
  await expect(record).not.toContainText('Reject normal investigation');
  await expect(record).toContainText('Challenge merit review');
  await expect(record.locator('.osi-quorum-title')).toHaveText([/Acceptance quorum/, /Rejection quorum · met/]);
  expectCleanRuntime(page);
});

// My Reviews reads the analyst's own vote from the Report version's reviews;
// the Report DTO has no my_active_review field.
test('My Reviews shows the analyst\'s own Report vote and weight', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  const me = ROLE_WALLETS.verified_analyst;
  const current = reportFixture.versions[2];
  await page.route('**/functions/v1/osi-v2-report-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'list_review_queue') return route.fallback();
    const version = { ...current, lifecycle_state: 'in_review', can_cast_analyst_review: true, reviews: [{
      reviewer_wallet: me, decision: 'approve', reason_code: 'evidence_reviewed', weight: 1.5, is_active: true,
      created_at: current.submitted_at, proof_label: 'Wallet-signed and server-verified',
    }] };
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      ok: true, can_cast_analyst_review: true, can_publish_via_maintainer_bootstrap: false,
      reports: [{ ...reportFixture, access: 'analyst', can_cast_analyst_review: true, versions: [version] }],
    }) });
  });
  await page.evaluate(() => window.osiV2OpenReviewQueue());
  const task = page.locator('#field-cases .osi-review-task[data-review-kind="report"]').first();
  await expect(task).toBeVisible();
  await expect(task).toContainText('Approve');
  await expect(task).not.toContainText('Not counted');
  expectCleanRuntime(page);
});

// A review queue that answers after the reader moved to another Field Office
// list must not paint its lanes over that list.
test('a slow review queue never paints over the list the reader moved to', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  await page.evaluate(() => window.osiV2OpenMyCases());
  await expect(page.locator('#field-cases .osi-v2-row').first()).toBeVisible();
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'list_reviewable_cases') await new Promise((resolve) => setTimeout(resolve, 2500));
    return route.fallback();
  });
  for (const target of ['cases', 'mine']) {
    await page.evaluate(() => { window.osiV2OpenReviewQueue(); });
    await expect(page.locator('#field-cases .osi-review-lanes')).toBeVisible();
    await page.locator(`.fo-rail [data-fo-nav="${target}"]`).click();
    await page.waitForTimeout(3200);
    await expect(page.locator('#field-cases .osi-review-lanes')).toHaveCount(0);
    await expect(page.locator('#field-cases .osi-v2-row').first()).toBeVisible();
    await expect(page.locator(`.fo-rail [data-fo-nav="${target}"]`)).toHaveClass(/active/);
  }
  expectCleanRuntime(page);
});

// A rejected Case has an outcome, and its owner keeps the appeal however the
// Case was opened: from My Cases, a #case/ link or a reload.
test('a rejected Case says it was rejected and keeps the owner appeal outside My Cases', async ({ page }) => {
  await ready(page, { role: 'legacy', initialRejected: true });
  const ref = 'OSI-REJ000000001';
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'get_authorized_case' || body.case_ref !== ref) return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, actor_role: 'owner', case: { ...rejectedCase, public_ref: ref } }) });
  });
  // My Cases unlocks the private read session; the Case is then opened from
  // the public Field Office list, as a #case/ link would.
  await page.evaluate(() => window.osiV2OpenMyCases());
  await expect(page.locator('#field-cases .osi-v2-row').first()).toBeVisible();
  await page.locator('.fo-rail [data-fo-nav="cases"]').click();
  await page.evaluate((caseRef) => window.osiV2OpenCase(caseRef), ref);
  await expect(page.locator('#osi-case-state')).toContainText('Initial review rejected');
  const actions = page.locator('#osi-case-actions');
  await expect(actions.getByRole('button', { name: 'Appeal with new evidence' })).toBeVisible();
  await expect(actions).not.toContainText('Awaiting review');
  await page.getByRole('tab', { name: 'Initial Review', exact: true }).click();
  const content = page.locator('#osi-case-content');
  await expect(content).toContainText('An independent analyst quorum rejected this Case for normal investigation');
  await expect(content.locator(`a[href="https://solscan.io/tx/${TX}"]`).first()).toBeVisible();
  await expect(content).not.toContainText('Awaiting initial review');
  expectCleanRuntime(page);
});

// A Case that is not in the cached list opens on Overview with one selected,
// keyboard-reachable tab, even when the previous Case was on a tab this one
// does not have.
test('a Case opened from a link starts on a tab it actually has', async ({ page }) => {
  await ready(page);
  const ref = 'OSI-PRV000000001';
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'get_public_case' || body.public_ref !== ref) return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, case: { ...privateCase, public_ref: ref, visibility: 'public', stage: 'open_public', reviews: [], details_restricted: undefined } }) });
  });
  await page.evaluate((ref) => window.osiV2OpenCase(ref), CASE_REF);
  await page.getByRole('tab', { name: 'Initial Review', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#osi-case-drawer')).toBeHidden();
  await page.evaluate((caseRef) => { window.location.hash = `#case/${caseRef}`; }, ref);
  await expect(page.locator('#osi-case-ref')).toHaveText(ref);
  await expect(page.locator('#osi-case-tabs [data-tab="reviews"]')).toHaveCount(0);
  await expect(page.locator('#osi-case-tabs [aria-selected="true"]')).toHaveCount(1);
  await expect(page.locator('#osi-case-tabs [aria-selected="true"]')).toHaveAttribute('data-tab', 'overview');
  await expect(page.locator('#osi-case-tabs [tabindex="0"]')).toHaveCount(1);
  expectCleanRuntime(page);
});

// The server sends no state with challenge and seal tasks; the queue reads it
// from the task's Case instead of calling every task "Submitted".
test('governance review tasks show the state of their own challenge or Resolution', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  const challenge = richCase.governance.challenges[0];
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'list_reviewable_cases') return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      ok: true, actor_role: 'analyst', cases: [richCase],
      review_tasks: {
        initial_open: [], report_publication: [], resolution_selection: [], challenge_admissibility: [],
        challenge_adjudication: [{ lane: 'challenge_adjudication', case_ref: CASE_REF, exact_target: challenge.public_ref, deadline: iso(4), conflict: false, current_vote: null, weight_snapshot: 1.5, next_action: 'Review challenge merits' }],
        seal_reviews: [{ lane: 'seal_reviews', case_ref: CASE_REF, exact_target: 'OSI-RES-A1B2C3D4E5F60718', deadline: iso(6), conflict: false, current_vote: null, weight_snapshot: 1.5, next_action: 'Review process seal' }],
      },
    }) });
  });
  await page.evaluate(() => window.osiV2OpenReviewQueue());
  const adjudication = page.locator('#field-cases .osi-review-task[data-review-lane="challenge_adjudication"]');
  const seal = page.locator('#field-cases .osi-review-task[data-review-lane="seal_reviews"]');
  await expect(adjudication).toContainText('Under review');
  await expect(seal).toContainText('Challenge window');
  await expect(adjudication).not.toContainText('Submitted');
  await expect(seal).not.toContainText('Submitted');
  expectCleanRuntime(page);
});

// "Analyst reviews" on a Public Records card counts current analyst rows only.
// A maintainer initial-open approval and a revised row are not analyst votes.
test('Public Records counts only current analyst reviews', async ({ page }) => {
  await ready(page);
  const count = await page.evaluate(() => window.crNativeCaseRecord({
    public_ref: 'OSI-AB12CD34EF56', title: 'Counted reviews', stage: 'open_public', visibility: 'public',
    reviews: [
      { reviewer_role: 'maintainer', decision: 'approve_open', is_active: true, weight: 0 },
      { reviewer_role: 'analyst', decision: 'needs_more', is_active: false, weight: 1 },
      { reviewer_role: 'analyst', decision: 'approve_open', is_active: true, weight: 1 },
    ],
    proof_log: [], governance: {},
  }).native_review_count);
  expect(count).toBe(1);
  expectCleanRuntime(page);
});

// A revised Wire review stays in the record but is marked superseded and
// carries no weight, in the review list and under a challenge.
test('the Wire drawer marks revised reviews as superseded', async ({ page }) => {
  await ready(page);
  await page.route('**/functions/v1/osi-v2-wire', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'get_public_wire_report') return route.fallback();
    const old = { ...publicWireDetail.reviews[0], review_public_ref: 'OSI-WRV-C1B2C3D4E5F6', decision: 'approve', weight: 1.5, active: false, created_at: iso(-4) };
    const current = { ...publicWireDetail.reviews[0], decision: 'request_changes', active: true };
    const challenge = { ...publicWireDetail.challenges[0], reviews: [{ ...publicWireDetail.challenges[0].reviews[0], active: false }] };
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      ok: true, public_projection: true, report: { ...publicWireDetail, reviews: [old, current], challenges: [challenge] },
    }) });
  });
  await page.evaluate((versionRef) => window.osiV2OpenWireReport(versionRef), WIRE_VERSION_REF);
  await page.locator('[data-wire-tab="reviews"]').click();
  const rows = page.locator('#osi-wire-drawer .osi-report-version');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('Superseded by a later vote');
  await expect(rows.nth(0)).not.toContainText('Weight snapshot');
  await expect(rows.nth(1)).toContainText('Weight snapshot');
  await expect(rows.nth(1)).not.toContainText('Superseded by a later vote');
  await page.locator('[data-wire-tab="challenges"]').click();
  await expect(page.locator('#osi-wire-drawer [data-review-superseded]')).toHaveCount(1);
  expectCleanRuntime(page);
});

// Probation activation sends one ANALYST_PROBATION Memo. Repeated presses
// during the prepare and wallet window used to send one each.
test('probation activation prepares one Memo however often the button is pressed', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  const me = ROLE_WALLETS.maintainer;
  await page.route('**/functions/v1/osi-v2-analyst', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'maintainer_queue') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, applications: [{
        ...candidateApplication,
        reviews: [{ reviewer_wallet: me, decision: 'approve', reason_code: 'meets_probationary_baseline', is_active: true, created_at: iso(-.1) }],
      }] }) });
    }
    if (body.op === 'prepare_activation') await new Promise((resolve) => setTimeout(resolve, 800));
    return route.fallback();
  });
  await page.evaluate((tx) => { window.castOnchainVote = async () => tx; }, TX);
  await page.locator('#walletBtn').click();
  await page.locator('#maintainerAccessMenu').click();
  const activate = page.locator('#osi-analyst-ops [data-analyst-activate]');
  await expect(activate).toBeVisible();
  await page.evaluate(() => {
    const button = document.querySelector('#osi-analyst-ops [data-analyst-activate]');
    button.click(); button.click(); button.click();
  });
  await expectFixtureOperation(page, 'osi-v2-analyst', 'commit_activation');
  await page.waitForTimeout(300);
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'prepare_activation')).toBe(1);
  expectCleanRuntime(page);
});

// A language switch redraws the application queue. The chosen reason must
// survive it, or the next decision is signed with the first reason.
test('a language switch keeps the chosen application review reason', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  await page.locator('#walletBtn').click();
  await page.locator('#maintainerAccessMenu').click();
  const reason = page.locator('#osi-analyst-ops [data-analyst-reason]').first();
  await expect(reason).toBeVisible();
  await reason.selectOption('unsafe_or_prohibited');
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await page.waitForTimeout(300);
  await expect(page.locator('#osi-analyst-ops [data-analyst-reason]').first()).toHaveValue('unsafe_or_prohibited');
  await page.evaluate(() => window.osiSetLanguage('en'));
  expectCleanRuntime(page);
});

// #identity-body is shared by the passport, My Profile and the analyst
// workspace. Once the workspace has been open, a language switch or a private
// session clear must not replace the passport with it.
test('the passport survives a language switch and a session clear after the analyst workspace was open', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  await page.evaluate(() => window.osiAnalystOpenWorkspace());
  await expect(page.locator('#identity-body .osi-analyst-workspace')).toBeVisible();
  await page.evaluate(() => window.osiNavigate('identity'));
  await expect(page.locator('#identity-body .identity-hero')).toBeVisible();
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await page.waitForTimeout(300);
  await expect(page.locator('#identity-body .osi-analyst-workspace')).toHaveCount(0);
  await expect(page.locator('#identity-body .identity-hero')).toBeVisible();
  await page.evaluate(() => window.osiSetLanguage('en'));
  await page.waitForTimeout(200);
  await page.evaluate(() => window.osiV2ClearReadSession('explicit_refresh'));
  await page.waitForTimeout(200);
  await expect(page.locator('#identity-body')).not.toContainText('Analyst workspace locked');
  await expect(page.locator('#identity-body .identity-hero')).toBeVisible();
  expectCleanRuntime(page);
});

// A failed maintainer-profile read is not "nothing published". Offering the
// publish frame would let an empty save replace the real profile.
test('a failed maintainer-profile read offers a retry, not an empty publish form', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  await page.route('**/functions/v1/osi-v2-analyst', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'get_maintainer_profile') return route.fallback();
    return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'maintainer_profile_unavailable' }) });
  });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.evaluate(() => { if (typeof window.osiPublicReadInvalidate === 'function') window.osiPublicReadInvalidate(); window.osiV2SetMaintainerCapability(false); window.osiV2SetMaintainerCapability(true); });
  const host = page.locator('#osi-maintainer-profile');
  await expect(host.locator('[data-maintainer-read-failed]')).toBeVisible();
  await expect(host).not.toContainText('No maintainer profile is published yet.');
  await expect(host.locator('[data-maintainer-edit]')).toHaveCount(0);
  await expect(host.getByRole('button', { name: 'Try again' })).toBeVisible();
  const unexpected = page.__issue26Errors.filter((entry) => !(
    /^http: 503 .*\/functions\/v1\/osi-v2-analyst$/.test(entry)
    || /^console error: Failed to load resource: the server responded with a status of 503 /.test(entry)
  ));
  expect(unexpected).toEqual([]);
});

// The SAS badge inside the open profile drawer leads to About. The modal
// drawer closes first, so focus and the verifier are not left behind it.
test('the SAS badge in a profile drawer closes the drawer before opening About', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  const badge = page.locator('#ap-modal-body [data-sas-badge="verified"]');
  await expect(badge).toBeVisible();
  await badge.click();
  await expect(page.locator('#ap-modal')).not.toHaveClass(/\bopen\b/);
  await expect(page.locator('#sas-verifier-wallet')).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
  expectCleanRuntime(page);
});

// A wallet change, a disconnect or a session expiry must not leave the
// previous wallet's private rows on screen. The private list gives way to its
// lock state.
test('a session clear replaces private My Cases and My Challenges rows with the lock', async ({ page }) => {
  await ready(page, { role: 'legacy' });
  await page.evaluate(() => window.osiV2OpenMyCases());
  await expect(page.locator('#field-cases .osi-v2-row')).toHaveCount(1);
  await page.evaluate(() => window.osiV2ClearReadSession('wallet_changed'));
  await expect(page.locator('#field-cases .osi-v2-row')).toHaveCount(0);
  await expect(page.locator('#field-cases [data-workspace-lock="mine"]')).toBeVisible();
  await page.evaluate(() => window.osiV2OpenMyChallenges());
  await expect(page.locator('#field-cases .osi-review-lanes')).toBeVisible();
  await page.evaluate(() => window.osiV2ClearReadSession('explicit_logout'));
  await expect(page.locator('#field-cases .osi-review-lanes')).toHaveCount(0);
  await expect(page.locator('#field-cases')).not.toContainText(PRIVATE_SENTINEL);
  await expect(page.locator('#field-cases [data-workspace-lock="challenges"]')).toBeVisible();
  expectCleanRuntime(page);
});

// The amount the dialog sends is the amount it shows. A cleared custom field
// falls back to the selected preset, a decimal comma is a decimal point, and a
// leading-zero amount is refused inline with the dialog still open.
test('the SOL amount dialog sends exactly the amount on screen', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  const ask = () => page.evaluate((wallet) => {
    window.__amount = undefined;
    window.osiAskSolAmount({ address: wallet, label: 'published analyst', amount: 0.1, title: 'Voluntary support' })
      .then((value) => { window.__amount = value; });
  }, OTHER);
  const custom = page.locator('#sol-ask-custom');
  const go = page.locator('#sol-ask-go');

  await ask();
  await custom.fill('7');
  await custom.fill('');
  await expect(page.locator('.sol-ask-amt.active')).toHaveAttribute('data-sol', '0.1');
  await go.click();
  await expect.poll(() => page.evaluate(() => window.__amount)).toBe('0.1');

  await ask();
  await custom.fill('1,5');
  await expect(custom).toHaveValue('1,5');
  await go.click();
  await expect.poll(() => page.evaluate(() => window.__amount)).toBe('1.5');

  await ask();
  await custom.fill('05');
  await go.click();
  await expect(page.locator('#sol-ask-err')).toBeVisible();
  await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
  expect(await page.evaluate(() => window.__amount)).toBeUndefined();
  await page.keyboard.press('Escape');
  expectCleanRuntime(page);
});

// Only a confirmed transfer is listed as verified. Failed or unconfirmed
// attempts get their own heading and a neutral transaction link.
test('Rewards & Support lists unconfirmed payment attempts apart from verified transfers', async ({ page }) => {
  await ready(page);
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'get_public_case' || body.public_ref !== CASE_REF) return route.fallback();
    const reward = { ...richCase.money.reward, payments: [
      ...richCase.money.reward.payments,
      { amount_lamports: '2000000000', state: 'failed', confirmed_at: null, solscan_url: `https://solscan.io/tx/${TX}` },
      { amount_lamports: '500000000', state: 'submitted', confirmed_at: null, solscan_url: null },
    ] };
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, case: { ...richCase, money: { ...richCase.money, reward } } }) });
  });
  await page.evaluate((ref) => window.osiV2OpenCase(ref), CASE_REF);
  await page.locator('#osi-case-tabs [data-tab="reward"]').click();
  const content = page.locator('#osi-case-content');
  const verified = content.locator('h4', { hasText: 'Verified transfers' }).locator('xpath=following-sibling::ol[1]');
  await expect(verified.locator('li')).toHaveCount(2);
  await expect(verified).not.toContainText('Failed');
  const attempts = content.locator('[data-payment-attempts]');
  await expect(attempts.locator('li')).toHaveCount(2);
  await expect(attempts).toContainText('Failed');
  await expect(attempts).not.toContainText('Verify on Solscan');
  await expect(attempts.getByRole('link', { name: 'View transaction on Solscan' })).toHaveCount(1);
  expectCleanRuntime(page);
});

// An https link may contain a comma, so links are split on new lines only, and
// the line an error names is the line the person sees, blank lines included.
test('Case intake keeps a link with a comma whole and names the real line of a bad link', async ({ page }) => {
  await ready(page, { role: 'verified_analyst', lifecycle: true });
  await page.evaluate((tx) => { window.castOnchainVote = async () => tx; }, TX);
  await openPlatformItem(page, 'Open a Case');
  await page.locator('#v2-case-title').fill('Evidence line fixture');
  await page.locator('#v2-case-summary').fill('A neutral public-safe Case summary with enough detail for review.');
  await page.locator('#v2-case-urls').fill('https://example.org/report?ids=1,2\n\nnot-a-link');
  await page.locator('#v2-case-confirm').check();
  await page.locator('#v2-case-submit').click();
  await expect(page.locator('#v2-case-urls-error')).toHaveText('Line 3 is not a public https:// link.');
  // The server refuses a link with a space inside, so the form names its line.
  await page.locator('#v2-case-urls').fill('https://example.org/a\nhttps://example.org/my file.pdf');
  await page.locator('#v2-case-submit').click();
  await expect(page.locator('#v2-case-urls-error')).toHaveText('Line 2 is not a public https:// link.');
  // Two links pasted on one line with a comma are two links.
  let prepared = null;
  await page.route('**/functions/v1/osi-v2-case-write', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'prepare_case') prepared = body;
    return route.fallback();
  });
  await page.locator('#v2-case-urls').fill('https://example.org/report?ids=1,2, https://example.org/second');
  await page.locator('#v2-case-submit').click();
  await expectFixtureOperation(page, 'osi-v2-case-write', 'commit_case');
  const refs = JSON.stringify(prepared || {});
  expect(refs).not.toContain('"ref":"2"');
  expect(refs).toContain('"https://example.org/report?ids=1,2"');
  expect(refs).toContain('"https://example.org/second"');
  expectCleanRuntime(page);
});

// A malformed #case/ link opens the drawer's "not a valid public reference"
// state instead of landing silently on Home.
test('a malformed Case link says the reference is not valid', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => { window.location.hash = '#case/OSI-12'; });
  await expect(page.locator('#osi-case-drawer')).toBeVisible();
  await expect(page.locator('#osi-case-content')).toContainText('That Case reference is not a valid public reference.');
  await expect(page.locator('#osi-case-content').getByRole('button', { name: 'Browse public Cases' })).toBeVisible();
  // A copied link with an encoded trailing space still opens the Case.
  await page.evaluate(() => window.osiV2CloseCase());
  await page.evaluate((ref) => { window.location.hash = `#case/${ref}%20`; }, CASE_REF);
  await expect(page.locator('#osi-case-ref')).toHaveText(CASE_REF);
  await expect(page.locator('#osi-case-content')).not.toContainText('not a valid public reference');
  expectCleanRuntime(page);
});

// Every failed unlock keeps a way forward, and "wallet_not_connected" reads
// as a sentence.
test('a failed private unlock keeps a retry and a plain message', async ({ page }) => {
  await ready(page, { role: 'legacy' });
  await page.evaluate(() => {
    window.osiV2ReadSession = async () => { throw new Error('wallet_not_connected'); };
  });
  await page.evaluate(() => window.osiV2OpenMyCases({ authorize: true }));
  await expect(page.locator('#field-cases')).toContainText('Connect Phantom first.');
  await expect(page.locator('#field-cases').getByRole('button', { name: 'Try again' })).toBeVisible();
  await page.evaluate(() => window.osiV2OpenMyChallenges({ authorize: true }));
  await expect(page.locator('#field-cases').getByRole('button', { name: 'Try again' })).toBeVisible();
  expectCleanRuntime(page);
});

// A language switch redraws the Field Office empty state and My Challenges in
// the new language.
test('a language switch redraws the Field Office empty state and My Challenges', async ({ page }) => {
  await ready(page, { role: 'legacy' });
  await page.evaluate(() => window.osiNavigate('field'));
  await page.locator('#fo-search').fill('zzzz-no-match');
  await expect(page.locator('#field-cases')).toContainText('No Cases match this view');
  // The sentence carries a count, which only a redraw can translate.
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(page.locator('#field-cases')).toContainText(/Burada (bir|\d+) Vaka var/);
  await page.evaluate(() => window.osiSetLanguage('en'));
  await expect(page.locator('#field-cases')).toContainText(/Cases? (is|are) available here/);
  await page.evaluate(() => window.osiV2OpenMyChallenges());
  await expect(page.locator('#field-cases .osi-my-challenge').first()).toContainText('State');
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(page.locator('#field-cases .osi-my-challenge').first()).toContainText('Durum');
  await page.evaluate(() => window.osiSetLanguage('en'));
  expectCleanRuntime(page);
});

// A stage link from My Cases must not draw the private list's rows and counts
// under the public registry heading while the public read is in flight.
test('a stage link from My Cases waits for the public list instead of drawing private rows', async ({ page }) => {
  await ready(page, { role: 'legacy' });
  await page.evaluate(() => window.osiV2OpenMyCases());
  await expect(page.locator(`#field-cases [data-case-ref="${PRIVATE_REF}"]`)).toBeVisible();
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'list_public_cases') await new Promise((resolve) => setTimeout(resolve, 1500));
    return route.fallback();
  });
  await page.evaluate(() => { if (typeof window.osiPublicReadInvalidate === 'function') window.osiPublicReadInvalidate(); window.osiNavigateFieldStage('resolution_selection'); });
  await page.waitForTimeout(300);
  await expect(page.locator(`#field-cases [data-case-ref="${PRIVATE_REF}"]`)).toHaveCount(0);
  await expect(page.locator('#field-cases')).not.toContainText('No Cases match this view');
  await expect(page.locator('.fo-rail [data-fo-nav="resolutions"]')).toHaveClass(/active/);
  expectCleanRuntime(page);
});

// Back from a Case returns to the same page of the public list, so the row the
// Case was opened from is still there and takes focus again.
test('Back from a Case keeps the public list page and returns focus to the row', async ({ page }) => {
  await ready(page);
  const many = Array.from({ length: 15 }, (_, index) => ({
    ...richCase, public_ref: `OSI-PG${String(index).padStart(10, '0')}`, title: `Paged Case ${index}`,
    created_at: new Date(Date.UTC(2026, 8, 1 + index)).toISOString(), governance: {}, reports: [], proof_log: [],
  }));
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'list_public_cases') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, cases: many }) });
    if (body.op === 'get_public_case') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, case: many.find((item) => item.public_ref === body.public_ref) || many[0] }) });
    return route.fallback();
  });
  await page.evaluate(() => { if (typeof window.osiPublicReadInvalidate === 'function') window.osiPublicReadInvalidate(); window.osiNavigate('field'); });
  await page.locator('#fo-pnav [data-page="next"]').click();
  await expect(page.locator('#fo-pnav .fo-pg-state')).toHaveText('Page 2 of 2');
  const row = page.locator('#field-cases .osi-v2-row').first();
  const ref = await row.getAttribute('data-case-ref');
  await row.click();
  await expect(page.locator('#osi-case-ref')).toHaveText(ref);
  await page.goBack();
  await expect(page.locator('#osi-case-drawer')).toBeHidden();
  await expect(page.locator('#fo-pnav .fo-pg-state')).toHaveText('Page 2 of 2');
  await expect(page.locator(`#field-cases .osi-v2-row[data-case-ref="${ref}"]`)).toBeFocused();
  expectCleanRuntime(page);
});

// Without a wallet the wallet button is a plain Connect button: ArrowDown does
// not open the connected-wallet menu and no menu is announced. With a wallet,
// tabbing out of the open menu closes it.
test('the wallet menu opens only for a connected wallet and closes when focus leaves it', async ({ page }) => {
  await ready(page, { role: 'anonymous' });
  const button = page.locator('#walletBtn');
  await expect(button).not.toHaveAttribute('aria-haspopup', 'menu');
  await button.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#wbMenu')).not.toHaveClass(/\bopen\b/);
  expectCleanRuntime(page);
});

test('a connected wallet menu closes when keyboard focus tabs out of it', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  const button = page.locator('#walletBtn');
  await expect(button).toHaveAttribute('aria-haspopup', 'menu');
  await button.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#wbMenu')).toHaveClass(/\bopen\b/);
  for (let index = 0; index < 12; index++) {
    await page.keyboard.press('Tab');
    if (!(await page.evaluate(() => document.querySelector('.wb-wrap').contains(document.activeElement)))) break;
  }
  await expect(page.locator('#wbMenu')).not.toHaveClass(/\bopen\b/);
  expectCleanRuntime(page);
});

// The mobile drawer lists its links in the order keyboard focus takes.
test('the mobile navigation drawer shows its links in focus order', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page);
  await page.locator('#mobile-nav-toggle').click();
  const tops = await page.evaluate(() => Array.from(document.querySelectorAll('#global-nav > .osi-nav-link, #global-nav > .osi-platform-wrap'))
    .filter((node) => node.getClientRects().length).map((node) => Math.round(node.getBoundingClientRect().top)));
  expect(tops.length).toBeGreaterThan(4);
  for (let index = 1; index < tops.length; index++) expect(tops[index]).toBeGreaterThan(tops[index - 1]);
  // The brief's primary order, with the Platform catalogue last.
  const labels = await page.evaluate(() => Array.from(document.querySelectorAll('#global-nav > .osi-nav-link, #global-nav > .osi-platform-wrap > .osi-platform-trigger'))
    .filter((node) => node.getClientRects().length).map((node) => node.firstChild.textContent.trim()));
  expect(labels).toEqual(['Home', 'Field Office', 'The Wire', 'Public Records', 'Analyst Network', 'Proof Log', 'About', 'Platform']);
  // Desktop keeps its four entries.
  await page.locator('#mobile-nav-toggle').click();
  await page.setViewportSize({ width: 1280, height: 720 });
  const desktop = await page.evaluate(() => Array.from(document.querySelectorAll('#global-nav > .osi-nav-link, #global-nav > .osi-platform-wrap > .osi-platform-trigger'))
    .filter((node) => node.getClientRects().length).map((node) => node.firstChild.textContent.trim()));
  expect(desktop).toEqual(['Home', 'Platform', 'Analyst Network', 'About']);
  expectCleanRuntime(page);
});

// A final empty or unavailable Home list does not keep a spinning loader.
test('a finished Home list shows no spinning loader', async ({ page }) => {
  await ready(page, { role: 'anonymous', publicFailure: true });
  const list = page.locator('#home-public-records');
  await expect(list).toHaveAttribute('aria-busy', 'false');
  await expect(list).toContainText('Private or cached data is never used as a fallback.');
  const spinning = await list.locator('.osi-list-loading > span').first().evaluate((node) => getComputedStyle(node, '::after').animationName);
  expect(spinning === 'none' || spinning === '').toBe(true);
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(list).toContainText('Gizli veya önbelleğe alınmış veri asla yedek olarak kullanılmaz.');
  await page.evaluate(() => window.osiSetLanguage('en'));
});

// Text composed with t() is drawn again on a language switch, and the
// remaining fixed strings have Turkish entries.
test('Case header chips, counters, Wire note and landmarks follow the language', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(page.locator('#fo-pnav')).toHaveAttribute('aria-label', 'Vaka sayfaları');
  await expect(page.locator('#lb-pnav')).toHaveAttribute('aria-label', 'Analist listesi sayfaları');
  await expect(page.locator('svg text', { hasText: 'CÜZDAN' }).first()).toHaveCount(1);
  await page.evaluate((ref) => window.osiV2OpenCase(ref), CASE_REF);
  await expect(page.locator('#osi-case-state')).not.toContainText('Public');
  const turkishHeader = await page.locator('#osi-case-state').innerText();
  await page.evaluate(() => window.osiSetLanguage('en'));
  await expect(page.locator('#osi-case-state')).not.toHaveText(turkishHeader);
  await page.evaluate(() => window.osiV2CloseCase());
  await openPlatformItem(page, 'Open a Case');
  await page.locator('#v2-case-summary').fill('Twelve chars');
  const counter = page.locator('[data-osi-counter-for="v2-case-summary"]');
  await expect(counter).toContainText('of 10,000 characters');
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(counter).not.toContainText('characters');
  await expect(page.locator('#field-form')).toContainText("Yalnızca analist onayı ve onaylanmış kamusal açılış Memo'sundan sonra görünür.");
  await page.evaluate(() => window.osiSetLanguage('en'));
  expectCleanRuntime(page);
});

// The Report review reason code follows the decision while it holds a
// default, so a Reject is never signed with the Approve reason. Disabled
// publish controls state their prerequisite as a sentence, not a code.
test('Report review reasons follow the decision and blocked publish controls explain themselves', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  const current = reportFixture.versions[2];
  await page.route('**/functions/v1/osi-v2-report-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'list_review_queue') return route.fallback();
    const version = { ...current, lifecycle_state: 'in_review', reviews: [], publication_capability: {
      standard_publication_reason_code: 'analyst_quorum_not_ready', maintainer_bootstrap_reason_code: 'bootstrap_support_not_met',
    } };
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      ok: true, can_cast_analyst_review: true, can_publish_via_maintainer_bootstrap: false,
      reports: [{ ...reportFixture, access: 'maintainer', can_cast_analyst_review: true, can_publish_via_maintainer_bootstrap: false, versions: [version] }],
    }) });
  });
  await page.evaluate(() => window.osiV2OpenReportQueue());
  const card = page.locator(`[data-report-version-ref="${current.version_ref}"]`);
  const reason = page.locator(`#osi-review-reason-${current.version_ref}`);
  await expect(reason).toHaveValue('evidence_reviewed');
  await page.locator(`#osi-review-decision-${current.version_ref}`).selectOption('reject');
  await expect(reason).toHaveValue('evidence_insufficient');
  await reason.fill('custom_reason');
  await page.locator(`#osi-review-decision-${current.version_ref}`).selectOption('abstain');
  await expect(reason).toHaveValue('custom_reason');
  await expect(card).not.toContainText('bootstrap_support_not_met');
  await expect(card).toContainText('The independent analyst support that bootstrap publication requires is not met yet.');
  const publish = card.locator('.osi-report-publish').first();
  await expect(publish).toBeDisabled();
  expect(await publish.getAttribute('title')).toBe('The analyst quorum for this exact version is not reached yet.');
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await page.evaluate(() => window.osiV2OpenReportQueue());
  await expect(page.locator('#field-cases')).toContainText('Tam sürüm');
  await page.evaluate(() => window.osiSetLanguage('en'));
  expectCleanRuntime(page);
});

test('Wire evidence keeps comma URLs whole and names the evidence a server rejects', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  let prepared = null;
  await page.route('**/functions/v1/osi-v2-wire', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'prepare_wire') {
      prepared = body;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'evidence URL is invalid' }) });
    }
    if (body.op === 'list_my_wire_reports') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'read_session_expired' }) });
    return route.fallback();
  });
  await page.evaluate(() => window.osiV2OpenWireForm());
  await page.locator('#osi-wire-title').fill('Comma evidence Wire fixture');
  await page.locator('#osi-wire-summary').fill('A public-safe standalone finding prepared for independent review and exact publication.');
  await page.locator('#osi-wire-analysis').fill('The detailed fixture analysis follows transaction order, competing explanations, and reproducible evidence limitations.');
  await page.locator('#osi-wire-urls').evaluate((node) => { node.value = 'https://example.org/report?ids=1,2,3, https://example.org/second,\nhttps://example.org/third?from=https://a.org,https://b.org'; });
  await page.locator('#osi-wire-transactions').evaluate((node, tx) => { node.value = `${tx}, ${tx.slice(0, -1)}2`; }, TX);
  await page.locator('#osi-wire-safety').check();
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await page.locator('#osi-wire-submit').click();
  await expect.poll(() => prepared && prepared.wire && prepared.wire.evidence.length).toBe(5);
  const urls = prepared.wire.evidence.filter((item) => item.kind === 'url').map((item) => item.ref);
  expect(urls).toEqual(['https://example.org/report?ids=1,2,3', 'https://example.org/second', 'https://example.org/third?from=https://a.org,https://b.org']);
  expect(prepared.wire.evidence.filter((item) => item.kind === 'onchain_tx')).toHaveLength(2);
  await expect(page.locator('#osi-wire-form-status')).toHaveText('Kanıt bağlantılarından biri kamuya açık bir https:// adresi değil.');
  await page.evaluate(() => window.osiV2CloseWireForm && window.osiV2CloseWireForm());
  await page.evaluate(() => window.osiV2OpenMyWireReports());
  await expect(page.locator('#wire-cases')).toContainText('Özel çalışma oturumunuzun süresi gerçekten doldu');
  await page.evaluate(() => window.osiSetLanguage('en'));
  expectCleanRuntime(page);
});

test('Proof Log marks a partial source, pages with focus, and speaks Turkish when filters empty', async ({ page }) => {
  await ready(page, { role: 'anonymous', caseReadFailureOnly: true });
  const events = Array.from({ length: 12 }, (_, index) => ({
    event_type: 'WIRE_REPORT_REVIEW_CAST', label: 'Wallet-signed and server-verified', proof_type: 'wallet_signed_server_verified',
    actor_wallet: WALLET, actor_role: 'analyst', decision: index === 0 ? 'revise' : 'approve', weight: 1, occurred_at: iso(-1 - index / 100),
  }));
  await page.route('**/functions/v1/osi-v2-wire', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'list_public_wire_reports') return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, public_projection: true, reports: [{ ...publicWireListItem, proof_log: events }] }) });
  });
  await page.evaluate(() => window.osiPublicReadInvalidate());
  await page.evaluate(() => window.osiNavigate('prooflog'));
  await expect(page.locator('#pl-body .pl-strip')).toContainText('Some proof sources are unavailable');
  expect(await page.evaluate(() => window.__plSourceState)).toBe('partial');
  await expect(page.locator('#pl-health')).not.toContainText('Live proof source connected');
  await expect(page.locator('#pl-dash')).toContainText('Incomplete: a proof source is unavailable');
  await expect(page.locator('#pl-fils [data-f="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#pl-pnav [aria-current="page"]')).toHaveText('1');
  await page.locator('#pl-pnav button', { hasText: /^2$/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pl-count')).toBeFocused();
  await expect(page.locator('#pl-pnav [aria-current="page"]')).toHaveText('2');
  await page.locator('#pl-fils [data-f="challenge"]').click();
  await expect(page.locator('#pl-fils [data-f="challenge"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#pl-fils [data-f="all"]')).toHaveAttribute('aria-pressed', 'false');
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(page.locator('#pl-body .pl-empty')).toContainText('Eşleşen kanıt olayı bulunamadı.');
  await expect(page.locator('#pl-body .pl-empty')).toContainText('Başka bir filtre veya arama terimi deneyin.');
  await page.locator('#pl-search').fill('no-such-reference');
  const clear = page.locator('#pl-body .pl-empty button');
  await expect(clear).toHaveText('Filtreleri temizle');
  await clear.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pl-search')).toBeFocused();
  await expect(page.locator('#pl-search')).toHaveValue('');
  await expect(page.locator('#pl-fils [data-f="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#pl-body .pl-empty')).toHaveCount(0);
  await expect(page.locator('#pl-body')).toContainText('Karar: revizyon');
  await page.locator('#pl-body .plc-copy').first().click();
  await expect(page.locator('#stw-toast')).toContainText('Cüzdan kopyalandı.');
  await page.evaluate(() => window.osiSetLanguage('en'));
  // On a phone only the Retry button wraps; the status dot stays beside its text.
  await page.setViewportSize({ width: 360, height: 780 });
  const strip = await page.locator('#pl-body .pl-strip').evaluate((node) => {
    const dot = node.querySelector('.pl-strip-dot').getBoundingClientRect();
    const text = node.querySelector('.pl-strip-t').getBoundingClientRect();
    return { dot: dot.top + dot.height / 2, top: text.top, bottom: text.bottom };
  });
  expect(strip.dot).toBeGreaterThanOrEqual(strip.top);
  expect(strip.dot).toBeLessThanOrEqual(strip.bottom);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator('#pl-body .pl-strip-retry').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pl-body')).toBeFocused();
  expectCleanRuntime(page);
});

test('Wire counts each report once, retries keep focus, and long titles stay readable on phones', async ({ page }) => {
  await ready(page, { role: 'anonymous', caseReadFailureOnly: true });
  let wireDown = true;
  const longTitle = 'Treasury movement pattern: consolidation of drained funds through intermediary wallets before bridge exits and exchange deposits over 6 days';
  let detailTitle = longTitle;
  const earlier = { ...publicWireListItem, version_public_ref: 'OSI-WV-A1B2C3D4E5F60001', version_no: 1, is_current_published: false, published_at: iso(-4) };
  const other = { ...publicWireListItem, wire_report_public_ref: 'OSI-WR-C1C2C3D4E5F6', version_public_ref: 'OSI-WV-C1C2C3D4E5F60718', title: 'Second Wire fixture' };
  await page.route('**/functions/v1/osi-v2-wire', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'list_public_wire_reports') {
      if (wireDown) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'read_failed' }) });
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, public_projection: true, reports: [publicWireListItem, earlier, other] }) });
    }
    if (body.op === 'get_public_wire_report') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, public_projection: true, report: { ...publicWireDetail, title: detailTitle } }) });
    return route.fallback();
  });
  await page.evaluate(() => window.osiPublicReadInvalidate());
  await page.evaluate(() => window.osiNavigate('wire'));
  const retry = page.locator('#wire-cases .wire-retry');
  await expect(retry).toBeVisible();
  wireDown = false;
  await page.evaluate(() => window.osiPublicReadInvalidate());
  await retry.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#wire-cases')).toBeFocused();
  await expect(page.locator('#wire-stats')).toContainText('2 published Wire Reports, 1 earlier version');

  await page.evaluate(() => window.osiNavigate('records'));
  const recordsRetry = page.locator('#case-records .cr-source-warning button');
  await expect(recordsRetry).toBeVisible();
  await recordsRetry.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#case-records')).toBeFocused();

  await page.setViewportSize({ width: 360, height: 780 });
  await page.evaluate((ref) => window.osiV2OpenWireReport(ref), WIRE_VERSION_REF);
  await expect(page.locator('#osi-wire-detail-content .osi-wire-full-title')).toBeVisible();
  await expect(page.locator('#osi-wire-detail-content .osi-wire-full-title')).toHaveText(longTitle);
  // It reads as the title, not as a dim body paragraph.
  expect(await page.locator('#osi-wire-detail-content .osi-wire-full-title').evaluate((node) => getComputedStyle(node).fontWeight)).toBe('700');
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator('#osi-wire-detail-content .osi-wire-full-title')).toBeHidden();
  // The header clamps titles of about 20 characters and up on a phone, so a
  // 59-character title is repeated as well.
  detailTitle = 'Phishing drainer moved stolen funds through three exchanges';
  await page.keyboard.press('Escape');
  await expect(page.locator('#osi-wire-drawer')).toBeHidden();
  await page.evaluate(() => window.osiPublicReadInvalidate());
  await page.setViewportSize({ width: 320, height: 780 });
  await page.evaluate((ref) => window.osiV2OpenWireReport(ref), WIRE_VERSION_REF);
  await expect(page.locator('#osi-wire-detail-content .osi-wire-full-title')).toBeVisible();
  await expect(page.locator('#osi-wire-detail-content .osi-wire-full-title')).toHaveText(detailTitle);
  await page.setViewportSize({ width: 1280, height: 720 });
  expectCleanRuntime(page);
});

test('profile routes explain a missing analyst or maintainer instead of a raw code or silence', async ({ page }) => {
  await ready(page, { role: 'anonymous', noMaintainerProfile: true });
  await page.route('**/functions/v1/osi-v2-analyst', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'get_public_profile') return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'profile_not_found' }) });
  });
  await page.evaluate(() => { window.osiPublicReadInvalidate(); window.location.hash = 'maintainer'; });
  await expect(page.locator('#ap-modal')).toHaveClass(/\bopen\b/);
  await expect(page.locator('#ap-modal-body')).toContainText('Maintainer profile unavailable');
  await expect(page.locator('#ap-modal-body')).toContainText('No maintainer profile is published yet.');
  // A language switch redraws the maintainer message, not an analyst one.
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await page.waitForTimeout(800);
  await expect(page.locator('#ap-modal-body')).toContainText('Sürdürücü profili kullanılamıyor');
  await expect(page.locator('#ap-modal-body')).not.toContainText('Analist profili kullanılamıyor');
  await page.evaluate(() => window.osiSetLanguage('en'));
  await page.waitForTimeout(800);
  await expect(page.locator('#ap-modal-body')).toContainText('Maintainer profile unavailable');
  await expect(page.locator('#ap-modal-body')).not.toContainText('Analyst profile unavailable');
  await page.evaluate(() => window.closeAnalystProfile());
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await page.evaluate(() => { window.location.hash = 'analyst/nobody_here'; });
  await expect(page.locator('#ap-modal-body')).toContainText('Bu kullanıcı adını kullanan herkese açık bir analist profili yok.');
  await expect(page.locator('#ap-modal-body')).not.toContainText('profile not found');
  await page.evaluate(() => window.osiSetLanguage('en'));
  expectCleanRuntime(page);
});

test('the maintainer editor keeps focus, speaks Turkish and goes away when a gate drops', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  const host = page.locator('#osi-maintainer-profile');
  const edit = host.locator('[data-maintainer-edit]');
  await expect(edit).toBeVisible();
  await edit.click();
  await expect(host.locator('[data-mp-name]')).toBeFocused();
  await host.locator('[data-mp-cancel]').click();
  await expect(edit).toBeFocused();
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(edit).toHaveText('Sürdürücü profilini düzenle');
  await page.evaluate(() => window.osiSetLanguage('en'));
  await page.evaluate(() => window.setMaintainerServerGate(false, 'signed_out'));
  await expect(host.locator('[data-maintainer-edit]')).toHaveCount(0);
  expectCleanRuntime(page);
});

test('the Operations application queue reads in Turkish with named reasons and expertise', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  await page.evaluate(() => window.admOpen());
  await expect(page.locator('#admPanel')).toBeVisible();
  await page.getByRole('button', { name: 'Refresh queue' }).click();
  const application = page.locator(`[data-application-id="${APPLICATION_ID}"]`);
  await expect(application).toBeVisible();
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(application.locator('[data-analyst-reason] option').first()).toHaveText('Deneme süreci asgari koşullarını karşılıyor');
  await expect(application.locator('header p')).toContainText('sürüm 1');
  await expect(application).not.toContainText('Onchain Tracing');
  await page.evaluate(() => window.osiSetLanguage('en'));
  expectCleanRuntime(page);
});

test('an active analyst is sent to My Profile instead of a new application form', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await expect(page.locator('#lb-body')).toContainText('Verified analyst role fixture');
  await page.evaluate(() => window.apxOpen());
  await expect(page.locator('#stw-toast')).toContainText('Your wallet already has an active analyst profile. Open My Profile instead.');
  await expect(page.locator('#apx-modal')).not.toHaveClass(/\bopen\b/);
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'prepare_application')).toBe(0);
  expectCleanRuntime(page);
});

test('the public SAS verifier names every server reason and source in plain words', async ({ page }) => {
  await ready(page, { role: 'anonymous' });
  await page.route('**/functions/v1/osi-v2-proof', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.mode !== 'sas_verify') return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, wallet: body.wallet, valid: false, state: 'invalid', reason: 'credential_mismatch', source: 'config', checked_at: null }) });
  });
  await page.evaluate(() => window.osiNavigate('methodology'));
  await page.locator('#sas-verifier-wallet').fill(OTHER);
  await page.locator('#sas-verifier-form').getByRole('button', { name: 'Verify wallet' }).click();
  await expect(page.locator('#sas-verifier-result')).toContainText('The attestation names a different credential');
  await expect(page.locator('#sas-verifier-result')).toContainText('OSI configuration, no Solana read');
  await expect(page.locator('#sas-verifier-result')).not.toContainText('credential_mismatch');
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await page.locator('#sas-verifier-wallet').fill('');
  await page.locator('#sas-verifier-form button[type="submit"]').click();
  await expect(page.locator('#sas-verifier-status')).toHaveText('Kontrol etmek için bir Solana cüzdan adresi yapıştırın.');
  expect(await page.evaluate(() => window.identityWeightText(1.5))).toBe('1,50');
  await page.evaluate(() => window.osiSetLanguage('en'));
  expect(await page.evaluate(() => window.identityWeightText(1.5))).toBe('1.50');
  expectCleanRuntime(page);
});

test('a wallet change cancels an open transfer out loud, redraws profile support and forgets drafts', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate((wallet) => window.osiV2SaveDraft('case-intake:' + wallet, { 'v2-case-title': 'Unsent private title' }), WALLET);
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  const support = page.locator('#ap-modal-body section', { has: page.locator('#osi-profile-support-copy') });
  await expect(support.getByRole('button', { name: 'Pay with Phantom' })).toBeEnabled();
  await support.getByRole('button', { name: 'Pay with Phantom' }).click();
  await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
  await page.evaluate(({ other }) => window.__fixtureProvider.__emit('accountChanged', { toString: () => other }), { other: OTHER });
  await expect(page.locator('#sol-ask')).not.toHaveClass(/\bopen\b/);
  await expect(page.locator('#stw-toast')).toContainText('The connected wallet changed, so this transfer was cancelled. Nothing was sent.');
  await expect(support).toContainText('Self-support unavailable');
  await expect.poll(() => page.evaluate(() => Object.keys(sessionStorage).filter((key) => key.indexOf('osi_v2_draft_v1:') === 0).length)).toBe(0);
  await page.evaluate((wallet) => window.osiV2SupportAnalyst(wallet, 'phantom'), OTHER);
  await expect(page.locator('#stw-toast')).toContainText('The connected wallet is the recipient. Self-support is not allowed.');
  await expect(page.locator('#sol-ask')).not.toHaveClass(/\bopen\b/);
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);
  expectCleanRuntime(page);
});

// Drafts are keyed by the wallet that typed them. Restoring the same wallet
// after a reload keeps its drafts, a change of wallet forgets the other
// wallet's drafts, an expiry keeps them all and an explicit disconnect
// forgets them all.
test('a same-wallet restore keeps its drafts and a disconnect forgets them', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  const drafts = () => page.evaluate(() => Object.keys(sessionStorage).filter((key) => key.indexOf('osi_v2_draft_v1:') === 0).sort());
  const mine = 'osi_v2_draft_v1:case-intake:' + WALLET;
  await page.evaluate(({ me, other }) => {
    window.osiV2SaveDraft('case-intake:' + me, { 'v2-case-title': 'Unsent private title' });
    window.osiV2SaveDraft('case-intake:' + other, { 'v2-case-title': 'Another wallet title' });
  }, { me: WALLET, other: OTHER });
  await page.evaluate(() => window.osiV2ClearReadSession('wallet_mismatch'));
  await expect.poll(drafts).toEqual([mine]);
  await page.evaluate(() => window.osiV2ClearReadSession('expiry'));
  await page.waitForTimeout(100);
  expect(await drafts()).toEqual([mine]);
  await page.evaluate(() => window.osiV2ClearReadSession('explicit_logout'));
  await expect.poll(drafts).toEqual([]);
  expectCleanRuntime(page);
});

// The cancelled-transfer notice says what happened: private access changed
// or the wallet disconnected. It used to say "the connected wallet changed"
// for both.
test('a cancelled transfer says whether access changed or the wallet disconnected', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  const support = page.locator('#ap-modal-body section', { has: page.locator('#osi-profile-support-copy') });
  for (const [reason, message] of [
    ['auth_changed', 'Private access changed while the amount was open, so this transfer was cancelled. Nothing was sent. Start it again.'],
    ['explicit_logout', 'The wallet disconnected, so this transfer was cancelled. Nothing was sent.'],
  ]) {
    await support.getByRole('button', { name: 'Pay with Phantom' }).click();
    await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
    await page.evaluate((why) => window.osiV2ClearReadSession(why), reason);
    await expect(page.locator('#sol-ask')).not.toHaveClass(/\bopen\b/);
    await expect(page.locator('#stw-toast')).toContainText(message);
    await expect(page.locator('#stw-toast')).not.toContainText('The connected wallet changed');
  }
  expect(fixtureOperationCount(page, 'osi-v2-payment', 'prepare_payment')).toBe(0);
  expectCleanRuntime(page);
});

// A task's current vote reads in its own lane's words. A Report reject or a
// challenge merit reject is not the Case-opening "Reject normal investigation".
test('review tasks name the current vote in the words of their own lane', async ({ page }) => {
  await ready(page, { role: 'verified_analyst' });
  const me = ROLE_WALLETS.verified_analyst;
  const challenge = richCase.governance.challenges[0];
  const current = reportFixture.versions[2];
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'list_reviewable_cases') return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      ok: true, actor_role: 'analyst', cases: [richCase],
      review_tasks: {
        initial_open: [], report_publication: [], resolution_selection: [], challenge_admissibility: [],
        seal_reviews: [{ lane: 'seal_reviews', case_ref: CASE_REF, exact_target: 'OSI-RES-A1B2C3D4E5F60718', deadline: iso(6), conflict: false, current_vote: 'select', weight_snapshot: 1.5, next_action: 'Review process seal' }],
        challenge_adjudication: [{ lane: 'challenge_adjudication', case_ref: CASE_REF, exact_target: challenge.public_ref, deadline: iso(4), conflict: false, current_vote: 'reject', weight_snapshot: 1.5, next_action: 'Review challenge merits' }],
      },
    }) });
  });
  await page.route('**/functions/v1/osi-v2-report-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'list_review_queue') return route.fallback();
    const version = { ...current, lifecycle_state: 'in_review', can_cast_analyst_review: true, reviews: [{
      reviewer_wallet: me, decision: 'reject', reason_code: 'evidence_insufficient', weight: 1.5, is_active: true,
      created_at: current.submitted_at, proof_label: 'Wallet-signed and server-verified',
    }] };
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      ok: true, can_cast_analyst_review: true, can_publish_via_maintainer_bootstrap: false,
      reports: [{ ...reportFixture, access: 'analyst', can_cast_analyst_review: true, versions: [version] }],
    }) });
  });
  await page.evaluate(() => window.osiV2OpenReviewQueue());
  const adjudication = page.locator('#field-cases .osi-review-task[data-review-lane="challenge_adjudication"]');
  const report = page.locator('#field-cases .osi-review-task[data-review-kind="report"]').first();
  await expect(adjudication).toContainText('Reject challenge, keep the selected Report');
  // A seal review is signed as 'select' but approves the process seal.
  const seal = page.locator('#field-cases .osi-review-task[data-review-lane="seal_reviews"]');
  await expect(seal).toContainText('Approve the process seal');
  await expect(seal).not.toContainText('Select as primary');
  await expect(report).toContainText('Reject');
  for (const task of [adjudication, report]) await expect(task).not.toContainText('Reject normal investigation');
  expectCleanRuntime(page);
});

// A language switch over a failed list keeps the failure and its Retry, and
// a failed public read never leaves private My Cases rows in memory for a
// filter to draw under the public heading.
test('a failed public list stays failed across a language switch and drops private rows', async ({ page }) => {
  await ready(page, { role: 'legacy' });
  await page.evaluate(() => window.osiNavigate('field'));
  await expect(page.locator('#field-cases .osi-v2-row').first()).toBeVisible();
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'list_public_cases') return route.fallback();
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'read_failed' }) });
  });
  const list = page.locator('#field-cases');
  await page.evaluate(() => window.osiPublicReadInvalidate());
  await page.locator('.fo-rail [data-fo-nav="cases"]').click();
  await expect(list).toContainText('Public registry unavailable');
  await page.evaluate(() => window.osiSetLanguage('tr'));
  await expect(list).toContainText('Kamusal kayda ulaşılamıyor');
  await expect(list.locator('.osi-v2-row')).toHaveCount(0);
  await expect(list.locator('[data-registry-retry]')).toBeVisible();
  await page.evaluate(() => window.osiSetLanguage('en'));
  await expect(list.locator('.osi-v2-row')).toHaveCount(0);

  await page.evaluate(() => window.osiV2OpenMyCases());
  await expect(list).toContainText('Private owner workspace');
  await page.locator('.fo-rail [data-fo-nav="cases"]').click();
  await expect(list).toContainText('Public registry unavailable');
  await page.evaluate(() => { window.fieldFilter('all'); window.fieldSort('newest'); window.fieldSearch(''); });
  await expect(list).not.toContainText('Private owner workspace');
  await expect(list).not.toContainText(PRIVATE_SENTINEL);
  // The failure and its Retry stay; no empty registry replaces them.
  await expect(list).toContainText('Public registry unavailable');
  await expect(list.locator('[data-registry-retry]')).toBeVisible();
  await expect(list).not.toContainText('No public Cases yet');
  expectCleanRuntime(page);
});

// A transient failure of the routine gate re-check keeps an open maintainer
// edit. Only a confirmed loss of identity takes the editor away, and a
// confirmed full gate brings it back.
test('a gate re-check that fails in transit keeps the open maintainer edit', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  await page.evaluate(() => window.osiNavigate('analysts'));
  const host = page.locator('#osi-maintainer-profile');
  await host.locator('[data-maintainer-edit]').click();
  const name = host.locator('[data-mp-name]');
  await name.fill('Unsaved maintainer name');
  await page.evaluate(() => window.setMaintainerServerGate(false, 'unavailable'));
  await page.waitForTimeout(300);
  await expect(name).toHaveValue('Unsaved maintainer name');
  await page.evaluate(() => window.setMaintainerServerGate(false, 'signed_out'));
  await expect(name).toHaveCount(0);
  await expect(host.locator('[data-maintainer-edit]')).toHaveCount(0);
  await page.evaluate(() => window.setMaintainerServerGate(true, 'full'));
  await expect(host.locator('[data-maintainer-edit]')).toBeVisible();
  expectCleanRuntime(page);
});

// A commit that meets an incomplete RPC answer is retried with the same
// transaction, so the maintainer never sends a second probation Memo.
test('probation activation retries an incomplete RPC answer with the same transaction', async ({ page }) => {
  await ready(page, { role: 'maintainer' });
  const me = ROLE_WALLETS.maintainer;
  const commits = [];
  await page.route('**/functions/v1/osi-v2-analyst', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'maintainer_queue') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, applications: [{
        ...candidateApplication,
        reviews: [{ reviewer_wallet: me, decision: 'approve', reason_code: 'meets_probationary_baseline', is_active: true, created_at: iso(-.1) }],
      }] }) });
    }
    if (body.op === 'commit_activation') {
      commits.push(body.tx_sig);
      if (commits.length === 1) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'rpc_invalid_response' }) });
    }
    return route.fallback();
  });
  await page.evaluate((tx) => { window.castOnchainVote = async () => tx; }, TX);
  await page.locator('#walletBtn').click();
  await page.locator('#maintainerAccessMenu').click();
  const activate = page.locator('#osi-analyst-ops [data-analyst-activate]');
  await expect(activate).toBeVisible();
  await activate.click();
  await expect(page.locator('#stw-toast')).toContainText('Analyst probation is Memo-anchored on Solana.', { timeout: 10_000 });
  expect(commits).toEqual([TX, TX]);
  expect(fixtureOperationCount(page, 'osi-v2-analyst', 'prepare_activation')).toBe(1);
  expectCleanRuntime(page);
});

// A session expiry leaves the amount dialog open, and a support transfer does
// not use the private read session, so the same wallet's transfer goes on
// instead of being dropped after the amount is confirmed.
test('a session expiry keeps an open support transfer for the same wallet', async ({ page }) => {
  await ready(page, { role: 'ordinary_wallet' });
  let wirePrepared = null;
  await page.route('**/functions/v1/osi-v2-payment', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op !== 'prepare_wire_support') return route.fallback();
    wirePrepared = body;
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'payment_writes_disabled' }) });
  });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  const support = page.locator('#ap-modal-body section', { has: page.locator('#osi-profile-support-copy') });
  await support.getByRole('button', { name: 'Pay with Phantom' }).click();
  await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
  await page.evaluate(() => window.osiV2ClearReadSession('expiry'));
  await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
  await page.locator('#sol-ask-go').click();
  await expectFixtureOperation(page, 'osi-v2-payment', 'prepare_payment');
  await expect(page.locator('#stw-toast')).not.toContainText('transfer was cancelled');

  await page.keyboard.press('Escape');
  await page.evaluate(() => window.closeAnalystProfile && window.closeAnalystProfile());
  await page.evaluate(({ ref, author }) => { window.osiV2SupportWireAuthor(ref, author); }, { ref: WIRE_VERSION_REF, author: OTHER });
  await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
  await page.evaluate(() => window.osiV2ClearReadSession('expiry'));
  await page.locator('#sol-ask-go').click();
  await expect.poll(() => wirePrepared && wirePrepared.wallet).toBe(WALLET);
  await expect(page.locator('#stw-toast')).not.toContainText('transfer was cancelled');
  expectCleanRuntime(page);
});

// While My Cases waits for its private read, a sort, filter or search never
// draws the public rows under the My Cases heading as the wallet's own.
test('a toolbar change while My Cases loads never shows public Cases as the wallet\'s own', async ({ page }) => {
  await ready(page, { role: 'legacy' });
  await page.evaluate(() => window.osiNavigate('field'));
  await expect(page.locator('#field-cases .osi-v2-row').first()).toBeVisible();
  await page.route('**/functions/v1/osi-v2-case-read', async (route) => {
    let body = {};
    try { body = route.request().postDataJSON() || {}; } catch (_) {}
    if (body.op === 'list_my_cases') await new Promise((resolve) => setTimeout(resolve, 1500));
    return route.fallback();
  });
  await page.evaluate(() => { window.osiV2OpenMyCases(); });
  await expect(page.locator('#fo-title')).toHaveText('My Cases');
  await page.evaluate(() => { window.fieldSort('oldest'); window.fieldFilter('all'); window.fieldSearch(''); });
  await expect(page.locator('#field-cases .osi-v2-row')).toHaveCount(0);
  await expect(page.locator('#field-cases .osi-v2-row')).toHaveCount(1);
  await expect(page.locator('#field-cases .osi-v2-row')).toContainText('Private owner workspace');
  expectCleanRuntime(page);
});

// A support transfer started with no wallet connected asks for the wallet and
// then goes on. Connecting starts a new private session, which used to end
// the transfer in silence.
test('a support transfer that connects the wallet goes on to the prepared transfer', async ({ page }) => {
  await ready(page, { role: 'anonymous' });
  await page.evaluate(() => { window.__fixtureAllowExplicitConnect = true; });
  await page.evaluate(() => window.osiNavigate('analysts'));
  await page.locator(`[data-analyst-wallet="${OTHER}"]`).click();
  const support = page.locator('#ap-modal-body section', { has: page.locator('#osi-profile-support-copy') });
  await support.getByRole('button', { name: 'Pay with Phantom' }).click();
  await expect(page.locator('#sol-ask')).toHaveClass(/\bopen\b/);
  await page.locator('#sol-ask-go').click();
  await expectFixtureOperation(page, 'osi-v2-payment', 'prepare_payment');
  expect(await page.evaluate(() => window.__fixtureProviderCounts().connect)).toBeGreaterThan(0);
  expectCleanRuntime(page);
});
