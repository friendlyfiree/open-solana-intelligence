/* Native V2 Wire intake, review, publication and public detail. */
(function(){
  'use strict';

  var WIRE_URL=SUPABASE_URL+'/functions/v1/osi-v2-wire';
  var PROOF_REFRESH_MARGIN_SECONDS=30;
  var state={
    reportRef:null,isRevision:false,idempotency:'',pending:null,returnFocus:null,
    cacheWallet:'',reports:[],busy:false,queue:[],current:null,tab:'overview',
    detailFocus:null,capabilities:null,governanceBusy:false,reviewBusy:false,
    summaryManual:false,summaryDrafting:false,receipt:null,detailLoadToken:0,
    capabilityLoadToken:0
  };

  function esc(value){
    return String(value==null?'':value).replace(/[&<>"']/g,function(char){
      return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];
    });
  }
  function short(value){value=String(value||'');return value.length>18?value.slice(0,8)+'...'+value.slice(-6):value;}
  function label(value){return String(value||'').replace(/_/g,' ').replace(/\b\w/g,function(char){return char.toUpperCase();});}
  // Lifecycle and decision words read in sentence case ("In review"), and an
  // evidence kind reads as a noun a reader knows, not as its storage code.
  function stateLabel(value){var text=String(value||'').replace(/_/g,' ').trim().toLowerCase();return text?text.charAt(0).toUpperCase()+text.slice(1):'';}
  var EVIDENCE_KIND_LABELS={onchain_tx:'Solana transaction',wallet:'Wallet',url:'Source URL'};
  function kindLabel(kind){return EVIDENCE_KIND_LABELS[String(kind||'')]||stateLabel(kind);}
  // A recorded decision reads as what happened ("Approved"), not as the verb
  // on the button that cast it.
  var DECISION_LABELS={approve:'Approved',reject:'Rejected',request_revision:'Revision requested',abstain:'Abstained',accept:'Accepted',admit:'Admitted',reject_inadmissible:'Rejected as inadmissible'};
  function decisionLabel(value){return DECISION_LABELS[String(value||'').toLowerCase()]||stateLabel(value);}
  function t(key,variables){return typeof window.osiT==='function'?window.osiT(key,variables):String(key||'').replace(/\{([a-zA-Z0-9_]+)\}/g,function(_,name){return variables&&Object.prototype.hasOwnProperty.call(variables,name)?String(variables[name]):'{'+name+'}';});}
  function sasSlot(wallet,role){role=String(role||'').toLowerCase();return['analyst','verified_analyst','senior_analyst','probationary_analyst'].indexOf(role)>=0?'<span data-sas-wallet="'+esc(wallet)+'" data-sas-role="'+esc(role)+'"></span>':'';}
  function dateText(value){var date=new Date(value||''),selected=window.OSI_I18N&&typeof window.OSI_I18N.getLocale==='function'?window.OSI_I18N.getLocale():(typeof document!=='undefined'&&document.documentElement?document.documentElement.lang:''),locale=String(selected||'en').toLowerCase()==='tr'?'tr-TR':'en-US';return isNaN(date.getTime())?'Not recorded':date.toLocaleString(locale,{dateStyle:'medium',timeStyle:'short',hourCycle:'h23',timeZone:'UTC'})+' UTC';}
  function randomKey(){var id=crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2);return'wire:'+id.replace(/[^A-Za-z0-9.-]/g,'');}
  function privateGeneration(){return typeof window.osiV2PrivateCacheGeneration==='function'?window.osiV2PrivateCacheGeneration():0;}
  function assertPrivateGeneration(generation){if(generation!==privateGeneration())throw new Error('private_session_changed');}
  function headers(){var token=typeof SUPA_AUTH_TOKEN==='string'&&SUPA_AUTH_TOKEN?SUPA_AUTH_TOKEN:SUPABASE_ANON_KEY;return{'Content-Type':'application/json','apikey':SUPABASE_ANON_KEY,'Authorization':'Bearer '+token};}
  var WIRE_NON_MUTATING_OPS={
    capabilities:1,get_public_wire_report:1,list_my_wire_reports:1,
    list_public_wire_reports:1,list_wire_review_queue:1
  };
  async function api(body){
    var response=await fetch(WIRE_URL,{method:'POST',headers:headers(),body:JSON.stringify(body)}),payload={};
    try{payload=await response.json();}catch(_){payload={ok:false,error:'invalid_server_response'};}
    if(!response.ok||payload.ok!==true){var failure=new Error(payload.error||('request_failed_'+response.status));failure.status=response.status;throw failure;}
    // A Wire submission, review or publication changes the public feed.
    if(WIRE_NON_MUTATING_OPS[body&&body.op]!==1&&typeof window.osiPublicReadInvalidate==='function'){
      window.osiPublicReadInvalidate();
    }
    return payload;
  }
  function userError(error){
    var code=String(error&&error.message||'request_failed');
    var messages={
      wire_writes_disabled:'Wire submission is safely disabled while rollout checks are incomplete.',
      wire_writes_disabled_or_unavailable:'Wire submission is safely disabled or temporarily unavailable.',
      wire_report_not_available:'This Wire Report is not available to this wallet.',
      wire_payload_rejected:'The Wire content or evidence did not pass server validation. Your draft is safe. Check the fields and evidence formats, then submit again.',
      proof_binding_rejected:'The proof expired or no longer matches this exact Wire version. Your draft is safe. Submit again to prepare a fresh proof.',
      lineage_changed_retry:'Another version advanced this Wire Report. Reload and prepare a fresh revision.',
      transaction_not_confirmed:'The Memo transaction is not confirmed yet. Retry safely with the same proof.',
      rpc_unavailable:'Solana confirmation is temporarily unavailable. Retry safely with the same transaction.',
      wrong_cluster:'The RPC did not identify Solana mainnet. No Wire version was created.',
      rpc_invalid_response:'Solana RPC returned an incomplete response. Retry safely with the same transaction.',
      wrong_signer:'The confirmed transaction signer is not the Wire author wallet.',
      wrong_memo:'The confirmed transaction does not contain the exact prepared Memo.',
      transaction_failed:'The Solana transaction failed. No Wire version was created.',
      rate_limited:'Wire proof requests are rate limited. Wait, then try again.',
      prohibited_secret_material:'Remove any seed phrase, private key, access token, or other secret material.',
      prohibited_illegal_access_material:'Illegal-access material cannot be submitted.',
      prohibited_personal_data:'Remove doxxing, payment-card numbers, or government identity numbers.',
      read_session_disabled_or_unavailable:'Private read sessions are safely disabled or temporarily unavailable.',
      read_session_required:'Unlock private views with one wallet signature.',
      read_session_scope_denied:'This view is open to verified analysts, and this wallet does not hold that standing yet. Nothing is wrong with your session: the surfaces your wallet can reach stay open, and no further signature will be asked for this one.',
      read_session_expired:'Your private working session genuinely lapsed. Sign once to unlock a new bounded session; your draft is preserved.',
      read_session_wrong_origin:'This private session belongs to a different site origin.',
      read_session_wrong_wallet:'This private session belongs to a different wallet.',
      read_session_wrong_scope:'Refresh private access explicitly for this role.',
      read_session_tampered:'The private session token failed server verification.'
      ,not_eligible_analyst:'Only an eligible analyst can take this action.'
      ,not_authorized_or_conflicted:'This wallet is not authorized or is conflicted from the exact action.'
      ,case_writes_disabled:'Case writes are safely disabled, so promotion is unavailable.'
      ,wire_and_payment_writes_required:'Wire support is safely disabled until both rollout gates are enabled.'
      ,active_challenge_exists:'This wallet already has an active challenge against the exact version.'
      ,challenge_maintenance_unavailable:'Challenge timeout maintenance is temporarily unavailable, so this action failed closed.'
      ,not_eligible_or_full_maintainer:'Only an eligible analyst or full double-gated maintainer can take this action.'
      ,not_eligible_for_wire_queue:'This wallet is not authorized for the restricted Wire queue.'
      ,bad_signature:'The wallet signature did not verify for this exact action.'
      ,private_session_changed:'Private access changed while this action was running. Reopen the exact task.'
      ,'evidence URL is invalid':'One evidence link is not a public https:// address.'
      ,'transaction reference is invalid':'One transaction signature is not a valid Solana signature.'
      ,'evidence ref is invalid':'One evidence line is empty or too long.'
      ,'duplicate evidence item':'The same evidence reference appears twice.'
      ,'actor_wallet is invalid':'One evidence wallet address is not a valid Solana address.'
      ,'evidence is invalid':'A Wire Report can include at most 12 evidence references.'
      ,'Wire title is invalid':'The public-safe title must be 3 to 160 characters.'
      ,'Wire summary is invalid':'The public-safe summary must be 10 to 10,000 characters.'
      ,'Wire analysis is invalid':'The analysis must be 20 to 100,000 characters.'
      ,'Wire uncertainties is invalid':'Uncertainties and limits can be at most 10,000 characters.'
      ,bad_wire_payload:'The Wire content or evidence did not pass server validation. Your draft is safe. Check the fields and evidence formats, then submit again.'
      ,body_too_large:'This submission is larger than the server accepts. Shorten the longest field and try again.'
    };
    if(messages[code])return messages[code];
    // A wallet failure carries free text or a numeric provider code, never a
    // server code, so the step that opens Phantom explains itself instead of
    // printing a raw provider string.
    var walletDetail=typeof walletErrorDetail==='function'?walletErrorDetail(error):'';
    if(walletDetail)return walletDetail;
    return code.replace(/_/g,' ');
  }
  function wireBootstrapUnavailableReason(item,maintainerAccess){
    if(maintainerAccess!==true)return'';
    var reason=String(item&&item.maintainer_bootstrap_reason_code||'').trim();
    return reason
      ? (typeof t==='function'?t:function(key,vars){return key.replace('{reason}',vars.reason);})('Maintainer bootstrap is unavailable for this exact Wire version: {reason}.',{reason:reason.replace(/_/g,' ')})
      : 'Maintainer bootstrap is unavailable for this exact Wire version because the server did not explicitly authorize it.';
  }
  async function ensureWallet(){
    if(!walletPubkey&&typeof toggleWallet==='function')await toggleWallet();
    if(!walletPubkey)throw new Error('Connect a Solana wallet to continue.');
    return walletPubkey;
  }
  async function sessionRead(){
    if(typeof window.osiV2ReadSession!=='function')throw new Error('read_session_disabled_or_unavailable');
    var session=await window.osiV2ReadSession(['wire:mine'],{allowUnlock:true});
    var generation=privateGeneration();
    var result=await api({op:'list_my_wire_reports',wallet:session.wallet,read_session:session.token});
    assertPrivateGeneration(generation);return result;
  }
  function status(text,kind){var node=document.getElementById('osi-wire-form-status');if(node){node.textContent=text||'';node.className='osi-form-status mono '+(kind||'');}}
  function draftPublicSummary(value){
    return String(value||'').replace(/\s+/g,' ').trim().slice(0,4000);
  }
  // Links are split on new lines and on a comma that starts another link, so
  // an https URL that contains a comma stays whole and two links on one line
  // never merge into one. Addresses and signatures may be comma-separated.
  function lines(id,kind){var node=document.getElementById(id);if(!node)return[];return String(node.value||'').split(kind==='url'?/\r?\n|,\s+(?=https?:\/\/)/i:/[\r\n,]+/).map(function(value){value=value.trim();return kind==='url'?value.replace(/,+$/,'').trim():value;}).filter(Boolean).map(function(ref){return{kind:kind,ref:ref};});}
  function payload(){
    return{
      title_public_safe:document.getElementById('osi-wire-title').value,
      content_public_safe:document.getElementById('osi-wire-summary').value,
      body_private:document.getElementById('osi-wire-analysis').value,
      uncertainties_private:document.getElementById('osi-wire-uncertainties').value,
      revision_reason_code:state.isRevision?document.getElementById('osi-wire-revision-reason').value:null,
      evidence:lines('osi-wire-wallets','wallet').concat(lines('osi-wire-transactions','onchain_tx'),lines('osi-wire-urls','url'))
    };
  }
  function proofWindowSeconds(prepared){
    var issued=Number(prepared&&prepared.issued_at),expires=Number(prepared&&prepared.expires_at);
    return Number.isFinite(issued)&&Number.isFinite(expires)&&expires>issued?expires-issued:0;
  }
  function pendingProofUsable(pending,nowMs){
    var preparedAt=Number(pending&&pending.preparedAt),windowSeconds=proofWindowSeconds(pending&&pending.prepared);
    if(!Number.isFinite(preparedAt)||preparedAt<=0||windowSeconds<=PROOF_REFRESH_MARGIN_SECONDS)return false;
    return Number(nowMs)-preparedAt<(windowSeconds-PROOF_REFRESH_MARGIN_SECONDS)*1000;
  }
  function draftKey(wallet,reportRef){return'wire:'+String(wallet||'')+':'+String(reportRef||'new');}
  function saveDraft(){
    if(!walletPubkey||typeof window.osiV2SaveDraft!=='function')return;
    window.osiV2SaveDraft(draftKey(walletPubkey,state.reportRef),{wire:payload(),safety:!!document.getElementById('osi-wire-safety').checked});
  }
  function restoreDraft(wallet,reportRef){
    if(typeof window.osiV2LoadDraft!=='function')return false;
    var saved=window.osiV2LoadDraft(draftKey(wallet,reportRef));if(!saved||!saved.wire)return false;
    document.getElementById('osi-wire-title').value=saved.wire.title_public_safe||'';
    document.getElementById('osi-wire-summary').value=saved.wire.content_public_safe||'';
    document.getElementById('osi-wire-analysis').value=saved.wire.body_private||'';
    document.getElementById('osi-wire-uncertainties').value=saved.wire.uncertainties_private||'';
    document.getElementById('osi-wire-revision-reason').value=saved.wire.revision_reason_code||'';
    setEvidence(saved.wire.evidence||[]);document.getElementById('osi-wire-safety').checked=saved.safety===true;return true;
  }
  function queueDraftKey(wallet){return'wire-review:'+String(wallet||'');}
  function saveQueueDraft(){
    if(!state.queue.length||!walletPubkey||typeof window.osiV2SaveDraft!=='function')return;
    var values={};document.querySelectorAll('[data-wire-queue-card]').forEach(function(card){var ref=card.getAttribute('data-wire-queue-card'),decision=card.querySelector('[data-wire-review-decision]'),rationale=card.querySelector('[data-wire-review-rationale]'),note=card.querySelector('[data-wire-review-note]');if(ref&&(decision||rationale||note))values[ref]={decision:decision&&decision.value||'',rationale:rationale&&rationale.value||'',note:note&&note.value||''};});
    if(Object.keys(values).length)window.osiV2SaveDraft(queueDraftKey(walletPubkey),values);
  }
  function restoreQueueDraft(){
    if(typeof window.osiV2LoadDraft!=='function')return;var values=window.osiV2LoadDraft(queueDraftKey(walletPubkey))||{};
    Object.keys(values).forEach(function(ref){var card=document.querySelector('[data-wire-queue-card="'+ref+'"]'),saved=values[ref]||{};if(!card)return;var decision=card.querySelector('[data-wire-review-decision]'),rationale=card.querySelector('[data-wire-review-rationale]'),note=card.querySelector('[data-wire-review-note]');if(decision&&saved.decision)decision.value=saved.decision;if(rationale)rationale.value=saved.rationale||'';if(note)note.value=saved.note||'';});
  }
  function setEvidence(items){
    var by={wallet:[],onchain_tx:[],url:[]};(items||[]).forEach(function(item){if(by[item.kind])by[item.kind].push(item.ref);});
    document.getElementById('osi-wire-wallets').value=by.wallet.join('\n');
    document.getElementById('osi-wire-transactions').value=by.onchain_tx.join('\n');
    document.getElementById('osi-wire-urls').value=by.url.join('\n');
  }
  async function loadMine(){var wallet=await ensureWallet(),result=await sessionRead();state.cacheWallet=wallet;state.reports=result.reports||[];return state.reports;}
  function syncBodyLock(){var modal=document.getElementById('osi-wire-modal');document.body.style.overflow=modal&&modal.classList.contains('open')?'hidden':'';}

  async function openWireForm(reportRef){
    var generation;
    state.returnFocus=document.activeElement;
    try{
      var wallet=await ensureWallet();
      generation=privateGeneration();
      var capability=await api({op:'capabilities',wallet:wallet});
      assertPrivateGeneration(generation);
      applyIntakeCapability(capability);syncWireActionNote();
      if(capability.wire_writes_enabled!==true)throw new Error('wire_writes_disabled');
      var form=document.getElementById('osi-wire-form');form.reset();localizePlaceholders();
      Object.keys(WIRE_FIELD_MESSAGES).forEach(function(id){clearFieldError(document.getElementById(id));});
      state.summaryManual=false;
      var summaryInput=document.getElementById('osi-wire-summary');if(summaryInput)summaryInput.removeAttribute('data-auto-draft');
      state.reportRef=reportRef||null;state.isRevision=!!reportRef;state.pending=null;state.idempotency=randomKey();state.receipt=null;if(typeof window.osiV2ClearSubmissionReceipt==='function')window.osiV2ClearSubmissionReceipt('osi-wire-receipt');
      var revision=document.getElementById('osi-wire-revision-wrap'),reason=document.getElementById('osi-wire-revision-reason');
      revision.hidden=!state.isRevision;reason.required=state.isRevision;
      var context=document.getElementById('osi-wire-context');
      if(state.isRevision){
        var reports=state.cacheWallet===wallet?state.reports:await loadMine();
        assertPrivateGeneration(generation);
        var report=reports.find(function(row){return row.wire_report_public_ref===reportRef;});
        if(!report||report.revision_eligible!==true)throw new Error('wire_report_not_available');
        var current=(report.versions||[]).find(function(version){return version.version_ref===report.current_version_ref;})||(report.versions||[]).slice(-1)[0];
        document.getElementById('osi-wire-title').value=current.title_public_safe||'';
        document.getElementById('osi-wire-summary').value=current.content_public_safe||'';
        document.getElementById('osi-wire-analysis').value=current.body_private||'';
        document.getElementById('osi-wire-uncertainties').value=current.uncertainties_private||'';
        setEvidence(current.evidence||[]);
        context.innerHTML='<code>'+esc(reportRef)+'</code> <span>'+esc(t('Revision. Next version {n}',{n:Number(report.current_version_no)+1}))+'</span>';
      }else context.textContent='New standalone finding. Initial immutable version 1.';
      restoreDraft(wallet,state.reportRef);
      state.summaryManual=!!document.getElementById('osi-wire-summary').value;
      var modal=document.getElementById('osi-wire-modal');modal.classList.add('open');syncBodyLock();status('');
      // Take focus only if the person has not already put it inside this form.
      // The delay lets the surface settle, but during it someone can click
      // straight into the field they actually want and start typing, and pulling
      // the cursor back to the first field mid-sentence loses what they wrote.
      // Anything outside the form, including the control that opened it or a
      // button that has since been re-rendered away, is not a person typing, so
      // the convenience of landing in the first field is kept.
      setTimeout(function(){
        var target=document.getElementById('osi-wire-title');
        var host=document.getElementById('osi-wire-form');
        if(!target)return;
        if(host&&document.activeElement&&host.contains(document.activeElement))return;
        target.focus();
      },40);
    }catch(error){if(generation==null||generation===privateGeneration()){
      status('');
      // With no wallet in the browser the wallet dialog already explains what
      // to do and holds focus; a second toast and a focus jump would fight it.
      var walletDialog=document.getElementById('osi-wallet-missing')&&!walletPubkey;
      if(!walletDialog&&typeof showToast==='function')showToast(userError(error));
      if(!walletDialog&&state.returnFocus&&document.contains(state.returnFocus))state.returnFocus.focus();state.returnFocus=null;
    }}
  }
  function closeWireForm(){var modal=document.getElementById('osi-wire-modal');if(modal)modal.classList.remove('open');syncBodyLock();if(state.receipt){state.receipt=null;var form=document.getElementById('osi-wire-form');if(form)form.reset();if(typeof window.osiV2ClearSubmissionReceipt==='function')window.osiV2ClearSubmissionReceipt('osi-wire-receipt');}if(state.returnFocus&&document.contains(state.returnFocus))state.returnFocus.focus();state.returnFocus=null;}
  async function commitWithConfirmation(body,generation){
    var lastError;
    for(var attempt=0;attempt<5;attempt++){
      assertPrivateGeneration(generation);
      try{var result=await api(body);assertPrivateGeneration(generation);return result;}catch(error){lastError=error;if(['transaction_not_confirmed','rpc_unavailable','rpc_invalid_response'].indexOf(String(error.message))<0)throw error;assertPrivateGeneration(generation);status(t('Waiting for Solana RPC confirmation. Retry {n} of 5.',{n:attempt+1}));await new Promise(function(resolve){setTimeout(resolve,1600+attempt*900);});assertPrivateGeneration(generation);}
    }
    throw lastError;
  }
  function showWireReceipt(committed){
    state.receipt=committed;
    var caps=state.capabilities||{},canQueue=caps.analyst_eligible===true||caps.maintainer_access===true;
    if(typeof window.osiV2RenderSubmissionReceipt==='function')window.osiV2RenderSubmissionReceipt('osi-wire-receipt',{
      title:'Wire Report version saved',publicRef:committed.wire_report_public_ref,versionRef:committed.version_public_ref,
      copyValue:committed.version_public_ref||committed.wire_report_public_ref,stage:label(committed.lifecycle_state||'submitted'),visibility:'Private',
      where:'My Wire Reports, in the exact standalone finding and immutable version history.',
      reviewers:'Eligible independent analysts and full double-gated maintainers. The Wire author is excluded from reviewing and publishing their own version.',
      next:'The exact version enters the restricted Wire queue. It becomes public only after the applicable review gates and a confirmed publication Memo.',
      openLabel:'Open My Wire Reports',
      onOpen:function(){closeWireForm();openWorkspace();},
      canOpenQueue:canQueue,
      onQueue:function(){closeWireForm();openWireQueue().catch(function(error){showToast(userError(error));});},
      onDismiss:closeWireForm
    });
  }
  // The page translator leaves textareas alone (they hold what people type),
  // which also skips their placeholders; these two are set in the UI language.
  var WIRE_PLACEHOLDERS={'osi-wire-wallets':'One address per line','osi-wire-transactions':'One signature per line'};
  function localizePlaceholders(){Object.keys(WIRE_PLACEHOLDERS).forEach(function(id){var field=document.getElementById(id);if(field)field.setAttribute('placeholder',t(WIRE_PLACEHOLDERS[id]));});}
  // Inline validation: every incomplete field says what it needs right under
  // itself, in the page language, instead of one browser bubble on the first.
  var WIRE_FIELD_MESSAGES={
    'osi-wire-title':'Add a public-safe title of at least 3 characters.',
    'osi-wire-summary':'Add a public-safe summary of at least 10 characters.',
    'osi-wire-analysis':'Add the detailed analysis, at least 20 characters.',
    'osi-wire-revision-reason':'Choose why this revision exists.',
    'osi-wire-safety':'Confirm the safety statement before preparing the Memo.'
  };
  function clearFieldError(field){
    if(!field)return;field.removeAttribute('aria-invalid');
    var error=document.getElementById(field.id+'-error');if(error&&error.parentNode)error.parentNode.removeChild(error);
    var described=String(field.getAttribute('aria-describedby')||'').split(/\s+/).filter(function(id){return id&&id!==field.id+'-error';});
    if(described.length)field.setAttribute('aria-describedby',described.join(' '));else field.removeAttribute('aria-describedby');
  }
  function fieldIncomplete(field){
    if(!field||field.disabled||field.offsetParent===null&&field.type!=='checkbox')return false;
    if(field.type==='checkbox')return field.required&&!field.checked;
    var value=String(field.value||'').trim();
    if(field.required&&!value)return true;
    var min=Number(field.getAttribute('minlength')||0);
    return !!value&&min>0&&value.length<min;
  }
  function validateWireForm(){
    var invalid=[];
    Object.keys(WIRE_FIELD_MESSAGES).forEach(function(id){
      var field=document.getElementById(id);if(!field)return;clearFieldError(field);
      if(id==='osi-wire-revision-reason'&&!state.isRevision)return;
      if(!fieldIncomplete(field))return;
      invalid.push(field);field.setAttribute('aria-invalid','true');
      var error=document.createElement('span');error.className='fo-error';error.id=id+'-error';error.textContent=t(WIRE_FIELD_MESSAGES[id]);
      var anchor=field.type==='checkbox'?field.closest('label'):field;
      if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(error,anchor.nextSibling);
      field.setAttribute('aria-describedby',((field.getAttribute('aria-describedby')||'')+' '+error.id).trim());
    });
    if(invalid.length){status(t('Some fields need attention. Each one says what it needs. Your draft is saved on this device.'),'error');invalid[0].focus();}
    return !invalid.length;
  }
  async function submitWire(event){
    if(event)event.preventDefault();var form=document.getElementById('osi-wire-form');if(!form||state.busy||!validateWireForm())return;
    var wire=payload();if(wire.evidence.length>12){status('A Wire version can include at most 12 evidence references.','error');return;}
    var generation=privateGeneration();
    state.busy=true;var button=document.getElementById('osi-wire-submit');button.disabled=true;button.setAttribute('aria-busy','true');
    try{
      var wallet=await ensureWallet(),key=JSON.stringify(wire);
      assertPrivateGeneration(generation);
      if(state.pending&&(state.pending.wallet!==wallet||state.pending.payloadKey!==key)){state.pending=null;state.idempotency=randomKey();}
      if(state.pending&&!pendingProofUsable(state.pending,Date.now())){
        state.pending=null;state.idempotency=randomKey();
        status('The previous proof window closed. Your draft is safe; preparing a fresh proof...');
      }
      if(!state.pending){
        status('Preparing the exact private version, evidence manifest, nonce, and payload hash...');
        var prepared=await api({op:'prepare_wire',wallet:wallet,wire_report_public_ref:state.reportRef,wire:wire,idempotency_key:state.idempotency});
        assertPrivateGeneration(generation);
        if(prepared.already_committed){status('This exact version was already committed.','success');showWireReceipt({wire_report_public_ref:prepared.wire_report_public_ref,version_public_ref:prepared.version_public_ref,version_no:prepared.version_no,lifecycle_state:'submitted'});return;}
        state.pending={wallet:wallet,payloadKey:key,prepared:prepared,preparedAt:Date.now(),txSig:''};
      }
      if(!state.pending.txSig){status('Approve the exact WIRE_REPORT_VERSION_SUBMITTED Memo in Phantom before the short proof window closes. OSI receives no funds.');state.pending.txSig=await castOnchainVote(state.pending.prepared.memo);assertPrivateGeneration(generation);}
      status('Confirming mainnet, signer, exact Memo, freshness, nonce, and payload hash...');
      var committed=await commitWithConfirmation({op:'commit_wire',wallet:wallet,wire:wire,nonce:state.pending.prepared.nonce,memo:state.pending.prepared.memo,tx_sig:state.pending.txSig},generation);
      assertPrivateGeneration(generation);
      status(t('Version {n} is submitted with a server-verified Solana Memo receipt.',{n:committed.version_no}),'success');
      if(typeof showToast==='function')showToast(t('{ref} version {n} is Memo-anchored on Solana.',{ref:committed.wire_report_public_ref,n:committed.version_no}));
      state.pending=null;state.idempotency='';state.cacheWallet='';state.reports=[];
      if(typeof window.osiV2RemoveDraft==='function')window.osiV2RemoveDraft(draftKey(wallet,state.reportRef));
      showWireReceipt(committed);
    }catch(error){if(generation===privateGeneration()){status(userError(error),'error');if(['wire_payload_rejected','proof_binding_rejected','lineage_changed_retry','transaction_failed','wrong_signer','wrong_memo'].indexOf(String(error.message))>=0){state.pending=null;state.idempotency=randomKey();}}}
    finally{if(generation===privateGeneration()){state.busy=false;button.disabled=!!state.receipt;button.removeAttribute('aria-busy');}}
  }
  function evidenceHtml(items){if(!items||!items.length)return'';return'<div class="osi-report-evidence-list">'+items.map(function(item){return'<div class="osi-report-evidence-item"><span>#'+esc(item.ordinal)+'</span><span>'+esc(kindLabel(item.kind))+'</span><span>'+esc(item.ref)+'</span></div>';}).join('')+'</div>';}
  function proofHtml(proof){
    if(!proof)return'<span>Proof unavailable</span>';
    var sig=String(proof.tx_sig||''),link=/^[1-9A-HJ-NP-Za-km-z]{64,96}$/.test(sig)?'<a href="https://solscan.io/tx/'+esc(sig)+'" target="_blank" rel="noopener">Verify on Solscan</a>':'';
    return'<div class="osi-report-proof"><b>'+esc(proof.proof_type==='solana_memo'?'Memo-anchored on Solana':'Proof recorded')+'</b><span>'+esc(dateText(proof.occurred_at))+'</span>'+link+'</div>';
  }
  function reportCard(report){
    var versions=(report.versions||[]).slice().sort(function(a,b){return Number(b.version_no)-Number(a.version_no);});
    var revision=report.revision_eligible?'<button class="osi-report-action" type="button" onclick="osiV2OpenWireForm(\''+esc(report.wire_report_public_ref)+'\')">Create revision</button>':'';
    var published=report.current_published_version_ref?'<button class="osi-report-action" type="button" onclick="osiV2OpenWireReport(\''+esc(report.current_published_version_ref)+'\')">Open published version</button>':'';
    return'<article class="osi-report-card"><div class="osi-report-card-head"><div><div class="osi-report-card-kicker"><span>'+esc(report.wire_report_public_ref)+'</span></div><h3 data-osi-user-content>'+esc(versions[0]&&versions[0].title_public_safe||'Wire Report')+'</h3><div class="osi-report-card-meta">'+esc(t('Exact current version {n}',{n:report.current_version_no}))+' <code>'+esc(report.current_version_ref)+'</code></div></div><span class="osi-report-state">'+esc(stateLabel(versions[0]&&versions[0].lifecycle_state))+'</span></div><div class="osi-report-card-head"><div class="osi-report-card-meta">Private author view. Published content is exposed only through the public allowlist for its exact version.</div><div>'+published+revision+'</div></div><details><summary>'+esc(t('Version history ({count})',{count:versions.length}))+'</summary>'+versions.map(function(version){return'<section class="osi-report-version"><div class="osi-report-version-head"><div><div class="osi-report-version-ref"><code>'+esc(version.version_ref)+'</code> '+esc(t('version {n}',{n:version.version_no}))+'</div><small><span>'+esc(stateLabel(version.lifecycle_state))+'</span> <span>'+esc(dateText(version.submitted_at))+'</span></small></div><span class="mono">sha256 '+esc(short(version.evidence_snapshot_hash))+'</span></div><p data-osi-user-content><b>'+esc(version.title_public_safe)+'</b></p><p data-osi-user-content>'+esc(version.content_public_safe)+'</p><p data-osi-user-content>'+esc(version.body_private)+'</p><p><b>Uncertainties and limits:</b> <span data-osi-user-content>'+esc(version.uncertainties_private)+'</span></p>'+evidenceHtml(version.evidence)+proofHtml(version.proof)+'</section>';}).join('')+'</details></article>';
  }
  function workspaceMarkup(reports){return reports.length?'<div class="osi-case-note"><button class="osi-report-action" type="button" onclick="wireOpenPublic()">Back to public Wire</button><span>Private author workspace. Unpublished existence and content are not public.</span></div><div class="osi-report-workspace">'+reports.map(reportCard).join('')+'</div>':'<div class="osi-report-empty"><b>No Wire Reports for this wallet</b><p>Use Submit a Wire Report to create an exact private version.</p></div>';}
  function drawWorkspace(reports){
    var host=document.getElementById('wire-cases');if(!host)return;host.innerHTML=workspaceMarkup(reports);
    var stats=document.getElementById('wire-stats'),published=reports.filter(function(report){return!!report.current_published_version_ref;}).length,versions=reports.reduce(function(sum,report){return sum+(report.versions||[]).length;},0);
    if(stats){
      stats.textContent=reports.length?[t(reports.length===1?'{count} Wire Report':'{count} Wire Reports',{count:reports.length}),t(versions===1?'{count} immutable version':'{count} immutable versions',{count:versions}),t('{count} published',{count:published})].join(', '):'';
      stats.hidden=!reports.length;
      var bar=stats.parentNode;if(bar&&bar.classList&&bar.classList.contains('wire-bar'))bar.hidden=!reports.length;
    }
  }
  async function openWorkspace(){
    if(typeof showView==='function')showView('wire');if(typeof wireEnterPrivateMode==='function')wireEnterPrivateMode('mine');var host=document.getElementById('wire-cases');if(host)host.innerHTML='<div class="osi-v2-skeleton"></div><div class="osi-v2-skeleton"></div>';
    try{var reports=await loadMine();state.privateView='mine';drawWorkspace(reports);}catch(error){state.privateView='';if(host){var refresh=/^read_session_(expired|wrong_scope)$/.test(String(error&&error.message||''));host.innerHTML='<div class="osi-v2-empty osi-v2-error"><b>Wire workspace locked</b><span>'+esc(userError(error))+'</span><button class="osi-report-action" type="button" onclick="'+(refresh?'osiV2RefreshWireWorkspace()':'osiV2OpenMyWireReports()')+'">'+(refresh?'Refresh private access':'Try again')+'</button></div>';}}
  }
  function safeHttpsUrl(value){
    try{var url=new URL(String(value||''));return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';}catch(_){return'';}
  }
  function validTx(value){return/^[1-9A-HJ-NP-Za-km-z]{64,96}$/.test(String(value||''));}
  function validWallet(value){return/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(String(value||''));}
  function validVersion(value){return/^OSI-WV-[0-9A-F]{16}$/.test(String(value||''));}
  function validChallenge(value){return/^OSI-CHL-[0-9A-F]{16}$/.test(String(value||''));}
  async function signMessage(message){
    var provider=typeof getConnectedProvider==='function'?getConnectedProvider():null;
    if(!provider)throw new Error('Connect Phantom to continue.');
    var bytes=new TextEncoder().encode(message),result=await provider.signMessage(bytes,'utf8');
    var signature=result&&result.signature;if(!signature)throw new Error('Signature was not returned.');
    var binary='';new Uint8Array(signature).forEach(function(byte){binary+=String.fromCharCode(byte);});return btoa(binary);
  }
  function publicEvidenceItem(item){
    var ref=String(item&&item.ref||''),href='';
    if(item.kind==='url')href=safeHttpsUrl(ref);
    else if(item.kind==='onchain_tx'&&validTx(ref))href='https://solscan.io/tx/'+ref;
    else if(item.kind==='wallet'&&validWallet(ref))href='https://solscan.io/account/'+ref;
    var value=href?'<a href="'+esc(href)+'" target="_blank" rel="noopener">'+esc(ref)+'</a>':'<span>'+esc(ref)+'</span>';
    return'<div class="osi-report-evidence-item"><span>#'+esc(item.ordinal)+'</span><span>'+esc(kindLabel(item.kind))+'</span>'+value+'<code class="mono">sha256 '+esc(short(item.sha256))+'</code></div>';
  }
  // One attribution row: role, name, handle and the exact wallet on its own
  // line, so a long wallet never runs into the text that follows it.
  function attribution(actor,role){
    actor=actor||{};var handle=actor.handle?'@'+actor.handle:'',name=actor.display_name||handle;
    return'<div class="wire-attribution" data-osi-i18n-ui><span class="wire-attribution-role">'+esc(label(role||''))+'</span><b>'+(name?'<span data-osi-user-content>'+esc(name)+'</span>':'<span>Wallet contributor</span>')+sasSlot(actor.wallet,role)+'</b>'+(handle&&actor.display_name?'<span class="wire-attribution-handle" data-osi-user-content>'+esc(handle)+'</span>':'')+'<code class="wire-attribution-wallet">'+esc(actor.wallet||'Wallet unavailable')+'</code></div>';
  }
  function verifiedPaymentProof(value){
    value=value&&typeof value==='object'?value:{};var manifest=Array.isArray(value.recipient_manifest)?value.recipient_manifest:[];
    return value.cluster==='mainnet-beta'&&value.finality==='finalized'&&validWallet(value.payer_wallet)
      &&manifest.length>=1&&manifest.length<=4&&manifest.every(function(row){return validWallet(row.wallet)&&/^[1-9][0-9]*$/.test(String(row.amount_lamports||''));})
      &&/^[1-9][0-9]*$/.test(String(value.total_lamports||''))&&value.memo_verified===true&&value.system_program_transfers_verified===true;
  }
  function totalLamports(rows){
    try{return(rows||[]).reduce(function(sum,row){var value=String(row&&row.amount_lamports||'0');return/^[0-9]+$/.test(value)?sum+BigInt(value):sum;},0n).toString();}
    catch(_){return'Unavailable';}
  }
  // A lamport count reads as SOL first; the exact integer stays beside it.
  function solText(lamports){
    var value=String(lamports==null?'':lamports);if(!/^[0-9]+$/.test(value))return'';
    var padded=value.padStart(10,'0'),whole=padded.slice(0,-9).replace(/^0+(?=[0-9])/,''),fraction=padded.slice(-9).replace(/0+$/,'');
    return whole+(fraction?'.'+fraction:'')+' SOL';
  }
  function publicProof(proof){
    proof=proof||{};var type=String(proof.proof_type||''),transfer=type==='solana_memo'&&proof.event_type==='SUPPORT_PAYMENT_CONFIRMED'&&verifiedPaymentProof(proof.payment_proof),text=transfer?'SOL transfer verified on Solana':type==='solana_memo'?'Memo-anchored on Solana':type==='wallet_signed_server_verified'?'Wallet-signed and server-verified':type==='system_event'?'System event':'Proof unavailable';
    var link=type==='solana_memo'&&validTx(proof.tx_sig)?'<a href="https://solscan.io/tx/'+esc(proof.tx_sig)+'" target="_blank" rel="noopener">Verify on Solscan</a>':'';
    var channel=proof.decision_channel==='maintainer_bootstrap'?'<span class="osi-chip">Maintainer bootstrap</span>':'';
    return'<div class="osi-report-proof"><b>'+esc(text)+'</b><span>'+esc(dateText(proof.occurred_at||proof.created_at))+'</span>'+channel+link+'</div>';
  }
  var WIRE_EVENT_TITLES={
    WIRE_REPORT_VERSION_SUBMITTED:'Wire version submitted',WIRE_REPORT_REVIEW_CAST:'Wire review cast',
    WIRE_REPORT_REVIEW_REVISED:'Wire review revised',WIRE_REPORT_PUBLISHED:'Wire Report published',
    WIRE_PROMOTED:'Promoted to Case',SUPPORT_PAYMENT_CONFIRMED:'Support transfer confirmed',
    CHALLENGE_SUBMITTED:'Challenge submitted',CHALLENGE_ADMISSIBILITY_ACCEPTED:'Challenge admitted',
    CHALLENGE_ADMISSIBILITY_REJECTED:'Challenge not admitted',CHALLENGE_REVIEW_CAST:'Challenge review cast',
    CHALLENGE_REVIEW_REVISED:'Challenge review revised',CHALLENGE_WITHDRAWN:'Challenge withdrawn',
    CHALLENGE_ACCEPTED:'Challenge accepted',CHALLENGE_REJECTED:'Challenge rejected',CHALLENGE_EXPIRED:'Challenge expired'
  };
  function eventTitle(type){var key=String(type||'').toUpperCase();return WIRE_EVENT_TITLES[key]||label(String(type||'').toLowerCase()).replace(/^(\w)/,function(c){return c.toUpperCase();});}
  // The publication itself, with its channel spelled out: a maintainer
  // bootstrap publication always says so next to its proof.
  function publicationBlock(item){
    var publication=item.publication||{},boot=publication.decision_channel==='maintainer_bootstrap';
    var channel=boot?'Published through the labeled maintainer bootstrap (cold-start) path, not independent analyst quorum.':(publication.decision_channel==='standard'?'Published through independent analyst quorum for this exact version.':'');
    if(!publication.tx_sig&&!publication.occurred_at)return'';
    return'<h4>Publication</h4>'+(channel?'<p class="wire-channel'+(boot?' boot':'')+'">'+esc(channel)+'</p>':'')+publicProof({proof_type:publication.proof_type||'',tx_sig:publication.tx_sig,occurred_at:publication.occurred_at,decision_channel:publication.decision_channel,event_type:'WIRE_REPORT_PUBLISHED'});
  }
  function tabs(){return[['overview','Overview'],['evidence','Evidence'],['reviews','Reviews'],['challenges','Challenges'],['support','Support'],['proof','Proof Log']];}
  // Marks the tab strip when it scrolls, so the edge fade appears only where
  // more tabs are hidden, and keeps the active tab in view.
  function syncTabOverflow(host){
    if(!host)return;
    var overflow=host.scrollWidth>host.clientWidth+1,before=overflow&&host.scrollLeft>2,after=overflow&&host.scrollLeft+host.clientWidth<host.scrollWidth-2;
    host.setAttribute('data-osi-overflow',overflow?'true':'false');
    host.setAttribute('data-osi-more',before&&after?'both':before?'start':after?'end':'none');
    if(!host.__osiMoreBound){host.__osiMoreBound=true;host.addEventListener('scroll',function(){syncTabOverflow(host);},{passive:true});}
  }
  function drawDetailTabs(){
    var host=document.getElementById('osi-wire-detail-tabs');if(!host)return;
    host.setAttribute('role','tablist');
    host.innerHTML=tabs().map(function(row){var active=state.tab===row[0];return'<button type="button" role="tab" aria-selected="'+active+'" tabindex="'+(active?'0':'-1')+'" class="osi-case-tab '+(active?'active':'')+'" data-wire-tab="'+row[0]+'">'+row[1]+'</button>';}).join('');
    var active=host.querySelector('[aria-selected="true"]');
    if(active&&host.scrollWidth>host.clientWidth+1){var box=host.getBoundingClientRect(),tab=active.getBoundingClientRect();if(tab.left<box.left)host.scrollLeft-=box.left-tab.left+8;else if(tab.right>box.right)host.scrollLeft+=tab.right-box.right+8;}
    syncTabOverflow(host);
    if(typeof requestAnimationFrame==='function')requestAnimationFrame(function(){syncTabOverflow(host);});
  }
  // The drawer header already carries the title, so the overview opens on
  // what the header does not say: which version this is and who wrote it.
  // On a phone the header clamps a long title to three lines, so the full
  // title is repeated here and shown only at that width.
  function overviewTab(item){
    var title=String(item.title||'');
    return'<section class="osi-case-section">'+(title?'<p class="osi-wire-full-title" data-osi-user-content>'+esc(title)+'</p>':'')+'<div class="osi-section-heading"><span class="osi-eyebrow">Standalone finding</span><span class="osi-chip">'+esc(t('Version {n}',{n:item.version_no}))+'</span></div>'+attribution(item.author,'author')+'<h4>Public-safe summary</h4><p data-osi-user-content>'+esc(item.summary)+'</p>'+publicationBlock(item)+'<div class="osi-case-note">Publication exposes the public-safe summary, approved public evidence, review record, and proof log. Restricted analysis and uncertainties remain private. Publication is not automatic truth, guilt, legal certainty, recovery, custody, or guaranteed payment.</div></section>';
  }
  function evidenceTab(item){return'<section class="osi-case-section"><div class="osi-section-heading"><div><span class="osi-eyebrow">Exact immutable version</span><h3>Evidence</h3></div><span class="osi-chip">'+esc(t((item.evidence||[]).length===1?'{count} reference':'{count} references',{count:(item.evidence||[]).length}))+'</span></div><div class="osi-report-evidence-list">'+((item.evidence||[]).map(publicEvidenceItem).join('')||'<p>No public evidence references were recorded.</p>')+'</div></section>';}
  // A revision deactivates the earlier row. It stays in the public record,
  // but it is no longer a counted vote, so it carries no weight.
  function supersededReview(){return'<span class="osi-chip" data-review-superseded>'+esc(t('Superseded by a later vote'))+'</span>';}
  function reviewsTab(item){
    var rows=(item.reviews||[]).map(function(review){return'<article class="osi-report-version'+(review.active===true?'':' superseded')+'">'+attribution(review.reviewer,review.actor_role)+'<p class="wire-review-line" data-osi-i18n-ui><b>'+esc(decisionLabel(review.decision))+'</b>'+(review.active===true?'<span>Weight snapshot</span> <code>'+esc(review.weight)+'</code><span>'+esc(stateLabel(review.tier_snapshot))+'</span>':supersededReview())+'</p><p data-osi-user-content>'+esc(review.public_rationale)+'</p>'+publicProof({proof_type:review.proof_type,occurred_at:review.created_at})+'</article>';}).join('');
    return'<section class="osi-case-section"><div class="osi-section-heading"><div><span class="osi-eyebrow">Public attribution</span><h3>Reviews</h3></div></div>'+(rows||'<p>No public reviews were recorded.</p>')+'</section>';
  }
  function challengeButtons(challenge){
    var caps=state.capabilities||{},ref=String(challenge.challenge_public_ref||''),challengeState=String(challenge.state||''),wallet=String(walletPubkey||''),author=String(state.current&&state.current.author&&state.current.author.wallet||''),conflicted=!!wallet&&(wallet===String(challenge.challenger_wallet||'')||wallet===author);if(!validChallenge(ref))return'';
    if(caps.challenge_enabled!==true)return'';
    var pending=['submitted','admissibility_review'].indexOf(challengeState)>=0,merit=['open','under_review'].indexOf(challengeState)>=0,html='';
    if(wallet&&wallet===String(challenge.challenger_wallet||'')&&(pending||merit))html+='<button class="osi-action" type="button" data-wire-governance="withdraw" data-challenge-ref="'+ref+'">Withdraw my challenge</button>';
    if(pending&&!conflicted&&(caps.analyst_eligible||caps.maintainer_access))html+='<button class="osi-action" type="button" data-wire-governance="admit" data-decision="accept" data-challenge-ref="'+ref+'">Admit</button><button class="osi-action" type="button" data-wire-governance="admit" data-decision="reject" data-challenge-ref="'+ref+'">Reject as inadmissible</button>';
    if(merit&&!conflicted&&caps.analyst_eligible)html+='<button class="osi-action" type="button" data-wire-governance="review" data-decision="accept" data-challenge-ref="'+ref+'">Review accept</button><button class="osi-action" type="button" data-wire-governance="review" data-decision="reject" data-challenge-ref="'+ref+'">Review reject</button>';
    if(challengeState==='under_review'&&!conflicted&&caps.analyst_eligible)html+='<button class="osi-action primary" type="button" data-wire-governance="finalize" data-challenge-ref="'+ref+'">Finalize analyst quorum</button>';
    return html;
  }
  function challengesTab(item){
    var options=(item.evidence||[]).filter(function(row){return Number.isInteger(Number(row.ordinal))&&Number(row.ordinal)>=1&&Number(row.ordinal)<=12&&/^[0-9a-f]{64}$/.test(String(row.sha256||''));}).map(function(row){return'<option value="'+esc(String(Number(row.ordinal))+':'+String(row.sha256))+'">#'+esc(row.ordinal)+' '+esc(t(kindLabel(row.kind)))+', '+esc(short(row.ref))+'</option>';}).join('');
    var caps=state.capabilities||{},compose=item.is_current_published===true&&options&&caps.challenge_enabled===true?'<div class="osi-payment-compose"><h4>Challenge this exact published version</h4><label>Public-safe summary<textarea id="osi-wire-challenge-summary" minlength="20" maxlength="10000"></textarea></label><label>Linked evidence<select id="osi-wire-challenge-evidence">'+options+'</select></label><label>Restricted detail<textarea id="osi-wire-challenge-detail" maxlength="10000"></textarea></label><button class="osi-action primary" type="button" data-wire-governance="submit">Submit wallet-signed challenge</button></div>':'<div class="osi-case-note">New challenges require the current published version, public approved evidence, and the Wire write gate.</div>';
    var rows=(item.challenges||[]).map(function(challenge){return'<article class="osi-report-version"><div class="osi-report-version-head"><b>'+esc(challenge.challenge_public_ref)+'</b><span class="osi-chip">'+esc(stateLabel(challenge.state))+'</span></div><p data-osi-user-content>'+esc(challenge.public_safe_summary)+'</p><p class="wire-review-line" data-osi-i18n-ui><span>Challenger</span> <code>'+esc(challenge.challenger_wallet)+'</code></p>'+((challenge.reviews||[]).map(function(review){return attribution(review.reviewer,review.actor_role)+'<p class="wire-review-line" data-osi-i18n-ui><b>'+esc(decisionLabel(review.decision))+'</b>'+(review.active===true?'<span>Weight</span> <code>'+esc(review.weight)+'</code>':supersededReview())+'</p><p data-osi-user-content>'+esc(review.public_rationale)+'</p>';}).join(''))+'<div class="osi-case-actions">'+challengeButtons(challenge)+'</div></article>';}).join('');
    return'<section class="osi-case-section"><div class="osi-section-heading"><div><span class="osi-eyebrow">Exact published version</span><h3>Challenges</h3></div></div>'+compose+(rows||'<p>No challenges have been submitted.</p>')+'<div class="osi-case-note">Challenge accept or reject always requires the independent analyst count and weight gates. Maintainer bootstrap is unavailable.</div></section>';
  }
  function supportTab(item){
    var total=totalLamports(item.support),rows=(item.support||[]).map(function(row){var sol=solText(row.amount_lamports);return'<article class="osi-report-version"><p class="wire-review-line" data-osi-i18n-ui>'+(sol?'<b>'+esc(sol)+'</b><span class="wire-lamports">'+esc(t('{amount} lamports',{amount:row.amount_lamports}))+'</span>':'<b>'+esc(t('{amount} lamports',{amount:row.amount_lamports}))+'</b>')+'<span>Sent by</span> <code>'+esc(row.from_wallet)+'</code></p>'+publicProof({event_type:'SUPPORT_PAYMENT_CONFIRMED',proof_type:row.proof_type,payment_proof:row.payment_proof,tx_sig:row.tx_sig,occurred_at:row.confirmed_at})+'</article>';}).join('');
    return'<section class="osi-case-section"><div class="osi-section-heading"><div><span class="osi-eyebrow">Voluntary direct SOL</span><h3>Support</h3></div><span class="osi-chip" title="'+esc(t('{amount} lamports',{amount:total}))+'">'+esc(solText(total)||t('{amount} lamports',{amount:total}))+'</span></div>'+(rows||'<p>No finalized support transfer is recorded.</p>')+'<div class="osi-case-note">Support is non-custodial and has zero influence on ranking, recommendation, review priority, reputation, voting power, or governance.</div></section>';
  }
  function proofTab(item){return'<section class="osi-case-section"><div class="osi-section-heading"><div><span class="osi-eyebrow">Proof type for each event</span><h3>Proof Log</h3></div></div>'+((item.proof_log||[]).map(function(row){return'<article class="osi-report-version"><div class="osi-report-version-head"><b>'+esc(eventTitle(row.event_type))+'</b><span class="mono">'+esc(row.receipt_id)+'</span></div><p class="wire-review-line" data-osi-i18n-ui><span>Actor</span> <code>'+esc(row.actor_wallet||'System')+'</code>'+sasSlot(row.actor_wallet,row.actor_role)+'<span>'+esc(label(row.actor_role))+'</span>'+(row.weight!=null?'<span>Weight</span> <code>'+esc(row.weight)+'</code>':'')+'</p>'+publicProof(row)+'</article>';}).join('')||'<p>No public proof events were recorded.</p>')+'</section>';}
  function renderDetail(){
    var item=state.current,host=document.getElementById('osi-wire-detail-content');if(!item||!host)return;
    drawDetailTabs();var html=state.tab==='evidence'?evidenceTab(item):state.tab==='reviews'?reviewsTab(item):state.tab==='challenges'?challengesTab(item):state.tab==='support'?supportTab(item):state.tab==='proof'?proofTab(item):overviewTab(item);host.innerHTML=html;
    var footer=document.getElementById('osi-wire-detail-actions'),caps=state.capabilities||{};if(footer){var current=item.is_current_published===true,author=String(item.author&&item.author.wallet||''),connected=String(walletPubkey||''),own=validWallet(connected)&&connected===author,support=current&&caps.support_enabled===true&&!own,supportCopy=own?'You cannot support your own Wire Report.':'Support requires the current published version plus the Wire and payment write gates.',promote=current&&caps.promotion_enabled===true&&item.promoted!==true,promotionCopy=item.promoted===true?'<span class="osi-case-note">This exact version was already promoted. The new Case follows the normal private initial-review path.</span>':'';footer.innerHTML=(support?'<button class="osi-action" type="button" data-wire-support>Support current author</button>':'<span class="osi-case-note">'+supportCopy+'</span>')+(promote?'<button class="osi-action primary" type="button" data-wire-promote>Promote to private Case</button>':promotionCopy)+'<span id="osi-wire-payment-status" class="osi-form-status mono" role="status" aria-live="polite"></span>';}
  }
  async function openPublicWireReport(versionRef){
    if(!validVersion(versionRef))throw new Error('wire_report_not_available');var drawer=document.getElementById('osi-wire-drawer');if(drawer&&drawer.hidden)state.detailFocus=document.activeElement;
    var loadToken=++state.detailLoadToken;
    var result=await api({op:'get_public_wire_report',version_public_ref:versionRef});if(loadToken!==state.detailLoadToken)return null;state.current=result.report;state.tab='overview';
    var generation=privateGeneration(),requestedWallet=String(walletPubkey||'');
    try{var capabilities=await api({op:'capabilities',wallet:requestedWallet});if(loadToken!==state.detailLoadToken)return null;state.capabilities=generation===privateGeneration()&&requestedWallet===String(walletPubkey||'')?capabilities:{};}catch(_){if(loadToken!==state.detailLoadToken)return null;state.capabilities={};}
    document.getElementById('osi-wire-detail-ref').textContent=state.current.version_public_ref;document.getElementById('osi-wire-detail-title').textContent=state.current.title;document.getElementById('osi-wire-detail-state').textContent=state.current.challenge_state==='challenge_upheld_under_re_review'?'Challenge upheld, under re-review':state.current.is_current_published!==true?(state.current.publication&&state.current.publication.decision_channel==='maintainer_bootstrap'?'Superseded maintainer bootstrap publication':'Superseded publication record'):state.current.publication&&state.current.publication.decision_channel==='maintainer_bootstrap'?'Maintainer bootstrap publication':'Reviewed publication';renderDetail();if(drawer){drawer.hidden=false;requestAnimationFrame(function(){drawer.classList.add('open');});setTimeout(function(){var close=drawer.querySelector('.osi-case-close');if(close)close.focus();},30);}document.body.classList.add('cr-drawer-lock');return result;
  }
  function closePublicWireReport(){state.detailLoadToken+=1;var drawer=document.getElementById('osi-wire-drawer');if(drawer){drawer.classList.remove('open');drawer.hidden=true;}document.body.classList.remove('cr-drawer-lock');state.current=null;if(state.detailFocus&&document.contains(state.detailFocus))state.detailFocus.focus();state.detailFocus=null;}
  // What a governance action did, in words a reader knows, followed by the
  // proof label of the receipt the server verified for it.
  var WIRE_ACTION_DONE={
    wire_promote:'Promotion to a private Case recorded.',challenge_submit:'Challenge submitted.',
    challenge_admit:'Admissibility decision recorded.',challenge_withdraw:'Challenge withdrawn.',
    challenge_review:'Challenge review recorded.',challenge_finalize:'Challenge quorum finalized.'
  };
  async function wireGovernance(action,targetRef,payload){
    if(state.governanceBusy)return;var generation=privateGeneration();state.governanceBusy=true;
    try{
      var wallet=await ensureWallet(),promotion=action==='wire_promote',prepareOp=promotion?'prepare_wire_promotion':'prepare_wire_challenge',commitOp=promotion?'commit_wire_promotion':'commit_wire_challenge';
      assertPrivateGeneration(generation);
      var prepared=await api({op:prepareOp,action:action,wallet:wallet,target_ref:targetRef,payload:payload,idempotency_key:randomKey()});assertPrivateGeneration(generation);
      if(prepared.already_committed){showToast('This exact action was already committed.');return;}
      var body={op:commitOp,action:action,wallet:wallet,nonce:prepared.nonce,payload:payload,proof_text:prepared.proof_text};
      if(prepared.proof_type==='solana_memo'){
        body.tx_sig=await castOnchainVote(prepared.proof_text);assertPrivateGeneration(generation);
        await commitWithConfirmation(body,generation);
      }else{
        body.signature=await signMessage(prepared.proof_text);assertPrivateGeneration(generation);
        await api(body);assertPrivateGeneration(generation);
      }
      showToast(t(WIRE_ACTION_DONE[action]||'Action recorded.')+' '+t(prepared.proof_type==='solana_memo'?'Memo-anchored on Solana.':'Wallet-signed and server-verified.'));
      if(state.current){await openPublicWireReport(state.current.version_public_ref);assertPrivateGeneration(generation);}
    }catch(error){if(generation===privateGeneration())showToast(userError(error));}
    finally{if(generation===privateGeneration())state.governanceBusy=false;}
  }
  async function submitWireReview(versionRef){
    if(state.reviewBusy||!validVersion(versionRef))return;
    var root=document.querySelector('[data-wire-queue-card="'+versionRef+'"]');if(!root)return;
    var decision=root.querySelector('[data-wire-review-decision]').value,rationaleField=root.querySelector('[data-wire-review-rationale]'),rationale=String(rationaleField.value||'').trim(),note=String(root.querySelector('[data-wire-review-note]').value||'').trim(),requiresRationale=decision==='reject'||decision==='request_revision';
    rationaleField.setCustomValidity('');if(requiresRationale&&rationale.length<10){rationaleField.setCustomValidity(t('Add a public-safe rationale of at least 10 characters for this decision.'));rationaleField.reportValidity();rationaleField.focus();return;}
    if(!rationale)rationale=decision==='approve'?'The exact Wire version and its evidence were reviewed.':'The analyst abstained from a weighted decision on this version.';
    var reasonCode=decision==='approve'?'wire_evidence_reviewed':decision==='reject'?'wire_evidence_insufficient':decision==='request_revision'?'wire_revision_requested':'wire_analyst_abstained',generation=privateGeneration();
    state.reviewBusy=true;
    try{
      var wallet=await ensureWallet(),review={version_public_ref:versionRef,decision:decision,reason_code:reasonCode,public_rationale:rationale,private_note:note||null};assertPrivateGeneration(generation);
      var prepared=await api({op:'prepare_wire_review',wallet:wallet,review:review,idempotency_key:randomKey()});assertPrivateGeneration(generation);
      if(!prepared.already_committed){
        var signature=await signMessage(prepared.message);assertPrivateGeneration(generation);
        await api({op:'commit_wire_review',wallet:wallet,nonce:prepared.nonce,message:prepared.message,signature:signature,review:review});assertPrivateGeneration(generation);
      }
      if(typeof window.osiV2RemoveDraft==='function')window.osiV2RemoveDraft(queueDraftKey(wallet));
      showToast('Wire review recorded with wallet-signed server proof.');await openWireQueue();assertPrivateGeneration(generation);
    }catch(error){if(generation===privateGeneration())showToast(userError(error));}
    finally{if(generation===privateGeneration())state.reviewBusy=false;}
  }
  async function publishWire(versionRef){
    if(!validVersion(versionRef)||state.governanceBusy)return;
    var item=state.queue.find(function(row){return row&&row.version_public_ref===versionRef;}),q=item&&item.quorum||{},caps=state.capabilities||{},
      standardReady=caps.analyst_eligible===true&&q.approve_ready===true&&item&&item.my_active_review&&item.my_active_review.decision==='approve',
      bootstrapReady=caps.maintainer_access===true&&item&&item.can_publish_via_maintainer_bootstrap===true;
    if(caps.publication_enabled!==true||(!standardReady&&!bootstrapReady)){
      showToast(wireBootstrapUnavailableReason(item,caps.maintainer_access)||'Publication is unavailable until the server authorizes this exact Wire version.');
      return;
    }
    var generation=privateGeneration();state.governanceBusy=true;
    try{
      var wallet=await ensureWallet();assertPrivateGeneration(generation);
      var prepared=await api({op:'prepare_wire_publication',wallet:wallet,version_public_ref:versionRef,idempotency_key:randomKey()});assertPrivateGeneration(generation);
      if(!prepared.already_committed){
        var txSig=await castOnchainVote(prepared.memo);assertPrivateGeneration(generation);
        await commitWithConfirmation({op:'commit_wire_publication',wallet:wallet,version_public_ref:versionRef,nonce:prepared.nonce,memo:prepared.memo,tx_sig:txSig},generation);
      }
      assertPrivateGeneration(generation);showToast('Wire Report published with a confirmed Memo receipt.');await openWireQueue();assertPrivateGeneration(generation);
    }catch(error){if(generation===privateGeneration())showToast(userError(error));}
    finally{if(generation===privateGeneration())state.governanceBusy=false;}
  }
  function queueCard(item){
    var ref=String(item.version_public_ref||'');if(!validVersion(ref))return'';
    var q=item.quorum||{},caps=state.capabilities||{},review=caps.review_enabled===true?'<label>Decision <span>Required</span><select data-wire-review-decision><option value="approve">Approve</option><option value="reject">Reject</option><option value="request_revision">Request revision</option><option value="abstain">Abstain</option></select></label><label>Public-safe rationale <span>Required for reject or request revision; optional otherwise</span><textarea data-wire-review-rationale minlength="10" maxlength="10000"></textarea></label><label>Restricted analyst note <span>Optional</span><textarea data-wire-review-note maxlength="10000"></textarea></label><button class="osi-action primary" type="button" data-wire-review="'+ref+'">Sign review</button>':caps.wire_writes_enabled!==true?'<div class="osi-case-note">Wire reviews require the dedicated Wire write gate.</div>':'<div class="osi-case-note">A full maintainer may inspect this queue, but only an independently eligible analyst may cast a weighted review.</div>',
      standardReady=caps.analyst_eligible===true&&q.approve_ready===true&&item.my_active_review&&item.my_active_review.decision==='approve',
      bootstrapReady=caps.maintainer_access===true&&item.can_publish_via_maintainer_bootstrap===true,
      bootstrapUnavailable=wireBootstrapUnavailableReason(item,caps.maintainer_access),
      publicationUnavailable=caps.publication_enabled!==true?'Publication is unavailable because the Wire publication gate is closed.':bootstrapUnavailable||'Publication is unavailable until both analyst quorum gates pass and this analyst approved the exact version.',
      publish=caps.publication_enabled===true&&(standardReady||bootstrapReady)?'<button class="osi-action" type="button" data-wire-publish="'+ref+'">'+(standardReady?'Publish approved version':'Publish via maintainer bootstrap')+'</button>':'<div class="osi-case-note">'+esc(publicationUnavailable)+'</div>';
    return'<article class="osi-report-card" data-wire-queue-card="'+ref+'" tabindex="-1"><div class="osi-report-card-head"><div><div class="osi-report-card-kicker"><span>'+esc(item.wire_report_public_ref)+'</span></div><h3 data-osi-user-content>'+esc(item.title)+'</h3><div class="osi-report-card-meta" data-osi-i18n-ui><code>'+esc(ref)+'</code> <span>Author</span> <code>'+esc(item.author_wallet)+'</code></div></div><span class="osi-report-state">'+esc(stateLabel(item.lifecycle_state))+'</span></div><p data-osi-user-content>'+esc(item.summary)+'</p><p data-osi-user-content>'+esc(item.analysis)+'</p><p><b>Uncertainties:</b> <span data-osi-user-content>'+esc(item.uncertainties)+'</span></p>'+evidenceHtml(item.evidence)+'<div class="osi-payment-compose">'+review+publish+'</div><div class="osi-case-note">'+esc(t('Approve quorum {count} / {requiredCount} analysts and {weight} / {requiredWeight} weight. The server chooses standard or maintainer-bootstrap publication.',{count:q.approve_count||0,requiredCount:q.required_count||2,weight:q.approve_weight||0,requiredWeight:q.required_weight||2}))+'</div></article>';
  }
  async function loadWireQueueData(){
    var wallet=await ensureWallet(),generation=privateGeneration();
    var capabilities=await api({op:'capabilities',wallet:wallet});assertPrivateGeneration(generation);state.capabilities=capabilities;
    if(capabilities.analyst_eligible!==true&&capabilities.maintainer_access!==true){state.queue=[];return{authorized:false,reports:[],reason:'This wallet is not authorized for the restricted Wire queue.',capabilities:capabilities};}
    if(typeof window.osiV2ReadSession!=='function')throw new Error('read_session_disabled_or_unavailable');
    var session=await window.osiV2ReadSession(['wire:queue'],{allowUnlock:true});assertPrivateGeneration(generation);
    var result=await api({op:'list_wire_review_queue',wallet:wallet,read_session:session.token});assertPrivateGeneration(generation);
    state.queue=Array.isArray(result.reports)?result.reports:[];return{authorized:true,reports:state.queue,result:result,capabilities:capabilities};
  }
  async function openWireQueue(){
    if(typeof showView==='function')showView('wire');if(typeof wireEnterPrivateMode==='function')wireEnterPrivateMode('queue');
    // Entering private mode cancels the public feed render, so this function
    // owns whatever the reader sees next. Without its own loading and failure
    // states a refused queue left the feed frozen on "Opening the live wire".
    var host=document.getElementById('wire-cases');
    if(host)host.innerHTML='<div class="osi-v2-skeleton"></div><div class="osi-v2-skeleton"></div>';
    var loaded;
    try{loaded=await loadWireQueueData();}
    catch(error){
      if(host){
        var refresh=/^read_session_(expired|wrong_scope)$/.test(String(error&&error.message||''));
        host.innerHTML='<div class="osi-v2-empty osi-v2-error"><b>Wire review queue locked</b><span>'+esc(userError(error))+'</span><div class="osi-wire-queue-recover"><button class="osi-report-action" type="button" onclick="'+(refresh?'osiV2RefreshWireQueue()':'osiV2OpenWireQueue()')+'">'+(refresh?'Refresh private access':'Try again')+'</button><button class="osi-report-action" type="button" onclick="wireOpenPublic()">Back to public Wire</button></div></div>';
      }
      throw error;
    }
    host=document.getElementById('wire-cases');
    if(loaded.authorized!==true){if(host)host.innerHTML='<div class="osi-v2-empty"><b>Wire queue unavailable</b><span>'+esc(loaded.reason||'Connect an eligible analyst wallet or unlock both maintainer gates.')+'</span><div class="osi-wire-queue-recover"><button class="osi-report-action" type="button" onclick="wireOpenPublic()">Back to public Wire</button></div></div>';return loaded;}
    state.privateView='queue';
    if(host)host.innerHTML='<div class="osi-case-note"><button class="osi-report-action" type="button" onclick="wireOpenPublic()">Back to public Wire</button><span>Restricted queue. The database rejects reviewing your own Wire, and rejects publishing it too, so your own submissions never appear here.</span></div><div class="osi-report-workspace">'+(state.queue.map(queueCard).join('')||'<div class="osi-report-empty"><b>No Wire versions await your review</b><span>Versions you wrote are never listed here. The database keeps an author out of both the review and the publication of their own Wire, so a version you submitted needs a different eligible analyst to review it and a different full maintainer to publish it.</span></div>')+'</div>';restoreQueueDraft();return loaded;
  }
  async function openWireQueueTarget(versionRef){
    var loaded=await openWireQueue();if(!loaded||loaded.authorized!==true)return loaded;
    var card=document.querySelector('[data-wire-queue-card="'+String(versionRef||'').replace(/[^A-Za-z0-9-]/g,'')+'"]');
    if(card){card.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(function(){card.focus();},0);}
    return loaded;
  }
  // The Wire review queue is the only route to publishing a submitted version,
  // for an analyst casting a weighted review and for a full maintainer using the
  // D17 bootstrap tier. It used to be hidden outright whenever the capability was
  // absent, which left a maintainer holding an unpublished version with no route
  // to it and nothing explaining why. Keep the authority check exactly as strict,
  // but show the control and say what unlocks it.
  var WIRE_LOCK_ICON='<svg class="wire-lock" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  function setWireQueueAction(allowed,unavailableReason){
    var queue=document.getElementById('osi-wire-queue-action');
    if(!queue)return;
    queue.hidden=false;
    // A locked queue stays focusable so a keyboard or screen-reader user can
    // reach it and hear why it is locked; the click handler refuses to act
    // while aria-disabled is true, and the reason is printed on the page.
    queue.disabled=false;
    queue.setAttribute('aria-disabled',allowed?'false':'true');
    queue.setAttribute('aria-describedby','osi-wire-cta-note');
    queue.innerHTML=(allowed?'':WIRE_LOCK_ICON)+'<span>Wire review queue</span>';
    queue.title=allowed
      ? 'Review submitted Wire versions, and publish one that passes its gates'
      : (unavailableReason||'Connect an eligible analyst wallet, or open both maintainer gates (the configured maintainer wallet, plus a sign-in from Operations Center in the wallet menu), to open this queue');
    syncWireActionNote();
  }
  // A disabled control states its exact prerequisite on the page, not only in
  // a hover title that touch screens never show.
  function syncWireActionNote(){
    var note=document.getElementById('osi-wire-cta-note');if(!note)return;
    var lines=[];
    var intake=document.getElementById('osi-wire-intake-action');
    var queue=document.getElementById('osi-wire-queue-action');
    if(intake&&intake.disabled&&intake.title&&!/^Checking/.test(intake.title))lines.push(t(intake.title));
    else if(intake&&!intake.disabled&&intake.getAttribute('data-wallet-required')==='true')lines.push(t('Submitting starts by connecting a Solana wallet. Each version is anchored with one Memo transaction; OSI receives no funds.'));
    var locked=queue&&(queue.disabled||queue.getAttribute('aria-disabled')==='true');
    if(locked&&!/^Checking/.test(queue.title||''))lines.push(t('The review queue opens for an eligible analyst wallet or the full double-gated maintainer.'));
    note.innerHTML=lines.map(function(line){return'<span>'+esc(line)+'</span>';}).join('');
    note.hidden=!lines.length;
  }
  function applyIntakeCapability(result){
    var button=document.getElementById('osi-wire-intake-action');if(!button)return;
    var enabled=result&&result.wire_writes_enabled===true,needsWallet=enabled&&!walletPubkey;
    button.disabled=!enabled;
    button.setAttribute('data-wallet-required',needsWallet?'true':'false');
    button.textContent=!enabled?'Wire intake unavailable':(needsWallet?'Connect wallet to submit':'Submit a Wire Report');
    button.title=result&&result.prerequisite||(enabled?(needsWallet?'Connect a wallet to submit a Wire Report.':'Create an exact private Wire Report version'):'Wire intake is not enabled on this deployment.');
  }

  // Several surfaces refresh the Wire intake control on the same tick (boot,
  // the public feed render, the wallet menu). Collapsing an already running
  // request for the exact same wallet keeps the answer identical while asking
  // the gateway once instead of five times per page load.
  var wireCapabilityInflight=null,wireCapabilityWallet=null;
  async function refreshCapability(){
    var button=document.getElementById('osi-wire-intake-action');if(!button)return;
    var wallet=String(walletPubkey||'');
    if(wireCapabilityInflight&&wireCapabilityWallet===wallet)return wireCapabilityInflight;
    wireCapabilityWallet=wallet;
    wireCapabilityInflight=refreshCapabilityOnce().finally(function(){wireCapabilityInflight=null;});
    return wireCapabilityInflight;
  }
  async function refreshCapabilityOnce(){
    var button=document.getElementById('osi-wire-intake-action');if(!button)return;
    var loadToken=++state.capabilityLoadToken,generation=privateGeneration(),requestedWallet=String(walletPubkey||'');
    try{var result=await api({op:'capabilities',wallet:requestedWallet});if(loadToken!==state.capabilityLoadToken||generation!==privateGeneration()||requestedWallet!==String(walletPubkey||''))return;state.capabilities=result;applyIntakeCapability(result);setWireQueueAction(result.analyst_eligible===true||result.maintainer_access===true,null);}
    catch(_){if(loadToken!==state.capabilityLoadToken||generation!==privateGeneration()||requestedWallet!==String(walletPubkey||''))return;button.disabled=true;button.removeAttribute('data-wallet-required');button.textContent='Wire intake unavailable';button.title='Wire capability is temporarily unavailable';setWireQueueAction(false,'Wire capability is temporarily unavailable. Retry in a moment.');}
  }
  function clearSessionState(reason){
    var preserve=reason==='expiry'||reason==='explicit_refresh';if(preserve)saveQueueDraft();
    state.detailLoadToken+=1;state.capabilityLoadToken+=1;
    state.cacheWallet='';state.reports=[];state.queue=[];state.current=null;state.capabilities=null;state.receipt=null;state.busy=false;state.reviewBusy=false;state.governanceBusy=false;
    state.pending=null;state.idempotency='';state.returnFocus=null;state.reportRef=null;state.isRevision=false;state.summaryManual=false;state.summaryDrafting=false;
    if(typeof window.osiV2ClearSubmissionReceipt==='function')window.osiV2ClearSubmissionReceipt('osi-wire-receipt');
    var form=document.getElementById('osi-wire-form');if(form)form.reset();
    var modal=document.getElementById('osi-wire-modal');if(modal)modal.classList.remove('open');
    var context=document.getElementById('osi-wire-context');if(context)context.textContent='';
    var revision=document.getElementById('osi-wire-revision-wrap');if(revision)revision.hidden=true;
    var reasonField=document.getElementById('osi-wire-revision-reason');if(reasonField)reasonField.required=false;
    var submit=document.querySelector('#osi-wire-form button[type="submit"]');if(submit){submit.disabled=false;submit.removeAttribute('aria-busy');}
    status('');
    var drawer=document.getElementById('osi-wire-drawer');if(drawer){drawer.classList.remove('open');drawer.hidden=true;}
    setWireQueueAction(false,'Connect an eligible analyst wallet, or unlock both maintainer gates, to open this queue');
    document.body.classList.remove('cr-drawer-lock');syncBodyLock();
    if(typeof wireClearPrivateMode==='function')wireClearPrivateMode();
    // A wallet change also changes what the hero controls may say (connect
    // first, submit, queue access), so ask the server again for this wallet.
    setTimeout(function(){refreshCapability();},0);
  }
  function trapFocus(event,root){if(event.key!=='Tab'||!root)return;var nodes=Array.prototype.filter.call(root.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])'),function(node){return node.offsetParent!==null;});if(!nodes.length)return;var first=nodes[0],last=nodes[nodes.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
  document.addEventListener('click',function(event){
    var target=event.target&&event.target.closest?event.target.closest('[data-wire-tab],[data-wire-review],[data-wire-publish],[data-wire-governance],[data-wire-support],[data-wire-promote]'):null;if(!target)return;
    if(target.dataset.wireTab){state.tab=target.dataset.wireTab;renderDetail();return;}
    if(target.dataset.wireReview){submitWireReview(target.dataset.wireReview);return;}
    if(target.dataset.wirePublish){publishWire(target.dataset.wirePublish);return;}
    if(target.hasAttribute('data-wire-support')){if(state.current&&typeof window.osiV2SupportWireAuthor==='function')window.osiV2SupportWireAuthor(state.current.version_public_ref,state.current.author&&state.current.author.wallet);return;}
    if(target.hasAttribute('data-wire-promote')){if(state.current)wireGovernance('wire_promote',state.current.version_public_ref,{});return;}
    var action=target.dataset.wireGovernance;if(!action||!state.current)return;
    if(action==='submit'){var summary=String((document.getElementById('osi-wire-challenge-summary')||{}).value||'').trim(),evidence=String((document.getElementById('osi-wire-challenge-evidence')||{}).value||''),detail=String((document.getElementById('osi-wire-challenge-detail')||{}).value||'').trim(),match=evidence.match(/^([1-9]|1[0-2]):([0-9a-f]{64})$/);if(summary.length<20){showToast('The public-safe challenge summary must be at least 20 characters.');return;}if(!match){showToast('Select one exact published evidence item.');return;}wireGovernance('challenge_submit',state.current.version_public_ref,{reason_code:'material_evidence_challenge',public_safe_summary:summary,restricted_detail:detail||null,evidence_ordinal:Number(match[1]),evidence_sha256:match[2]});return;}
    var ref=String(target.dataset.challengeRef||'');if(!validChallenge(ref))return;
    if(action==='admit'){wireGovernance('challenge_admit',ref,{decision:target.dataset.decision});}
    else if(action==='withdraw'){wireGovernance('challenge_withdraw',ref,{});}
    else if(action==='finalize'){wireGovernance('challenge_finalize',ref,{});}
    else if(action==='review'){var decision=target.dataset.decision,rationale=window.prompt(t('Public-safe challenge review rationale.'),'The linked evidence was reviewed against the exact published Wire version.');if(rationale===null)return;rationale=String(rationale).trim();if(rationale.length<10){showToast('The rationale must be at least 10 characters.');return;}wireGovernance('challenge_review',ref,{decision:decision,reason_code:decision==='accept'?'material_issue_confirmed':'published_version_preserved',public_rationale:rationale,private_note:null});}
  });
  document.addEventListener('keydown',function(event){var modal=document.getElementById('osi-wire-modal'),drawer=document.getElementById('osi-wire-drawer');if(modal&&modal.classList.contains('open')){if(event.key==='Escape'){event.preventDefault();closeWireForm();return;}trapFocus(event,modal);return;}if(!drawer||drawer.hidden)return;if(event.key==='Escape'){event.preventDefault();closePublicWireReport();return;}var tab=event.target&&event.target.closest?event.target.closest('[data-wire-tab]'):null;if(tab&&(event.key==='ArrowRight'||event.key==='ArrowLeft')){event.preventDefault();var nodes=Array.prototype.slice.call(document.querySelectorAll('#osi-wire-detail-tabs [data-wire-tab]')),index=nodes.indexOf(tab),next=(index+(event.key==='ArrowRight'?1:-1)+nodes.length)%nodes.length,key=nodes[next].dataset.wireTab;state.tab=key;renderDetail();var fresh=document.querySelector('#osi-wire-detail-tabs [data-wire-tab="'+key+'"]');if(fresh)fresh.focus();return;}trapFocus(event,drawer);});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refreshCapability);else setTimeout(refreshCapability,0);
  // Composed copy (version chips, counts, the private workspace and queue)
  // repaints in the new language; static copy is translated in place.
  if(typeof window.addEventListener==='function')window.addEventListener('osi:localechange',function(){
    var drawer=document.getElementById('osi-wire-drawer');
    localizePlaceholders();
    // The note under the Wire buttons is composed with t(), so it is drawn
    // again rather than left in the previous language.
    syncWireActionNote();
    if(state.current&&drawer&&!drawer.hidden)renderDetail();
    if(typeof wireState==='undefined'||wireState.mode!=='private')return;
    if(state.privateView==='mine'&&state.reports.length)drawWorkspace(state.reports);
    else if(state.privateView==='queue'&&state.queue.length){saveQueueDraft();var host=document.getElementById('wire-cases');if(host)host.querySelectorAll('[data-wire-queue-card]').forEach(function(card){var ref=card.getAttribute('data-wire-queue-card');var item=state.queue.find(function(row){return row&&row.version_public_ref===ref;});if(item){var holder=document.createElement('div');holder.innerHTML=queueCard(item);if(holder.firstChild)card.replaceWith(holder.firstChild);}});restoreQueueDraft();}
  });

  window.OSIWireUI={escapeHtml:esc,reportCard:reportCard,workspaceMarkup:workspaceMarkup,safeHttpsUrl:safeHttpsUrl,validTransactionSignature:validTx,publicEvidenceItem:publicEvidenceItem,verifiedPaymentProof:verifiedPaymentProof,proofHtml:publicProof,pendingProofUsable:pendingProofUsable,draftPublicSummary:draftPublicSummary};
  window.osiV2OpenWireForm=openWireForm;
  window.osiV2CloseWireForm=closeWireForm;
  window.osiV2SubmitWire=submitWire;
  window.osiV2OpenMyWireReports=openWorkspace;
  window.osiV2OpenWireQueue=function(){return openWireQueue().catch(function(error){showToast(userError(error));});};
  window.osiV2LoadWireReviewTasks=loadWireQueueData;
  window.osiV2OpenWireQueueTarget=function(versionRef){return openWireQueueTarget(versionRef).catch(function(error){showToast(userError(error));throw error;});};
  // The Wire feed, Public Records and the Proof Log all read this exact
  // public projection. Route it through the shared reader so one page visit
  // asks the server once instead of once per surface.
  window.osiV2ListPublicWireReports=function(options){
    var body={op:'list_public_wire_reports',limit:40};
    if(typeof window.osiPublicRead==='function')return window.osiPublicRead('osi-v2-wire',body,options);
    return api(body);
  };
  window.osiV2OpenWireReport=function(ref){return openPublicWireReport(ref).catch(function(error){showToast(userError(error));throw error;});};
  window.osiV2CloseWireReport=closePublicWireReport;
  window.osiV2RefreshWireCapability=refreshCapability;
  var wireDraftForm=document.getElementById('osi-wire-form');
  if(wireDraftForm){
    var wireSummary=document.getElementById('osi-wire-summary'),wireAnalysis=document.getElementById('osi-wire-analysis');
    if(wireSummary)wireSummary.addEventListener('input',function(){if(!state.summaryDrafting){state.summaryManual=true;wireSummary.removeAttribute('data-auto-draft');}});
    if(wireAnalysis)wireAnalysis.addEventListener('input',function(){
      if(!wireSummary||state.summaryManual)return;
      state.summaryDrafting=true;wireSummary.value=draftPublicSummary(wireAnalysis.value);wireSummary.setAttribute('data-auto-draft','true');state.summaryDrafting=false;
    });
    wireDraftForm.addEventListener('input',saveDraft);wireDraftForm.addEventListener('change',saveDraft);
    var clearIfFixed=function(event){var field=event.target;if(field&&field.getAttribute&&field.getAttribute('aria-invalid')==='true'&&!fieldIncomplete(field))clearFieldError(field);};
    wireDraftForm.addEventListener('input',clearIfFixed);wireDraftForm.addEventListener('change',clearIfFixed);
  }
  var wireWorkspace=document.getElementById('wire-cases');
  if(wireWorkspace){wireWorkspace.addEventListener('input',saveQueueDraft);wireWorkspace.addEventListener('change',saveQueueDraft);}
  window.osiV2RefreshWireWorkspace=function(){return window.osiV2RefreshReadSession(['wire:mine']).then(openWorkspace);};
  window.osiV2RefreshWireQueue=function(){return window.osiV2RefreshReadSession(['wire:queue']).then(openWireQueue).catch(function(error){showToast(userError(error));});};
  if(typeof window.osiV2RegisterPrivateCache==='function')window.osiV2RegisterPrivateCache('wire',clearSessionState);
})();
