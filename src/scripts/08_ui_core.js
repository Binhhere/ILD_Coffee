// === CORE UI HELPERS & NOTIFICATIONS (FROM DATA/SHELL) ===
function searchData(query,u=currentUser(),data=db) {
    if(!u)return [];
    const q=normalize(query);
    const matches=x=>!q||normalize(x).includes(q);
    const quickActions = [
      { kind: 'action', id: 'create-ticket', title: tr('Tạo phiếu khiếu nại / thắc mắc HR', 'Submit HR inquiry or complaint'), subtitle: tr('Gửi yêu cầu bảo mật có tên hoặc ẩn danh', 'Submit a named or confidential request'), icon: 'plus' },
      { kind: 'action', id: 'lookup-anon', title: tr('Tra cứu tiến độ sự vụ ẩn danh', 'Track anonymous case status'), subtitle: tr('Nhập mã phiếu (VD: #HR-0010) để theo dõi', 'Enter Case ID (e.g. HR-0412) to track'), icon: 'search' },
      { kind: 'action', id: 'send-kudo', title: tr('Gửi thiệp tri ân đồng nghiệp', 'Send colleague appreciation card'), subtitle: tr('Ghi nhận đóng góp, an toàn & sáng kiến Kaizen', 'Recognize teamwork, safety & Kaizen ideas'), icon: 'heartHand' },
      { kind: 'action', id: 'ask-crema', title: tr('Hỏi trợ lý HSE Crema AI', 'Ask Crema AI Safety Assistant'), subtitle: tr('Tra cứu quy định PPE, PCCC, LOTO 24/7', 'Look up PPE, fire safety & LOTO rules 24/7'), icon: 'bot' }
    ].filter(a => matches(a.title + ' ' + a.subtitle));

    const docs = (data?.documents || S.documents || []).filter(d => matches(d.title + ' ' + tx(d.title) + ' ' + d.id + ' ' + (d.clauses?.map(c=>c.title+' '+tx(c.title)).join(' ')||''))).map(d => {
      const isExp = docStatus(d) === 'expired';
      return {
        kind: 'doc',
        id: d.id,
        title: `${d.id} · ${tx(d.title)}`,
        subtitle: isExp ? tr('Đã hết hiệu lực · Kho lưu trữ lịch sử (ngưng trích dẫn)', 'Expired · Historical archive (excluded from citations)') : tr(`${d.clauses?.length || 0} điều khoản quy chế an toàn còn hiệu lực`, `${d.clauses?.length || 0} active safety clauses`),
        icon: 'file'
      };
    });

    const modules = ROUTES.filter(r=>matches(S.nav[r])).map(r=>({
      kind:'module',
      id:r,
      title:S.nav[r],
      subtitle:tr('Module hệ thống', 'Portal module'),
      icon:NAV_ICONS[r] || 'grid'
    }));

    const tickets = visibleTickets(u,data).filter(t=>matches(t.title+' '+tx(t.title)+' '+t.code)).map(t=>({
      kind:'ticket',
      id:t.id,
      title:tx(t.title),
      subtitle:`${t.code} · ${S.tickets.states[t.status] || t.status}`,
      icon:t.anonymous?'lock':'ticket'
    }));

    const news = visibleNews(u,data).filter(n=>matches(n.title+' '+tx(n.title))).map(n=>({
      kind:'news',
      id:n.id,
      title:tx(n.title),
      subtitle:tr(`Bản tin ${S.news.audienceNames[n.audience] || 'nội bộ'}`, `${S.news.audienceNames[n.audience] || 'Internal'} news`),
      icon:'news'
    }));

    return [...quickActions, ...modules, ...tickets, ...docs, ...news].slice(0,32);
  }
  function avatar(id,cls='') {const p=person(id);if(!p)return `<span class="avatar ${cls}">${icon('user')}</span>`;const pn=tx(p.name);return `<span class="avatar ${cls}" title="${esc(pn)}" aria-label="${esc(pn)}">${esc(initials(p.name))}</span>`;}
  function timeAgo(dateInput) {
    if(!dateInput) return '';
    try {
      const now = new Date(ENV.businessDate || new Date().toISOString().slice(0, 10));
      const target = new Date(dateInput);
      const diffMs = now.getTime() - target.getTime();
      const diffDays = Math.floor(diffMs / 86400000);
      if(diffDays <= 0) return tr('Hôm nay', 'Today');
      if(diffDays === 1) return tr('Hôm qua', 'Yesterday');
      if(diffDays < 7) return tr(`${diffDays} ngày trước`, `${diffDays}d ago`);
      if(diffDays < 30) return tr(`${Math.floor(diffDays / 7)} tuần trước`, `${Math.floor(diffDays / 7)}w ago`);
      return shortDate(dateInput);
    } catch(e) {
      return String(dateInput);
    }
  }
  function toast(text, error=false, actionText=null, onAction=null) {
    const root = $('#toast-root');
    if(!root) return;
    const el = document.createElement('div');
    el.className = 'toast' + (error ? ' error' : '');
    el.setAttribute('role', error ? 'alert' : 'status');
    el.innerHTML = `
      <div class="toast-content row gap8 items-center" style="width:100%">
        ${icon(error ? 'alert' : 'checkCircle', 'sm')}
        <span style="flex:1;font-size:13px;font-weight:500">${esc(text)}</span>
        ${actionText ? `<button type="button" class="toast-action-btn" style="background:rgba(255,255,255,0.2);border:0;color:#fff;font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:4px;cursor:pointer;margin-left:4px">${esc(actionText)}</button>` : ''}
        <button type="button" class="toast-close-btn" aria-label="${esc(S.common.close)}" style="background:none;border:0;color:currentColor;opacity:0.75;cursor:pointer;padding:2px;display:flex;align-items:center">${icon('close', 'xs')}</button>
      </div>
      <div class="toast-progress-bar"></div>
    `;
    if (actionText && onAction) {
      el.querySelector('.toast-action-btn')?.addEventListener('click', () => { onAction(); dismissToast(); });
    }
    function dismissToast() {
      if (!el.parentNode || el.classList.contains('is-leaving')) return;
      if (isReducedMotion()) { el.remove(); return; }
      el.classList.add('is-leaving');
      setTimeout(() => { if (el.parentNode) el.remove(); }, 200);
    }
    el.querySelector('.toast-close-btn')?.addEventListener('click', dismissToast);
    root.append(el);
    later(dismissToast, 3500);
  }
  function isNotificationAllowed(type,route,userObj,isEmergency=false) {
    if(isEmergency) return true;
    const prefs = userObj?.settings?.notify;
    if(!prefs || typeof prefs !== 'object') return true;
    if(type==='news'||route==='news'||route==='news-article') return prefs.news!==false;
    if(type==='card'||type==='wish'||type==='birthday'||type==='recognition'||route==='recognition'||route==='birthday') return prefs.social!==false;
    if(type==='application'||route==='recruitment'||route==='application') return prefs.recruit!==false;
    if(type==='ticket'||type==='closure'||route==='tickets'||route==='ticket') return prefs.ticket!==false;
    return true;
  }
  function notify(to,text,route,target=null,type='general',isEmergency=false) {
    if(!db||!to)return;
    const u=currentUser();
    const recipientUser=person(to);
    if(recipientUser && !isNotificationAllowed(type,route,recipientUser,isEmergency)) return;
    db.notifications.unshift({id:uid('N'),to,text,route,target,type,emergency:!!isEmergency,date:ENV.businessDate,read:false});
    if(u&&to===u.id) playSound('notify');
  }
  function uid(prefix) {return prefix+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
  function ticketCode() {let n=9;db.tickets.forEach(t=>{const m=/^HR-(\d{4})$/.exec(t.code||'');if(m)n=Math.max(n,Number(m[1]));});return 'HR-'+String(n+1).padStart(4,'0');}
  function getAudioContext() {
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioContext = new AudioCtx();
    }
    if (audioContext && audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {});
    }
    return audioContext;
  }

  function playSound(type = 'ting') {
    const snd = Settings.get('sound');
    if (!snd || !snd.enabled) return;
    const ev = snd.events || {};
    let cat = 'notify';
    if (type === 'success' || type === 'ting') cat = 'success';
    if (type === 'reveal' || type === 'scratch') cat = 'reveal';
    if (type === 'notify' || type === 'bell') cat = 'notify';
    if (ev[cat] === false) return;

    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const vol = typeof snd.volume === 'number' ? snd.volume : 0.6;
      const t = ctx.currentTime;
      if (type === 'success' || type === 'ting') {
        const freqs = [1318, 1977];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator(), gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.exponentialRampToValueAtTime(0.04 * vol / (i + 1), t + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.28);
        });
      } else if (type === 'notify' || type === 'bell') {
        const freqs = [880, 1175];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator(), gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, t + i * 0.08);
          gain.gain.setValueAtTime(0.0001, t + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.05 * vol, t + i * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t + i * 0.08);
          osc.stop(t + i * 0.08 + 0.38);
        });
      } else if (type === 'reveal' || type === 'scratch') {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, t);
        osc.frequency.exponentialRampToValueAtTime(784, t + 0.15);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.035 * vol, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.25);
      }
    } catch {}
  }

  function showLoadLine(duration=1000) {const el=document.createElement('div');el.className='load-line';el.setAttribute('aria-hidden','true');$('#device').prepend(el);requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.width='100%';}));later(()=>el.remove(),duration);}
  function isReducedMotion() { return (window.Settings && Settings.get('motion') === 'reduce') || (window.Settings && Settings.get('motion') !== 'full' && matchMedia('(prefers-reduced-motion:reduce)').matches); }
  function showRouteBrew() {if(!currentUser()||isReducedMotion())return;const page=$('#page');showLoadLine(300);if(page)page.classList.add('entering');}
  const applyTheme = () => Settings.applyTheme();

  /* Sole Modal Mechanism: confirmDialog */
  function confirmDialog({ title = S.common.confirm, message = tr('Bạn có chắc chắn muốn thực hiện?', 'Are you sure you want to proceed?'), confirmText = S.common.confirm, cancelText = S.common.cancel, danger = false } = {}) {
    return new Promise((resolve) => {
      const root = document.getElementById('modal-root') || document.body;
      const prevActive = document.activeElement;
      const overlay = document.createElement('div');
      overlay.className = 'modal-layer active-confirm-dialog';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.innerHTML = `
        <section class="modal confirm-modal" style="max-width:440px">
          <header class="modal-header">
            <h2 id="modal-title">${esc(title)}</h2>
            <button type="button" class="icon-btn dialog-close-btn" aria-label="${esc(S.common.close)}">${icon('close')}</button>
          </header>
          <div class="modal-body">
            <p class="modal-description">${esc(message)}</p>
            <div class="modal-actions mt24">
              <button type="button" class="btn ghost dialog-cancel-btn">${esc(cancelText)}</button>
              <button type="button" class="btn ${danger ? 'danger' : 'primary'} dialog-confirm-btn">${esc(confirmText)}</button>
            </div>
          </div>
        </section>
      `;
      root.appendChild(overlay);

      function cleanup(val) {
        if (overlay.classList.contains('is-closing')) return;
        document.removeEventListener('keydown', handleKey);
        if (isReducedMotion()) {
          overlay.remove();
          prevActive?.focus?.();
          resolve(val);
          return;
        }
        overlay.classList.add('is-closing');
        setTimeout(() => {
          overlay.remove();
          prevActive?.focus?.();
          resolve(val);
        }, 190);
      }

      function handleKey(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          cleanup(false);
        }
      }
      document.addEventListener('keydown', handleKey);

      overlay.querySelector('.dialog-confirm-btn')?.addEventListener('click', () => cleanup(true));
      overlay.querySelector('.dialog-cancel-btn')?.addEventListener('click', () => cleanup(false));
      overlay.querySelector('.dialog-close-btn')?.addEventListener('click', () => cleanup(false));
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) cleanup(false);
      });

      overlay.querySelector('.dialog-confirm-btn')?.focus();
    });
  }

// === MODALS & FORM UTILITIES ===
let _modalCloseTimer = null;
function setModal(title,body,{wide=false,type='generic',id=null,locked=false}={}) {
    stopCamera();
    if (_modalCloseTimer) { clearTimeout(_modalCloseTimer); _modalCloseTimer = null; }
    if (typeof closeBottomSheet === 'function' && state.bottomSheet) closeBottomSheet(true);
    modalFocus=document.activeElement;state.modal={type,id,locked};
    if (!locked && typeof history !== 'undefined' && history.pushState && (!history.state || !history.state.__mModal)) {
      try { history.pushState({ ...(history.state || {}), __mModal: true }, ''); } catch (e) {}
    }
    const sc = $('#content-scroll'); if (sc) sc.classList.add('is-scroll-locked');
    $('#modal-root').innerHTML=`<div class="modal-layer" data-action="modal-scrim"><section class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-header"><h2 id="modal-title">${esc(title)}</h2>${!locked?ibtn(S.common.close,'close-modal','close'):''}</header><div class="modal-body">${body}</div></section></div>`;
    later(()=>{const focus=$('[autofocus]', $('#modal-root'))||$('input:not([type="hidden"]),textarea,select,button', $('.modal-body'))||$('.modal-header button');focus?.focus({preventScroll:true});},40);
  }
  function closeModal(force=false,preserveDraft=true,fromHistory=false,instant=false) {
    if(state.modal?.locked&&!force)return;
    const hadModal = !!state.modal;
    if(preserveDraft&&state.modal?.type==='ticket-form')saveTicketDraft();
    stopCamera();state.modal=null;
    const sc = $('#content-scroll'); if (sc && !state.bottomSheet) sc.classList.remove('is-scroll-locked');
    state.ticketToken=null;
    const previous=modalFocus;modalFocus=null;previous?.focus?.({preventScroll:true});
    if (!fromHistory && hadModal && typeof history !== 'undefined' && history.state && history.state.__mModal) {
      try { history.back(); } catch (e) {}
    }
    if (!state.bottomSheet) {
      const root = $('#modal-root');
      const layer = root ? $('.modal-layer:not(.active-confirm-dialog)', root) : null;
      if (layer && !instant && !fromHistory && !isReducedMotion()) {
        layer.classList.add('is-closing');
        if (_modalCloseTimer) clearTimeout(_modalCloseTimer);
        _modalCloseTimer = setTimeout(() => {
          _modalCloseTimer = null;
          if (!state.modal && !state.bottomSheet && root) root.innerHTML = '';
        }, 190);
      } else if (root && !$('.active-confirm-dialog', root)) {
        root.innerHTML = '';
      }
    }
  }
  function formError(form,text) {let p=$('.form-error',form);if(!p){p=document.createElement('p');p.className='form-error mt16';p.setAttribute('role','alert');form.append(p);}p.textContent=text;}
  function clearError(form) {$('.form-error',form)?.remove();}
  function validText(value,min=1,max=4000) {return typeof value==='string'&&value.trim().length>=min&&value.trim().length<=max;}
  function readFile(file) {return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve({name:file.name,type:file.type,size:file.size,data:r.result});r.onerror=reject;r.readAsDataURL(file);});}
  function downloadBlob(blob,name) {const url=URL.createObjectURL(blob),a=document.createElement('a');blobUrls.add(url);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();later(()=>{URL.revokeObjectURL(url);blobUrls.delete(url);},3000);}
  async function copyText(text, triggerEl=null) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
      toast(S.common.copied);
    } catch {
      const input = document.createElement('textarea');
      input.value = text;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.append(input);
      input.select();
      try {
        if (!document.execCommand('copy')) throw new Error();
        ok = true;
        toast(S.common.copied);
      } catch {
        toast(S.common.error, true);
      }
      input.remove();
    }
    if (ok && triggerEl && triggerEl instanceof HTMLElement) {
      const originalHtml = triggerEl.innerHTML;
      triggerEl.classList.add('btn-copied');
      triggerEl.innerHTML = `${icon('checkCircle','sm')}<span class="fade-in">${S.common.btnCopied || 'Đã sao chép!'}</span>`;
      setTimeout(() => {
        triggerEl.classList.remove('btn-copied');
        triggerEl.innerHTML = originalHtml;
      }, 1800);
    }
  }

// === COMMON SUBPAGE & STATUS HELPERS ===
function docStatus(d) {
    if (!d) return 'expired';
    const today = ENV.businessDate;
    if (d.effective && d.effective > today) return 'upcoming';
    if (d.expires && d.expires < today) return 'expired';
    return 'valid';
  }

  function backRow(label, fallbackRoute, extraHtml = '') {
    return `
      <div class="nav-back-row">
        <div class="row gap10 items-center wrap" style="min-width:0;flex:1 1 auto">
          <button type="button" class="btn ghost back-btn" data-action="go-back" data-fallback="${fallbackRoute}">
            ${icon('left','sm')}<span>${S.common.back}</span>
          </button>
          <span class="crumb-separator">/</span>
          <h2 class="subpage-title">${esc(label)}</h2>
        </div>
        ${extraHtml ? `<div class="row gap8 nav-back-extra">${extraHtml}</div>` : ''}
      </div>
    `;
  }
