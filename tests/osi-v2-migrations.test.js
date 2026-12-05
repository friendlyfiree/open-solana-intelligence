// Dependency-free structural regression tests for the OSI V2 foundation SQL.
// Run: node tests/osi-v2-migrations.test.js

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const migrationDir = path.join(root, 'supabase', 'migrations');
const migrationFiles = fs.readdirSync(migrationDir)
  .filter((name) => name.endsWith('.sql'))
  .sort();

const expectedFiles = [
  '20260711092711_osi_v2_additive_schema.sql',
  '20260711092852_osi_v2_integrity_guards.sql',
  '20260711092856_osi_v2_default_deny.sql',
  '20260711182949_osi_v2_stage5_nonce_receipts.sql',
  '20260712002518_osi_v2_legacy_classification.sql',
  '20260712121301_osi_v2_legacy_materialization.sql',
  '20260713045903_osi_v2_case_lifecycle.sql',
  '20260713184533_osi_v2_analyst_activation.sql',
  '20260714044036_osi_v2_case_report_intake.sql',
  '20260714064501_osi_v2_report_review_publication.sql',
  '20260714082218_osi_v2_resolution_challenge_seal.sql',
  '20260715053828_osi_v2_native_sol_payments.sql',
  '20260715112621_osi_v2_shared_read_session.sql',
  '20260716063000_osi_v2_bootstrap_governance.sql',
  '20260716120000_osi_v2_sas_credential.sql',
  '20260718120000_osi_v2_wire_phase1.sql',
  '20260718130000_osi_v2_wire_phase2.sql',
  '20260718140000_osi_v2_ai_pack_phase1.sql',
  '20260725120000_osi_v2_sas_enforcement.sql',
  '20260725140000_osi_v2_service_role_execute_grants.sql',
  '20260726173000_osi_core_flow_validator_alignment.sql',
  '20260726185457_wire_proof_expiry_recovery.sql',
  '20260726200249_wire_empty_evidence_prepare_fix.sql',
  '20260727170000_osi_v1_legacy_policy_hardening.sql',
  '20260727173000_osi_v1_legacy_counter_readonly.sql',
  '20260728132011_osi_v2_payment_recovery_and_legacy_boundary.sql',
  '20260728153100_osi_v1_requests_exact_policy_boundary.sql',
  '20260728170000_osi_v2_solana_pay_and_maintainer_ai_pack.sql',
  '20260729134213_osi_v2_workflow_recovery_usability.sql',
  '20260801092744_report_publication_rpc_recovery.sql',
  '20260801120700_report_nullable_public_summary.sql',
  '20260802102728_osi_v2_report_rejection_transition.sql',
  '20260802180000_osi_v2_case_initial_rejection_appeal.sql',
  '20260805090000_osi_v2_maintainer_profile.sql',
  '20260807090000_osi_v2_case_report_visibility_publication.sql',
  '20260807154829_osi_v2_cold_start_weight_gate_calibration.sql',
  '20260808153040_remove_private_wire_fields_from_public_rpc.sql',
  '20260808163737_osi_v2_wallet_profiles.sql',
  '20260809195451_osi_v2_published_report_body_is_public.sql',
  '20260811065353_governance_bootstrap_challenge_controls.sql',
  '20260811084040_solana_pay_nonce_binding_guard.sql',
  '20260811090354_maintainer_voluntary_support.sql',
  '20261017090000_osi_v2_challenge_receipt_guard_fk_indexes.sql',
  '20261205090000_osi_v2_wallet_config_keys_server_only.sql',
];

const sqlByFile = Object.fromEntries(
  migrationFiles.map((name) => [
    name,
    fs.readFileSync(path.join(migrationDir, name), 'utf8'),
  ]),
);
const schema = sqlByFile[expectedFiles[0]] || '';
const integrity = sqlByFile[expectedFiles[1]] || '';
const deny = sqlByFile[expectedFiles[2]] || '';
const lifecycle = sqlByFile['20260713045903_osi_v2_case_lifecycle.sql'] || '';
const maintainerProfile = sqlByFile['20260805090000_osi_v2_maintainer_profile.sql'] || '';
const analystActivation = sqlByFile['20260713184533_osi_v2_analyst_activation.sql'] || '';
const reportIntake = sqlByFile['20260714044036_osi_v2_case_report_intake.sql'] || '';
const resolutionLifecycle = sqlByFile['20260714082218_osi_v2_resolution_challenge_seal.sql'] || '';
const nativePayments = sqlByFile['20260715053828_osi_v2_native_sol_payments.sql'] || '';
const sharedReadSession = sqlByFile['20260715112621_osi_v2_shared_read_session.sql'] || '';
const bootstrapGovernance = sqlByFile['20260716063000_osi_v2_bootstrap_governance.sql'] || '';
const sasCredential = sqlByFile['20260716120000_osi_v2_sas_credential.sql'] || '';
const wirePhase1 = sqlByFile['20260718120000_osi_v2_wire_phase1.sql'] || '';
const wirePhase2 = sqlByFile['20260718130000_osi_v2_wire_phase2.sql'] || '';
const aiPackPhase1 = sqlByFile['20260718140000_osi_v2_ai_pack_phase1.sql'] || '';
const coreFlowValidatorAlignment =
  sqlByFile['20260726173000_osi_core_flow_validator_alignment.sql'] || '';
const wireProofExpiryRecovery =
  sqlByFile['20260726185457_wire_proof_expiry_recovery.sql'] || '';
const paymentRecoveryLegacyBoundary =
  sqlByFile['20260728132011_osi_v2_payment_recovery_and_legacy_boundary.sql'] || '';
const exactRequestPolicyBoundary =
  sqlByFile['20260728153100_osi_v1_requests_exact_policy_boundary.sql'] || '';
const launchCompletion =
  sqlByFile['20260728170000_osi_v2_solana_pay_and_maintainer_ai_pack.sql'] || '';
const reportPublicationRpcRecovery =
  sqlByFile['20260801092744_report_publication_rpc_recovery.sql'] || '';
const reportNullablePublicSummary =
  sqlByFile['20260801120700_report_nullable_public_summary.sql'] || '';
const caseInitialRejectionAppeal =
  sqlByFile['20260802180000_osi_v2_case_initial_rejection_appeal.sql'] || '';
const wirePublicProjection =
  sqlByFile['20260808153040_remove_private_wire_fields_from_public_rpc.sql'] || '';
const walletProfiles =
  sqlByFile['20260808163737_osi_v2_wallet_profiles.sql'] || '';
const governanceBootstrapChallengeControls =
  sqlByFile['20260811065353_governance_bootstrap_challenge_controls.sql'] || '';
const solanaPayNonceBindingGuard =
  sqlByFile['20260811084040_solana_pay_nonce_binding_guard.sql'] || '';
const maintainerVoluntarySupport =
  sqlByFile['20260811090354_maintainer_voluntary_support.sql'] || '';
const aiPackApprovalCommitStart = aiPackPhase1.indexOf(
  'create function osi_private.osi_v2_commit_ai_pack_approval',
);
const aiPackApprovalCommitEnd = aiPackPhase1.indexOf(
  'create function public.osi_v2_prepare_ai_pack_generation',
  aiPackApprovalCommitStart,
);
const aiPackApprovalCommit = aiPackPhase1.slice(
  aiPackApprovalCommitStart,
  aiPackApprovalCommitEnd,
);
const allSql = migrationFiles.map((name) => sqlByFile[name]).join('\n');
const config = fs.readFileSync(path.join(root, 'supabase', 'config.toml'), 'utf8');
const openDecisions = fs.readFileSync(path.join(root, 'docs', 'OSI_V2_OPEN_DECISIONS.md'), 'utf8');
const sasBootstrapWorkflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'archive', 'osi-v2-sas-bootstrap-production.yml'),
  'utf8',
);
const foundationWorkflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'osi-v2-foundation.yml'),
  'utf8',
);
const analystProductionWorkflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'archive', 'osi-v2-analyst-production.yml'),
  'utf8',
);
const reportProductionWorkflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'archive', 'osi-v2-report-production.yml'),
  'utf8',
);
const resolutionProductionWorkflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'archive', 'osi-v2-resolution-production.yml'),
  'utf8',
);
const paymentProductionWorkflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'archive', 'osi-v2-payment-production.yml'),
  'utf8',
);
const readSessionProductionWorkflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'archive', 'osi-v2-read-session-production.yml'),
  'utf8',
);
const wireProductionWorkflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'archive', 'osi-v2-wire-production.yml'),
  'utf8',
);
const aiPackProductionWorkflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'archive', 'osi-v2-ai-pack-production.yml'),
  'utf8',
);
function workflowVersionList(name) {
  const match = wireProductionWorkflow.match(new RegExp(`${name}: >-\\r?\\n\\s+([0-9 ]+)`));
  return match ? match[1].trim().split(/\s+/) : [];
}
const expectedVersionIds = expectedFiles.map((name) => name.slice(0, 14));
const wireBaseVersions = workflowVersionList('BASE_VERSIONS');
const wirePhase1Versions = workflowVersionList('PHASE1_VERSIONS');
const wireAfterVersions = workflowVersionList('AFTER_VERSIONS');
const readSessionNormalizeStart = readSessionProductionWorkflow.indexOf(
  'Normalize only the shared read-session gate to disabled',
);
const readSessionVerifyStart = readSessionProductionWorkflow.indexOf(
  'Verify history and fail-closed flag isolation',
);
const readSessionNormalizeStep = readSessionProductionWorkflow.slice(
  readSessionNormalizeStart,
  readSessionVerifyStart,
);
const proofCore = fs.readFileSync(
  path.join(root, 'supabase', 'functions', '_shared', 'osi-v2-proof-core.mjs'),
  'utf8',
);

let pass = 0;
let fail = 0;
function ok(name, condition, detail) {
  if (condition) {
    pass += 1;
    return;
  }
  fail += 1;
  console.error('FAIL ' + name + (detail ? ' :: ' + detail : ''));
}

ok(
  'resolution lifecycle PL/pgSQL blocks use terminated END statements',
  !/\nend\r?\n\$\$;/.test(resolutionLifecycle),
);
ok(
  'governance commit parenthesizes CASE inside its PL/pgSQL IF condition',
  resolutionLifecycle.includes(
    "bound.purpose is distinct from (case when challenge_quorum.outcome = 'accept'",
  ) && !/bound\.purpose\s+is\s+distinct\s+from\s+case\b/i.test(resolutionLifecycle),
);
ok(
  'extended review receipt binder preserves uncounted maintainer application reviews',
  /maintainer_review\s*:=\s*\([\s\S]*tg_table_name\s*=\s*'analyst_application_reviews'[\s\S]*new\.weight\s*=\s*0[\s\S]*if\s+maintainer_review\s+and\s+receipt\.actor_role/i
    .test(resolutionLifecycle),
);

const challengeGuardRepair =
  sqlByFile['20261017090000_osi_v2_challenge_receipt_guard_fk_indexes.sql'] || '';
ok(
  'challenge bad-faith receipt is write-once again and every audited FK gains a leading index',
  /old\.bad_faith_receipt_id is not null\s+and new\.bad_faith_receipt_id is distinct from old\.bad_faith_receipt_id then\s+raise exception 'Challenge bad-faith receipt is write-once' using errcode = '55000'/
    .test(challengeGuardRepair)
    && (challengeGuardRepair.match(/^create index /gm) || []).length === 14
    && !/\bdrop\b|\bdelete\b|\bupdate\s+public\./i.test(challengeGuardRepair.replace(/--[^\n]*/g, '')),
);
const walletConfigGuard =
  sqlByFile['20261205090000_osi_v2_wallet_config_keys_server_only.sql'] || '';
ok(
  'the maintainer and support wallets join the OSI_V2_* keys as server-only configuration',
  /create or replace function public\.osi_v2_guard_config_write\(\)/.test(walletConfigGuard)
    && (walletConfigGuard.match(/key in \('admin_wallet', 'support_wallet'\)/g) || []).length === 2
    && /current_user not in \('postgres', 'service_role', 'supabase_admin'\)/.test(walletConfigGuard)
    && !/\bdrop\b|\bdelete\s+from\b|\bupdate\s+public\.|\bcreate (table|policy|trigger)\b/i.test(walletConfigGuard.replace(/--[^\n]*/g, '')),
);
ok(
  'exact ordered migration set',
  JSON.stringify(migrationFiles) === JSON.stringify(expectedFiles),
  migrationFiles.join(', '),
);
ok(
  'launch completion binds a unique single-recipient Solana Pay reference through service_role only',
  launchCompletion.includes('osi_nonces_solana_pay_binding_check')
    && launchCompletion.includes('jsonb_array_length(bound.binding_context->\'recipient_manifest\') <> 1')
    && launchCompletion.includes('create unique index osi_nonces_solana_pay_reference_unique')
    && launchCompletion.includes('osi_v2_bind_payment_reference')
    && launchCompletion.includes('osi_v2_find_payment_by_reference')
    && /revoke all privileges on function public\.osi_v2_bind_payment_reference\(text, text\)[\s\S]*from public, anon, authenticated/i.test(launchCompletion)
    && /grant execute on function public\.osi_v2_bind_payment_reference\(text, text\)[\s\S]*to service_role/i.test(launchCompletion),
);
ok(
  'the nonce guard permits only one exact live payment reference addition',
  solanaPayNonceBindingGuard.includes('create or replace function public.osi_v2_guard_nonce_update()')
    && solanaPayNonceBindingGuard.includes("old.purpose in (\n        'REWARD_PAYMENT_CONFIRMED',\n        'SUPPORT_PAYMENT_CONFIRMED'")
    && solanaPayNonceBindingGuard.includes("old.target_type in ('reward', 'support')")
    && solanaPayNonceBindingGuard.includes("not (old.binding_context ? 'solana_pay')")
    && solanaPayNonceBindingGuard.includes("new.binding_context = old.binding_context")
    && solanaPayNonceBindingGuard.includes("jsonb_build_object('solana_pay', expected_solana_pay)")
    && solanaPayNonceBindingGuard.includes('new.consumed_at is null')
    && solanaPayNonceBindingGuard.includes('old.expires_at > statement_timestamp()')
    && /revoke all privileges on function public\.osi_v2_guard_nonce_update\(\)[\s\S]*from public, anon, authenticated/i
      .test(solanaPayNonceBindingGuard),
);
ok(
  'maintainer support is a typed server-derived single-recipient payment path',
  maintainerVoluntarySupport.includes("support_type in ('report_author', 'analyst', 'maintainer')")
    && maintainerVoluntarySupport.includes("values ('OSI_V2_MAINTAINER_SUPPORT_ENABLED', 'false')")
    && maintainerVoluntarySupport.includes('osi_v2_maintainer_support_enabled() is distinct from true')
    && maintainerVoluntarySupport.includes("recipient_manifest->0->>'recipient_type' = 'maintainer'")
    && maintainerVoluntarySupport.includes("config.key = 'admin_wallet'")
    && maintainerVoluntarySupport.includes('p_payer_wallet = maintainer_wallet')
    && maintainerVoluntarySupport.includes("'target_public_ref', 'OSI-MAINTAINER'")
    && maintainerVoluntarySupport.includes("'maintainer_support', true")
    && /revoke all privileges on function public\.osi_v2_prepare_maintainer_support\([\s\S]*from public, anon, authenticated/i
      .test(maintainerVoluntarySupport)
    && /grant execute on function public\.osi_v2_prepare_maintainer_support\([\s\S]*to service_role/i
      .test(maintainerVoluntarySupport),
);
ok(
  'private AI Pack generation is independent of broad flags while review requires a future governed mode',
  launchCompletion.includes("'OSI_V2_AI_PACK_ACCESS_MODE', 'maintainer_only'")
    && /OSI_V2_AI_PACK_WRITES_ENABLED[\s\S]*OSI_V2_AI_PACK_ACCESS_MODE[\s\S]*having count\(\*\) = 2/i.test(launchCompletion)
    && /OSI_V2_AI_PACK_REVIEW_WRITES_ENABLED[\s\S]*OSI_V2_AI_PACK_ACCESS_MODE' then config\.value = 'governed'/i.test(launchCompletion)
    && !/OSI_V2_(?:WRITES|PROOF)_ENABLED'\s*then/i.test(launchCompletion),
);
ok(
  'core-flow alignment relaxes only approved Wire shape and optional analyst expertise',
  coreFlowValidatorAlignment.includes('char_length(p_title_public_safe) not between 3 and 160')
    && coreFlowValidatorAlignment.includes('char_length(p_content_public_safe) not between 10 and 4000')
    && coreFlowValidatorAlignment.includes('char_length(p_body_private) not between 20 and 100000')
    && coreFlowValidatorAlignment.includes('p_uncertainties_private is not null')
    && coreFlowValidatorAlignment.includes('jsonb_array_length(value) between 0 and 6')
    && coreFlowValidatorAlignment.includes('p_revision_reason_code not in')
    && coreFlowValidatorAlignment.includes('revoke all privileges')
    && !/update\s+public\.osi_config|insert\s+into\s+public\.osi_config/i.test(coreFlowValidatorAlignment),
);
ok(
  'Wire proof recovery uses the accepted five-minute Stage-5 upper bound without changing a feature gate',
  wireProofExpiryRecovery.includes("where config.key = 'OSI_V2_NONCE_TTL_SECONDS'")
    && wireProofExpiryRecovery.includes("set value = '300'")
    && wireProofExpiryRecovery.includes('current_ttl::integer not between 30 and 300')
    && !/OSI_V2_[A-Z_]*WRITES_ENABLED'\s*,?\s*'true/i.test(wireProofExpiryRecovery),
);

ok(
  'shared read session is additive stateless infrastructure and starts fail closed',
  sharedReadSession.includes("values ('OSI_V2_READ_SESSION_ENABLED', 'false'")
    && !/create\s+table|alter\s+table|drop\s+|truncate\s+/i.test(sharedReadSession),
);
ok(
  'shared read-session rollout is exact main-only and fail-closed',
  readSessionProductionWorkflow.includes('READ-SESSION-DEPLOY-${EXPECTED_PROJECT_REF}')
    && readSessionProductionWorkflow.includes('refs/heads/main')
    && readSessionProductionWorkflow.includes('supabase db push --linked --dry-run')
    && readSessionProductionWorkflow.includes('functions deploy osi-v2-case-read')
    && readSessionProductionWorkflow.includes('functions deploy osi-v2-report-read')
    && readSessionProductionWorkflow.includes('functions deploy osi-v2-analyst')
    && readSessionProductionWorkflow.includes('supabase secrets set --project-ref "$EXPECTED_PROJECT_REF"')
    && readSessionProductionWorkflow.includes('"OSI_V2_ALLOWED_ORIGIN=${PRODUCTION_WEB_URL}"')
    && readSessionProductionWorkflow.includes('read_session_wrong_origin')
    && readSessionProductionWorkflow.includes('Require broad write and proof gates disabled before rollout')
    && readSessionProductionWorkflow.includes('[ "$OSI_V2_WRITES_ENABLED_BEFORE" = "false" ]')
    && readSessionProductionWorkflow.includes('[ "$OSI_V2_PROOF_ENABLED_BEFORE" = "false" ]')
    && readSessionProductionWorkflow.includes(`[ "$(psql -Atqc "select value from public.osi_config where key='OSI_V2_WRITES_ENABLED'")" = "false" ]`)
    && readSessionProductionWorkflow.includes(`[ "$(psql -Atqc "select value from public.osi_config where key='OSI_V2_PROOF_ENABLED'")" = "false" ]`)
    && readSessionNormalizeStart > readSessionProductionWorkflow.indexOf('Apply exactly the additive shared read-session migration')
    && readSessionVerifyStart > readSessionNormalizeStart
    && readSessionNormalizeStep.includes("where key='OSI_V2_READ_SESSION_ENABLED' and value='true'")
    && !readSessionNormalizeStep.includes('OSI_V2_WRITES_ENABLED')
    && !readSessionNormalizeStep.includes('OSI_V2_PROOF_ENABLED')
    && readSessionProductionWorkflow.includes("where key='OSI_V2_READ_SESSION_ENABLED' and value='true'"),
);

for (const name of expectedFiles) {
  const sql = sqlByFile[name] || '';
  ok(
    name + ' is atomic',
    /^\s*(?:--[^\n]*\n|\s)*begin;/i.test(sql)
      && /commit;\s*$/i.test(sql),
  );
  ok(name + ' has a lock timeout', /set\s+local\s+lock_timeout\s*=\s*'5s'/i.test(sql));
}

ok('local seed execution is disabled', /\[db\.seed\][\s\S]*?enabled\s*=\s*false/i.test(config));
for (const functionName of [
  'osi-analyst-intake', 'osi-ai-pack', 'osi-v2-analyst',
  'osi-v2-report-write', 'osi-v2-report-read',
  'osi-v2-governance-write',
  'osi-v2-payment',
  'osi-v2-wire',
  'osi-v2-ai-pack',
]) {
  const escaped = functionName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  ok(
    functionName + ' custom auth config is explicit',
    new RegExp(
      '\\[functions\\.' + escaped + '\\][\\s\\S]*?verify_jwt\\s*=\\s*false',
      'i',
    ).test(config),
  );
}
ok(
  'osi-v2-proof custom wallet auth config is explicit',
  /\[functions\.osi-v2-proof\][\s\S]*?verify_jwt\s*=\s*false/i.test(config),
);

const logicalDomainTables = [
  'cases',
  'case_reports',
  'case_report_versions',
  'wire_reports',
  'wire_report_versions',
  'evidence_items',
  'case_evidence_links',
  'case_report_version_evidence',
  'wire_report_version_evidence',
  'ai_pack_version_evidence',
  'case_initial_reviews',
  'case_report_reviews',
  'wire_report_reviews',
  'resolution_reviews',
  'challenge_reviews',
  'ai_pack_reviews',
  'analyst_application_reviews',
  'case_resolutions',
  'challenges',
  'analyst_applications',
  'analyst_application_versions',
  'analyst_profiles',
  'analyst_contributions',
  'analyst_reputation_snapshots',
  'wallet_profiles',
  'ai_packs',
  'ai_pack_versions',
  'ai_pack_owner_feedback',
  'reward_pledges',
  'reward_payments',
  'support_events',
  'event_receipts',
  'osi_config',
];
const infraTables = [
  'osi_nonces',
  'osi_read_nonces',
  'migration_crosswalk',
  'migration_manual_queue',
  // D19 SAS: service-only telemetry/state, labeled infrastructure (not domain).
  'osi_v2_sas_wallet_credentials',
  'osi_v2_sas_review_verifications',
  'osi_v2_sas_verify_events',
  // AI Pack Phase 1: provider reservation/cost state, never a domain entity.
  'osi_v2_ai_pack_generation_runs',
  // The operator's public identity. Deliberately not a domain entity: it holds
  // no standing, no weight and no lifecycle, and nothing that computes quorum,
  // weight or the bootstrap ladder reads it. Counting it as domain would put
  // the operator inside the model the operator is supposed to stay outside of.
  'maintainer_profile',
];
const expectedPhysicalTables = logicalDomainTables
  .map((name) => name === 'challenges' ? 'challenges_v2' : name)
  .concat(infraTables)
  .sort();

const createdTables = [...allSql.matchAll(
  /create\s+table(?:\s+if\s+not\s+exists)?\s+public\.([a-z0-9_]+)/gi,
)].map((match) => match[1]).sort();

ok('33 logical domain tables', logicalDomainTables.length === 33);
ok('9 separate infrastructure tables', infraTables.length === 9);
ok(
  '42 expected physical tables represented',
  JSON.stringify(createdTables) === JSON.stringify(expectedPhysicalTables),
  createdTables.join(', '),
);
ok(
  'V1 challenge collision uses challenges_v2',
  schema.includes('create table public.challenges_v2')
    && !schema.includes('create table public.challenges ('),
);

// The final hardening migration deliberately revokes the TRUNCATE privilege
// and enables/FORCEs RLS on two optional legacy tables. Those phrases are not
// destructive data operations, so keep the broad historical scan and test the
// scoped exception separately.
const destructiveScanSql = migrationFiles
  .filter((name) => ![
    '20260728132011_osi_v2_payment_recovery_and_legacy_boundary.sql',
    '20260728153100_osi_v1_requests_exact_policy_boundary.sql',
  ].includes(name))
  .map((name) => sqlByFile[name])
  .join('\n');
const withoutLineComments = destructiveScanSql.replace(/--[^\n]*/g, '');
const destructivePatterns = [
  /\bdrop\s+(table|schema|column|type)\b/i,
  /\btruncate\b/i,
  /\bdelete\s+from\b/i,
  /\balter\s+table\s+public\.(reports|bounties|challenges|vouches|onchain_events|analysts|escalation_packs)\b/i,
];
for (const pattern of destructivePatterns) {
  ok('no destructive SQL: ' + pattern, !pattern.test(withoutLineComments));
}
ok(
  'payment recovery and legacy boundary performs no destructive data operation',
  !/\btruncate\s+(table|only)\b|\bdelete\s+from\b|\bdrop\s+(table|schema|column|type)\b/i
    .test(paymentRecoveryLegacyBoundary.replace(/--[^\n]*/g, '')),
);
ok(
  'legacy boundary closes exact browser paths and keeps recovery service-only',
  paymentRecoveryLegacyBoundary.includes('drop policy if exists "onchain_events insert"')
    && paymentRecoveryLegacyBoundary.includes('drop policy if exists "osi storage upload"')
    && paymentRecoveryLegacyBoundary.includes('drop policy if exists "osi storage read"')
    && paymentRecoveryLegacyBoundary.includes('using (approved is true)')
    && paymentRecoveryLegacyBoundary.includes('osi_v2_recover_payment')
    && paymentRecoveryLegacyBoundary.includes('historical_reverification')
    && paymentRecoveryLegacyBoundary.includes('to service_role'),
);
ok(
  'forward fix removes exact production request policy names without touching data',
  [
    'drop policy if exists "requests admin delete"',
    'drop policy if exists "requests admin read"',
    'drop policy if exists "requests admin update"',
  ].every((needle) => exactRequestPolicyBoundary.includes(needle))
    && exactRequestPolicyBoundary.includes('using (approved is true)')
    && exactRequestPolicyBoundary.includes('to service_role')
    && !/\btruncate\s+(table|only)\b|\bdelete\s+from\b|\bdrop\s+(table|schema|column|type)\b/i
      .test(exactRequestPolicyBoundary.replace(/--[^\n]*/g, '')),
);

for (const table of expectedPhysicalTables.filter((name) => name !== 'osi_config')) {
  ok(
    'default-deny list includes ' + table,
    deny.includes("'" + table + "'")
      || (table === 'osi_read_nonces'
        && /alter table public\.osi_read_nonces enable row level security/i.test(lifecycle)
        && /alter table public\.osi_read_nonces force row level security/i.test(lifecycle)
        && /revoke all privileges on table public\.osi_read_nonces from public, anon, authenticated/i.test(lifecycle))
      // D19 SAS infrastructure tables force RLS and service-role grants inside
      // their own additive migration (same fail-closed pattern as default-deny).
      || (table.startsWith('osi_v2_sas_') && sasCredential.includes("'" + table + "'"))
      // The maintainer profile forces RLS and revokes client grants inside its
      // own additive migration, the same fail-closed pattern as the tables above.
      || (table === 'maintainer_profile'
        && /alter table public\.maintainer_profile enable row level security/i.test(maintainerProfile)
        && /alter table public\.maintainer_profile force row level security/i.test(maintainerProfile)
        && /revoke all privileges on table public\.maintainer_profile from public, anon, authenticated/i.test(maintainerProfile))
      || (table === 'wallet_profiles'
        && /alter table public\.wallet_profiles enable row level security/i.test(walletProfiles)
        && /alter table public\.wallet_profiles force row level security/i.test(walletProfiles)
        && /revoke all on table public\.wallet_profiles from public, anon, authenticated/i.test(walletProfiles))
      || (table === 'osi_v2_ai_pack_generation_runs'
        && /alter table public\.osi_v2_ai_pack_generation_runs enable row level security/i.test(aiPackPhase1)
        && /alter table public\.osi_v2_ai_pack_generation_runs force row level security/i.test(aiPackPhase1)
        && /revoke all privileges on table public\.osi_v2_ai_pack_generation_runs[\s\S]*from public, anon, authenticated/i.test(aiPackPhase1)),
  );
}
ok(
  'RLS is enabled and forced dynamically',
  deny.includes('enable row level security')
    && deny.includes('force row level security'),
);
ok(
  'anon/authenticated privileges revoked',
  deny.includes('from public, anon, authenticated'),
);
ok(
  'service role receives explicit table access',
  deny.includes('to service_role'),
);
ok('no permissive policy in foundation slice', !/create\s+policy/i.test(deny));

for (const key of [
  'OSI_V2_SCHEMA_READY',
  'OSI_V2_WRITES_ENABLED',
  'OSI_V2_FALLBACK_GOVERNANCE',
]) {
  const keyPattern = new RegExp(
    "\\('" + key + "',\\s*'false'",
    'i',
  );
  ok(key + ' fails closed', keyPattern.test(deny));
}
ok(
  'write flag is never seeded true',
  !/\('OSI_V2_WRITES_ENABLED',\s*'true'/i.test(allSql),
);

const classMatches = [...allSql.matchAll(
  /when\s+p_event_type\s*=\s*any\s*\(array\[([\s\S]*?)\]::text\[\]\)\s*then\s*'([^']+)'/g,
)];
const registry = {};
for (const match of classMatches) {
  registry[match[2]] = [...match[1].matchAll(/'([A-Z][A-Z0-9_]+)'/g)]
    .map((event) => event[1]);
}
ok(
  '29 class-B events',
  (registry.wallet_signed_server_verified || []).length === 29,
);
ok('34 class-A events', (registry.solana_memo || []).length === 34);
ok('8 system events', (registry.system_event || []).length === 8);
const allEvents = Object.values(registry).flat();
ok('71 canonical events', allEvents.length === 71);
ok('canonical event classes do not overlap', new Set(allEvents).size === 71);
ok('native payment migration starts only its dedicated flag false',
  /\('OSI_V2_PAYMENT_WRITES_ENABLED',\s*'false'/i.test(nativePayments)
    && !/\('OSI_V2_PAYMENT_WRITES_ENABLED',\s*'true'/i.test(nativePayments));
ok('native payment tables remain FORCE RLS and browser-default-deny',
  ['reward_pledges', 'reward_payments', 'support_events'].every((table) =>
    nativePayments.includes(`alter table public.${table} force row level security`))
    && /revoke all privileges on table public\.reward_pledges,public\.reward_payments,public\.support_events\s+from public,anon,authenticated/i.test(nativePayments));
ok('payment submission, finalization and failure state remain service-role only',
  ['osi_v2_record_payment_submission', 'osi_v2_commit_payment', 'osi_v2_record_payment_failure']
    .every((name) => new RegExp(
      `revoke all privileges on function public\\.${name}\\([^;]+from public,anon,authenticated`,
      'i',
    ).test(nativePayments)));
ok('pledge signature guard uses a PostgreSQL-safe Ed25519 base64 length bound',
  nativePayments.includes("p_signature !~ '^[A-Za-z0-9+/=_-]{80,100}$'")
    && !nativePayments.includes('{64,256}'));
ok('native payment events use exact Class B pledge and Class A transfer proofs',
  ['REWARD_PLEDGE_CREATED', 'REWARD_PLEDGE_REVISED', 'REWARD_PLEDGE_WITHDRAWN']
    .every((event) => (registry.wallet_signed_server_verified || []).includes(event))
    && ['REWARD_PAYMENT_CONFIRMED', 'SUPPORT_PAYMENT_CONFIRMED']
      .every((event) => (registry.solana_memo || []).includes(event)));
ok('support payment code never mutates analyst reputation, weight or contribution tables',
  !/(?:insert\s+into|update)\s+public\.analyst_(?:profiles|contributions|reputation_snapshots)/i
    .test(nativePayments));
ok('Case sealing atomically freezes the exact pledge amount and winning Report version without moving SOL',
  nativePayments.includes('create trigger osi_v2_freeze_reward_on_case_seal')
    && nativePayments.includes("set state = 'assigned', winning_report_version_id = winning_version_id")
    && nativePayments.includes('sealed_amount_lamports = reward.amount_lamports'));
ok(
  'Edge proof purpose allowlist is derived from the canonical class-B registry',
  proofCore.includes('OSI2_EVENT_CLASSES')
    && proofCore.includes('OSI2_EVENT_CLASSES.wallet_signed_server_verified'),
);
for (const event of [
  'CASE_REPORT_VERSION_SUBMITTED',
  'WIRE_REPORT_VERSION_SUBMITTED',
  'ANALYST_APPLICATION_VERSION_SUBMITTED',
  'AI_PACK_OWNER_FEEDBACK_SUBMITTED',
  'CHALLENGE_ADMISSIBILITY_ACCEPTED',
  'CHALLENGE_ADMISSIBILITY_REJECTED',
  'CHALLENGE_WITHDRAWN',
  'CHALLENGE_EXPIRED',
  'CHALLENGE_REVIEW_CAST',
  'CHALLENGE_REVIEW_REVISED',
  'CHALLENGE_ACCEPTED',
  'CHALLENGE_REJECTED',
  'AI_PACK_REJECTED',
]) {
  ok('canonical registry contains ' + event, allEvents.includes(event));
}

for (const required of [
  'event_receipts_anchor_wallet_format_check',
  'event_receipts_legacy_truthfulness_check',
  'event_receipts_canonical_transport_check',
  'event_receipts_nonce_fk',
  'challenges_v2_exactly_one_target_check',
  'challenges_v2_target_kind_consistency_check',
  'support_events_typed_target_check',
  'case_reports_current_version_same_report_fk',
  'wire_reports_current_version_same_report_fk',
  'analyst_applications_current_version_same_parent_fk',
  'ai_packs_current_version_same_pack_fk',
  'osi_v2_validate_native_receipt_nonce',
  'osi_v2_enforce_no_self_review',
  'osi_v2_enforce_resolution_review_case',
  'osi_v2_validate_pack_manifest_evidence',
  'osi_v2_validate_review_successor',
  'osi_v2_enforce_review_weight',
  'osi_v2_enforce_review_target_state',
  'osi_v2_validate_reward_pledge_insert',
  'osi_v2_enforce_reward_winner_case',
  'osi_v2_validate_reward_payment_insert',
  'osi_v2_validate_support_target',
  'osi_v2_guard_config_write',
  'osi_v2_guard_nonce_update',
  'osi_v2_issue_nonce',
  'osi_v2_consume_signed_nonce',
  'osi_v2_issue_read_nonce',
  'osi_v2_consume_read_nonce',
  'osi_v2_issue_case_nonce',
  'osi_v2_commit_case_submission',
  'osi_v2_commit_case_review',
  'osi_v2_commit_case_open',
  'osi_v2_case_review_quorum',
  'osi_v2_prepare_report_version',
  'osi_v2_commit_report_version',
  'osi_v2_report_writes_enabled',
  'osi_v2_prepare_wire_version',
  'osi_v2_commit_wire_version',
  'osi_v2_wire_writes_enabled',
]) {
  ok('required integrity guard exists: ' + required, allSql.includes(required));
}

ok(
  'Stage-5 nonce stores only a keyed request fingerprint',
  allSql.includes('request_fingerprint_hash text not null')
    && !allSql.includes('request_ip text'),
);
ok(
  'Stage-5 proof switch fails closed',
  /\('OSI_V2_PROOF_ENABLED',\s*'false'/i.test(allSql)
    && !/\('OSI_V2_PROOF_ENABLED',\s*'true'/i.test(allSql),
);
ok(
  'broad V2 write flag remains false while the Case gate is exact',
  !/\('OSI_V2_WRITES_ENABLED',\s*'true'/i.test(allSql)
    && /\('OSI_V2_CASE_WRITES_ENABLED',\s*'true'/i.test(lifecycle)
    && lifecycle.includes("where key = 'OSI_V2_CASE_WRITES_ENABLED'"),
);
ok(
  'durable read nonce consumption is one atomic conditional update',
  /create function osi_private\.osi_v2_consume_read_nonce[\s\S]*update public\.osi_read_nonces[\s\S]*consumed_at is null[\s\S]*return found/i.test(lifecycle),
);
ok(
  'Case opening models analyst count+weight and full-maintainer readiness independently',
  lifecycle.includes('analyst_count >= 1 and total_weight >= 0.50')
    && lifecycle.includes('maintainer_count >= 1')
    && /osi_v2_commit_case_open[\s\S]*osi_v2_case_review_quorum/i.test(lifecycle),
);
ok(
  'maintainer review has zero analyst weight and may issue CASE_OPENED on its own verified path',
  lifecycle.includes("review_weight := 0")
    && lifecycle.includes("opening_review.reviewer_role = 'maintainer'")
    && lifecycle.includes('quorum_row.maintainer_ready')
    && !lifecycle.includes("Maintainer status alone cannot open a Case"),
);
ok(
  'Case idempotency binds retries to the exact target',
  lifecycle.includes("existing.target_id is distinct from p_target_id")
    && lifecycle.includes('Idempotency key is bound to another exact Case action'),
);
ok(
  'normal initial rejection and owner appeal are complete current-cycle transitions',
  caseInitialRejectionAppeal.includes('reject_count >= 2 and reject_weight >= 2.00')
    && caseInitialRejectionAppeal.includes("'CASE_INITIAL_REVIEW_REJECTED'")
    && caseInitialRejectionAppeal.includes("'CASE_APPEAL_SUBMITTED'")
    && caseInitialRejectionAppeal.includes('osi_v2_case_review_cycle_started_at')
    && caseInitialRejectionAppeal.includes("stage='initial_rejected'")
    && caseInitialRejectionAppeal.includes("stage='initial_review'"),
);
ok(
  'all submission-bound Case content is immutable',
  /new\.title is distinct from old\.title[\s\S]*new\.category is distinct from old\.category[\s\S]*new\.summary_public is distinct from old\.summary_public[\s\S]*new\.details_restricted is distinct from old\.details_restricted/i.test(lifecycle),
);
ok(
  'analyst slice is independently enabled and malformed flag state fails closed',
  analystActivation.includes("('OSI_V2_ANALYST_WRITES_ENABLED', 'true'")
    && analystActivation.includes("where key = 'OSI_V2_ANALYST_WRITES_ENABLED'")
    && analystActivation.includes("value = 'true'"),
);
ok(
  'Report slice has its own disabled-by-default fail-closed gate',
  reportIntake.includes("('OSI_V2_REPORT_WRITES_ENABLED', 'false'")
    && reportIntake.includes("where key = 'OSI_V2_REPORT_WRITES_ENABLED'")
    && reportIntake.includes("value = 'true'")
    && !reportIntake.includes("('OSI_V2_REPORT_WRITES_ENABLED', 'true'"),
);
ok(
  'Wire Phase 1 has its own disabled-by-default fail-closed gate',
  wirePhase1.includes("('OSI_V2_WIRE_WRITES_ENABLED', 'false'")
    && wirePhase1.includes("where key = 'OSI_V2_WIRE_WRITES_ENABLED'")
    && wirePhase1.includes("value = 'true'")
    && !wirePhase1.includes("('OSI_V2_WIRE_WRITES_ENABLED', 'true'"),
);
ok(
  'Wire Phase 1 writes exact private lineage without publication or Case mutation',
  /osi_v2_commit_wire_version[\s\S]*insert into public\.event_receipts[\s\S]*insert into public\.wire_report_versions[\s\S]*insert into public\.wire_report_version_evidence[\s\S]*update public\.wire_reports/i.test(wirePhase1)
    && !/set\s+current_published_version_id\s*=/i.test(wirePhase1)
    && !/update\s+public\.cases/i.test(wirePhase1),
);
ok(
  'Report writes atomically bind exact version evidence receipt and pointer',
  /osi_v2_commit_report_version[\s\S]*insert into public\.event_receipts[\s\S]*insert into public\.case_report_versions[\s\S]*case_report_version_evidence[\s\S]*current_version_id = actual_version_id/i.test(reportIntake)
    && !/set\s+current_published_version_id/i.test(reportIntake),
);
ok(
  'Report prepare and commit both enforce exact active public Case allowlist',
  (reportIntake.match(/stage in \('open_public', 'in_review', 'reopened'\)/g) || []).length >= 2
    && (reportIntake.match(/visibility = 'public'/g) || []).length >= 2,
);
ok(
  'Report lineage uses a single native header per Case and author',
  reportIntake.includes('case_reports_native_case_author_uidx')
    && reportIntake.includes('Report lineage is ambiguous'),
);
ok(
  'Report rate limit and cooldown configuration fail closed',
  reportIntake.includes('OSI_V2_REPORT_RATE_WINDOW_SECONDS')
    && reportIntake.includes('OSI_V2_REPORT_MAX_PER_WALLET')
    && reportIntake.includes('OSI_V2_REPORT_MAX_PER_FINGERPRINT')
    && reportIntake.includes('OSI_V2_REPORT_COOLDOWN_SECONDS')
    && reportIntake.includes('Report write security configuration is absent or invalid'),
);
ok(
  'analyst application versions use exact Stage-5 binding',
  analystActivation.includes("'ANALYST_APPLICATION_VERSION_SUBMITTED'")
    && analystActivation.includes("bound_nonce.target_type <> 'application_version'")
    && analystActivation.includes('bound_nonce.payload_hash <> p_payload_hash')
    && analystActivation.includes('Application nonce binding is invalid'),
);
ok(
  'maintainer application review is uncounted and exact-version bound',
  analystActivation.includes("tg_table_name = 'analyst_application_reviews'")
    && analystActivation.includes('new.weight = 0')
    && analystActivation.includes("bound_nonce.actor_wallet, 'maintainer'")
    && analystActivation.includes('version_row.id::text'),
);
ok(
  'probation outcome derives the exact minimum tier and weight',
  analystActivation.includes("status = 'probationary_analyst'")
    && analystActivation.includes("tier_code = 'probationary'")
    && analystActivation.includes('weight_cached = 0.50')
    && analystActivation.includes("'ANALYST_PROBATION'"),
);
ok(
  'avatar storage grants no browser mutation path',
  analystActivation.includes("'osi-analyst-avatars'")
    && analystActivation.includes("array['image/png', 'image/jpeg']")
    && !/create policy[\s\S]*osi-analyst-avatars/i.test(analystActivation),
);
ok(
  'analyst production workflow is manual, main-only, and exact-migration pinned',
  analystProductionWorkflow.includes('workflow_dispatch:')
    && !analystProductionWorkflow.includes('pull_request:')
    && !analystProductionWorkflow.includes('push:')
    && analystProductionWorkflow.includes('refs/heads/main')
    && analystProductionWorkflow.includes("NEW_VERSION: '20260713184533'")
    && analystProductionWorkflow.includes('Dry-run must contain only the analyst migration'),
);
ok(
  'analyst production workflow validates then deploys only its function',
  analystProductionWorkflow.includes('needs: validate')
    && analystProductionWorkflow.includes('supabase test db')
    && analystProductionWorkflow.includes('bash tests/osi-v2-concurrency.test.sh')
    && analystProductionWorkflow.includes('functions deploy osi-v2-analyst')
    && !analystProductionWorkflow.includes('functions deploy osi-v2-case-write'),
);
ok(
  'Report production workflow is manual main-only and exact-migration pinned',
  reportProductionWorkflow.includes('workflow_dispatch:')
    && !reportProductionWorkflow.includes('pull_request:')
    && !reportProductionWorkflow.includes('push:')
    && reportProductionWorkflow.includes('refs/heads/main')
    && reportProductionWorkflow.includes("NEW_VERSION: '20260714044036'")
    && reportProductionWorkflow.includes('REPORT-DEPLOY-${EXPECTED_PROJECT_REF}')
    && reportProductionWorkflow.includes('Dry-run must contain only the Report migration'),
);
ok(
  'Report production workflow validates before deploying only Report functions',
  reportProductionWorkflow.includes('needs: validate')
    && reportProductionWorkflow.includes('supabase db reset --local --no-seed')
    && reportProductionWorkflow.includes('supabase db lint --local --level error')
    && reportProductionWorkflow.includes('supabase test db')
    && reportProductionWorkflow.includes('bash tests/osi-v2-concurrency.test.sh')
    && reportProductionWorkflow.includes('functions deploy osi-v2-report-read')
    && reportProductionWorkflow.includes('functions deploy osi-v2-report-write')
    && !reportProductionWorkflow.includes('functions deploy osi-v2-case-write'),
);
ok(
  'Report rollout enables only its flag after pre-enable smoke',
  reportProductionWorkflow.indexOf('Pre-enable capability, privacy and negative authorization smoke')
      < reportProductionWorkflow.indexOf('Enable only the dedicated Report write flag')
    && reportProductionWorkflow.includes("key='OSI_V2_REPORT_WRITES_ENABLED' and value='false'")
    && reportProductionWorkflow.includes("report_flag is distinct from 'true'")
    && reportProductionWorkflow.includes("broad_write_flag is distinct from 'false'")
    && reportProductionWorkflow.includes("broad_proof_flag is distinct from 'false'"),
);
ok(
  'Report production workflow has no planner-foldable constant error assertions',
  !/cast\s*\(\s*1\s*\/\s*0/i.test(reportProductionWorkflow)
    && !/(?:^|[^\w])\d+\s*\/\s*0(?:[^\w]|$)/m.test(reportProductionWorkflow),
);
ok(
  'Wire Phase 2 production workflow is manual main-only and exact-migration-chain pinned',
  wireProductionWorkflow.includes('workflow_dispatch:')
    && !wireProductionWorkflow.includes('pull_request:')
    && !wireProductionWorkflow.includes('push:')
    && wireProductionWorkflow.includes('refs/heads/main')
    && wireProductionWorkflow.includes('PHASE1_VERSION: "20260718120000"')
    && wireProductionWorkflow.includes('PHASE2_VERSION: "20260718130000"')
    && wireProductionWorkflow.includes('WIRE-PHASE2-DEPLOY-${EXPECTED_PROJECT_REF}')
    && wireProductionWorkflow.includes('Dry-run exact pending Wire migrations')
    && wireProductionWorkflow.includes('[ "$got" = "$PENDING_VERSIONS" ]')
    && JSON.stringify(wireBaseVersions) === JSON.stringify(expectedVersionIds.slice(0, 15))
    && JSON.stringify(wirePhase1Versions) === JSON.stringify(expectedVersionIds.slice(0, 16))
    && JSON.stringify(wireAfterVersions) === JSON.stringify(expectedVersionIds.slice(0, 17)),
);
ok(
  'Wire rollout safely catches up an undeployed Phase 1 and treats an absent flag as closed',
  wireProductionWorkflow.includes('MODE=catchup')
    && wireProductionWorkflow.includes('MODE=deploy')
    && wireProductionWorkflow.includes('MODE=resume')
    && wireProductionWorkflow.includes('PENDING_VERSIONS=${PHASE1_VERSION} ${PHASE2_VERSION}')
    && wireProductionWorkflow.includes('PENDING_VERSIONS=${PHASE2_VERSION}')
    && wireProductionWorkflow.includes('if [ -z "$wire_flag" ]; then')
    && wireProductionWorkflow.includes('Wire write flag is absent; writes remain fail closed.'),
);
ok(
  'Wire rollout validates fully and deploys only the three touched functions',
  wireProductionWorkflow.includes('needs: validate')
    && wireProductionWorkflow.includes('supabase db reset --local --no-seed')
    && wireProductionWorkflow.includes('supabase db lint --local --level error')
    && wireProductionWorkflow.includes('supabase test db')
    && wireProductionWorkflow.includes('bash tests/osi-v2-concurrency.test.sh')
    && wireProductionWorkflow.includes('for fn in osi-v2-case-read osi-v2-wire osi-v2-payment')
    && !wireProductionWorkflow.includes('functions deploy osi-v2-report-write')
    && wireProductionWorkflow.includes('deno check supabase/functions/osi-v2-payment/index.ts'),
);
ok(
  'Wire rollout snapshots every pre-existing config and enables only after smoke',
  wireProductionWorkflow.includes('/tmp/config-before.txt')
    && wireProductionWorkflow.includes('/tmp/config-pre-enable.txt')
    && wireProductionWorkflow.includes("where key <> 'OSI_V2_WIRE_WRITES_ENABLED'")
    && wireProductionWorkflow.indexOf('Pre-enable read-only privacy and regression smoke')
      < wireProductionWorkflow.indexOf('Enable only the dedicated Wire write flag')
    && wireProductionWorkflow.includes("key='OSI_V2_WIRE_WRITES_ENABLED' and value='false'")
    && wireProductionWorkflow.includes('Fail closed after any rollout or smoke failure')
    && wireProductionWorkflow.includes("set value='false', updated_at=statement_timestamp()"),
);
ok(
  'Wire Phase 2 uses exact normal quorum and reuses the bounded bootstrap tier',
  wirePhase2.includes("('OSI_V2_WIRE_STANDARD_MIN_COUNT', '2'")
    && wirePhase2.includes("('OSI_V2_WIRE_STANDARD_MIN_WEIGHT', '2.00'")
    && wirePhase2.includes('osi_private.osi_v2_bootstrap_tier()')
    && wirePhase2.includes("channel_value := 'maintainer_bootstrap'"),
);
ok(
  'Wire bootstrap support counts only exact verified native review receipts',
  /osi_v2_wire_bootstrap_support[\s\S]*join public\.event_receipts as receipt[\s\S]*receipt\.event_version = 'OSI2'[\s\S]*receipt\.server_verified = true[\s\S]*review\.public_ref is not null[\s\S]*osi_v2_prepare_wire_publication/i.test(wirePhase2),
);
ok(
  'Wire Phase 2 public reads are service-only explicit allowlists',
  wirePhase2.includes('Public Wire projection is service-only')
    && wirePhase2.includes('Public Wire detail is service-only')
    && wirePhase2.includes('from public, anon, authenticated')
    && wirePhase2.includes('private review note')
    && !/grant\s+select\s+on\s+public\.wire_/i.test(wirePhase2),
);
ok(
  'Wire publication exposes only the exact approved public evidence set',
  /update public\.evidence_items as evidence[\s\S]*set moderation_state = 'approved', is_public = true/i.test(wirePhase2)
    && (wirePhase2.match(/evidence\.is_public = true\s+and evidence\.moderation_state = 'approved'/g) || []).length >= 2
    && wirePhase2.includes('Wire publication evidence did not become public-safe'),
);
ok(
  'Wire support finalization fails closed across the shared payment commit path',
  /create or replace function public\.osi_v2_guard_support_event\(\)[\s\S]*osi_v2_wire_writes_enabled\(\)[\s\S]*osi_v2_payment_writes_enabled\(\)/i.test(wirePhase2)
    && wirePhase2.includes('Wire and payment writes must both be enabled'),
);
ok(
  'Wire challenge bootstrap is unreachable and accepted history is preserved',
  wirePhase2.includes('Bootstrap channel is unreachable for Wire challenges and promotion')
    && wirePhase2.includes("challenge_quorum.outcome = 'accept' and version_row.contested_at is null")
    && /set contested_at = p_occurred_at/i.test(wirePhase2)
    && !/set\s+current_published_version_id\s*=\s*null/i.test(wirePhase2),
);
ok(
  'Wire challenge evidence remains public approved at prepare and commit',
  (wirePhase2.match(/evidence_row\.is_public is distinct from true/g) || []).length >= 2
    && (wirePhase2.match(/evidence_row\.moderation_state <> 'approved'/g) || []).length >= 2,
);
ok(
  'Wire promotion enters normal private initial review with no reward',
  /insert into public\.cases[\s\S]*reward_intent_lamports[\s\S]*null, bound\.actor_wallet, 'initial_review', 'private'/i.test(wirePhase2)
    && wirePhase2.includes("'kind', 'wire_report_version'"),
);
ok(
  'Wire production workflow has no planner-foldable constant error assertions',
  !/cast\s*\(\s*1\s*\/\s*0/i.test(wireProductionWorkflow)
    && !/(?:^|[^\w])\d+\s*\/\s*0(?:[^\w]|$)/m.test(wireProductionWorkflow),
);
ok(
  'AI Pack production workflow is manual current-main-only and exact-migration pinned',
  aiPackProductionWorkflow.includes('workflow_dispatch:')
    && !aiPackProductionWorkflow.includes('pull_request:')
    && !aiPackProductionWorkflow.includes('push:')
    && aiPackProductionWorkflow.includes('refs/heads/main')
    && aiPackProductionWorkflow.includes('NEW_VERSION: "20260718140000"')
    && aiPackProductionWorkflow.includes('AI-PACK-PHASE1-DEPLOY-${EXPECTED_PROJECT_REF}')
    && aiPackProductionWorkflow.includes('supabase db push --linked --dry-run')
    && aiPackProductionWorkflow.includes('[ "$got" = "$NEW_VERSION" ]'),
);
ok(
  'AI Pack rollout validates fully and deploys exactly its two touched functions',
  aiPackProductionWorkflow.includes('needs: validate')
    && aiPackProductionWorkflow.includes('supabase db reset --local --no-seed')
    && aiPackProductionWorkflow.includes('supabase db lint --local --level error')
    && !aiPackProductionWorkflow.includes('--fail-on error')
    && aiPackProductionWorkflow.includes('supabase test db')
    && aiPackProductionWorkflow.includes('bash tests/osi-v2-concurrency.test.sh')
    && aiPackProductionWorkflow.includes('for fn in osi-v2-case-read osi-v2-ai-pack')
    && !aiPackProductionWorkflow.includes('functions deploy osi-v2-proof'),
);
ok(
  'foundation and AI Pack lint gates retain the reviewed legacy temp-table baseline',
  foundationWorkflow.includes('supabase db lint --local --level error')
    && !foundationWorkflow.includes('--fail-on error')
    && aiPackProductionWorkflow.includes('runtime; the static linter reports'),
);
ok(
  'AI Pack rollout preserves every prior config and V1 row and never enables writes',
  aiPackProductionWorkflow.includes('/tmp/config-before.txt')
    && aiPackProductionWorkflow.includes('/tmp/config-after-migration-all.txt')
    && aiPackProductionWorkflow.includes('/tmp/config-final-all.txt')
    && aiPackProductionWorkflow.includes(
      'diff -u /tmp/config-after-migration-all.txt /tmp/config-final-all.txt',
    )
    && aiPackProductionWorkflow.includes('/tmp/v1-before.txt')
    && aiPackProductionWorkflow.includes('/tmp/v1-after.txt')
    && !aiPackProductionWorkflow.includes('Enable only the dedicated AI Pack')
    && aiPackProductionWorkflow.includes("'OSI_V2_AI_PACK_WRITES_ENABLED', 'false'")
    && aiPackProductionWorkflow.includes("'OSI_V2_AI_PACK_REVIEW_WRITES_ENABLED', 'false'")
    && aiPackProductionWorkflow.includes("key='OSI_V2_WRITES_ENABLED'")
    && aiPackProductionWorkflow.includes("key='OSI_V2_PROOF_ENABLED'")
    && aiPackProductionWorkflow.includes('Fail closed after any rollout or smoke failure'),
);
ok(
  'AI Pack rollout gates the provider secret and runs privacy plus sibling smoke',
  aiPackProductionWorkflow.includes('ANTHROPIC_API_KEY')
    && aiPackProductionWorkflow.includes('SOLANA_RPC_URL')
    && aiPackProductionWorkflow.includes('grep -Fxq "$name"')
    && aiPackProductionWorkflow.includes('list_public_packs')
    && aiPackProductionWorkflow.includes('list_public_cases')
    && aiPackProductionWorkflow.includes('issue_read_session_challenge')
    && aiPackProductionWorkflow.includes('sas_verify')
    && aiPackProductionWorkflow.includes('list_public_wire_reports')
    && aiPackProductionWorkflow.includes('content_analyst_restricted'),
);
ok(
  'AI Pack production workflow has no planner-foldable constant error assertions',
  !/cast\s*\(\s*1\s*\/\s*0/i.test(aiPackProductionWorkflow)
    && !/(?:^|[^\w])\d+\s*\/\s*0(?:[^\w]|$)/m.test(aiPackProductionWorkflow),
);
ok(
  'AI Pack production smoke uses executable requests and a defined disabled rollout receipt',
  !aiPackProductionWorkflow.includes('-d \'{"op":"capabilities"}\'')
    && aiPackProductionWorkflow.includes('-d \'{"op":"list_public_packs"}\'')
    && aiPackProductionWorkflow.includes('rollout_mode=deploy-disabled')
    && !aiPackProductionWorkflow.includes('rollout_mode=${MODE}'),
);

// ---- Native V2 AI Pack Phase 1 structural invariants ----
ok(
  'AI Pack Phase 1 has separate fail-closed generation and review gates',
  /'OSI_V2_AI_PACK_WRITES_ENABLED',\s*'false'/i.test(aiPackPhase1)
    && /'OSI_V2_AI_PACK_REVIEW_WRITES_ENABLED',\s*'false'/i.test(aiPackPhase1),
);
ok(
  'AI Pack telemetry is additive infrastructure with FORCE RLS and service-only access',
  /create table public\.osi_v2_ai_pack_generation_runs/i.test(aiPackPhase1)
    && /alter table public\.osi_v2_ai_pack_generation_runs force row level security/i.test(aiPackPhase1)
    && /revoke all privileges on table public\.osi_v2_ai_pack_generation_runs[\s\S]*from public, anon, authenticated/i.test(aiPackPhase1)
    && /grant select, insert, update on table public\.osi_v2_ai_pack_generation_runs[\s\S]*to service_role/i.test(aiPackPhase1),
);
ok(
  'AI Pack public projection is approval-bound and excludes private layers',
  /create function public\.osi_v2_list_public_ai_packs/i.test(aiPackPhase1)
    && /approval_receipt_id is not null/i.test(aiPackPhase1)
    && !/grant\s+select\s+on\s+public\.ai_pack_/i.test(aiPackPhase1)
    && /procedure\.proname like 'osi_v2%ai_pack%'/i.test(aiPackPhase1)
    && /revoke all privileges on function %s from public, anon, authenticated/i.test(aiPackPhase1)
    && /grant execute on function %s to service_role/i.test(aiPackPhase1),
);
ok(
  'AI Pack approval is normal-quorum only and explicitly excludes bootstrap',
  /OSI_V2_AI_PACK_MIN_COUNT/i.test(aiPackPhase1)
    && /OSI_V2_AI_PACK_MIN_WEIGHT/i.test(aiPackPhase1)
    && /osi_v2_ai_pack_quorum/i.test(aiPackApprovalCommit)
    && /decision_channel\s*<>\s*'standard'/i.test(aiPackApprovalCommit)
    && /'standard'/i.test(aiPackApprovalCommit)
    && !/osi_v2_bootstrap|maintainer_bootstrap/i.test(aiPackApprovalCommit),
);
ok(
  'full maintainer without a supported quorum is denied as quorum-not-ready',
  /if version_row\.lifecycle_state <> 'supported'[\s\S]*quorum\.quorum_ready is distinct from true[\s\S]*ai_pack_approval_quorum_not_ready/i
    .test(aiPackPhase1),
);
ok(
  'AI Pack generation rechecks the public Case boundary before provider work and commit',
  (aiPackPhase1.match(/case_row\.visibility\s*<>\s*'public'/g) || []).length >= 3
    && (aiPackPhase1.match(/case_row\.stage\s+not\s+in/g) || []).length >= 3,
);
ok(
  'AI Pack review and approval fail closed on live per-layer evidence drift',
  aiPackPhase1.includes('ai_pack_review_evidence_stale')
    && aiPackPhase1.includes('ai_pack_approval_evidence_stale')
    && aiPackPhase1.includes('Regenerate before review.')
    && aiPackPhase1.includes('Regenerate before approval.')
    && (aiPackPhase1.match(/osi_v2_ai_pack_layer_drift\(version_row\.id\)/g) || []).length >= 5,
);
ok(
  'AI Pack projections do not mix rowtype records with scalar INTO targets',
  !/select version,\s*(?:pack\.case_id|case_item\.submitted_by_wallet)\s+into version_row,/i
    .test(aiPackPhase1)
    && (aiPackPhase1.match(/select version\.\* into version_row/g) || []).length >= 2,
);
ok(
  'expired provider reservations have a bounded forward recovery path',
  /update public\.osi_v2_ai_pack_generation_runs as abandoned[\s\S]*abandoned\.state = 'reserved'[\s\S]*abandoned\.expires_at <= now_value/i
    .test(aiPackPhase1)
    && aiPackPhase1.includes('ai_pack_generation_abandoned_after_expiry'),
);
ok(
  'AI Pack replacement lineage reaches superseded without inventing approval metadata',
  /create or replace function public\.osi_v2_valid_ai_pack_transition[\s\S]*'review_required'[\s\S]*'disputed'[\s\S]*and new_state = 'superseded'/i
    .test(aiPackPhase1)
    && /prior\.lifecycle_state = 'revision_requested'/i.test(aiPackPhase1)
    && /prior\.lifecycle_state in \([\s\S]*'review_required'[\s\S]*'attached_to_resolution'[\s\S]*\)/i
      .test(aiPackApprovalCommit)
    && /lifecycle_state = 'superseded'[\s\S]*approved_at is not null[\s\S]*or \([\s\S]*approved_at is null/i
      .test(aiPackPhase1),
);
ok(
  'AI Pack manifests use exact Case-bound evidence rather than mutable promoted Wire headers',
  /create function osi_private\.osi_v2_ai_pack_evidence_manifest[\s\S]*public\.case_evidence_links[\s\S]*public\.case_report_version_evidence/i
    .test(aiPackPhase1)
    && !/create function osi_private\.osi_v2_ai_pack_evidence_manifest[\s\S]*promoted_to_case_id\s*=\s*p_case_id[\s\S]*create function osi_private\.osi_v2_ai_pack_manifest_hash/i
      .test(aiPackPhase1),
);
ok(
  'Resolution production workflow is manual main-only and exact-migration pinned',
  resolutionProductionWorkflow.includes('workflow_dispatch:')
    && !resolutionProductionWorkflow.includes('pull_request:')
    && !resolutionProductionWorkflow.includes('push:')
    && resolutionProductionWorkflow.includes('refs/heads/main')
    && resolutionProductionWorkflow.includes('NEW_VERSION: "20260714082218"')
    && resolutionProductionWorkflow.includes('RESOLUTION-DEPLOY-${EXPECTED_PROJECT_REF}')
    && resolutionProductionWorkflow.includes('Dry-run only the Resolution lifecycle migration'),
);
ok(
  'Resolution rollout validates before deploying only its scoped functions',
  resolutionProductionWorkflow.includes('needs: validate')
    && resolutionProductionWorkflow.includes('supabase db lint --local --level error')
    && resolutionProductionWorkflow.includes('supabase test db')
    && resolutionProductionWorkflow.includes('bash tests/osi-v2-concurrency.test.sh')
    && resolutionProductionWorkflow.includes('functions deploy osi-v2-case-read')
    && resolutionProductionWorkflow.includes('functions deploy osi-v2-governance-write')
    && !resolutionProductionWorkflow.includes('functions deploy osi-v2-case-write'),
);
ok(
  'Resolution lifecycle activates atomically after pre-enable smoke and fails closed',
  resolutionProductionWorkflow.indexOf('Pre-enable capability privacy and negative smoke')
      < resolutionProductionWorkflow.indexOf('Enable only the complete Resolution lifecycle flag')
    && resolutionProductionWorkflow.includes("key='OSI_V2_RESOLUTION_LIFECYCLE_WRITES_ENABLED' and value='false'")
    && resolutionProductionWorkflow.includes('Fail closed after any rollout or smoke failure')
    && resolutionProductionWorkflow.includes('[ "$lifecycle_flag" = "false" ]'),
);
ok(
  'Resolution production workflow has no planner-foldable constant error assertions',
  !/cast\s*\(\s*1\s*\/\s*0/i.test(resolutionProductionWorkflow)
    && !/(?:^|[^\w])\d+\s*\/\s*0(?:[^\w]|$)/m.test(resolutionProductionWorkflow),
);
ok(
  'Native payment production workflow is manual main-only and exact-migration pinned',
  paymentProductionWorkflow.includes('workflow_dispatch:')
    && !paymentProductionWorkflow.includes('pull_request:')
    && !paymentProductionWorkflow.includes('push:')
    && paymentProductionWorkflow.includes('refs/heads/main')
    && paymentProductionWorkflow.includes('NEW_VERSION: "20260715053828"')
    && paymentProductionWorkflow.includes('PAYMENT-DEPLOY-${EXPECTED_PROJECT_REF}')
    && paymentProductionWorkflow.includes('Dry-run only the native SOL payment migration'),
);
ok(
  'Native payment rollout validates before deploying only scoped read and payment functions',
  paymentProductionWorkflow.includes('needs: validate')
    && paymentProductionWorkflow.includes('supabase db lint --local --level error')
    && paymentProductionWorkflow.includes('supabase test db')
    && paymentProductionWorkflow.includes('bash tests/osi-v2-concurrency.test.sh')
    && paymentProductionWorkflow.includes('functions deploy osi-v2-case-read')
    && paymentProductionWorkflow.includes('functions deploy osi-v2-analyst')
    && paymentProductionWorkflow.includes('functions deploy osi-v2-payment')
    && !paymentProductionWorkflow.includes('functions deploy osi-v2-case-write')
    && !paymentProductionWorkflow.includes('functions deploy osi-v2-governance-write'),
);
ok(
  'Native payment flag enables only after closed smoke and fails closed',
  paymentProductionWorkflow.indexOf('Pre-enable capability privacy and negative smoke')
      < paymentProductionWorkflow.indexOf('Enable only the native SOL payment flag')
    && paymentProductionWorkflow.includes("key='OSI_V2_PAYMENT_WRITES_ENABLED' and value='false'")
    && paymentProductionWorkflow.includes('Fail closed after any rollout or smoke failure')
    && paymentProductionWorkflow.includes('[ "$payment_flag" = "false" ]'),
);
ok(
  'Native payment rollout preserves broad gates and never initiates mainnet SOL',
  paymentProductionWorkflow.includes("key='OSI_V2_WRITES_ENABLED'")
    && paymentProductionWorkflow.includes("key='OSI_V2_PROOF_ENABLED'")
    && paymentProductionWorkflow.includes('positive_mainnet_transfer=not_attempted')
    && !paymentProductionWorkflow.includes('signAndSendTransaction'),
);
ok(
  'Native payment production workflow has no planner-foldable constant error assertions',
  !/cast\s*\(\s*1\s*\/\s*0/i.test(paymentProductionWorkflow)
    && !/(?:^|[^\w])\d+\s*\/\s*0(?:[^\w]|$)/m.test(paymentProductionWorkflow),
);
ok(
  'nonce issuance serializes idempotency and rate-limit dimensions',
  allSql.includes("'osi2-idempotency:'")
    && allSql.includes("'osi2-wallet:'")
    && allSql.includes("'osi2-fingerprint:'"),
);
ok(
  'signed receipt insertion and nonce consumption share one SQL function',
  /create function osi_private\.osi_v2_consume_signed_nonce[\s\S]*insert into public\.event_receipts[\s\S]*update public\.osi_nonces/i.test(allSql),
);
ok(
  'receipt-consumption helper is outside exposed API schemas',
  allSql.includes('create schema if not exists osi_private')
    && !/create function public\.osi_v2_consume_signed_nonce/i.test(allSql)
    && !/schemas\s*=\s*\[[^\]]*osi_private/i.test(config),
);

for (const requiredNonceField of [
  'purpose',
  'actor_wallet',
  'target_type',
  'target_id',
  'payload_hash',
  'idempotency_key',
  'expires_at',
  'consumed_at',
  'consumed_by_receipt_id',
]) {
  const nonceStart = schema.indexOf('create table public.osi_nonces');
  const nonceEnd = schema.indexOf('create index osi_nonces_actor', nonceStart);
  const nonceBlock = schema.slice(nonceStart, nonceEnd);
  ok(
    'nonce ledger includes ' + requiredNonceField,
    new RegExp('\\b' + requiredNonceField + '\\b').test(nonceBlock),
  );
}

ok(
  'review successor foreign keys are deferred',
  (schema.match(/deferrable initially deferred/g) || []).length >= 8,
);
ok(
  'support remains isolated from reputation tables',
  !/references\s+public\.support_events/i.test(schema),
);
ok(
  'reward/support constrained to non-custodial SOL records',
  schema.includes("constraint reward_pledges_token_check")
    && schema.includes("constraint support_events_token_check"),
);

ok(
  'bootstrap maintainer quorum ships disabled and fail-closed (D17)',
  bootstrapGovernance.includes("('OSI_V2_BOOTSTRAP_MAINTAINER_QUORUM_ENABLED', 'false'")
    && /osi_v2_bootstrap_tier\(\)/.test(bootstrapGovernance),
);
ok(
  'accepted-document conflict keeps the bootstrap channel on explicit production hold',
  openDecisions.includes('must stay production-disabled')
    && !/OSI_V2_BOOTSTRAP_MAINTAINER_QUORUM_ENABLED[^\n]*true/.test(sasBootstrapWorkflow),
);
ok(
  'bootstrap tier is computed additively from the live eligible-analyst count',
  /count\(\*\)::integer into live_count[\s\S]*status in \(\s*'probationary_analyst', 'verified_analyst', 'senior_analyst'\s*\)[\s\S]*approved is true/i
    .test(bootstrapGovernance)
    && bootstrapGovernance.includes("live_count < 20")
    && bootstrapGovernance.includes("live_count < 30")
    && bootstrapGovernance.includes("live_count < 50"),
);
ok(
  'bootstrap migration is additive only (no destructive DDL on populated tables)',
  !/drop\s+table|truncate\s+|drop\s+schema/i.test(bootstrapGovernance)
    && /drop function public\.osi_v2_prepare_report_publication/i.test(bootstrapGovernance),
);
ok(
  'every bootstrap receipt carries a distinct, honestly labeled decision channel (D17)',
  /add column decision_channel text not null default 'standard'/i.test(bootstrapGovernance)
    && bootstrapGovernance.includes('maintainer_bootstrap'),
);
ok(
  'bootstrap channel is structurally impossible for challenge and AI Pack receipts (D17)',
  /event_receipts_bootstrap_channel_scope_check[\s\S]*event_type in \(\s*'REPORT_PUBLISHED', 'REPORT_SELECTED_WINNING', 'RECORD_SEALED'\s*\)/i
    .test(bootstrapGovernance),
);
ok(
  'target-specific Resolution/seal capability is service-only through both SECURITY INVOKER layers',
  governanceBootstrapChallengeControls.includes("current_user not in ('postgres', 'service_role', 'supabase_admin')")
    && /revoke all privileges on function\s+osi_private\.osi_v2_governance_finalize_capabilities\(text, uuid\[\], text\)\s+from public, anon, authenticated/i.test(governanceBootstrapChallengeControls)
    && /revoke all privileges on function\s+public\.osi_v2_governance_finalize_capabilities\(text, uuid\[\], text\)\s+from public, anon, authenticated/i.test(governanceBootstrapChallengeControls)
    && /grant execute on function\s+osi_private\.osi_v2_governance_finalize_capabilities\(text, uuid\[\], text\)\s+to service_role/i.test(governanceBootstrapChallengeControls)
    && /grant execute on function\s+public\.osi_v2_governance_finalize_capabilities\(text, uuid\[\], text\)\s+to service_role/i.test(governanceBootstrapChallengeControls),
);
ok(
  'governance capability keeps standard quorum and D17 bootstrap readiness separate',
  governanceBootstrapChallengeControls.includes('standard_quorum_ready boolean')
    && governanceBootstrapChallengeControls.includes('can_finalize_via_standard_quorum boolean')
    && governanceBootstrapChallengeControls.includes('bootstrap_can_finalize boolean')
    && governanceBootstrapChallengeControls.includes("bootstrap_reason_code := case")
    && governanceBootstrapChallengeControls.includes("standard_quorum_tie_unresolved")
    && governanceBootstrapChallengeControls.includes("standard_quorum_exists"),
);
ok(
  'standard capability preserves an immutable superseded quorum leader while D17 stays current-published-only',
  governanceBootstrapChallengeControls.includes('false as bootstrap_candidate')
    && governanceBootstrapChallengeControls.includes('version.id = resolution_quorum.leader_version_id')
    && governanceBootstrapChallengeControls.includes('candidate.bootstrap_candidate is true')
    && governanceBootstrapChallengeControls.includes("bootstrap_candidate_not_current"),
);
ok(
  'no-parent D17 capability names an exact current published version and detects maintainer conflicts',
  governanceBootstrapChallengeControls.includes('coalesce(resolution_row.public_ref, target.public_ref)')
    && governanceBootstrapChallengeControls.includes("version.lifecycle_state = 'published'")
    && governanceBootstrapChallengeControls.includes('report.current_published_version_id')
    && governanceBootstrapChallengeControls.includes('target.submitted_by_wallet = p_actor_wallet')
    && governanceBootstrapChallengeControls.includes('candidate.author_wallet = p_actor_wallet')
    && governanceBootstrapChallengeControls.includes('support.maintainer_conflicted'),
);
ok(
  'governance capability migration is additive and side-effect-free',
  !/drop\s+table|truncate\s+|drop\s+schema|delete\s+from|update\s+public\.|insert\s+into\s+public\./i.test(governanceBootstrapChallengeControls)
    && /language plpgsql\s+stable\s+security invoker/i.test(governanceBootstrapChallengeControls),
);
ok(
  'Path B promotes only a real quorum-selected winning author, receipt-free (D18)',
  /create trigger osi_v2_promote_winning_author[\s\S]*after update of winning_report_version_id on public\.case_resolutions/i
    .test(bootstrapGovernance)
    && /when \(old\.winning_report_version_id is null and new\.winning_report_version_id is not null\)/i
      .test(bootstrapGovernance)
    && /then 'analyst_candidate' else public\.analyst_profiles\.status end/.test(bootstrapGovernance),
);

// ---- D19 SAS Verified Analyst credential gate (structural invariants) ----
ok(
  'D19 issuance flag ships live-capable (true)',
  /'OSI_V2_SAS_CREDENTIAL_ISSUANCE_ENABLED',\s*'true'/.test(sasCredential),
);
ok(
  'D19 enforcement flag ships OFF (false)',
  /'OSI_V2_SAS_CREDENTIAL_ENFORCEMENT_ENABLED',\s*'false'/.test(sasCredential),
);
ok(
  'D19 Step 0 pubkeys seeded empty (fail-closed until published on chain)',
  /'OSI_V2_SAS_CREDENTIAL_PUBKEY',\s*''/.test(sasCredential)
    && /'OSI_V2_SAS_SCHEMA_PUBKEY',\s*''/.test(sasCredential)
    && /'OSI_V2_SAS_ISSUER_PUBKEY',\s*''/.test(sasCredential),
);
ok(
  'D19 three service-only tables FORCE RLS and grant only service_role',
  /osi_v2_sas_wallet_credentials/.test(sasCredential)
    && /osi_v2_sas_review_verifications/.test(sasCredential)
    && /osi_v2_sas_verify_events/.test(sasCredential)
    && /force row level security/i.test(sasCredential)
    && /revoke all privileges on table public\.%I from public, anon, authenticated/i.test(sasCredential)
    && /grant select, insert, update, delete on table public\.%I to service_role/i.test(sasCredential),
);
ok(
  'D19 per-review snapshot uses typed-FK-per-target with exactly-one-target check',
  /osi_v2_sas_review_verifications_exactly_one_target_check[\s\S]*num_nonnulls\(/i.test(sasCredential)
    && /case_initial_review_id uuid[\s\S]*references public\.case_initial_reviews/i.test(sasCredential)
    && /ai_pack_review_id uuid[\s\S]*references public\.ai_pack_reviews/i.test(sasCredential),
);
ok(
  'D19 gate helper short-circuits to TRUE when enforcement is off',
  /create function osi_private\.osi_v2_sas_review_counts[\s\S]*if not osi_private\.osi_v2_sas_enforcement_enabled\(\) then\s*return true;/i
    .test(sasCredential),
);
ok(
  'D19 gate helper has a maintainer_bootstrap bypass hook',
  /current_setting\('osi_v2\.sas_bypass', true\)/.test(sasCredential),
);
ok(
  'D19 all five quorum functions are CREATE OR REPLACE with the guarded predicate',
  /create or replace function osi_private\.osi_v2_report_quorum/i.test(sasCredential)
    && /create or replace function osi_private\.osi_v2_case_review_quorum/i.test(sasCredential)
    && /create or replace function osi_private\.osi_v2_resolution_quorum/i.test(sasCredential)
    && /create or replace function osi_private\.osi_v2_seal_quorum/i.test(sasCredential)
    && /create or replace function osi_private\.osi_v2_challenge_quorum/i.test(sasCredential)
    && (sasCredential.match(/osi_private\.osi_v2_sas_review_counts\(/g) || []).length >= 6,
);
ok(
  'D19 case_review_quorum exempts maintainer (bootstrap) rows from the gate',
  /reviewer_role <> 'analyst'\s*\n?\s*or osi_private\.osi_v2_sas_review_counts\('case_initial'/i.test(sasCredential),
);
ok(
  'D19 report quorum gates the case_report review kind',
  /osi_private\.osi_v2_sas_review_counts\('case_report', review\.id\)/.test(sasCredential),
);
ok(
  'Report publication recovery replaces only the reviewed commit-time expiry guard',
  reportPublicationRpcRecovery.includes('pg_get_functiondef')
    && reportPublicationRpcRecovery.includes('Report publication expiry guard drifted')
    && reportPublicationRpcRecovery.includes('p_occurred_at < bound.issued_at')
    && reportPublicationRpcRecovery.includes('p_occurred_at > bound.expires_at')
    && reportPublicationRpcRecovery.includes('set consumed_at = p_occurred_at')
    && !reportPublicationRpcRecovery.includes('drop constraint osi_nonces_consumption_check')
    && !/drop\s+(?:table|schema)/i.test(reportPublicationRpcRecovery),
);
ok(
  'nullable Report summary migration replaces only the exact publication-state constraint',
  reportNullablePublicSummary.includes('pg_get_constraintdef')
    && reportNullablePublicSummary.includes('case_report_versions_publication_state_check')
    && reportNullablePublicSummary.includes('drop constraint case_report_versions_publication_state_check')
    && reportNullablePublicSummary.includes('add constraint case_report_versions_publication_state_check')
    && reportNullablePublicSummary.includes('validate constraint case_report_versions_publication_state_check')
    && reportNullablePublicSummary.includes("lifecycle_state in ('published', 'superseded')")
    && reportNullablePublicSummary.includes('published_at is not null')
    && reportNullablePublicSummary.includes('publication_receipt_id is not null')
    && reportNullablePublicSummary.includes("lifecycle_state not in ('published', 'superseded')")
    && reportNullablePublicSummary.includes('published_at is null')
    && reportNullablePublicSummary.includes('publication_receipt_id is null')
    && !/add constraint case_report_versions_publication_state_check[\s\S]*content_public_safe\s+is\s+not\s+null/i
      .test(reportNullablePublicSummary)
    && !/(?:insert|update|delete)\s+(?:into|from)?\s*public\./i.test(reportNullablePublicSummary)
    && !/create\s+(?:or\s+replace\s+)?function/i.test(reportNullablePublicSummary)
    && !/osi_config/i.test(reportNullablePublicSummary),
);

// Every osi_private function is `security invoker`, so the caller's own
// privileges decide every hop of a call chain instead of a definer's rights
// papering over a gap. supabase/tests/osi_v2_service_role_execute_grants.sql
// asserts this against a live database; that suite needs Docker, so the same
// invariant is held here where it costs nothing to check.
const privateFunctionHeaders = [
  ...allSql.matchAll(
    /create\s+(?:or\s+replace\s+)?function\s+osi_private\.([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([\s\S]*?)\bas\s+\$/gi,
  ),
].map((match) => ({ name: match[1], header: match[2] }));
ok(
  'the osi_private function headers are discoverable',
  privateFunctionHeaders.length >= 20,
  String(privateFunctionHeaders.length),
);
const definerPrivateFunctions = privateFunctionHeaders
  .filter((fn) => /\bsecurity\s+definer\b/i.test(fn.header))
  .map((fn) => fn.name);
ok(
  'no osi_private function is declared security definer',
  definerPrivateFunctions.length === 0,
  definerPrivateFunctions.join(', '),
);
const unscopedPrivateFunctions = privateFunctionHeaders
  .filter((fn) => !/\bset\s+search_path\s*=/i.test(fn.header))
  .map((fn) => fn.name);
ok(
  'every osi_private function pins its own search_path',
  unscopedPrivateFunctions.length === 0,
  unscopedPrivateFunctions.join(', '),
);

// osi_private is not a PostgREST-exposed schema, so a private write with no
// public wrapper is unreachable from the Edge functions that call it by name.
const maintainerSaveArgs = String.raw`text,\s*text,\s*text,\s*text,\s*text,\s*jsonb,\s*jsonb,\s*text`;
ok(
  'the maintainer profile write has a public wrapper over the private function',
  /create\s+(?:or\s+replace\s+)?function\s+osi_private\.osi_v2_save_maintainer_profile\s*\(/i
    .test(maintainerProfile)
  && /create\s+(?:or\s+replace\s+)?function\s+public\.osi_v2_save_maintainer_profile\s*\(/i
    .test(maintainerProfile)
  && /select\s+\*\s+from\s+osi_private\.osi_v2_save_maintainer_profile\s*\(/i
    .test(maintainerProfile),
);
ok(
  'both maintainer profile functions are revoked from the browser roles and granted to service_role',
  new RegExp(
    String.raw`revoke all privileges on function osi_private\.osi_v2_save_maintainer_profile\(\s*${maintainerSaveArgs}\s*\) from public, anon, authenticated`,
    'i',
  ).test(maintainerProfile)
  && new RegExp(
    String.raw`revoke all privileges on function public\.osi_v2_save_maintainer_profile\(\s*${maintainerSaveArgs}\s*\) from public, anon, authenticated`,
    'i',
  ).test(maintainerProfile)
  && new RegExp(
    String.raw`grant execute on function osi_private\.osi_v2_save_maintainer_profile\(\s*${maintainerSaveArgs}\s*\) to service_role`,
    'i',
  ).test(maintainerProfile)
  && new RegExp(
    String.raw`grant execute on function public\.osi_v2_save_maintainer_profile\(\s*${maintainerSaveArgs}\s*\) to service_role`,
    'i',
  ).test(maintainerProfile),
);
ok(
  'the maintainer profile write is service-only and reuses the shared maintainer binding',
  /current_user not in \('postgres', 'service_role', 'supabase_admin'\)/i.test(maintainerProfile)
  && /osi_private\.osi_v2_full_maintainer_binding\(p_wallet, p_auth_uuid\)\s*is distinct from true/i
    .test(maintainerProfile),
);

// osi_v2_full_maintainer_binding returns NULL, not false, when the auth uuid is
// null, so `if not binding(...) then raise` never fires and a caller with no
// authenticated identity is admitted. Every gate must therefore compare against
// true explicitly. This is a correctness trap that reads as correct code.
const bareNotBindingGates = [
  ...allSql.matchAll(
    /\bnot\s+osi_private\.osi_v2_full_maintainer_binding\s*\(([\s\S]{0,200}?)\)\s*(?:then|and|or|;|\))/gi,
  ),
].map((match) => match[0].replace(/\s+/g, ' ').slice(0, 90));
ok(
  'no maintainer gate uses the NULL-unsafe `not binding(...)` form',
  bareNotBindingGates.length === 0,
  bareNotBindingGates.join(' | '),
);
ok(
  'the maintainer binding is actually called somewhere, so the guard above is live',
  /osi_private\.osi_v2_full_maintainer_binding\s*\(/i.test(allSql),
);
// The table is written only through that RPC, so service_role needs the grant
// the invoker chain depends on, and nothing else may hold one.
ok(
  'maintainer_profile grants reach service_role only',
  /grant select, insert, update on table public\.maintainer_profile to service_role/i
    .test(maintainerProfile)
  && !/grant[^;]*on table public\.maintainer_profile[^;]*to[^;]*\b(anon|authenticated)\b/i
    .test(maintainerProfile),
);

// D21 tuned the standard weight gate down for a roster where every analyst is
// still at the 0.50 probationary floor. The tuning is only defensible because
// the count gate is untouched, so the migration must move exactly the weight
// keys, must refuse to leave the count gate anywhere but the P3 floor of two,
// and must not reach the outcomes that were never in scope.
const weightCalibration = sqlByFile['20260807154829_osi_v2_cold_start_weight_gate_calibration.sql'];
ok(
  'the calibration moves exactly the two standard weight gates',
  /update public\.osi_config[\s\S]*?set value = '1\.00'[\s\S]*?where key in \(\s*'OSI_V2_REPORT_STANDARD_MIN_WEIGHT',\s*'OSI_V2_WIRE_STANDARD_MIN_WEIGHT'\s*\)/i
    .test(weightCalibration),
);
ok(
  'the calibration only replaces the untuned 2.00 default, never a deliberate value',
  /and value = '2\.00'/.test(weightCalibration),
);
ok(
  'the calibration fails closed if either count gate leaves the P3 floor of two',
  /report_count is distinct from 2 or wire_count is distinct from 2/.test(weightCalibration)
  && /Standard count gate must remain at the P3 floor/.test(weightCalibration),
);
ok(
  'the calibration never touches an adversarial, terminal or high-risk threshold',
  ![
    'OSI_V2_REPORT_HIGH_MIN_WEIGHT', 'OSI_V2_CASE_REJECT_MIN_WEIGHT',
    'OSI_V2_CHALLENGE_MIN_WEIGHT', 'OSI_V2_CHALLENGE_MIN_COUNT',
    'OSI_V2_RESOLUTION_STANDARD_MIN_WEIGHT', 'OSI_V2_RESOLUTION_HIGH_MIN_WEIGHT',
    'OSI_V2_AI_PACK_MIN_WEIGHT', 'OSI_V2_SEAL_MIN_WEIGHT',
  ].some((key) => new RegExp('set value[^;]*' + key, 'i').test(weightCalibration)
    || new RegExp(key + "[^;]*set value", 'i').test(weightCalibration)),
);
ok(
  'the calibration leaves the bootstrap channel and its labelling alone',
  !/OSI_V2_BOOTSTRAP_MAINTAINER_QUORUM_ENABLED/.test(weightCalibration)
  && !/decision_channel/.test(weightCalibration.replace(/^\s*--.*$/gm, '')),
);
// A threshold change is exactly the kind of thing the decisions document says
// may never happen silently, so the written sign-off has to exist.
const weightGateSignoff = fs.readFileSync(
  path.join(root, 'docs/OSI_V2_OPEN_DECISIONS.md'), 'utf8');
ok(
  'the weight-gate change carries its written product-owner sign-off',
  /### D21/.test(weightGateSignoff)
  && /OSI_V2_REPORT_STANDARD_MIN_WEIGHT/.test(weightGateSignoff)
  && /20260807154829_osi_v2_cold_start_weight_gate_calibration\.sql/.test(weightGateSignoff)
  && /[Rr]estore condition/.test(weightGateSignoff),
);

ok(
  'published Wire SQL returns an explicit public-safe top-level allowlist',
  /create or replace function public\.osi_v2_get_public_wire_report/i
    .test(wirePublicProjection)
  && /jsonb_build_object\([\s\S]*'summary'[\s\S]*'version_public_ref'/i
    .test(wirePublicProjection)
  && !/'analysis'\s*,\s*source\.report|\buncertainties\b\s*',\s*source\.report/i
    .test(wirePublicProjection),
);
ok(
  'published Wire SQL keeps the gateway service-only and preserves not-found null',
  /case when source\.report is null then null else jsonb_build_object/i
    .test(wirePublicProjection)
  && /revoke all privileges on function public\.osi_v2_get_public_wire_report\(text\)[\s\S]*from public, anon, authenticated/i
    .test(wirePublicProjection)
  && /grant execute on function public\.osi_v2_get_public_wire_report\(text\)[\s\S]*to service_role/i
    .test(wirePublicProjection),
);

const identifiers = [
  ...allSql.matchAll(
    /\b(?:constraint|create\s+(?:unique\s+)?index|create\s+(?:constraint\s+)?trigger|create\s+function)\s+([a-zA-Z_][a-zA-Z0-9_]*)/gi,
  ),
].map((match) => match[1]);
const overlong = identifiers.filter((name) => Buffer.byteLength(name, 'utf8') > 63);
ok('explicit PostgreSQL identifiers fit 63 bytes', overlong.length === 0, overlong.join(', '));

console.log(
  (fail ? 'FAILED: ' + fail : 'OK') +
  ' (' + pass + ' assertions passed, ' + fail + ' failed)',
);
process.exit(fail ? 1 : 0);
