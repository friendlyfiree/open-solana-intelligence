

// ===== Proof Log: global timeline of signed, on-chain-verifiable actions =====
// Locale-aware copy for the counts this deck renders after every filter.
function plT(key,variables){return typeof window.osiT==='function'?window.osiT(key,variables):String(key||'').replace(/\{([a-zA-Z0-9_]+)\}/g,function(_,name){return variables&&Object.prototype.hasOwnProperty.call(variables,name)?String(variables[name]):'{'+name+'}';});}
function proofLogDemoSample(){
  if(window.OSI_DEMO_MODE !== true) return [];
  var now = Date.now();
  function t(mins){ return new Date(now - mins*60000).toISOString(); }
  return [
    { event_type:'maintainer_seal', actor_wallet:'7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', item_type:'case', item_id:'OSI-4433', label:'sealed Hyperion DeFi', tx_sig:'5Kd8xQvT2mNpWqR7yZ3aBcDe1fGhJkLmNpQrStUvWxYz4aBcDeFgHjKmNpQrStUvWxYz2mNpWqR7yZ3aBc', created_at:t(9) },
    { event_type:'analyst_vouch', vote:'approve', actor_wallet:'4Nd1mYh8pQ2rStUvWxYz3aBcDeFgHjKmNpQrStUvWxY', item_type:'case', item_id:'OSI-4433', label:'approved case', tx_sig:'3Ab7Kd8xQvT2mNpWqR7yZ3aBcDe1fGhJkLmNpQrStUvWxYz4aBcDeFgHjKmNpQrStUvWxYz2mNpWqR7yaB', created_at:t(31) },
    { event_type:'report_submitted', actor_wallet:'9zAbCdEfGhJkLmNpQrStUvWxYz2345678aBcDeFgHjK', item_type:'report', item_id:'OSI-4433', label:'filed report on OSI-4433', tx_sig:'7Yz4aBcDeFgHjKmNpQrStUvWxYz2mNpWqR7yZ3aBcDe1fGhJkLmNpQrStUvWxYz4aBcDeFgHjKmNpQrSt', created_at:t(66) },
    { event_type:'case_opened', actor_wallet:'3RtY6uJ8kLmN2pQ4sV7wX9zAbCdEfGhJkLmNpQrStUv', item_type:'case', item_id:'OSI-7706', label:'opened case', tx_sig:'9Qr7yZ3aBcDe1fGhJkLmNpQrStUvWxYz4aBcDeFgHjKmNpQrStUvWxYz2mNpWqR7yZ3aBcDe1fGhJkLmNp', created_at:t(95) },
    { event_type:'demand_signal', actor_wallet:'3RtY6uJ8kLmN2pQ4sV7wX9zAbCdEfGhJkLmNpQrStUv', item_type:'case', item_id:'OSI-7706', label:'pledged demand for OSI-7706', tx_sig:'2Wx8yZ3aBcDe1fGhJkLmNpQrStUvWxYz4aBcDeFgHjKmNpQrStUvWxYz2mNpWqR7yZ3aBcDe1fGhJkLmNp', created_at:t(120) },
    { event_type:'analyst_vouch', vote:'challenge', actor_wallet:'5FhGjKlMnBvCxZaSdFgHjKlPoIuYtReWqAsDfGhJkLm', item_type:'report', item_id:'OSI-2185', label:'challenged report', tx_sig:'6Hj4aBcDeFgHjKmNpQrStUvWxYz2mNpWqR7yZ3aBcDe1fGhJkLmNpQrStUvWxYz4aBcDeFgHjKmNpQrSt', created_at:t(175) },
    { event_type:'wire_dispatch', actor_wallet:'2WpQeRtYuIoPaSdFgHjKlZxCvBnMqWeRtYuIoPaSdFg', item_type:'report', item_id:'WIRE-19', label:'filed a dispatch on a suspicious cluster', tx_sig:'8Kl4aBcDeFgHjKmNpQrStUvWxYz2mNpWqR7yZ3aBcDe1fGhJkLmNpQrStUvWxYz4aBcDeFgHjKmNpQrSt', created_at:t(240) },
    { event_type:'report_submitted', actor_wallet:'7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', item_type:'report', item_id:'OSI-5218', label:'filed report on OSI-5218', tx_sig:'4Mn4aBcDeFgHjKmNpQrStUvWxYz2mNpWqR7yZ3aBcDe1fGhJkLmNpQrStUvWxYz4aBcDeFgHjKmNpQrSt', created_at:t(360) }
  ];
}
var plState = { filter:'all', q:'', page:1 };
var PL_PER = 8;
function plNavigate(view){ if(typeof window.osiNavigate==='function') window.osiNavigate(view); else showView(view); }
// zengin timeline kartı (Proof Log'a özel; kompakt raSignedItem ayrı kalır)
function plGoCase(id, canonicalRef){
  if(canonicalRef && typeof osiV2OpenCase==='function'){
    plNavigate('field');
    setTimeout(function(){ osiV2OpenCase(canonicalRef); },120);
    return;
  }
  var rec = (window.__crRecords||{})[id];
  if(rec && typeof openCaseRecord==='function'){ plNavigate('records'); setTimeout(function(){ openCaseRecord(id); },120); return; }
  plNavigate('records');
}
function plGoWire(versionRef){
  if(!/^OSI-WV-[0-9A-F]{16}$/.test(String(versionRef||''))) return;
  plNavigate('wire');
  setTimeout(function(){ if(typeof window.osiV2OpenWireReport==='function') window.osiV2OpenWireReport(versionRef); },120);
}
function plCopyFallback(text, done){
  try{ var ta=document.createElement('textarea'); ta.value=String(text); ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done(); }
  catch(e){ showToast(plT('Could not copy automatically.')); }
}
function plFilter(f){
  plState.filter=f; plState.page=1;
  plMarkFilter(f);
  plPaint();
}
function plMarkFilter(f){
  document.querySelectorAll('#pl-fils .rf-tab').forEach(function(b){ var active=b.dataset.f===f; b.classList.toggle('active', active); b.setAttribute('aria-pressed', active?'true':'false'); });
}
function plSearch(v){ plState.q=(v||'').trim().toLowerCase(); plState.page=1; plPaint(); }
function plClearFilters(){
  var search=document.getElementById('pl-search');
  if(search) search.value='';
  plState.q='';
  plFilter('all');
  if(search) search.focus();
}
function plSetPage(p){
  plState.page=p|0; plPaint();
  var b=document.getElementById('pl-body'); if(b){ try{ b.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){} }
  // The pressed page button is gone after the repaint; keep keyboard focus on
  // the result summary, which also announces the new range.
  var count=document.getElementById('pl-count');
  if(count&&typeof count.focus==='function'){ count.setAttribute('tabindex','-1'); count.focus({preventScroll:true}); }
}
// Retrying replaces the control that was pressed, so focus moves to the
// refreshed timeline instead of falling back to the page.
function plRetry(){
  return Promise.resolve(renderProofLog()).then(function(){
    var body=document.getElementById('pl-body');
    if(body&&typeof body.focus==='function'){ body.setAttribute('tabindex','-1'); body.focus({preventScroll:true}); }
  });
}
function plSealedRender(){
  var card=document.getElementById('pl-sealed-card'); var host=document.getElementById('pl-sealed'); if(!card||!host) return;
  var seals=(window.__plEvents||[]).filter(function(e){
    var type=String(e&&e.event_type||'').toLowerCase();
    return (type==='record_sealed'||type==='maintainer_seal') && plProofState(e).key==='memo';
  });
  if(!seals.length){ card.style.display='none'; return; }
  var s=seals[0];
  var cid = plCanonicalCaseRef(s) || (s.item_id ? osiCaseId(s.item_id) : 'OSI-000000');
  var name = s.label ? escapeHtml(String(s.label).replace(/^sealed /,'').slice(0,40)) : '';
  card.style.display='';
  host.innerHTML = '<div class="pl-sl-top"><span class="pl-sl-id mono">'+cid+'</span>'+(name?('<span class="pl-sl-nm">'+name+'</span>'):'')+'</div>'
    + '<div class="pl-sl-meta mono">Sealed by '+escapeHtml(raShortW(s.actor_wallet))+' \u00b7 '+raTimeAgo(s.created_at)+'</div>'
    + (s.tx_sig ? ('<a class="pl-sl-btn" href="'+solscanTx(s.tx_sig)+'" target="_blank" rel="noopener">View record \u2197</a>') : '');
}
// Proof Log v2: live view uses real onchain_events only. Existing sample rows
// remain available only when window.OSI_DEMO_MODE === true.
function plDemoMode(){ return window.OSI_DEMO_MODE === true; }
function plSourceState(){ return window.__plSourceState || 'idle'; }
// Native V2 receipts arrive with their exact registry event type, so the
// timeline groups and the filter tabs have to recognise them by name. Before
// this map every native Case, Report, review and seal receipt fell through to
// "other", which showed them as an unnamed "Signed Action" and left the
// Cases / Reports / Reviews / Challenges / Support / Seals filters empty on a
// live Proof Log.
function plGroup(ev){
  var t = String((ev && ev.event_type) || '').toLowerCase();
  var itemType = String((ev && ev.item_type) || '').toLowerCase();
  var vote = String((ev && ev.vote) || '').toLowerCase();
  if(t==='analyst_vouch' && (itemType==='challenge' || vote==='challenge')) return 'challenge';
  if(t.indexOf('challenge') === 0 || t.indexOf('_challenge') !== -1) return 'challenge';
  if(t.indexOf('review_cast') !== -1 || t.indexOf('review_revised') !== -1
    || t==='analyst_vouch' || t==='review_signed' || t==='analyst_review'
    || t==='case_initial_review_rejected' || t==='report_rejected') return 'vote';
  if(t==='report_submitted' || t==='wire_dispatch' || t==='case_report_version_submitted'
    || t==='wire_report_version_submitted' || t==='report_published' || t==='wire_report_published'
    || t==='wire_promoted' || t==='report_selected_winning') return 'report';
  if(t==='demand_signal' || t==='support' || t==='support_signal' || t==='support_sent'
    || t==='support_payment_confirmed' || t==='reward_payment_confirmed'
    || t.indexOf('reward_pledge') === 0 || t==='reward_pledged' || t==='reward_paid') return 'support';
  if(t==='maintainer_seal' || t==='record_sealed' || t==='public_record_sealed'
    || t==='case_resolved' || t==='resolution_proposed') return 'seal';
  if(t.indexOf('case_') === 0 || t==='bounty_opened') return 'case';
  return 'other';
}
function plMemo(ev){
  var exact={
    case_submitted:{tag:'CASE_SUBMITTED',title:'Case Submitted',cls:'case'},
    case_opened:{tag:'CASE_OPENED',title:'Case Opened',cls:'case'},
    case_initial_review_cast:{tag:'CASE_INITIAL_REVIEW_CAST',title:'Initial Review Cast',cls:'review'},
    case_initial_review_revised:{tag:'CASE_INITIAL_REVIEW_REVISED',title:'Initial Review Revised',cls:'review'},
    case_initial_review_rejected:{tag:'CASE_INITIAL_REVIEW_REJECTED',title:'Initial Review Rejected',cls:'review'},
    case_appeal_submitted:{tag:'CASE_APPEAL_SUBMITTED',title:'Owner Appeal Submitted',cls:'case'},
    case_withdrawn:{tag:'CASE_WITHDRAWN',title:'Case Withdrawn',cls:'case'},
    case_resumed:{tag:'CASE_RESUMED',title:'Case Resumed',cls:'case'},
    case_reopened:{tag:'CASE_REOPENED',title:'Case Reopened',cls:'case'},
    case_resolved:{tag:'CASE_RESOLVED',title:'Case Resolved',cls:'seal'},
    case_report_version_submitted:{tag:'CASE_REPORT_VERSION_SUBMITTED',title:'Report Version Submitted',cls:'report'},
    case_report_review_cast:{tag:'CASE_REPORT_REVIEW_CAST',title:'Report Review Cast',cls:'review'},
    case_report_review_revised:{tag:'CASE_REPORT_REVIEW_REVISED',title:'Report Review Revised',cls:'review'},
    report_published:{tag:'REPORT_PUBLISHED',title:'Report Published',cls:'report'},
    report_rejected:{tag:'REPORT_REJECTED',title:'Report Rejected',cls:'review'},
    report_selected_winning:{tag:'REPORT_SELECTED_WINNING',title:'Winning Report Selected',cls:'report'},
    resolution_proposed:{tag:'RESOLUTION_PROPOSED',title:'Resolution Proposed',cls:'seal'},
    resolution_review_cast:{tag:'RESOLUTION_REVIEW_CAST',title:'Resolution Review Cast',cls:'review'},
    resolution_review_revised:{tag:'RESOLUTION_REVIEW_REVISED',title:'Resolution Review Revised',cls:'review'},
    record_sealed:{tag:'RECORD_SEALED',title:'Record Sealed',cls:'seal'},
    reward_pledge_created:{tag:'REWARD_PLEDGE_CREATED',title:'Reward Pledged',cls:'support'},
    reward_pledge_revised:{tag:'REWARD_PLEDGE_REVISED',title:'Reward Pledge Revised',cls:'support'},
    reward_pledge_withdrawn:{tag:'REWARD_PLEDGE_WITHDRAWN',title:'Reward Pledge Withdrawn',cls:'support'},
    reward_payment_confirmed:{tag:'REWARD_PAYMENT_CONFIRMED',title:'Reward Transfer Confirmed',cls:'support'},
    analyst_application_version_submitted:{tag:'ANALYST_APPLICATION_VERSION_SUBMITTED',title:'Analyst Application Submitted',cls:'other'},
    analyst_application_review_cast:{tag:'ANALYST_APPLICATION_REVIEW_CAST',title:'Application Review Cast',cls:'review'},
    analyst_application_review_revised:{tag:'ANALYST_APPLICATION_REVIEW_REVISED',title:'Application Review Revised',cls:'review'},
    analyst_probation:{tag:'ANALYST_PROBATION',title:'Analyst Probation Activated',cls:'other'},
    analyst_verified:{tag:'ANALYST_VERIFIED',title:'Analyst Verified',cls:'other'},
    analyst_senior:{tag:'ANALYST_SENIOR',title:'Senior Analyst Activated',cls:'other'},
    analyst_revoked:{tag:'ANALYST_REVOKED',title:'Analyst Authority Revoked',cls:'other'},
    wire_report_version_submitted:{tag:'WIRE_REPORT_VERSION_SUBMITTED',title:'Wire Version Submitted',cls:'report'},
    wire_report_review_cast:{tag:'WIRE_REPORT_REVIEW_CAST',title:'Wire Review Cast',cls:'review'},
    wire_report_review_revised:{tag:'WIRE_REPORT_REVIEW_REVISED',title:'Wire Review Revised',cls:'review'},
    wire_report_published:{tag:'WIRE_REPORT_PUBLISHED',title:'Wire Report Published',cls:'report'},
    wire_promoted:{tag:'WIRE_PROMOTED',title:'Wire Promoted to Case',cls:'case'},
    support_payment_confirmed:{tag:'SUPPORT_PAYMENT_CONFIRMED',title:'Support Transfer Confirmed',cls:'support'},
    challenge_submitted:{tag:'CHALLENGE_SUBMITTED',title:'Challenge Submitted',cls:'challenge'},
    challenge_admissibility_accepted:{tag:'CHALLENGE_ADMISSIBILITY_ACCEPTED',title:'Challenge Admitted',cls:'challenge'},
    challenge_admissibility_rejected:{tag:'CHALLENGE_ADMISSIBILITY_REJECTED',title:'Challenge Not Admitted',cls:'challenge'},
    challenge_review_cast:{tag:'CHALLENGE_REVIEW_CAST',title:'Challenge Review Cast',cls:'challenge'},
    challenge_review_revised:{tag:'CHALLENGE_REVIEW_REVISED',title:'Challenge Review Revised',cls:'challenge'},
    challenge_accepted:{tag:'CHALLENGE_ACCEPTED',title:'Challenge Accepted',cls:'challenge'},
    challenge_rejected:{tag:'CHALLENGE_REJECTED',title:'Challenge Rejected',cls:'challenge'},
    challenge_withdrawn:{tag:'CHALLENGE_WITHDRAWN',title:'Challenge Withdrawn',cls:'challenge'},
    challenge_expired:{tag:'CHALLENGE_EXPIRED',title:'Challenge Expired',cls:'challenge'},
    challenge_bad_faith_review_cast:{tag:'CHALLENGE_BAD_FAITH_REVIEW_CAST',title:'Bad-Faith Review Cast',cls:'challenge'},
    challenge_bad_faith_review_revised:{tag:'CHALLENGE_BAD_FAITH_REVIEW_REVISED',title:'Bad-Faith Review Revised',cls:'challenge'},
    challenge_bad_faith_confirmed:{tag:'CHALLENGE_BAD_FAITH_CONFIRMED',title:'Bad-Faith Finding Confirmed',cls:'challenge'},
    challenge_bad_faith_dismissed:{tag:'CHALLENGE_BAD_FAITH_DISMISSED',title:'Bad-Faith Finding Dismissed',cls:'challenge'},
    case_quorum_ready:{tag:'CASE_QUORUM_READY',title:'Resolution Selection Opened',cls:'case'},
    case_halted:{tag:'CASE_HALTED',title:'Case Halted',cls:'case'},
    case_safety_blocked:{tag:'CASE_SAFETY_BLOCKED',title:'Safety Block Applied',cls:'case'},
    case_safety_lifted:{tag:'CASE_SAFETY_LIFTED',title:'Safety Block Lifted',cls:'case'},
    owner_status_proof:{tag:'OWNER_STATUS_PROOF',title:'Owner Status Proof',cls:'case'},
    reward_pledged:{tag:'REWARD_PLEDGED',title:'Reward Pledged',cls:'support'},
    reward_assigned:{tag:'REWARD_ASSIGNED',title:'Reward Assigned',cls:'support'},
    reward_paid:{tag:'REWARD_PAID',title:'Reward Paid',cls:'support'},
    support_sent:{tag:'SUPPORT_SENT',title:'Support Sent',cls:'support'},
    analyst_candidate:{tag:'ANALYST_CANDIDATE',title:'Analyst Candidate',cls:'other'},
    wallet_profile_updated:{tag:'WALLET_PROFILE_UPDATED',title:'Wallet Profile Updated',cls:'other'},
    config_changed:{tag:'CONFIG_CHANGED',title:'Configuration Changed',cls:'other'},
    pack_submitted:{tag:'PACK_SUBMITTED',title:'AI Pack Submitted',cls:'other'},
    pack_attached:{tag:'PACK_ATTACHED',title:'AI Pack Attached',cls:'other'},
    pack_superseded:{tag:'PACK_SUPERSEDED',title:'AI Pack Superseded',cls:'other'},
    pack_stale:{tag:'PACK_STALE',title:'AI Pack Marked Stale',cls:'other'},
    ai_pack_review_cast:{tag:'AI_PACK_REVIEW_CAST',title:'AI Pack Review Cast',cls:'review'},
    ai_pack_review_revised:{tag:'AI_PACK_REVIEW_REVISED',title:'AI Pack Review Revised',cls:'review'},
    ai_pack_approved:{tag:'AI_PACK_APPROVED',title:'AI Pack Approved',cls:'review'},
    ai_pack_rejected:{tag:'AI_PACK_REJECTED',title:'AI Pack Rejected',cls:'review'},
    ai_pack_owner_feedback_submitted:{tag:'AI_PACK_OWNER_FEEDBACK_SUBMITTED',title:'AI Pack Owner Feedback',cls:'other'}
  };
  var eventType=String(ev&&ev.event_type||'').toLowerCase();
  if(exact[eventType]) return exact[eventType];
  var map = {
    case:      { title:'Case Opened',      cls:'case' },
    report:    { title:'Report Submitted', cls:'report' },
    vote:      { title:'Analyst Review',   cls:'review' },
    challenge: { title:'Challenge Filed',  cls:'challenge' },
    support:   { title:'Support Signal',   cls:'support' },
    seal:      { title:'Record Sealed',    cls:'seal' },
    other:     { title:'Signed Action',    cls:'other' }
  };
  var fallback=map[plGroup(ev)] || map.other;
  // An event type this list does not name keeps its own name as the title.
  // Borrowing the group title made an unrelated receipt read as, for
  // example, a second "Case Opened".
  var humanTitle=eventType?eventType.split('_').map(function(word){return word.charAt(0).toUpperCase()+word.slice(1);}).join(' '):'';
  return {
    tag:eventType ? eventType.toUpperCase() : 'SIGNED_ACTION',
    title:humanTitle||fallback.title,
    cls:fallback.cls
  };
}
function plCleanLabel(ev){
  // A native public receipt carries its proof label in `label`, and that value
  // is already rendered as the Proof status. Repeating it as the description
  // said the same thing twice, so the recorded decision is used instead.
  if(ev && ev.proof_source === 'native_public_dto'){
    var decision = String(ev.decision || '').trim();
    // Known decisions have their own translated key; any other decision
    // keeps the recorded English word rather than an invented label.
    return decision ? plT('Decision: ' + decision.replace(/_/g,' ')) : '';
  }
  var label = String((ev && ev.label) || '').trim();
  if(!label) return '';
  return label
    .replace(/^filed a dispatch on /i,'Dispatch: ')
    .replace(/^pledged demand for /i,'Support: ')
    .replace(/^supported /i,'Support: ')
    .replace(/^filed report on /i,'Report: ')
    .replace(/^sealed /i,'Sealed: ');
}
function plSignerRole(ev){
  var proof=plProofState(ev);
  if(proof.key==='legacy') return 'Unverified actor';
  var role=String((ev&&ev.actor_role)||'').trim().toLowerCase();
  var labels={
    analyst:'Analyst',
    verified_analyst:'Verified analyst',
    senior_analyst:'Senior analyst',
    probationary_analyst:'Probationary analyst',
    owner:'Case owner',
    case_owner:'Case owner',
    report_author:'Report author',
    challenger:'Challenger',
    supporter:'Supporter',
    wire_author:'Wire author',
    maintainer:'Maintainer',
    wallet:'Connected wallet',
    service:'System',
    system:'System'
  };
  if(labels[role]) return labels[role];
  return proof.key==='system' ? 'System' : 'Verified actor';
}
function plSasSlot(ev){
  var proof=plProofState(ev),role=String((ev&&ev.actor_role)||'').trim().toLowerCase();
  if(proof.key==='legacy'||['analyst','verified_analyst','senior_analyst','probationary_analyst'].indexOf(role)<0)return'';
  return'<span data-sas-wallet="'+escapeHtml(ev&&ev.actor_wallet||'')+'" data-sas-role="'+escapeHtml(role)+'"></span>';
}
function plJsString(s){ return String(s||'').replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;').replace(/\r?\n/g,' '); }
function plShortSig(sig){ sig=String(sig||''); return sig ? (sig.slice(0,5)+'...'+sig.slice(-5)) : ''; }
function plLocale(){
  var locale=window.OSI_I18N&&typeof window.OSI_I18N.getLocale==='function'?window.OSI_I18N.getLocale():'en';
  return String(locale||'en').toLowerCase().indexOf('tr')===0?'tr-TR':'en-US';
}
function plFullDate(ts){
  var t = new Date(ts||''); if(isNaN(t.getTime())) return '';
  var d = t.toLocaleDateString(plLocale(),{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  var tm = t.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'UTC'});
  return d+' '+tm+' UTC';
}
function plAgo(ts){ var t = new Date(ts||''); return isNaN(t.getTime()) ? '' : raTimeAgo(ts); }
function plValidTxSig(sig){ return /^[1-9A-HJ-NP-Za-km-z]{64,96}$/.test(String(sig||'')); }
function plProofMetadata(ev){
  var raw=(ev&&ev.verification_metadata)||{};
  if(typeof raw==='string'){ try{ raw=JSON.parse(raw); }catch(e){ raw={}; } }
  return raw&&typeof raw==='object'?raw:{};
}
function plProofState(ev){
  ev=ev||{};
  var publicLabel=String(ev.label||'').trim();
  if(ev.proof_source==='native_public_dto'){
    var publicPayment=ev.payment_proof&&typeof ev.payment_proof==='object'?ev.payment_proof:{};
    var paymentVerified=publicPayment.cluster==='mainnet-beta'
      && publicPayment.finality==='finalized'
      && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(String(publicPayment.payer_wallet||''))
      && Array.isArray(publicPayment.recipient_manifest)
      && publicPayment.recipient_manifest.length>0
      && /^[1-9][0-9]*$/.test(String(publicPayment.total_lamports||''));
    if(publicLabel==='SOL transfer verified on Solana'&&plValidTxSig(ev.tx_sig)&&paymentVerified){
      return {key:'transfer',label:'SOL transfer verified on Solana',tx_sig:String(ev.tx_sig),onchain:true};
    }
    if(publicLabel==='Memo-anchored on Solana'&&plValidTxSig(ev.tx_sig)){
      return {key:'memo',label:'Memo-anchored on Solana',tx_sig:String(ev.tx_sig),onchain:true};
    }
    if(publicLabel==='Wallet-signed & server-verified'||publicLabel==='Wallet-signed and server-verified'){
      return {key:'wallet',label:'Wallet-signed and server-verified',tx_sig:'',onchain:false};
    }
    if(publicLabel==='System event'){
      return {key:'system',label:'System event',tx_sig:'',onchain:false};
    }
    return {key:'legacy',label:'Legacy / not server-verified',tx_sig:'',legacy_tx_sig:'',onchain:false};
  }
  var type=String(ev.proof_type||'').toLowerCase();
  var verified=ev.server_verified===true;
  var sig=plValidTxSig(ev.tx_sig)?String(ev.tx_sig):'';
  var metadata=plProofMetadata(ev);
  var payment=ev.payment_proof&&typeof ev.payment_proof==='object'?ev.payment_proof:{};
  var memoVerified=payment.memo_verified===true||metadata.memo_verified===true;
  var transfersVerified=payment.transfers_verified===true||payment.system_program_transfers_verified===true||metadata.transfers_verified===true||metadata.system_program_transfers_verified===true;
  if(type==='solana_memo'&&verified&&sig&&memoVerified&&transfersVerified){
    return {key:'transfer',label:'SOL transfer verified on Solana',tx_sig:sig,onchain:true};
  }
  if(type==='solana_memo'&&verified&&sig){
    return {key:'memo',label:'Memo-anchored on Solana',tx_sig:sig,onchain:true};
  }
  if(type==='wallet_signed_server_verified'&&verified){
    return {key:'wallet',label:'Wallet-signed and server-verified',tx_sig:'',onchain:false};
  }
  if(type==='system_event'&&verified){
    return {key:'system',label:'System event',tx_sig:'',onchain:false};
  }
  return {key:'legacy',label:'Legacy / not server-verified',tx_sig:'',legacy_tx_sig:plValidTxSig(ev.tx_sig)?String(ev.tx_sig):'',onchain:false};
}
function plMemoStatus(ev){ return plProofState(ev).label; }
function plCanonicalCaseRef(ev){
  var values=[ev&&ev.case_public_ref,ev&&ev.case_ref,ev&&ev.target_public_ref,ev&&ev.public_ref,ev&&ev.item_id];
  for(var i=0;i<values.length;i++){
    var ref=String(values[i]||'').toUpperCase();
    if(/^OSI-[A-Z0-9]{8,32}$/.test(ref)) return ref;
  }
  return '';
}
function plCanonicalWireRef(ev){
  var values=[ev&&ev.version_public_ref,ev&&ev.target_public_ref,ev&&ev.public_ref,ev&&ev.item_id];
  for(var i=0;i<values.length;i++){
    var ref=String(values[i]||'').toUpperCase();
    if(/^OSI-WV-[0-9A-F]{16}$/.test(ref)) return ref;
  }
  return '';
}
function plReferenceHtml(ev){
  var raw = ev && ev.item_id != null ? String(ev.item_id) : '';
  if(!raw) return 'Reference unavailable';
  var group = plGroup(ev);
  var wireRef=plCanonicalWireRef(ev);
  if(wireRef) return '<button class="plc-ref-link" type="button" onclick="plGoWire(\''+plJsString(wireRef)+'\')">'+escapeHtml(wireRef)+'</button>';
  var canonical=plCanonicalCaseRef(ev);
  var display = canonical || ((group==='case' || group==='vote' || group==='challenge' || group==='seal' || group==='support') ? osiCaseId(raw) : raw);
  return '<button class="plc-ref-link" type="button" onclick="plGoCase(\''+plJsString(raw)+'\',\''+plJsString(canonical)+'\')">'+escapeHtml(display)+'</button>';
}
function plCopyProofValue(text, label){
  if(!text) return;
  var done=function(){ showToast(plT('{label} copied.',{label:plT(label||'Value')})); };
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(String(text)).then(done).catch(function(){ plCopyFallback(text,done); }); }
  else plCopyFallback(text,done);
}
// A cold-start maintainer decision must never read as an analyst quorum
// outcome. The server marks those receipts, so the timeline repeats the mark
// instead of presenting a bootstrap publication as a normal one.
function plChannelChip(ev){
  if(!ev || String(ev.decision_channel||'') !== 'maintainer_bootstrap') return '';
  var note = String(ev.decision_channel_label || 'Maintainer bootstrap (cold-start) decision. Not an independent analyst quorum outcome.');
  return '<span class="plc-channel" title="'+escapeHtml(note)+'">Maintainer bootstrap</span>';
}
// Counted review weight is part of the accepted Proof Log contract (actor,
// role, decision, weight, timestamp, receipt). It is shown only when the
// server actually recorded one, so a receipt with no weight never implies a
// zero-weight vote.
function plWeightCell(ev){
  var weight = ev && ev.weight;
  if(weight === null || weight === undefined || weight === '' || isNaN(Number(weight))) return '';
  return '<div><div class="plc-meta-k">Counted weight</div><div class="plc-meta-v">'+escapeHtml(Number(weight).toFixed(2))+'</div></div>';
}
function plTimelineCard(ev){
  ev = ev || {};
  var m = plMemo(ev);
  var proof=plProofState(ev);
  var sig=proof.tx_sig||proof.legacy_tx_sig||'';
  var wallet = ev.actor_wallet ? String(ev.actor_wallet) : '';
  var walletCell = wallet
    ? '<span class="plc-wallet-id" title="'+escapeHtml(wallet)+'">'+escapeHtml(raShortW(wallet))+'</span><button class="plc-copy" type="button" title="Copy wallet address" aria-label="'+escapeHtml(plT('Copy wallet address {short}',{short:raShortW(wallet)}))+'" onclick="plCopyProofValue(\''+plJsString(wallet)+'\',\'Wallet\')">Copy</button>'+plSasSlot(ev)
    : '<span>Wallet unavailable</span>';
  var label = plCleanLabel(ev);
  var when = plFullDate(ev.created_at);
  // Past a month the relative helper falls back to a short date, which only
  // repeated the full date printed beneath it.
  var age = Date.now() - new Date(ev.created_at||'').getTime();
  var ago = age >= 0 && age < 30*86400000 ? plAgo(ev.created_at) : '';
  var txHtml = sig
    ? '<div class="plc-tx-row"><code class="mono" title="'+escapeHtml(sig)+'">Tx '+escapeHtml(plShortSig(sig))+'</code><button class="plc-copy" type="button" title="Copy transaction signature" aria-label="'+escapeHtml(plT('Copy transaction signature {signature}',{signature:plShortSig(sig)}))+'" onclick="plCopyProofValue(\''+plJsString(sig)+'\',\'Transaction signature\')">Copy</button><a class="plc-verify" href="'+solscanTx(sig)+'" target="_blank" rel="noopener">'+(proof.onchain?'Verify on Solana':'Inspect transaction')+'</a></div>'
    : '<span class="plc-no-tx">No transaction link</span>';
  return '<div class="plc type-'+m.cls+'" data-g="'+plGroup(ev)+'">'
    + '<span class="plc-dot" aria-hidden="true"></span>'
    + '<div class="plc-body">'
      + '<div class="plc-head">'
        + '<div><span class="plc-badge">'+escapeHtml(m.tag)+'</span></div>'
        + '<div><div class="plc-title">'+m.title+plChannelChip(ev)+'</div><div class="plc-ref">'+(label?(escapeHtml(label)+' - '):'')+plReferenceHtml(ev)+'</div></div>'
        + '<div class="plc-time">'+(ago?escapeHtml(ago)+(when?'<br>':''):'')+(when?escapeHtml(when):(ago?'':'Timestamp unavailable'))+'</div>'
      + '</div>'
      + '<div class="plc-grid" data-osi-i18n-ui>'
        + '<div><div class="plc-meta-k">Wallet</div><div class="plc-meta-v">'+walletCell+'</div></div>'
        + '<div><div class="plc-meta-k">Wallet role</div><div class="plc-meta-v">'+escapeHtml(plSignerRole(ev))+'</div></div>'
        + plWeightCell(ev)
        + '<div><div class="plc-meta-k">Proof status</div><div class="plc-meta-v '+(proof.onchain?'ok':(proof.key==='wallet'?'signed':''))+'">'+escapeHtml(proof.label)+'</div></div>'
        + '<div class="plc-action"><div class="plc-meta-k">Transaction</div>'+txHtml+'</div>'
      + '</div>'
    + '</div>'
  + '</div>';
}
function plStatIcon(name){
  var paths={
    archive:'<path d="M3 7h18v4H3z"/><path d="M5 11v8h14v-8"/><path d="M10 15h4"/>',
    review:'<path d="M20 6 9 17l-5-5"/>',
    memo:'<circle cx="12" cy="5" r="2"/><path d="M12 7v14"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M8 11h8"/>',
    challenge:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    network:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
    all:'<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    signature:'<path d="M4 20h4L18 10l-4-4L4 16z"/><path d="m13 7 4 4"/>',
    transfer:'<path d="M7 7h12l-3-3"/><path d="M17 17H5l3 3"/>',
    system:'<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.01"/><path d="M8 16.5h.01"/>',
    legacy:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(paths[name]||'')+'</svg>';
}
function plDashRender(){
  var host=document.getElementById('pl-dash'); if(!host) return;
  var evs=window.__plEvents||[];
  var src=plSourceState();
  var canCount = src==='loaded' || src==='partial' || src==='empty' || src==='demo';
  // A partial load still counts what arrived, but every count says it may be
  // incomplete instead of presenting a partial log as the whole record.
  var partial = src==='partial';
  function val(n){ return canCount ? String(n) : 'Not available yet'; }
  function stat(cls, ic, label, value, sub){
    var isNa = value === 'Not available yet';
    if(partial && cls!=='net') sub='Incomplete: a proof source is unavailable';
    return '<div class="pl-stat '+cls+'"><div class="pl-stat-top"><span class="pl-stat-ic">'+ic+'</span><span class="pl-stat-label">'+label+'</span></div><div><div class="pl-stat-val '+(isNa?'na':'')+'">'+value+'</div><div class="pl-stat-sub">'+sub+'</div></div></div>';
  }
  var total=evs.length;
  var proofs=evs.map(plProofState);
  function proofCount(key){ return proofs.filter(function(proof){ return proof.key===key; }).length; }
  host.innerHTML =
      stat('signed',plStatIcon('all'),'Proof events',val(total),'Explicitly classified receipts')
    + stat('review',plStatIcon('signature'),'Wallet verified',val(proofCount('wallet')),'Server-verified, not on-chain')
    + stat('memo',plStatIcon('memo'),'Memo anchored',val(proofCount('memo')),'Confirmed Solana Memo receipts')
    + stat('seal',plStatIcon('transfer'),'SOL transfers',val(proofCount('transfer')),'Confirmed wallet-to-wallet transfers')
    + stat('case',plStatIcon('system'),'System events',val(proofCount('system')),'Server-originated process events')
    + stat('challenge',plStatIcon('legacy'),'Legacy / unverified',val(proofCount('legacy')),'No native verification claim')
    + stat('net',plStatIcon('network'),'Network','Mainnet','Solana mainnet-beta');
}
function plSchemaRender(){
  var host=document.getElementById('pl-schema'); if(!host) return;
  var rows=[
    ['CASE_OPENED','cy'],
    ['CASE_REPORT_VERSION_SUBMITTED','vio'],
    ['WIRE_REPORT_PUBLISHED','vio'],
    ['CASE_INITIAL_REVIEW_CAST','vio'],
    ['CHALLENGE_SUBMITTED','warn'],
    ['RECORD_SEALED','ok'],
    ['SUPPORT_PAYMENT_CONFIRMED','ok']
  ];
  host.innerHTML = rows.map(function(r){ return '<div class="pl-sc"><code class="mono '+r[1]+'">'+r[0]+'</code></div>'; }).join('');
}
function plHealthRender(){
  var host=document.getElementById('pl-health'); if(!host) return;
  var src=plSourceState();
  var evs=window.__plEvents||[];
  var stateCls=''; var title='No proof events yet'; var body='Explicitly classified OSI proof events will appear here after they are recorded.';
  if(src==='loaded' && evs.length){ stateCls='ok'; title='Live proof source connected'; body=plT(evs.length===1?'{count} classified proof event loaded from the OSI proof index.':'{count} classified proof events loaded from the OSI proof index.',{count:evs.length}); }
  else if(src==='partial'){ title='Some proof sources are unavailable'; body=plT(evs.length===1?'{count} proof event loaded from the sources that answered. The log is incomplete until every source recovers.':'{count} proof events loaded from the sources that answered. The log is incomplete until every source recovers.',{count:evs.length}); }
  else if(src==='error'){ stateCls='err'; title='Proof source unavailable'; body='Unable to load proof events right now.'; }
  else if(src==='unavailable'){ stateCls='err'; title='Proof source unavailable'; body='The proof source is not connected in this environment.'; }
  else if(src==='demo'){ title='Sample mode enabled'; body='Sample proof events are visible because the explicit sample-data switch is enabled.'; }
  var lastMemo = evs.length ? (plAgo(evs[0].created_at)||'Timestamp unavailable') : 'Not available yet';
  host.innerHTML =
    '<div class="pl-health-state '+stateCls+'"><span class="pl-health-dot"></span><div><b>'+title+'</b><span>'+body+'</span></div></div>'
    + '<div class="pl-hl"><span class="pl-hl-k">Last indexed event</span><span class="pl-hl-v">'+escapeHtml(lastMemo)+'</span></div>'
    + '<div class="pl-hl"><span class="pl-hl-k">Network</span><span class="pl-hl-v"><span class="pl-net"><span class="pl-net-dot"></span>Solana Mainnet</span></span></div>';
}
function plPaint(){
  var host=document.getElementById('pl-body'); if(!host) return;
  plDashRender(); plSchemaRender(); plHealthRender(); plSealedRender();
  var all=(window.__plEvents||[]).slice();
  var src=plSourceState();
  var q=plState.q;
  var evs=all;
  if(q){
    evs=evs.filter(function(e){
      var hay=[e.actor_wallet,e.item_id,e.event_type,e.label,e.vote,e.tx_sig,e.proof_type,plProofState(e).label,e.item_id?osiCaseId(e.item_id):''].map(function(x){ return String(x||'').toLowerCase(); }).join(' ');
      return hay.indexOf(q)!==-1;
    });
  }
  if(plState.filter!=='all') evs=evs.filter(function(e){ return plGroup(e)===plState.filter; });
  var stripCls = (src==='loaded' && all.length) ? ' ok' : ((src==='error'||src==='unavailable') ? ' err' : (src==='partial' ? ' warn' : ''));
  var stripTitle = (src==='loaded' && all.length) ? 'Live proof source connected' : (src==='error'||src==='unavailable' ? 'Proof source unavailable' : (src==='partial' ? 'Some proof sources are unavailable' : (src==='demo' ? 'Sample mode enabled' : 'No proof events yet')));
  var stripBody = (src==='loaded' && all.length) ? plT(all.length===1?'{count} public proof event loaded and classified by explicit receipt fields.':'{count} public proof events loaded and classified by explicit receipt fields.',{count:all.length})
    : (src==='partial' ? plT(all.length===1?'{count} public proof event loaded from the sources that answered. Receipts from an unavailable source are missing until it recovers.':'{count} public proof events loaded from the sources that answered. Receipts from an unavailable source are missing until it recovers.',{count:all.length})
    : (src==='error' ? 'Unable to load proof events right now.'
    : (src==='unavailable' ? 'Proof source is not connected in this environment.'
    : (src==='demo' ? 'Sample rows are visible only because the explicit sample-data switch is enabled.' : 'Explicitly classified OSI proof events will appear here after they are recorded.'))));
  var retry = (src==='partial'||src==='error') ? '<button class="cr-btn outline pl-strip-retry" type="button" onclick="plRetry()">'+(src==='partial'?'Retry all sources':'Try again')+'</button>' : '';
  var strip = '<div class="pl-strip'+stripCls+'"'+(src==='partial'?' role="status"':'')+'><span class="pl-strip-dot"></span><div class="pl-strip-t"><b>'+stripTitle+'</b><span>'+stripBody+'</span></div>'+retry+'</div>';
  var totalPages=Math.max(1, Math.ceil(evs.length/PL_PER));
  if(plState.page>totalPages) plState.page=totalPages; if(plState.page<1) plState.page=1;
  var from=(plState.page-1)*PL_PER, page=evs.slice(from, from+PL_PER);
  // The source strip already explains an unavailable or empty index.
  // Offer a reset only when the reader filtered out actual receipts.
  var results = '';
  if(page.length){
    results = '<div class="pl-timeline">' + page.map(plTimelineCard).join('') + '</div>';
  }else if(all.length){
    results = '<div class="pl-empty"><h3>No matching proof events found.</h3><p>Try another filter or search term.</p>'
      + '<button class="cr-btn outline" type="button" onclick="plClearFilters()">'+escapeHtml(plT('Clear filters'))+'</button></div>';
  }
  host.innerHTML = strip + results;
  var cnt=document.getElementById('pl-count');
  if(cnt) cnt.textContent = evs.length ? plT(evs.length===1?'Showing {from}-{to} of {total} action':'Showing {from}-{to} of {total} actions',{from:from+1,to:from+page.length,total:evs.length}) : '';
  var pn=document.getElementById('pl-pnav');
  if(pn){
    if(totalPages<=1){ pn.innerHTML=''; }
    else{
      var ph='<button class="fo-pg" type="button" '+(plState.page<=1?'disabled':'')+' onclick="plSetPage('+(plState.page-1)+')" aria-label="'+escapeHtml(plT('Previous page'))+'">Prev</button>';
      for(var pi=1;pi<=totalPages;pi++){ var current=pi===plState.page; ph+='<button class="fo-pg n'+(current?' active':'')+'" type="button"'+(current?' aria-current="page"':'')+' aria-label="'+escapeHtml(plT('Page {n}',{n:pi}))+'" onclick="plSetPage('+pi+')">'+pi+'</button>'; }
      ph+='<button class="fo-pg" type="button" '+(plState.page>=totalPages?'disabled':'')+' onclick="plSetPage('+(plState.page+1)+')" aria-label="'+escapeHtml(plT('Next page'))+'">Next</button>';
      pn.innerHTML=ph;
    }
  }
}
async function renderProofLog(){
  var host = document.getElementById('pl-body'); if(!host) return;
  host.innerHTML = '<div class="pl-note">Loading proof events...</div>';
  var nativeEvents = [];
  var legacyEvents = [];
  var source = 'unavailable';
  var supabaseAvailable=typeof SUPA_ON!=='undefined'&&SUPA_ON;
  var nativeAvailable=typeof window.osiPublicApi==='function'||typeof window.osiV2ListPublicWireReports==='function';
  if(supabaseAvailable||nativeAvailable){
    var attempts=0, failures=0;
    if(typeof window.osiPublicApi==='function'){
      attempts++;
      try{
        var publicResult=await window.osiPublicApi('osi-v2-case-read',{op:'list_public_cases'});
        var publicCases=Array.isArray(publicResult&&publicResult.cases)?publicResult.cases:[];
        publicCases.forEach(function(item){
          var caseRef=String(item&&item.public_ref||'');
          (Array.isArray(item&&item.proof_log)?item.proof_log:[]).forEach(function(receipt){
            nativeEvents.push(Object.assign({},receipt,{
              proof_source:'native_public_dto',
              item_type:'case',
              item_id:caseRef,
              case_public_ref:caseRef,
              created_at:receipt.occurred_at
            }));
          });
        });
      }catch(e){ failures++; }
    }
    if(typeof window.osiV2ListPublicWireReports==='function'){
      attempts++;
      try{
        var wireResult=await window.osiV2ListPublicWireReports();
        (Array.isArray(wireResult&&wireResult.reports)?wireResult.reports:[]).forEach(function(item){
          var versionRef=String(item&&item.version_public_ref||'');
          (Array.isArray(item&&item.proof_log)?item.proof_log:[]).forEach(function(receipt){
            nativeEvents.push(Object.assign({},receipt,{
              proof_source:'native_public_dto',
              item_type:'wire',
              item_id:versionRef,
              version_public_ref:versionRef,
              wire_report_public_ref:String(item&&item.wire_report_public_ref||''),
              created_at:receipt.occurred_at
            }));
          });
        });
      }catch(e){ failures++; }
    }
    if(supabaseAvailable){
      attempts++;
      try{
        legacyEvents = await supaGet('onchain_events?select=event_type,actor_wallet,item_type,item_id,vote,amount,token,label,tx_sig,created_at&order=created_at.desc&limit=100') || [];
        legacyEvents=legacyEvents.map(function(event){ return Object.assign({},event,{proof_source:'legacy_public_projection',actor_role:''}); });
      }catch(e){ failures++; legacyEvents=[]; }
    }
    var seen={};
    var events=nativeEvents.concat(legacyEvents).filter(function(event){
      var key=[event.event_type,event.item_id,event.actor_wallet,event.tx_sig,event.created_at].map(function(value){return String(value||'');}).join('|');
      if(seen[key]) return false;
      seen[key]=true;
      return true;
    }).sort(function(a,b){return new Date(b.created_at||0)-new Date(a.created_at||0);});
    source = events.length ? (failures ? 'partial' : 'loaded') : (attempts>0&&failures===attempts?'error':(failures?'error':'empty'));
  }
  if(typeof events==='undefined') events=[];
  window.__plDemo = false;
  if(!events.length && source!=='error' && plDemoMode()){ window.__plDemo = true; events = proofLogDemoSample(); source='demo'; }
  window.__plEvents = events;
  window.__plSourceState = source;
  plState.filter='all'; plState.q=''; plState.page=1;
  var s=document.getElementById('pl-search'); if(s) s.value='';
  plMarkFilter('all');
  plPaint();
}
function cfDrawerHtml(b){
  var target = escapeHtml(b.target || b.title || 'case');
  var brief = escapeHtml(b.detail || 'Community intelligence request.');
  var reward = parseFloat(b.reward_sol) || 0;
  var resolved = !!b.winner_wallet;
  var count = ((window.boostCounts||{})[b.id]) || 0;
  var hot = !resolved && count >= 5;
  var status = resolved ? 'closed' : (hot ? 'hot' : 'open');
  var statusLabel = resolved ? 'REVIEWED' : 'SUBMITTED';
  var osi = 'OSI-' + ((pfHash(String(b.id)) % 9000) + 1000);
  var deadline = resolved ? 0 : bountyDeadline(b);
  var _left = deadline - Date.now();
  var timeVal = resolved ? '-' : (deadline && _left>0 ? fmtCountdown(_left) : 'No deadline');
  var filed = b.created_at ? new Date(b.created_at).toLocaleDateString() : '';
  var supVal = reward>0 ? (SOL_MARK+' '+reward+' SOL') : 'Community';
  var applied = !!lsGet('stw_applied',{})[b.id];
  var backed = !!lsGet('stw_boosted',{})[b.id];
  var legacyRoute = location.pathname.toLowerCase().endsWith('/legacy.html');
  var actions;
  if(resolved){
    var wl = escapeHtml(b.winner_label || short(b.winner_wallet));
    actions = '<div class="cf-won">\uD83C\uDFC6 won by '+wl+'</div>'
      + (legacyRoute?'<button class="cf-btn primary" type="button" onclick="caseFileReward()">\u25ce Support the winner</button>':'');
  } else {
    actions = legacyRoute?'<button class="cf-btn primary" type="button" onclick="caseFileApply()">\u2726 Submit a report</button>'
      + '<button class="cf-btn ghost'+(backed?' on':'')+'" type="button" onclick="caseFileBack()">\u2191 '+(backed?'Backed':'Support this case')+'</button>'
      :'<a class="cf-btn ghost" href="./legacy.html">View V1 archive</a>';
  }
  var foot = (filed ? 'Filed '+filed : '') + (backed ? (filed?' \u00b7 ':'')+'you backed this' : '') + (applied ? ((filed||backed)?' \u00b7 ':'')+'you submitted a report' : '');
  return ''
    + '<div class="cf-head"><div class="cf-osi mono">'+osi+'</div><span class="cf-st '+status+'">'+statusLabel+'</span></div>'
    + '<h3 class="cf-title">'+target+'</h3>'
    + cfLifecycle(resolved?2:0)
    + (!resolved ? '<div class="cf-stage-note">Open case, accepting analyst reports. This is not a reviewed public record yet.</div>' : '')
    + '<div class="cf-statrow">'
      + '<div class="cf-stat"><div class="cf-stat-n">'+supVal+'</div><div class="cf-stat-l">Peer support</div></div>'
      + '<div class="cf-stat"><div class="cf-stat-n">'+count+'</div><div class="cf-stat-l">Backing</div></div>'
      + '<div class="cf-stat"><div class="cf-stat-n">'+timeVal+'</div><div class="cf-stat-l">Time left</div></div>'
    + '</div>'
    + '<div class="cf-sec-l">Brief</div><p class="cf-desc">'+brief+'</p>'
    + (foot ? '<div class="cf-foot mono">'+foot+'</div>' : '')
    + '<div class="cf-actions">'+actions+'</div>'
    + '<div class="cf-sec-l">On-chain proof</div><div id="cf-proof" class="cf-proof"><span class="cv-empty mono">Checking signed actions\u2026</span></div>'
    + '<div class="cf-sec-l">Escalation packs</div><div class="cf-packs">AI briefs for the victim, the exchange desk, and law enforcement are prepared after a case is reviewed and published. <a class="cv-a" onclick="closeCaseFile();plNavigate(\'records\')">See reviewed packs \u2192</a></div>'
    + '<div class="cf-note">OSI traces and documents. It cannot recover funds and never promises to. Evidence is public and on-chain: no seed phrases, no private data, no accusations.</div>';
}
// open the apply (report) flow for the case in the drawer, reusing the shared submit path
function caseFileApply(){
  var b = caseFileData; if(!b) return;
  applyCtx = { bid: b.id, target: (b.target||b.title||'case') };
  var nm = document.getElementById('apply-bounty-name'); if(nm) nm.textContent = '\uD83C\uDFAF ' + applyCtx.target;
  var rep = document.getElementById('apply-report'); if(rep) rep.value = '';
  if(typeof clearPickedFile==='function') clearPickedFile('apply');
  if(typeof refreshApplyWalletRow==='function') refreshApplyWalletRow();
  var m = document.getElementById('apply-modal'); if(m) m.classList.add('open');
}
// support the case in the drawer, same signed memo + backend path as the board boost
function caseFileBack(){
  if(!location.pathname.toLowerCase().endsWith('/legacy.html')) return;
  var b = caseFileData; if(!b) return;
  if(lsGet('stw_boosted',{})[b.id]){ if(typeof showToast==='function') showToast('You already backed this case.'); return; }
  var bid = b.id, _bts = Math.floor(Date.now()/1000);
  var subj = String(b.target||b.title||'case').replace(/\|/g,'/');
  var memo = "OSI_CASE_BACKED|case_id=" + (bid||"") + "|subject=" + subj + "|backer=" + (walletPubkey||"") + "|ts=" + _bts;
  withOnchainVote("Support", memo, async function(sig){
    if(bid){ var mine = lsGet('stw_boosted', {}); mine[bid] = { name: (b.target||b.title), tx: sig, ts: Date.now() }; lsSet('stw_boosted', mine); }
    if(typeof recordOnchainEvent==='function') recordOnchainEvent({ event_type:'demand_signal', item_type:'bounty', item_id:bid, label:'pledged demand for '+(b.target||b.title), memo_text:memo, tx_sig:sig });
    if(SUPA_ON && bid){ try{ await supaPost('bounty_boosts', { bounty_id: bid, voter: voterId() }); if(typeof hydrateBoosts==='function') hydrateBoosts(); }catch(e){} }
    if(typeof showToast==='function') showToast('Support recorded on-chain.');
    try{ if(typeof drawFieldOffice==='function') drawFieldOffice(); }catch(e){}
    if(caseFileData && String(caseFileData.id)===String(bid)){ var body=document.getElementById('cf-drawer-body'); if(body) body.innerHTML=cfDrawerHtml(caseFileData); if(typeof cfLoadProof==='function') cfLoadProof(bid); }
  });
}
function caseFileReward(){
  if(!location.pathname.toLowerCase().endsWith('/legacy.html')) return;
  // winner_wallet is set by the maintainer via the signed "Set winner" action
  // (admResolveBounty), so it is an explicitly attested recipient \u2014 never a
  // reported/target wallet. Support is voluntary and non-custodial.
  var b = caseFileData; if(!b || !isSolAddr(b.winner_wallet)) return;
  var reward = parseFloat(b.reward_sol)||0; var payAmt = reward>0?reward:0.1;
  if(typeof openTip==='function') openTip(b.winner_wallet, 'designated bounty winner', payAmt, '\u25ce Support the bounty winner', {kind:'winner', item_type:'bounty', item_id:b.id});
}
function fieldStats(list){
  const host=document.getElementById('field-stats'); if(!host) return;
  const open = list.filter(function(b){ return !b.winner_wallet; }).length;
  const closed = list.filter(function(b){ return !!b.winner_wallet; }).length;
  const pooled = list.reduce(function(s,b){ return s + (parseFloat(b.reward_sol)||0); }, 0);
  host.innerHTML =
      '<div class="fo-op"><div class="fo-op-ic">CASE</div><div class="fo-op-n">'+open+'</div><div class="fo-op-l">Open cases</div><span class="fo-op-sub">Active investigations</span></div>'
    + '<div class="fo-op"><div class="fo-op-ic sol">SOL</div><div class="fo-op-n sol">'+SOL_MARK+' '+pooled+'</div><div class="fo-op-l">Peer support</div><span class="fo-op-sub">Total backing</span></div>'
    + '<div class="fo-op"><div class="fo-op-ic ok">DONE</div><div class="fo-op-n">'+closed+'</div><div class="fo-op-l">Cases resolved</div><span class="fo-op-sub">All time</span></div>';
}
function fieldUpdateDemand(){
  document.querySelectorAll('.fo-demand-bar[data-bid]').forEach(function(bar){
    const c = ((window.boostCounts||{})[bar.dataset.bid]) || 0;
    bar.style.width = Math.min(100, c*12) + '%';
  });
}
function fieldFilter(f){ fieldState.filter=f; fieldState.page=1; document.querySelectorAll('.fo-fil').forEach(function(b){ b.classList.toggle('active', b.dataset.f===f); }); drawFieldOffice(); }
function fieldSort(s){ fieldState.sort=s; fieldState.page=1; document.querySelectorAll('.fo-sort').forEach(function(b){ b.classList.toggle('active', b.dataset.s===s); }); drawFieldOffice(); }
// ---- My Cases: cases opened from this wallet or drafted on this device ----
function foMyIds(){ var ids={}; (lsGet('stw_bounties',[])||[]).forEach(function(x){ if(x&&x.id) ids[String(x.id)]=1; }); return ids; }
function foIsMine(b){
  if(!b) return false;
  if(typeof walletPubkey!=='undefined' && walletPubkey && b.created_by && String(b.created_by)===String(walletPubkey)) return true;
  return !!foMyIds()[String(b.id)];
}
function fieldMine(on){
  fieldState.mine = !!on;
  fieldState.page = 1;
  var my=document.getElementById('fr-mycases'), fo=document.getElementById('fr-fieldoffice');
  if(my) my.classList.toggle('active', fieldState.mine);
  if(fo) fo.classList.toggle('active', !fieldState.mine);
  var t=document.getElementById('fo-title'), s=document.getElementById('fo-sub'), e=document.getElementById('fo-eyebrow');
  if(t) t.textContent = fieldState.mine ? 'My Cases' : 'The Field Office';
  if(s) s.textContent = fieldState.mine
    ? 'Every case opened from your wallet or drafted on this device. Track their stage, back them, or open the full file.'
    : 'Open cases, trace fund flows, and publish reviewed Solana incident records.';
  if(e) e.textContent = fieldState.mine ? 'Your docket' : 'Command Center';
  drawFieldOffice();
  try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(err){ try{ window.scrollTo(0,0); }catch(e2){} }
}
// ---- Verify on Solana: always resolves to Solscan (the case's own signed trail) ----
function fieldPage(p){ fieldState.page = p|0; drawFieldOffice(); var q=document.getElementById('field-cases'); if(q){ try{ q.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){} } }
function foVerify(){
  var b=caseFileData; if(!b) return;
  var sig=b.tx||b.tx_sig||'';
  if(sig){ try{ window.open('https://solscan.io/tx/'+encodeURIComponent(String(sig)),'_blank','noopener'); }catch(e){} return; }
  if(!SUPA_ON){ showToast('No signed on-chain actions recorded for this case yet. Backing it writes the first memo.'); return; }
  var win=null; try{ win=window.open('about:blank','_blank'); }catch(e){}
  supaGet('onchain_events?select=tx_sig&item_id=eq.'+encodeURIComponent(String(b.id))+'&order=created_at.asc&limit=1')
    .then(function(evs){
      var s2=evs && evs[0] && evs[0].tx_sig;
      if(s2){
        var u='https://solscan.io/tx/'+encodeURIComponent(String(s2));
        if(win){ try{ win.location=u; }catch(e){ try{ win.close(); }catch(e2){} try{ window.open(u,'_blank','noopener'); }catch(e3){} } }
        else { try{ window.open(u,'_blank','noopener'); }catch(e){} }
      } else {
        if(win){ try{ win.close(); }catch(e){} }
        showToast('No signed on-chain actions for this case yet. Backing it writes the first memo.');
      }
    })
    .catch(function(){ if(win){ try{ win.close(); }catch(e){} } showToast('Could not reach the proof log right now.'); });
}
// ===== Operations deck: latest activity, recent proof log, analyst desk (real data only) =====
function fdAgo(ts){ var t=new Date(ts||0).getTime(); if(!t||isNaN(t)) return ''; var m=Math.floor((Date.now()-t)/60000); if(m<1) return 'just now'; if(m<60) return m+'m ago'; var h=Math.floor(m/60); if(h<24) return h+'h ago'; return Math.floor(h/24)+'d ago'; }
function foDeckActivity(){
  var host=document.getElementById('fd-activity'); if(!host) return;
  var rows=(fieldState.data||[]).slice().sort(function(a,b){ return new Date(b.created_at||0)-new Date(a.created_at||0); }).slice(0,3);
  if(!rows.length){ host.innerHTML='<div class="fd-empty mono">No case activity yet. Open the first case, it is free.</div>'; return; }
  host.innerHTML=rows.map(function(b){
    var osi='OSI-'+((pfHash(String(b.id))%9000)+1000);
    var t=escapeHtml(b.target||b.title||'case');
    return '<div class="fd-it" role="button" tabindex="0" onclick="fieldRowClick(\''+escapeHtml(String(b.id))+'\')"><span class="fd-ic">\u25a3</span><div class="fd-tx"><b>Case '+osi+' opened</b><span>'+t+'</span></div><span class="fd-ago mono">'+fdAgo(b.created_at)+'</span></div>';
  }).join('');
}
async function foDeckProof(){
  var host=document.getElementById('fd-proof'); if(!host) return;
  if(!SUPA_ON){ host.innerHTML='<div class="fd-empty mono">Signed on-chain actions appear here when the backend is connected.</div>'; return; }
  try{
    var evs=await supaGet('onchain_events?select=event_type,tx_sig,created_at,actor_wallet&order=created_at.desc&limit=3');
    if(!evs || !evs.length){ host.innerHTML='<div class="fd-empty mono">No signed on-chain actions yet. Backing a case writes the first memo.</div>'; return; }
    host.innerHTML=evs.map(function(ev){
      var sig=String(ev.tx_sig||'');
      var right=sig ? ('<a class="fd-ago mono" href="https://solscan.io/tx/'+encodeURIComponent(sig)+'" target="_blank" rel="noopener">'+escapeHtml(sig.slice(0,4)+'\u2026'+sig.slice(-4))+' \u2197</a>')
                    : ('<span class="fd-ago mono">'+fdAgo(ev.created_at)+'</span>');
      return '<div class="fd-it"><span class="fd-ic sol">\u26d3</span><div class="fd-tx"><b>'+escapeHtml(String(ev.event_type||'SIGNED_ACTION'))+'</b><span>by '+escapeHtml(raShortW(ev.actor_wallet))+' \u00b7 '+fdAgo(ev.created_at)+'</span></div>'+right+'</div>';
    }).join('');
  }catch(e){ host.innerHTML='<div class="fd-empty mono">Proof log unavailable right now.</div>'; }
}
async function foDeckAnalysts(){
  var host=document.getElementById('fd-analysts'); if(!host) return;
  if(!SUPA_ON){ host.innerHTML='<div class="fd-empty mono">The verified analyst roster loads when the backend is connected.</div>'; return; }
  try{
    if(!window.VERIFIED_ANALYSTS) await loadAnalysts();
    var m=window.VERIFIED_ANALYSTS||{}; var ws=Object.keys(m);
    if(!ws.length){ host.innerHTML='<div class="fd-empty mono">No verified analysts on the roster yet. Be the first to join.</div>'; return; }
    host.innerHTML=ws.slice(0,3).map(function(w){
      var a=m[w]||{}; var nm=escapeHtml(a.handle||a.name||raShortW(w));
      return '<div class="fd-it"><span class="fd-ic vio">\u25ce</span><div class="fd-tx"><b>'+nm+'</b><span class="mono">'+escapeHtml(raShortW(w))+'</span></div><span class="fd-ago mono">\u2605 verified</span></div>';
    }).join('') + '<div class="fd-count mono">'+ws.length+' verified analyst'+(ws.length===1?'':'s')+' on the roster</div>';
  }catch(e){ host.innerHTML='<div class="fd-empty mono">Roster unavailable right now.</div>'; }
}
function foDeckRender(){ try{ foDeckActivity(); }catch(e){} try{ foDeckProof(); }catch(e){} try{ foDeckAnalysts(); }catch(e){} }

function fieldOpenForm(){ var m=document.getElementById('fo-modal'); if(!m) return; m.classList.add('open'); document.body.style.overflow='hidden'; var t=document.getElementById('bf-target'); if(t) setTimeout(function(){ try{t.focus();}catch(e){} },60); }
function fieldCloseForm(){ var m=document.getElementById('fo-modal'); if(m) m.classList.remove('open'); document.body.style.overflow=''; }
document.addEventListener('keydown', function(e){ if(e.key==='Escape'){ var m=document.getElementById('fo-modal'); if(m && m.classList.contains('open')) fieldCloseForm(); var x=document.getElementById('apx-modal'); if(x && x.classList.contains('open')) apxClose(); var c=document.getElementById('chx-modal'); if(c && c.classList.contains('open')) chxClose(); var rv=document.getElementById('rv-drawer'); if(rv && rv.classList.contains('open')) rvClose(); } });

// Multiple CORS-friendly public RPCs so one flaky endpoint never blocks signing.
// Phantom itself broadcasts the transaction; these are only used to fetch a recent blockhash.
const RPC_FALLBACKS = [
  "https://solana-rpc.publicnode.com",
  "https://api.mainnet-beta.solana.com",
  "https://solana.drpc.org",
  "https://endpoints.omniatech.io/v1/sol/mainnet/public"
];
async function fetchRecentBlockhash(){
  if(!window.solanaWeb3 || !solanaWeb3.Connection) return null;
  const C = solanaWeb3.Connection;
  for(var pass=0; pass<2; pass++){
    for(var k=0; k<RPC_FALLBACKS.length; k++){
      try{
        var conn = new C(RPC_FALLBACKS[k], "confirmed");
        var r = await Promise.race([
          conn.getLatestBlockhash("confirmed"),
          new Promise(function(_,rej){ setTimeout(function(){ rej(new Error("rpc-timeout")); }, 7000); })
        ]);
        if(r && r.blockhash) return r.blockhash;
      }catch(e){ /* try the next endpoint */ }
    }
  }
  return null;
}

// getBalance with automatic fallback: try Helius first, then the public RPC.
const fmt = n => n>=1e6 ? (n/1e6).toFixed(2)+"M" : n>=1e3 ? (n/1e3).toFixed(1)+"K" : n.toLocaleString();
const fmtFull = n => Math.round(n).toLocaleString();
const short = a => a.slice(0,4)+"…"+a.slice(-4);

let SOL_PRICE = 0;




// fetch live balances for a card's wallets via Solana RPC

// Live SOL price. It feeds one optional line: the approximate USD value in the
// legacy support dialog (legacy.html). It used to be fetched on every page
// load, where the free CoinGecko API often answers 429 and printed a console
// error on every surface for a figure no V2 page shows. Now it is fetched only
// when that dialog opens: one request at a time, reused for five minutes, and
// after a failure not asked again for a minute. A failure leaves the line empty.
var SOL_PRICE_TTL_MS = 5 * 60 * 1000;
var SOL_PRICE_RETRY_MS = 60 * 1000;
var solPriceAt = 0, solPriceFailedAt = 0, solPriceInflight = null;
function loadPrice(){
  var now = Date.now();
  if(SOL_PRICE && now - solPriceAt < SOL_PRICE_TTL_MS) return Promise.resolve(SOL_PRICE);
  if(solPriceInflight) return solPriceInflight;
  if(solPriceFailedAt && now - solPriceFailedAt < SOL_PRICE_RETRY_MS) return Promise.resolve(SOL_PRICE);
  solPriceInflight = (async function(){
    try{
      const r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana,bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true');
      if(!r.ok) throw new Error('price_http_'+r.status);
      const j = await r.json();
      if(!j || !j.solana || !(Number(j.solana.usd) > 0)) throw new Error('price_unavailable');
      SOL_PRICE = Number(j.solana.usd);
      solPriceAt = Date.now(); solPriceFailedAt = 0;
      const sp=document.getElementById('s-price'); if(sp) sp.textContent = `at $${SOL_PRICE.toLocaleString()} / SOL`;
      if(window.__declared){ const su=document.getElementById('s-usd'); if(su) su.textContent = '$'+fmt(window.__declared*SOL_PRICE); }
      setTk('sol', j.solana.usd, j.solana.usd_24h_change);
      if(j.bitcoin)  setTk('btc', j.bitcoin.usd,  j.bitcoin.usd_24h_change);
      if(j.ethereum) setTk('eth', j.ethereum.usd, j.ethereum.usd_24h_change);
    }catch(e){
      solPriceFailedAt = Date.now();
      const su=document.getElementById('s-usd'); if(su) su.textContent='-';
      const sp=document.getElementById('s-price'); if(sp) sp.textContent='price unavailable';
    }
    return SOL_PRICE;
  })().finally(function(){ solPriceInflight = null; });
  return solPriceInflight;
}

// ===== WSJ-style ticker (all tabs): live SOL/BTC/ETH + declared treasury holdings =====
// Treasury figures are self-declared public holdings (snapshot, late 2025/early 2026
// from Yahoo Finance, Helius, CoinGecko). Edit freely as companies update disclosures.
const SOL_TREASURIES = [];
function tickerUnit(){
  let s='';
  s+='<span class="tk"><span class="tk-sym">SOL</span><span class="tk-val tk-sol-val">\u2026</span><span class="tk-chg tk-sol-chg"></span></span>';
  s+='<span class="tk"><span class="tk-sym">BTC</span><span class="tk-val tk-btc-val">\u2026</span><span class="tk-chg tk-btc-chg"></span></span>';
  s+='<span class="tk"><span class="tk-sym">ETH</span><span class="tk-val tk-eth-val">\u2026</span><span class="tk-chg tk-eth-chg"></span></span>';
  SOL_TREASURIES.forEach(function(x){
    s+='<span class="tk tk-tre"><span class="tk-dot"></span><span class="tk-sym">'+x.t+'</span><span class="tk-sol">'+fmtFull(x.sol)+' SOL declared</span></span>';
  });
  return s;
}
function renderTicker(){
  const tr=document.getElementById('wsj-track'); if(!tr) return;
  tr.innerHTML = tickerUnit()+tickerUnit(); // two copies => seamless loop
}
function setTk(cls, price, chg){
  if(price==null) return;
  const txt='$'+Number(price).toLocaleString(undefined,{maximumFractionDigits: price<10?2:0});
  document.querySelectorAll('.tk-'+cls+'-val').forEach(function(el){ el.textContent=txt; });
  document.querySelectorAll('.tk-'+cls+'-chg').forEach(function(el){
    if(chg==null || isNaN(chg)){ el.textContent=''; return; }
    const up=chg>=0;
    el.textContent=(up?'\u25b2':'\u25bc')+Math.abs(chg).toFixed(1)+'%';
    el.className='tk-chg tk-'+cls+'-chg '+(up?'tk-up':'tk-down');
  });
}

// ===== Recent activity feed (homepage right rail) =====
function raTimeAgo(ts){
  if(!ts) return '';
  const diff=Date.now()-new Date(ts).getTime(); const m=Math.floor(diff/60000);
  if(m<1) return plT('just now'); if(m<60) return plT('{count}m ago',{count:m});
  const h=Math.floor(m/60); if(h<24) return plT('{count}h ago',{count:h});
  const d=Math.floor(h/24); if(d<30) return plT('{count}d ago',{count:d});
  try{ return new Date(ts).toLocaleDateString(plLocale(),{month:'short',day:'numeric',timeZone:'UTC'}); }catch(e){ return ''; }
}
function raItem(kind, title, sub, ts){
  const ic = kind==='rep' ? '<span class="ra-ic rep">\u25a4</span>'
           : kind==='bnt' ? '<span class="ra-ic bnt">\u25ce</span>'
           : kind==='req' ? '<span class="ra-ic req">\u2316</span>'
           :                '<span class="ra-ic cas">\u2605</span>';
  return '<div class="ra-item">'+ic+'<div class="ra-tx"><div class="ra-t">'+escapeHtml(sub)+' <b>'+escapeHtml(title)+'</b></div><div class="ra-m">'+raTimeAgo(ts)+'</div></div></div>';
}
function raCaseSeed(label){
  return (window.CASE_STUDIES||[]).map(function(c){ return raItem('cas', c.company+' ('+c.ticker+')', label, null); }).join('');
}
async function renderActivity(){
  const host=document.getElementById('activity-feed'); if(!host) return;
  const seed=raCaseSeed('Case file published:');
  host.innerHTML='<div class="ra-feed">'+(seed||'<div class="ra-empty">Activity will appear here as reports, bounties, and requests get published.</div>')+'</div>';
  if(!SUPA_ON) return;
  try{
    let signed='';
    try{ const ev=await supaGet('onchain_events?select=event_type,actor_wallet,item_type,item_id,vote,amount,token,label,tx_sig,created_at&order=created_at.desc&limit=10'); signed=(ev||[]).map(raSignedItem).join(''); }catch(_e){ /* table may not exist yet */ }
    const reps=await supaGet('reports?select=company,bounty,created_at&approved=eq.true&order=created_at.desc&limit=8');
    const bnts=await supaGet('bounties?select=target,title,created_at&approved=eq.true&order=created_at.desc&limit=8');
    const reqs=await supaGet('requests?select=name,created_at&approved=eq.true&order=created_at.desc&limit=8');
    const items=[];
    (reps||[]).forEach(function(r){ items.push({kind:'rep', title:r.company||r.bounty||'attribution report', sub:'New report:', ts:r.created_at}); });
    (bnts||[]).forEach(function(b){ items.push({kind:'bnt', title:b.target||b.title||'case', sub:'Case opened:', ts:b.created_at}); });
    (reqs||[]).forEach(function(q){ items.push({kind:'req', title:q.name||'wallet request', sub:'New request:', ts:q.created_at}); });
    var _cut=Date.now()-60*86400000;
    var _recent=items.filter(function(it){ var t=new Date(it.ts||0).getTime(); return t>0 && t>=_cut; });
    _recent.sort(function(a,b){ return new Date(b.ts||0)-new Date(a.ts||0); });
    const live=_recent.slice(0,12).map(function(it){ return raItem(it.kind, it.title, it.sub, it.ts); }).join('');
    host.innerHTML='<div class="ra-feed">'+signed+live+raCaseSeed('Case file:')+'</div>';
  }catch(e){ /* keep the seed view on failure */ }
}
// Dates, relative times and recorded decisions are composed in script, so a
// language switch repaints the already loaded receipts instead of refetching.
if(typeof window.addEventListener==='function') window.addEventListener('osi:localechange',function(){ if(document.getElementById('pl-body')&&window.__plEvents) try{ plPaint(); }catch(e){} });
