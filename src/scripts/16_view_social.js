// === SOCIAL MODULE: BIRTHDAYS, RECOGNITION & THANK-YOU CARDS ===

const ARTISAN_TEMPLATES = [
  {
    id: 'crema-gold',
    get name() { return tr('Crema Hoàng Kim', 'Golden Crema'); },
    theme: 'espresso',
    accent: 'bean',
    get badgeText() { return tr('Bản sắc Cà phê iLD', 'iLD Coffee Heritage'); },
    get quotePrefix() { return tr('Trân trọng gửi đến:', 'Warmly dedicated to:'); },
    bgGradient: 'radial-gradient(ellipse at 50% 25%, #382012 0%, #1E1008 65%, #100804 100%)',
    borderColor: '#D4AF37',
    borderInner: 'rgba(212, 175, 55, 0.4)',
    textColor: '#FDFBF7',
    accentColor: '#E6CA65',
    subTextColor: '#D5C4A1',
    watermark: 'iLD COFFEE VIETNAM LIMITED · EST. 2026',
    get defaultWish() { return tr('Chúc bạn tuổi mới luôn ngập tràn nhiệt huyết, vững vàng bản lĩnh và gặt hái nhiều thành công rực rỡ cùng đại gia đình iLD!', 'Wishing you a new year filled with energy, resilience, and wonderful achievements with the iLD family!'); },
    get defaultWishBirthday() { return tr('Chúc bạn tuổi mới luôn ngập tràn nhiệt huyết, vững vàng bản lĩnh và gặt hái nhiều thành công rực rỡ cùng đại gia đình iLD!', 'Wishing you a new year filled with energy, resilience, and wonderful achievements with the iLD family!'); },
    get defaultWishThanks() { return tr('Trân trọng tri ân những đóng góp bền bỉ và tinh thần trách nhiệm tuyệt vời của bạn cùng đại gia đình iLD Coffee!', 'Heartfelt gratitude for your dedicated contributions and outstanding teamwork at iLD Coffee!'); }
  },
  {
    id: 'safety-hse',
    get name() { return tr('An Toàn & Bền Vững', 'Safety & Sustainability'); },
    theme: 'emerald',
    accent: 'shield',
    get badgeText() { return tr('An toàn Lao động ISO 45001', 'ISO 45001 Occupational Safety'); },
    get quotePrefix() { return tr('Kính gửi Kỹ sư:', 'Dear Engineer:'); },
    bgGradient: 'radial-gradient(ellipse at 50% 25%, #133D2A 0%, #0D261A 65%, #05140D 100%)',
    borderColor: '#4ADE80',
    borderInner: 'rgba(74, 222, 128, 0.35)',
    textColor: '#F0FDF4',
    accentColor: '#86EFAC',
    subTextColor: '#A7F3D0',
    watermark: 'ZERO LTI · SAFETY FIRST · iLD COFFEE HSE',
    get defaultWish() { return tr('Chúc người đồng đội kiên cường luôn bình an trên từng phiên máy, vững vàng tay nghề và tiếp tục lan tỏa văn hóa an toàn!', 'Wishing our resilient teammate safety in every machine run, steady craftsmanship, and lasting safety leadership!'); },
    get defaultWishBirthday() { return tr('Chúc người đồng đội kiên cường luôn bình an trên từng phiên máy, vững vàng tay nghề và tiếp tục lan tỏa văn hóa an toàn!', 'Wishing our resilient teammate safety in every machine run, steady craftsmanship, and lasting safety leadership!'); },
    get defaultWishThanks() { return tr('Ghi nhận tinh thần tuân thủ nghiêm ngặt chuẩn an toàn ISO 45001 và sự chủ động bảo vệ an toàn cho đồng đội trên từng phiên máy!', 'Thank you for upholding strict ISO 45001 standards and proactively protecting teammates every day!'); }
  },
  {
    id: 'kaizen-team',
    get name() { return tr('Kaizen Đổi Mới', 'Kaizen Innovation'); },
    theme: 'navy',
    accent: 'award',
    get badgeText() { return tr('Sấy lạnh Chân không & Kaizen', 'Freeze-Drying & Kaizen'); },
    get quotePrefix() { return tr('Vinh danh đồng đội:', 'Honoring colleague:'); },
    bgGradient: 'radial-gradient(ellipse at 50% 25%, #142850 0%, #0C1830 65%, #050B18 100%)',
    borderColor: '#60A5FA',
    borderInner: 'rgba(96, 165, 250, 0.35)',
    textColor: '#F8FAFC',
    accentColor: '#93C5FD',
    subTextColor: '#BAE6FD',
    watermark: 'KAIZEN EXCELLENCE · iLD ENGINEERING',
    get defaultWish() { return tr('Cảm ơn sự đóng góp bền bỉ và những sáng kiến Kaizen quý báu của bạn trong việc nâng tầm chất lượng mẻ cà phê sấy thăng hoa!', 'Thank you for your steady dedication and valuable Kaizen ideas elevating our freeze-dried coffee batches!'); },
    get defaultWishBirthday() { return tr('Chúc bạn tuổi mới thêm nhiều ý tưởng sáng tạo đột phá, gặt hái nhiều thành công cùng tổ chuyền công nghệ!', 'Wishing you a year of breakthrough ideas and success with the production line team!'); },
    get defaultWishThanks() { return tr('Cảm ơn sự đóng góp bền bỉ và những sáng kiến Kaizen quý báu của bạn trong việc nâng tầm chất lượng mẻ cà phê sấy thăng hoa!', 'Thank you for your steady dedication and valuable Kaizen ideas elevating our freeze-dried coffee batches!'); }
  },
  {
    id: 'birthday-warmth',
    get name() { return tr('Gắn Kết & Sẻ Chia', 'Warmth & Unity'); },
    theme: 'latte',
    accent: 'cake',
    get badgeText() { return tr('Gắn kết Đồng đội', 'Team Unity'); },
    get quotePrefix() { return tr('Thân gửi bạn:', 'Warmly for you:'); },
    bgGradient: 'radial-gradient(ellipse at 50% 25%, #FAF4EB 0%, #EFE1D0 65%, #DFCBBA 100%)',
    borderColor: '#8C6239',
    borderInner: 'rgba(140, 98, 57, 0.35)',
    textColor: '#2C1810',
    accentColor: '#633917',
    subTextColor: '#6B4226',
    watermark: 'ILD TOGETHER · 2026',
    get defaultWish() { return tr('Chúc bạn một ngày sinh nhật thật ấm áp, ngập tràn niềm vui bên người thân và đồng nghiệp, tuổi mới thêm nhiều bứt phá!', 'Wishing you a warm birthday full of joy with family and colleagues, and an inspiring year ahead!'); },
    get defaultWishBirthday() { return tr('Chúc bạn một ngày sinh nhật thật ấm áp, ngập tràn niềm vui bên người thân và đồng nghiệp, tuổi mới thêm nhiều bứt phá!', 'Wishing you a warm birthday full of joy with family and colleagues, and an inspiring year ahead!'); },
    get defaultWishThanks() { return tr('Cảm ơn sự gắn kết chân thành, tinh thần đồng đội nhiệt huyết và sự hỗ trợ hết mình của bạn trong mọi công việc!', 'Thank you for your genuine camaraderie, enthusiasm, and wholehearted support across our team!'); }
  }
];

function getArtisanTemplate(id, kind = 'thanks') {
  const tm = ARTISAN_TEMPLATES.find(t => t.id === id) || ARTISAN_TEMPLATES[0];
  const defaultWish = (kind === 'birthday' ? tm.defaultWishBirthday : tm.defaultWishThanks) || tm.defaultWish;
  return {
    ...tm,
    defaultWish
  };
}

/* SHARED TEMPLATE HTML FOR PREVIEW & SENT CARDS */
function artisanCardHtml({ tm, recipientName = '', wishMessage = '', senderName = '', date = '', isPreview = false }) {
  const hasRecipient = !!recipientName && recipientName.trim().length > 0;
  const displayRec = hasRecipient ? esc(tx(recipientName)) : tr('Tên người nhận', 'Recipient Name');
  const recClass = hasRecipient ? '' : 'is-placeholder';
  const displayWish = tx(wishMessage) || tm.defaultWish;
  const displayDate = date || dateLabel(ENV.businessDate);
  const cardId = isPreview ? 'id="artisan-live-card"' : '';
  const recId = isPreview ? 'id="preview-artisan-recipient"' : '';
  const msgId = isPreview ? 'id="preview-artisan-msg"' : '';

  return `
    <div ${cardId} class="artisan-card-display" 
         style="background:${tm.bgGradient};border:2px solid ${tm.borderColor};box-shadow:0 12px 36px rgba(0,0,0,0.22);">
      <div class="artisan-inner-frame" style="border:1px solid ${tm.borderInner}">
        <div class="artisan-card-top between items-center">
          <div class="row gap8 items-center">
            <span class="artisan-badge" style="background:${tm.borderInner};color:${tm.accentColor}">
              ${icon(tm.accent, 'sm')} ${tm.badgeText}
            </span>
          </div>
          <span class="artisan-brand-seal" style="color:${tm.accentColor}">iLD COFFEE</span>
        </div>

        <div class="artisan-card-body">
          <div class="artisan-recipient-line" style="color:${tm.subTextColor}">
            <span class="artisan-prefix">${tm.quotePrefix}</span>
            <strong class="artisan-recipient-name ${recClass}" ${recId} style="color:${tm.accentColor}">
              ${displayRec}
            </strong>
          </div>
          
          <div class="artisan-quote-box">
            <span class="artisan-quote-mark left" style="color:${tm.accentColor}">“</span>
            <p class="artisan-message-text" ${msgId} style="color:${tm.textColor}">
              ${esc(displayWish)}
            </p>
            <span class="artisan-quote-mark right" style="color:${tm.accentColor}">”</span>
          </div>
        </div>

        <div class="artisan-card-bottom between items-center">
          <div class="artisan-watermark-text" style="color:${tm.subTextColor};opacity:0.9">
            ${tm.watermark}
          </div>
          <div class="artisan-date" style="color:${tm.subTextColor};opacity:0.9">
            ${senderName ? `${tr('Từ:', 'From:')} <strong>${esc(tx(senderName))}</strong> · ` : ''}${displayDate}
          </div>
        </div>
      </div>
    </div>
  `;
}

let cardDesignState = {
  mode: 'canva',
  currentKind: 'thanks',
  templateId: 'crema-gold',
  recipientName: '',
  wishMessage: '',
  exportedDataUrl: null,
  exportedJson: null,
  stickers: [],
  texts: []
};

const isMobileCardViewport = () => typeof window !== 'undefined' && window.innerWidth <= 768;
let pendingRecognitionSend = null;

function cardEditorOrigin() {
  return location.protocol === 'file:' ? '*' : location.origin;
}

function recognitionInteractiveUrl(mode, recipientName) {
  if (mode === 'interactive_zodiac') return `./cards/zodiac_birthday.html?name=${encodeURIComponent(recipientName)}`;
  if (mode === 'interactive_cartoon') return `./cards/cartoon_thankyou.html?to=${encodeURIComponent(recipientName)}`;
  return '';
}

// Cầu nối giao tiếp hai chiều với trình thiết kế thiệp & Soạn thiệp nhanh
if (typeof window !== 'undefined' && !window.__ILD_CANVA_LISTENER_ATTACHED__) {
  window.__ILD_CANVA_LISTENER_ATTACHED__ = true;
  let lastMobileCardState = isMobileCardViewport();
  window.addEventListener('resize', function () {
    const nowMobile = isMobileCardViewport();
    if (nowMobile !== lastMobileCardState) {
      lastMobileCardState = nowMobile;
      if (typeof state !== 'undefined' && ['card-new', 'birthday-new', 'birthday-secret'].includes(state.route)) {
        renderPage(true);
      }
    }
  });
  window.addEventListener('message', function (e) {
    if (!e.data || typeof e.data !== 'object') return;
    const iframe = document.getElementById('ild-canva-iframe');
    const targetOrigin = cardEditorOrigin();
    if (!iframe || e.source !== iframe.contentWindow || (targetOrigin !== '*' && e.origin !== targetOrigin)) return;
    const cardForm = document.getElementById('card-form');
    if (cardForm && ['ILD_CARD_EXPORTED', 'ILD_CARD_EXPORT_FAILED'].includes(e.data.action)) {
      const pending = pendingRecognitionSend;
      if (pending?.form === cardForm && pending.frame === iframe &&
          (pending.mode !== 'fast' || e.data.requestId === pending.id)) {
        pending.receive?.(e.data);
      }
      return;
    }
    if (e.data.action === 'ILD_CARD_EXPORTED' && e.data.dataUrl) {
      cardDesignState.exportedDataUrl = e.data.dataUrl;
      cardDesignState.exportedJson = e.data.json || null;
      if (e.data.message) cardDesignState.wishMessage = String(e.data.message).trim();
      if (e.data.recipientName) cardDesignState.recipientName = String(e.data.recipientName).trim();
      
      const badge = document.getElementById('card-exported-badge');
      if (badge) {
        badge.style.display = 'inline-flex';
      }
      
      const bdayForm = document.getElementById('birthday-form');
      const bdaySecretForm = document.getElementById('birthday-secret-form');
      if (bdayForm) {
        submitBirthdayWish(bdayForm);
      } else if (bdaySecretForm) {
        submitBirthdaySecretWish(bdaySecretForm);
      } else {
        toast(tr('✓ Đã kết xuất ảnh thiệp thành công!', '✓ Card image exported!'));
      }
    } else if (e.data.action === 'ILD_CLOSE_EDITOR') {
      const modal = document.getElementById('ild-canva-fullscreen-modal');
      if (modal) modal.remove();
    }
  });
}

function renderCardDesigner({ kind = 'thanks', isSecret = false, defaultRecipient = '' } = {}) {
  cardDesignState.currentKind = kind;
  const targetId = state.formContext?.recipient;
  const curPerson = person(targetId) || person(defaultRecipient);
  const recName = tx(cardDesignState.recipientName || curPerson?.name || defaultRecipient || tr('Kỹ sư đồng nghiệp', 'Fellow Engineer'));
  const recDept = tx(curPerson?.department || tr('Tổ chuyền công nghệ', 'Production Line'));
  const defaultWish = kind === 'birthday' 
    ? tr('Chúc bạn tuổi mới luôn ngập tràn nhiệt huyết, sức khỏe dồi dào và gặt hái nhiều thắng lợi rực rỡ cùng đại gia đình iLD Coffee!', 'Wishing you a new year full of passion, great health, and bright achievements with the iLD Coffee family!')
    : tr('Cảm ơn sự đóng góp bền bỉ và những sáng kiến Kaizen quý báu của bạn trong việc nâng tầm chất lượng mẻ cà phê sấy thăng hoa!', 'Thank you for your steady dedication and valuable Kaizen ideas elevating our freeze-dried coffee batches!');
  const wishMessage = cardDesignState.wishMessage || defaultWish;

  const editorSrc = `./editor/index.html?kind=${kind}&recipient=${encodeURIComponent(recName)}&department=${encodeURIComponent(recDept)}&message=${encodeURIComponent(wishMessage)}`;

  return `
    <div class="card-designer-wrap mt12">
      <!-- HEADER THANH CÔNG CỤ THIẾT KẾ -->
      <div class="between wrap gap12 mb12 items-center p12" style="background:linear-gradient(135deg, #1F385C, #2C1810);border-radius:10px;color:#fff;">
        <div class="row gap8 items-center">
          <span style="background:#FFD700;color:#1F385C;font-size:11px;font-weight:800;padding:3px 8px;border-radius:4px;text-transform:uppercase;letter-spacing:0.5px;">iLD Studio</span>
          <span class="font-semibold" style="font-size:15px;color:#fff;">${tr('Trình Thiết Kế Thiệp Tự Do (Chuẩn Canva)', 'Freeform Card Designer (Canva-style)')}</span>
        </div>
        <div class="row gap8 items-center">
          <button type="button" class="btn ghost sm" style="color:#FFD700;border-color:rgba(255,215,0,0.4);" data-action="toggle-fullscreen-editor" title="${esc(tr('Mở rộng toàn màn hình để vẽ', 'Expand fullscreen'))}">
            ${icon('maximize', 'sm')} ${tr('Phóng to toàn màn hình', 'Fullscreen')}
          </button>
        </div>
      </div>

      <!-- IFRAME TRÌNH SOẠN THẢO VUE-FABRIC-EDITOR -->
      <div id="canva-editor-frame-container" style="position:relative;width:100%;height:650px;border-radius:10px;overflow:hidden;border:1px solid #E6D7C3;box-shadow:0 4px 16px rgba(0,0,0,0.06);background:#f8f9fb;">
        <iframe 
          id="ild-canva-iframe" 
          src="${editorSrc}" 
          style="width:100%;height:100%;border:none;display:block;"
          title="${esc(tr('Trình thiết kế đồ họa iLD Studio', 'iLD Studio Card Designer'))}"
          allow="clipboard-write"
        ></iframe>
      </div>

      <div class="row between wrap gap12 items-center mt12 p12" style="background:#FAF6F0;border-radius:8px;border:1px solid #EAE0D5;">
        <div class="row gap8 items-center">
          <span class="badge st-green" id="card-exported-badge" style="display:${cardDesignState.exportedDataUrl ? 'inline-flex' : 'none'};align-items:center;gap:4px;">
            ${icon('checkCircle', 'sm')} ${tr('Đã kết xuất ảnh PNG chất lượng cao', 'High-res PNG ready')}
          </span>
        </div>
        <div class="row gap8 items-center">
          <button type="button" class="btn ghost sm" data-action="refresh-editor-template" data-kind="${kind}">
            ${icon('refresh', 'sm')} ${tr('Đặt lại mẫu mặc định', 'Reset Default Template')}
          </button>
        </div>
      </div>
    </div>
  `;
}

function initPaintStudio() {}
function initDrawCanvas() {}
function initManualBoard() {}

function getTemplateObj(id) { 
  return CARD_TEMPLATES.find(t=>t.id===id)||CARD_TEMPLATES[0]; 
}
function getManualBgObj(id) { 
  return MANUAL_BACKGROUNDS.find(b=>b.id===id)||MANUAL_BACKGROUNDS[0]; 
}

function renderCardArtwork(design, fallbackMsg='', recipientName='', senderName='', valueIndex=0) {
  if(!design) return `<p class="card-message">${esc(tx(fallbackMsg))}</p>`;
  const interactiveUrl = design.mode === 'interactive' && recognitionInteractiveUrl(design.templateId, tx(design.recipientName || recipientName));
  if (interactiveUrl) {
    return `<div class="card-art-box"><iframe src="${esc(interactiveUrl)}" title="${esc(tr('Thiệp tương tác', 'Interactive Card'))}" loading="lazy" style="display:block;width:100%;aspect-ratio:5/3;border:0"></iframe></div>`;
  }

  if (design.mode === 'template_asset' && design.dataUrl) {
    const message = tx(design.message || fallbackMsg);
    return `<div class="card-art-box template-asset-art">
      <img src="${esc(design.dataUrl)}" alt="${esc(tr('Thiệp cảm ơn', 'Thank-you Card'))}" class="card-art-image">
      ${message ? `<p class="template-asset-message">${esc(message)}</p>` : ''}
    </div>`;
  }
  
  // 1. Paint studio artwork
  if(design.mode === 'paint' || (design.stickers && design.stickers.length && design.texts)) {
    return `
      <div class="card-art-box paint-art-display" style="position:relative;overflow:hidden;border-radius:var(--r-input);border:1px solid var(--line);background:#FFF;aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;">
        ${design.canvasDataUrl || design.dataUrl ? `<img src="${design.canvasDataUrl || design.dataUrl}" alt="${esc(tr('Nét vẽ', 'Artwork'))}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;">` : ''}
        ${(design.stickers || []).map(st => `
          <div style="position:absolute;left:${st.x}%;top:${st.y}%;transform:translate(-50%,-50%);z-index:2;pointer-events:none;">
            ${icon(st.icon, 'lg')}
          </div>
        `).join('')}
        ${(design.texts || []).map(txItem => `
          <div style="position:absolute;left:${txItem.x}%;top:${txItem.y}%;transform:translate(-50%,-50%);z-index:3;color:${txItem.color||'#4A2E18'};font-weight:700;font-size:14px;background:rgba(255,255,255,0.75);backdrop-filter:blur(4px);padding:4px 8px;border-radius:4px;border:1px solid rgba(0,0,0,0.06);white-space:nowrap;pointer-events:none;">
            ${esc(tx(txItem.text))}
          </div>
        `).join('')}
      </div>
    `;
  }
  
  // 2. Image data URL
  if(design.dataUrl) return `<div class="card-art-box"><img src="${esc(design.dataUrl)}" alt="${esc(tr('Thiệp nghệ thuật', 'Custom Card'))}" class="card-art-image"></div>`;
  
  // 3. Artisan Template Mode
  if(design.mode === 'template') {
    const tm = getArtisanTemplate(design.templateId);
    const recName = design.recipientName || recipientName || '';
    const msg = design.message || design.wishMessage || fallbackMsg || tm.defaultWish;
    return artisanCardHtml({
      tm,
      recipientName: recName,
      wishMessage: msg,
      senderName: design.senderName || senderName || tr('Đồng nghiệp', 'Colleague'),
      date: shortDate(design.date || ENV.businessDate),
      isPreview: false
    });
  }
  
  // Legacy manual mode fallback
  if(design.mode==='manual') {
    const bg = getManualBgObj(design.bg);
    return `<div class="card-manual-display" style="background:${bg.css};color:${bg.textColor}">
      <div class="between"><span class="badge neutral" style="background:rgba(255,255,255,.2);color:${bg.textColor};border:0">${tr('Thiệp tự phối', 'Custom Styled Card')}</span></div>
      <p class="card-stage-body" style="color:${bg.textColor}">${esc(tx(design.message||fallbackMsg))}</p>
      <div class="row gap8 wrap mt16">${(design.stickers||design.manualItems||[]).map(st=>icon(st.icon,'lg')).join('')}</div>
    </div>`;
  }
  
  return `<p class="card-message">${esc(tx(fallbackMsg))}</p>`;
}

function renderBirthday() {
    const u=currentUser();
    const year=state.calendarYear,month=state.calendarMonth,days=new Date(Date.UTC(year,month+1,0)).getUTCDate(),start=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7;
    const selected=state.calendarDay;
    const people=selected?db.people.filter(p=>p.birthday===selected.slice(5)&&(p.birthdayVisibility==='public'||p.id===u?.id)):weekBirthdays(u);
    let cells='';for(let i=0;i<start;i++)cells+='<div class="calendar-day"></div>';
    for(let day=1;day<=days;day++){
      const date=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
      const isToday = date === ENV.businessDate;
      const birthdays=db.people.filter(p=>p.birthday===date.slice(5)&&(p.birthdayVisibility==='public'||p.id===u?.id));
      const hasSecretToday = isToday && db.people.some(p => p.birthday === date.slice(5) && p.birthdayVisibility === 'secret');
      const active=selected===date;

      if (hasSecretToday) {
        cells += `<div class="calendar-day has-birthday ${isToday||active?'today':''}" style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px">
          <span class="num">${day}</span>
          <button type="button" class="secret-cake-btn" data-action="birthday-secret" aria-label="${esc(tr('Hôm nay có sinh nhật bí mật', 'Secret birthday today'))}" title="${esc(tr('Hôm nay có sinh nhật bí mật', 'Secret birthday today'))}">${icon('cake','sm')}</button>
        </div>`;
      } else if (birthdays.length) {
        cells += `<button type="button" class="calendar-day has-birthday ${isToday||active?'today':''}" data-action="birthday-day" data-date="${date}" aria-label="${esc(fmt(S.birthday.onDate,{date:shortDate(date)}))}"><span class="num">${day}</span><span class="calendar-dot"></span></button>`;
      } else {
        cells += `<div class="calendar-day ${isToday?'today':''}"><span class="num">${day}</span></div>`;
      }
    }
    for(let i=(start+days)%7;i>0&&i<7;i++)cells+='<div class="calendar-day"></div>';
    const wishes=db.wishes.filter(w=>w.sender===state.userId||w.recipient===state.userId||(w.secret&&db.people.find(p=>p.id===state.userId&&p.birthdayVisibility==='secret'&&p.birthday===ENV.businessDate.slice(5))));

    const countWall = db.cards.filter(c => c.visibility === 'public').length;
    const countMine = db.cards.filter(c => c.recipient === u.id).length;
    const countSent = db.cards.filter(c => c.sender === u.id).length;
    const bdayCount = db.people.filter(p => p.birthday && (p.birthdayVisibility === 'public' || p.id === u.id)).length;

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      const mQuickRec = db.people.find(p => p.id !== u.id)?.id;
      return `
        <div class="m-page m-has-fab">
          ${mSubpageHeader({
            title: tr('Sinh nhật đồng nghiệp', 'Colleague Birthdays'),
            fallback: 'recognition',
            rightHtml: `<button type="button" class="m-icon-btn" data-action="birthday-secret" aria-label="${esc(tr('Chúc sinh nhật bí mật', 'Secret birthday wish'))}">${icon('lock', 'sm')}</button>`
          })}
          <div class="m-section-head">
            <h3>${esc(selected ? fmt(S.birthday.onDate, { date: shortDate(selected) }) : S.birthday.week)} (${people.length})</h3>
            ${selected ? `<button type="button" class="text-link" data-action="birthday-week">${tr('Xem tuần này', 'This week')}</button>` : ''}
          </div>
          <div class="m-pad stack gap10">
            ${people.length ? people.map(p => `
              <div class="panel panel-pad row gap12 items-center">
                ${avatar(p.id, 'lg')}
                <div class="grow minw0">
                  <strong style="display:block;font-size:15px">${esc(tx(p.name))}</strong>
                  <span class="small muted">${esc(generalRoleTitle(p))} · ${shortDate('2026-' + p.birthday)}</span>
                </div>
                <button type="button" class="btn primary sm" data-action="birthday-wish" data-id="${esc(p.id)}" ${p.id === state.userId ? 'disabled' : ''}>${icon('send', 'xs')} ${tr('Chúc', 'Wish')}</button>
              </div>
            `).join('') : mEmptyState({ iconName: 'cake', title: tr('Chưa có sinh nhật trong mục này', 'No birthdays in this selection') })}
          </div>
          <div class="m-section-gap"></div>
          <div class="m-pad">
            <section class="calendar">
              <div class="calendar-head">
                ${ibtn(S.birthday.prev, 'birthday-prev', 'left')}
                <h3>${fmt(S.birthday.month, { month: month + 1, year })}</h3>
                ${ibtn(S.birthday.next, 'birthday-next', 'right')}
              </div>
              <div class="calendar-grid">
                ${S.birthday.weekdays.map(d => `<div class="day-name">${d}</div>`).join('')}
                ${cells}
              </div>
            </section>
          </div>
          <div class="m-section-gap"></div>
          <div class="m-section-head"><h3>${esc(S.birthday.history)} (${wishes.length})</h3></div>
          <div class="m-flat-list">
            ${wishes.length ? wishes.map(w => {
              const recText = w.secret ? tr('Đồng nghiệp bí mật', 'Secret Colleague') : personName(w.recipient);
              const sendText = w.senderHidden ? tr('Đồng nghiệp ẩn danh', 'Anonymous Colleague') : personName(w.sender);
              return mFlatRow({
                iconLeft: ['coffee', 'sprout', 'book'][w.gift] || 'cake',
                code: `${sendText} → ${recText}`,
                title: tx(w.message),
                metaRight: shortDate(w.date),
                action: 'wish-detail',
                id: w.id
              });
            }).join('') : mEmptyState({ iconName: 'mail', title: tr('Chưa có lời chúc nào', 'No birthday wishes yet') })}
          </div>
          ${mQuickRec ? mFab({ label: tr('Gửi lời chúc', 'Send Wish'), iconName: 'cake', action: 'birthday-wish', extraAttr: `data-id="${esc(mQuickRec)}"` }) : ''}
        </div>
      `;
    }

    return `
      <div class="recognition-top between wrap gap16 mb20">
        <div>
          <div class="mb8">${btn(tr('Quay lại Gắn kết', 'Back to Recognition'), 'navigate', 'left', 'ghost', 'data-route="recognition"')}</div>
          <h1 style="margin:0">${tr('Lịch &amp; Sinh nhật đồng nghiệp', 'Birthday Calendar &amp; Wishes')}</h1>
        </div>
        <div class="row gap12 items-center wrap">
          ${renderSendCardDropdown()}
        </div>
      </div>

      <div class="birthday-layout">
        <section class="calendar">
          <div class="calendar-head">
            ${ibtn(S.birthday.prev,'birthday-prev','left')}
            <h3>${fmt(S.birthday.month,{month:month+1,year})}</h3>
            ${ibtn(S.birthday.next,'birthday-next','right')}
          </div>
          <div class="calendar-grid">
            ${S.birthday.weekdays.map(d=>`<div class="day-name">${d}</div>`).join('')}
            ${cells}
          </div>
        </section>
        <section>
          <div class="section-heading">
            <h2>${selected?fmt(S.birthday.onDate,{date:shortDate(selected)}):S.birthday.week}</h2>
            <span class="badge neutral num">${people.length}</span>
          </div>
          <p class="caption muted">${selected?dateLabel(selected):S.birthday.weekRange}</p>
          ${people.length?people.map(p=>`
            <div class="birthday-row">
              ${avatar(p.id,'lg')}
              <div class="grow">
                <h3 style="font-size:14px">${esc(tx(p.name))}</h3>
                <small class="muted">${esc(generalRoleTitle(p))}</small>
                <div class="caption mt8">${shortDate('2026-'+p.birthday)}${'2026-'+p.birthday===ENV.businessDate?S.common.dot+S.common.today:''}</div>
              </div>
              ${ibtn(S.birthday.send,'birthday-wish','send','',`data-id="${p.id}" ${p.id===state.userId?'disabled':''}`)}
            </div>
          `).join(''):empty(tr('Không có sinh nhật nào trong thời gian này.', 'No birthdays during this period.'))}
          ${selected?btn(S.birthday.week,'birthday-week','left','ghost mt16'):''}
        </section>
      </div>

      <section class="mt48">
        <div class="section-heading">
          <h2>${S.birthday.history}</h2>
        </div>
        ${wishes.length?`
          <div class="panel">
            ${wishes.map(w=>{
              const recText=w.secret?tr('Đồng nghiệp bí mật', 'Secret Colleague'):personName(w.recipient);
              const sendText=w.senderHidden?tr('Đồng nghiệp ẩn danh', 'Anonymous Colleague'):personName(w.sender);
              return `
                <button class="notification-item" data-action="wish-detail" data-id="${w.id}">
                  ${avatar(w.sender===state.userId?(w.secret?w.sender:w.recipient):w.sender)}
                  <span class="grow">
                    <p>${esc(sendText+S.common.dot+recText)}</p>
                    <small class="muted">${esc(tx(w.message))}</small>
                  </span>
                  ${icon(['coffee','sprout','book'][w.gift]||'cake')}
                </button>
              `;
            }).join('')}
          </div>
        `:empty(tr('Chưa có lời chúc nào được gửi hoặc nhận.', 'No birthday wishes sent or received yet.'))}
      </section>
    `;
  }

  function openBirthdayWish(recipient) {
    const u = currentUser(); if (!u) return;
    const targetId = recipient || (db.people.find(p => p.id !== u.id)?.id);
    const recPerson = person(targetId);
    state.formContext = { recipient: targetId, visibility: 'private' };
    cardDesignState.currentKind = 'birthday';
    cardDesignState.mode = cardDesignState.mode || 'template';
    cardDesignState.recipientName = recPerson ? recPerson.name : '';
    cardDesignState.wishMessage = getArtisanTemplate(cardDesignState.templateId, 'birthday').defaultWish;
    if (!cardDesignState.texts || !cardDesignState.texts.length) {
      cardDesignState.texts = [{ id: 'tx_init_1', text: tr('Chúc mừng sinh nhật!', 'Happy Birthday!'), x: 50, y: 22, color: '#4A2E18' }];
    }
    go('birthday-new');
  }

  function renderBirthdayWishPage() {
    const u = currentUser(); if (!u) return empty();
    const recipient = state.formContext?.recipient || db.people.find(p => p.id !== u.id)?.id;
    const recPerson = person(recipient);
    if (!cardDesignState.recipientName && recPerson) {
      cardDesignState.recipientName = recPerson.name;
    }
    const recName = tx(recPerson ? recPerson.name : tr('Kỹ sư đồng nghiệp', 'Fellow Engineer'));
    const recDept = tx(recPerson ? recPerson.department : tr('Phân xưởng sản xuất', 'Production Plant'));
    const wishMsg = tr('Chúc bạn tuổi mới luôn ngập tràn nhiệt huyết, sức khỏe dồi dào và gặt hái nhiều thắng lợi rực rỡ cùng đại gia đình iLD Coffee!', 'Wishing you a new year full of passion, great health, and bright achievements with the iLD Coffee family!');
    if (typeof isMobileShell === 'function' && isMobileShell() && !state.mobileFullStudio) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({ title: tr('Gửi lời chúc sinh nhật', 'Send Birthday Wish'), fallback: 'birthday' })}
          <div class="m-sub-body">
            <form id="birthday-form" data-mobile-quick="1" class="stack gap14" novalidate>
              <div class="field">
                <label for="wish-recipient">${tr('Người nhận *', 'Recipient *')}</label>
                <select id="wish-recipient" name="recipient">
                  ${db.people.filter(p => p.id !== u.id).map(p => `<option value="${p.id}" ${p.id === recipient ? 'selected' : ''}>${esc(tx(p.name) + S.common.dot + generalRoleTitle(p))}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="wish-gift">${tr('Quà tặng kèm', 'Gift')}</label>
                <select id="wish-gift" name="gift">
                  ${S.birthday.gifts.map((gift, i) => `<option value="${i}" ${i === 0 ? 'selected' : ''}>${esc(gift)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="wish-quick-message">${tr('Lời chúc *', 'Birthday Message *')}</label>
                <textarea id="wish-quick-message" name="message" rows="4" maxlength="500" required>${esc(tx(cardDesignState.wishMessage) || wishMsg)}</textarea>
              </div>
              <button type="button" class="btn ghost" data-action="m-open-card-studio">🎨 ${tr('Mở iLD Studio thiết kế thiệp', 'Open iLD Studio Card Designer')}</button>
            </form>
          </div>
          ${mStickyFooter(`
            <button type="button" class="btn ghost" data-action="back-to-birthday">${esc(S.common.cancel)}</button>
            <button type="submit" form="birthday-form" class="btn primary grow">${icon('send', 'sm')} ${tr('Gửi Lời Chúc', 'Send Wish')}</button>
          `)}
        </div>
      `;
    }
    const mobileOnlyFast = isMobileCardViewport();
    const editorMode = mobileOnlyFast ? 'fast' : (cardDesignState.editorMode || 'canva');
    let editorSrc = `./editor/index.html?kind=birthday&recipient=${encodeURIComponent(recName)}&department=${encodeURIComponent(recDept)}&message=${encodeURIComponent(wishMsg)}`;
    if (editorMode === 'fast') {
      editorSrc = `./cards/kudos_fast.html?kind=birthday&to=${encodeURIComponent(recName)}&from=${encodeURIComponent(tx(u.name))}&role=${encodeURIComponent(generalRoleTitle(u))}&date=${encodeURIComponent(dateLabel(ENV.businessDate))}&occasion=anniversary`;
    } else if (editorMode === 'interactive_zodiac') {
      editorSrc = `./cards/zodiac_birthday.html?name=${encodeURIComponent(recName)}`;
    } else if (editorMode === 'interactive_cartoon') {
      editorSrc = `./cards/cartoon_birthday.html?name=${encodeURIComponent(recName)}`;
    }

    return `
      <div class="studio-page-layout" style="display:flex; flex-direction:column; width:100%; height:100%; flex:1 1 0%; min-height:0; overflow:hidden; gap:8px;">
        <!-- TOP STUDIO COMMAND BAR -->
        <form id="birthday-form" novalidate style="margin:0; display:flex; flex-direction:column; flex:1 1 0%; height:100%; min-height:0; overflow:hidden; gap:8px;">
          <div class="studio-header-card" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px 16px; padding:10px 16px; background:var(--surface); border:1px solid var(--line); border-radius:10px; box-shadow:0 2px 8px rgba(0,0,0,0.04); flex-shrink:0;">
            ${mobileOnlyFast ? '' : `
            <!-- STUDIO MODE SELECTOR (DESKTOP ONLY) -->
            <div class="studio-mode-pills row gap4 items-center wrap" style="background:var(--page); padding:3px 6px; border-radius:8px; border:1px solid var(--line); flex-shrink:0;">
              <button type="button" class="btn ${editorMode === 'canva' ? 'primary' : 'ghost'} xs t-caption fw-semibold desktop-card-mode" data-action="switch-card-editor-mode" data-mode="canva" style="padding:5px 9px;">
                🎨 Canva Studio
              </button>
              <button type="button" class="btn ${editorMode === 'fast' ? 'primary' : 'ghost'} xs t-caption fw-semibold" data-action="switch-card-editor-mode" data-mode="fast" style="padding:5px 9px;">
                ⚡ ${tr('Soạn thiệp nhanh', 'Quick Card')}
              </button>
              <button type="button" class="btn ${editorMode === 'interactive_zodiac' ? 'primary' : 'ghost'} xs t-caption fw-semibold desktop-card-mode" data-action="switch-card-editor-mode" data-mode="interactive_zodiac" style="padding:5px 9px;">
                ⭐ ${tr('Bản Đồ Sao', 'Star Map')}
              </button>
              <button type="button" class="btn ${editorMode === 'interactive_cartoon' ? 'primary' : 'ghost'} xs t-caption fw-semibold desktop-card-mode" data-action="switch-card-editor-mode" data-mode="interactive_cartoon" style="padding:5px 9px;">
                🎉 ${tr('Pháo Giấy Động', 'Confetti Pop')}
              </button>
            </div>

            <!-- VERTICAL SEPARATOR -->
            <div class="portal-cmd-sep" style="width:1px; height:24px; background:var(--line); flex-shrink:0;"></div>
            `}

            <!-- CONTROLS: RECIPIENT & GIFT & SUBMIT CTA -->
            <div class="row gap12 items-center wrap studio-controls-row" style="flex:1 1 auto; justify-content:flex-end;">
              <div class="row gap8 items-center" style="min-width:0;">
                <label for="wish-recipient" class="form-label" style="color:var(--ink-light); white-space:nowrap; flex-shrink:0;">${tr('Người nhận:', 'To:')}</label>
                <select id="wish-recipient" name="recipient" data-action="sync-wish-recipient-select" class="studio-select">
                  ${db.people.filter(p => p.id !== u.id).map(p => `
                    <option value="${p.id}" ${p.id === recipient ? 'selected' : ''}>
                      ${esc(tx(p.name) + S.common.dot + generalRoleTitle(p))}
                    </option>
                  `).join('')}
                </select>
              </div>

              <div class="row gap8 items-center" style="min-width:0;">
                <label class="form-label" style="color:var(--ink-light); white-space:nowrap; flex-shrink:0;">${tr('Món quà:', 'Gift:')}</label>
                <select name="gift" class="studio-select">
                  ${S.birthday.gifts.map((gift, i) => `
                    <option value="${i}" ${i === 0 ? 'selected' : ''}>${esc(gift)}</option>
                  `).join('')}
                </select>
              </div>

              <button type="submit" class="btn primary t-label fw-bold" style="background:linear-gradient(135deg, #F59E0B, #D97706); color:#0A1628; border:none; padding:7px 14px; min-height:36px; border-radius:8px; box-shadow:0 2px 8px rgba(245,158,11,0.35); display:inline-flex; align-items:center; gap:6px; cursor:pointer; white-space:nowrap; transition:all 0.15s ease;">
                ${icon('send','sm')} ${tr('Gửi Lời Chúc', 'Send Wish')}
              </button>
            </div>
          </div>

          <!-- FULL-WIDTH CANVA CANVAS FRAME -->
          <div id="canva-editor-frame-container" style="flex:1 1 0%; height:100%; min-height:0; width:100%; border-radius:10px; overflow:hidden; border:1px solid var(--line); box-shadow:0 4px 16px rgba(0,0,0,0.06); background:#f8f9fb; position:relative;">
            <iframe 
              id="ild-canva-iframe" 
              src="${editorSrc}" 
              style="width:100%; height:100%; border:none; display:block;"
              title="${esc(tr('Trình thiết kế đồ họa iLD Studio', 'iLD Studio Card Designer'))}"
              allow="clipboard-write"
            ></iframe>
          </div>
        </form>
      </div>
    `;
  }

  function submitBirthdayWish(form) {
    const u = currentUser();
    const fd = new FormData(form);
    const recipient = String(fd.get('recipient'));
    const gift = Number(fd.get('gift'));
    clearError(form);

    if (!u || !person(recipient) || recipient === u.id) return formError(form, S.recognition.invalidRecipient);
    if (!Number.isInteger(gift) || gift < 0 || gift > 2) return formError(form, S.common.required);

    const recPerson = person(recipient);
    const recipientName = cardDesignState.recipientName || recPerson?.name || tr('Kỹ sư đồng nghiệp', 'Fellow Engineer');
    const quickMsg = form.dataset.mobileQuick === '1' ? String(fd.get('message') || '').trim() : '';
    if (form.dataset.mobileQuick === '1' && !validText(quickMsg, 5, 500)) {
      return formError(form, S.common.required);
    }
    const wishMessage = quickMsg || cardDesignState.wishMessage || tr('Chúc bạn tuổi mới luôn ngập tràn nhiệt huyết, sức khỏe dồi dào và gặt hái nhiều thắng lợi rực rỡ cùng đại gia đình iLD Coffee!', 'Wishing you a new year full of passion, great health, and bright achievements with the iLD Coffee family!');

    if (form.dataset.mobileQuick !== '1' && !cardDesignState.exportedDataUrl) {
      const iframe = document.getElementById('ild-canva-iframe');
      if (iframe && iframe.contentWindow) {
        toast(tr('Đang kết xuất thiệp độ nét cao...', 'Rendering high-resolution card...'));
        iframe.contentWindow.postMessage({ action: 'ILD_REQUEST_EXPORT' }, '*');
        return;
      }
    }

    let design = (form.dataset.mobileQuick !== '1' && cardDesignState.exportedDataUrl) ? {
      mode: 'canva',
      dataUrl: cardDesignState.exportedDataUrl,
      canvasDataUrl: cardDesignState.exportedDataUrl,
      recipientName,
      message: wishMessage,
      senderName: u.name,
      date: ENV.businessDate
    } : {
      mode: 'template',
      templateId: cardDesignState.templateId || 'HP_1',
      recipientName,
      wishMessage,
      message: wishMessage,
      senderName: u.name,
      date: ENV.businessDate
    };

    const w = {
      id: uid('W'),
      sender: u.id,
      recipient,
      message: wishMessage,
      gift,
      design,
      date: ENV.businessDate
    };
    db.wishes.unshift(w);
    notify(recipient, fmt(S.birthday.notification, { sender: u.name, gift: S.birthday.gifts[gift].toLowerCase() }), 'birthday', w.id, 'wish');
    persist();
    go('birthday');
    renderHeader();
    toast(S.birthday.sent);
    playSound();
    cardDesignState.exportedDataUrl = null;
  }

  function openWishDetail(id) { go("wish", id); return; 
    const w=db.wishes.find(w=>w.id===id&&(w.sender===state.userId||w.recipient===state.userId));if(!w)return toast(S.common.notFound,true);
    setModal(S.birthday.wishDetail,`<div class="row">${avatar(w.sender)}<span class="small">${esc(personName(w.sender))}</span>${icon('arrow','sm')}${avatar(w.recipient)}<span class="small">${esc(personName(w.recipient))}</span></div>
    <div class="row mt24" style="justify-content:center;color:var(--primary)">${icon(['coffee','sprout','book'][w.gift],'lg')}<span>${S.birthday.gifts[w.gift]}</span></div>
    ${w.design?renderCardArtwork(w.design,w.message,personName(w.recipient),personName(w.sender),0):`<p class="recognition-quote">${esc(w.message)}</p>`}
    <p class="caption muted mt16">${dateLabel(w.date)}</p>`,{type:'wish',id});
  }

async function submitBirthdaySecretWish(form) {
    const u = currentUser();
    if (!u) return;
    const fd = new FormData(form);
    const senderHidden = fd.has('senderHidden');
    const today = ENV.businessDate;
    const mmdd = today.slice(5);
    const secretPeople = (db.people || []).filter(p => p.birthdayVisibility === 'secret' && (p.birthday || p.birthdate || '').slice(-5) === mmdd);

    const wishText = String(fd.get('designerWish') || cardDesignState.wishMessage || tr('Chúc mừng sinh nhật bạn đồng nghiệp bí mật! Chúc bạn luôn an toàn và ngập tràn niềm vui!', 'Happy Birthday to our secret colleague! Wishing you safety and joy always!')).trim();
    const recipientText = String(fd.get('designerRecipient') || tr('Bạn đồng nghiệp bí mật', 'Secret Colleague')).trim();

    if (form.dataset.mobileQuick !== '1') {
      const iframe = document.getElementById('ild-canva-iframe');
      if (iframe && iframe.contentWindow && !cardDesignState.exportedDataUrl) {
        toast(tr('Đang kết xuất thiệp độ nét cao...', 'Rendering high-resolution card...'));
        iframe.contentWindow.postMessage({ action: 'ILD_REQUEST_EXPORT' }, '*');
        return;
      }
    }

    const design = (form.dataset.mobileQuick !== '1' && cardDesignState.exportedDataUrl) ? {
      mode: 'canva',
      dataUrl: cardDesignState.exportedDataUrl,
      canvasDataUrl: cardDesignState.exportedDataUrl,
      recipientName: recipientText,
      message: wishText,
      senderName: senderHidden ? tr('Đồng nghiệp ẩn danh', 'Anonymous Colleague') : u.name,
      date: today
    } : {
      mode: 'template',
      templateId: cardDesignState.templateId,
      recipientName: recipientText,
      wishMessage: wishText,
      message: wishText,
      senderName: senderHidden ? tr('Đồng nghiệp ẩn danh', 'Anonymous Colleague') : u.name
    };

    const w = {
      id: uid('W'),
      sender: u.id,
      recipient: 'SECRET_SLOT',
      recipientSlot: today,
      date: today,
      message: wishText,
      design,
      secret: true,
      senderHidden
    };
    db.wishes.unshift(w);

    secretPeople.forEach(p => {
      const noticeText = senderHidden
        ? tr('Một đồng nghiệp đã gửi lời chúc sinh nhật đến bạn.', 'A colleague sent you a secret birthday wish.')
        : tr(fmt('{sender} đã gửi lời chúc sinh nhật đến bạn.', { sender: u.name }), `${personName(u.id)} sent you a birthday wish.`);
      notify(p.id, noticeText, 'birthday', w.id, 'wish');
    });

    persist();
    cardDesignState.exportedDataUrl = null;
    toast(tr('Đã gửi lời chúc sinh nhật thành công!', 'Birthday wish sent!'));
    playSound('success');
    go('birthday');
  }

function renderSendCardDropdown() {
    const open = !!state.recognitionSendMenuOpen;
    return `
      <div class="dropdown-action-wrap">
        <button type="button" class="btn primary" data-action="toggle-send-card-menu" aria-expanded="${open}">
          ${icon('plus','sm')}<span>${tr('Gửi thiệp', 'Send Card')}</span>${icon('chevron','sm')}
        </button>
        ${open ? `
          <div class="action-dropdown-menu">
            <button type="button" class="action-dropdown-item" data-action="new-card">
              ${icon('award','sm')}
              <strong>${tr('Gửi thiệp tri ân', 'Send Recognition Card')}</strong>
            </button>
            <button type="button" class="action-dropdown-item" data-action="go-birthday-from-menu">
              ${icon('cake','sm')}
              <strong>${tr('Gửi thiệp sinh nhật', 'Send Birthday Card')}</strong>
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }
function jarMarkup(count) {const beans=Math.min(40,count);return `<svg viewBox="0 0 76 96" fill="none" aria-hidden="true"><rect x="12" y="5" width="52" height="9" rx="4" stroke="currentColor" stroke-width="1.4"/><path d="M16 14c0 9-6 8-6 15v54a6 6 0 0 0 6 6h44a6 6 0 0 0 6-6V29c0-7-6-6-6-15" stroke="currentColor" stroke-width="1.4"/><path d="M16 34v46m44-46v46" stroke="currentColor" opacity=".15"/>${Array.from({length:beans},(_,i)=>{const x=17+(i%5)*10+(Math.floor(i/5)%2?1:0),y=80-Math.floor(i/5)*8;return `<g transform="translate(${x} ${y}) rotate(${i%2?25:-25})"><ellipse rx="3" ry="4" fill="var(--soft)" stroke="currentColor" stroke-width=".8"/><path d="M0-3C-2-1 2 1 0 3" stroke="currentColor" stroke-width=".7"/></g>`;}).join('')}</svg>`;}
  function wallJarMarkup(count) {
    const beans = Array.from({ length: count }, (_, i) => {
      const row = Math.floor(i / 5);
      const x = 27 + (i % 5) * 10 + (row % 2);
      const y = 91 - row * 8;
      return `<g class="wall-jar-bean" transform="translate(${x} ${y}) rotate(${i % 2 ? 28 : -28})">
        <ellipse rx="3.4" ry="4.2" />
        <path d="M0-3C-2-1 2 1 0 3" />
      </g>`;
    }).join('');
    return `<svg class="wall-jar-art" viewBox="0 0 96 112" fill="none" aria-hidden="true">
      <ellipse cx="48" cy="104" rx="36" ry="3" fill="currentColor" opacity=".11" />
      <path class="wall-jar-glass" d="M26 20c0 8-8 9-8 18v54a9 9 0 0 0 9 9h42a9 9 0 0 0 9-9V38c0-9-8-10-8-18Z" />
      <path d="M24 41v43m48-43v30M34 96h28" stroke="currentColor" stroke-linecap="round" opacity=".32" />
      ${beans}
      <rect class="wall-jar-lid" x="22" y="10" width="52" height="12" rx="4" />
      <path d="M29 16h38" stroke="currentColor" stroke-linecap="round" opacity=".42" />
    </svg>`;
  }
  function recognitionList(tab) {
    const u = currentUser();
    return visibleCards().filter(c => {
      const st = c.status || 'approved';
      if (tab === 'wall') return c.visibility === 'public' && st === 'approved';
      if (tab === 'mine') return c.recipient === u.id && (c.visibility === 'private' || st === 'approved');
      if (tab === 'pending') return moderator(u) && c.visibility === 'public' && st === 'pending';
      return c.sender === u.id;
    });
  }
  function renderRecognition() {
    const u = currentUser();
    const canMod = moderator(u);
    const allowedTabs = canMod ? ['wall', 'mine', 'sent', 'pending'] : ['wall', 'mine', 'sent'];
    if (!allowedTabs.includes(state.recognitionTab)) state.recognitionTab = 'wall';
    const count = Math.min(40, db.cards.filter(c => (c.status || 'approved') === 'approved' && person(c.sender)?.department === u.department).length);
    const list = recognitionList(state.recognitionTab);
    const countWall = db.cards.filter(c => c.visibility === 'public' && (c.status || 'approved') === 'approved').length;
    const countMine = db.cards.filter(c => c.recipient === u.id && (c.visibility === 'private' || (c.status || 'approved') === 'approved')).length;
    const countSent = db.cards.filter(c => c.sender === u.id).length;
    const countPending = canMod ? db.cards.filter(c => c.visibility === 'public' && c.status === 'pending').length : 0;

    const leadActions = isLeadOrHead(u)
      ? `<div class="wall-lead-actions">${btn(tr('Báo cáo', 'Report'),'recognition-report','chart')}${btn(tr('Xuất CSV', 'Export CSV'),'export-recognition-csv','download')}</div>`
      : '';
    const tabs = [
      ['wall', 'heartHand', S.recognition.wall, countWall],
      ['mine', 'user', S.recognition.mine, countMine],
      ['sent', 'send', S.recognition.sentTab, countSent]
    ];
    if (canMod) tabs.push(['pending', 'shield', tr('Chờ duyệt', 'Pending'), countPending]);

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      const chipItems = tabs.map(([key, ico, lbl, total]) => ({ key, icon: ico, label: lbl, count: total }));
      const recTopActions = [
        isLeadOrHead(u) ? `<button type="button" class="m-icon-btn" data-action="recognition-report" aria-label="${esc(tr('Báo cáo tri ân', 'Recognition Report'))}">${icon('chart', 'sm')}</button>` : '',
        `<button type="button" class="m-icon-btn" data-action="navigate" data-route="birthday" aria-label="${esc(tr('Lịch sinh nhật', 'Birthday Calendar'))}">${icon('cake', 'sm')}</button>`
      ].filter(Boolean).join('');
      return `
        <div class="m-page m-has-fab">
          ${mTopbar({ title: tr('Gắn kết', 'Recognition'), actionsHtml: recTopActions })}
          <div class="m-emg-strip" style="background:var(--soft);cursor:default">
            <span class="badge st-amber nowrap">${count} ${tr('hạt', 'beans')}</span>
            <span class="m-emg-title" style="font-weight:600">${esc(fmt(S.recognition.jar, { department: tx(u.department) }))}</span>
          </div>
          ${mChipStrip(chipItems, state.recognitionTab, 'recognition-tab', 'data-tab')}
          <div class="m-pad" id="wall-cards">
            ${list.length ? `<div class="wall-grid">${list.map(thankCard).join('')}</div>` : mEmptyState({
              iconName: 'heart',
              title: state.recognitionTab === 'pending' ? tr('Không có thiệp chờ duyệt', 'No pending cards') : tr('Chưa có thiệp trong mục này', 'No cards in this section'),
              actionLabel: tr('Gửi thiệp ngay', 'Send a Card'),
              action: 'new-card'
            })}
          </div>
          ${mFab({ label: tr('Gửi thiệp', 'Send Card'), iconName: 'plus', action: 'new-card' })}
        </div>
      `;
    }

    return `
      <section class="engagement-wall" aria-labelledby="wall-title">
        <header class="wall-masthead">
          <div class="wall-heading">
            <h1 id="wall-title">${tr('Tường tri ân', 'Recognition Wall')}</h1>
            ${renderSendCardDropdown()}
          </div>
          <figure class="wall-jar">
            ${wallJarMarkup(count)}
            <figcaption>
              <span>${esc(fmt(S.recognition.jar, { department: tx(u.department) }))}</span>
              <strong class="num">${fmt(S.recognition.beans, { n: count })}</strong>
            </figcaption>
          </figure>
        </header>
        <div class="wall-toolbar">
          <div class="wall-tabs" role="tablist" aria-label="${esc(tr('Thiệp tri ân', 'Recognition Cards'))}">
            ${tabs.map(([tab, tabIcon, label, total]) => `
              <button class="wall-tab" type="button" role="tab" aria-selected="${state.recognitionTab === tab}" tabindex="${state.recognitionTab === tab ? '0' : '-1'}" aria-controls="wall-cards" id="wall-tab-${tab}" data-action="recognition-tab" data-tab="${tab}">
                ${icon(tabIcon,'sm')}<span>${esc(label)}</span><span class="wall-tab-count num">${total}</span>
              </button>
            `).join('')}
          </div>
          ${leadActions}
        </div>
        <div id="wall-cards" role="tabpanel" aria-labelledby="wall-tab-${state.recognitionTab}">
          ${list.length ? `<div class="wall-grid">${list.map(thankCard).join('')}</div>` : empty(state.recognitionTab === 'pending' ? tr('Không có thiệp công khai nào đang chờ kiểm duyệt.', 'No public cards pending approval.') : tr('Chưa có thiệp tri ân nào trong mục này.', 'No cards in this view yet.'))}
        </div>
      </section>
    `;
  }
  function thankCard(c) {
    const u = currentUser();
    const st = c.status || 'approved';
    const isPublic = c.visibility === 'public';
    const frost = c.recipient === u.id && c.sender !== u.id && !c.opened.includes(u.id) && st === 'approved';
    const canMod = canModerateCard(c, u);
    const recipient = personName(c.recipient);
    const sender = personName(c.sender);
    const [statusIcon, statusLabel] = st === 'pending'
      ? ['clock', tr('Chờ duyệt tường công khai', 'Pending public review')]
      : st === 'rejected'
        ? ['close', tr('Từ chối đăng tường', 'Rejected for public wall')]
        : isPublic ? ['eye', S.common.public] : ['lock', S.common.private];
    const reactions = [
      ['hearts', 'heart', S.recognition.heart],
      ['claps', 'clap', S.recognition.clap]
    ];

    return `<article id="card-${c.id}" class="thank-card ${frost ? 'frosted' : ''}" data-card="${c.id}" data-value="${Number(c.value)}">
      <div class="frost-content" ${frost ? 'aria-hidden="true" inert' : ''}>
        <div class="wall-note-meta">
          <span class="wall-value">${icon(['users','shield','sprout','heartHand'][c.value], 'sm')}${esc(S.recognition.values[c.value])}</span>
          <span class="wall-note-status" data-status="${st}">${icon(statusIcon, 'sm')}${esc(statusLabel)}</span>
        </div>
        <div class="wall-note-recipient">
          ${avatar(c.recipient)}
          <span><small>${esc(S.common.to)}</small><strong>${esc(recipient)}</strong></span>
        </div>
        <div class="wall-note-art">
          ${renderCardArtwork(c.design, c.message, recipient, sender, c.value)}
        </div>
        <footer class="wall-note-footer">
          <div class="wall-note-sender">
            ${avatar(c.sender, 'sm')}
            <span><strong>${esc(sender)}</strong><time datetime="${esc(c.date)}">${shortDate(c.date)}</time></span>
          </div>
          ${isPublic && st === 'approved' ? `<div class="wall-reactions">
            ${reactions.map(([kind, reactionIcon, label]) => {
              const active = c[kind].includes(u.id);
              return `<button type="button" class="reaction ${active ? 'active' : ''}" data-action="react-card" data-id="${c.id}" data-kind="${kind}" aria-label="${esc(label)}, ${c[kind].length}" aria-pressed="${active}">
                ${icon(reactionIcon, 'sm')}<span class="num">${c[kind].length}</span>
              </button>`;
            }).join('')}
          </div>` : ''}
        </footer>
        ${canMod ? `
          <div class="wall-mod-actions">
            <button type="button" class="btn danger" data-action="reject-card" data-id="${c.id}">${icon('close','sm')} ${tr('Từ chối', 'Reject')}</button>
            <button type="button" class="btn primary" data-action="approve-card" data-id="${c.id}">${icon('checkCircle','sm')} ${tr('Duyệt lên tường', 'Approve to Wall')}</button>
          </div>
        ` : ''}
      </div>
      ${frost ? `<button type="button" class="frost-overlay" data-action="reveal-card" data-id="${c.id}">
        <span class="wall-envelope" aria-hidden="true">${icon('heartHand', 'lg')}</span>
        <strong>${esc(S.recognition.open)}</strong>
      </button>` : ''}
    </article>`;
  }
  function openCardForm(recipient=null) {
    const u = currentUser(); if (!u) return;
    const targetId = recipient || (db.people.find(p => p.id !== u.id)?.id);
    const recPerson = person(targetId);
    state.formContext = { recipient: targetId };
    cardDesignState.currentKind = 'thanks';
    cardDesignState.mode = cardDesignState.mode || 'template';
    cardDesignState.recipientName = recPerson ? recPerson.name : '';
    cardDesignState.wishMessage = getArtisanTemplate(cardDesignState.templateId, 'thanks').defaultWish;
    if (!cardDesignState.texts || !cardDesignState.texts.length) {
      cardDesignState.texts = [{ id: 'tx_init_1', text: tr('Trân trọng cảm ơn bạn!', 'Thank you sincerely!'), x: 50, y: 22, color: '#4A2E18' }];
    }
    go('card-new');
  }

  function renderCardFormPage() {
    const u = currentUser(); if (!u) return empty();
    const recipient = state.formContext?.recipient || db.people.find(p => p.id !== u.id)?.id;
    const recPerson = person(recipient);
    if (!cardDesignState.recipientName && recPerson) {
      cardDesignState.recipientName = recPerson.name;
    }
    const recName = tx(recPerson ? recPerson.name : tr('Kỹ sư đồng nghiệp', 'Fellow Engineer'));
    const recDept = tx(recPerson ? recPerson.department : tr('Phân xưởng sản xuất', 'Production Plant'));
    const cardMsg = tr('Cảm ơn sự đóng góp bền bỉ và những sáng kiến Kaizen quý báu của bạn trong việc nâng tầm chất lượng mẻ cà phê sấy thăng hoa!', 'Thank you for your steady dedication and valuable Kaizen ideas elevating our freeze-dried coffee batches!');
    if (typeof isMobileShell === 'function' && isMobileShell() && !state.mobileFullStudio) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({ title: tr('Gửi thiệp tri ân', 'Send Recognition Card'), fallback: 'recognition' })}
          <div class="m-sub-body">
            <form id="card-form" data-mobile-quick="1" class="stack gap14" novalidate>
              <div class="field">
                <label for="card-recipient">${tr('Người nhận *', 'Recipient *')}</label>
                <select id="card-recipient" name="recipient">
                  ${db.people.filter(p => p.id !== u.id).map(p => `<option value="${p.id}" ${p.id === recipient ? 'selected' : ''}>${esc(tx(p.name) + S.common.dot + generalRoleTitle(p))}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="card-visibility">${tr('Phạm vi hiển thị', 'Visibility')}</label>
                <select id="card-visibility" name="visibility">
                  <option value="private" ${state.formContext?.visibility !== 'public' ? 'selected' : ''}>🔒 ${tr('Riêng tư', 'Private')}</option>
                  <option value="public" ${state.formContext?.visibility === 'public' ? 'selected' : ''}>🌐 ${tr('Tường công khai (chờ duyệt)', 'Public Wall (pending approval)')}</option>
                </select>
              </div>
              <div class="field">
                <label>${tr('Giá trị cốt lõi', 'Core Value')}</label>
                <div class="row gap8 wrap">
                  ${(S.recognition.values || []).map((val, vi) => `
                    <label class="m-pill-check"><input type="radio" name="value" value="${vi}" ${vi === 0 ? 'checked' : ''}><span>${esc(val)}</span></label>
                  `).join('')}
                </div>
              </div>
              <div class="field">
                <label for="card-quick-msg">${tr('Lời cảm ơn *', 'Message *')}</label>
                <textarea id="card-quick-msg" name="message" rows="4" maxlength="500" required>${esc(tx(cardDesignState.wishMessage) || cardMsg)}</textarea>
              </div>
              <button type="button" class="btn ghost" data-action="m-open-card-studio">🎨 ${tr('Mở iLD Studio thiết kế thiệp', 'Open iLD Studio Card Designer')}</button>
            </form>
          </div>
          ${mStickyFooter(`
            <button type="button" class="btn ghost" data-action="back-to-recognition">${esc(S.common.cancel)}</button>
            <button type="submit" form="card-form" class="btn primary grow">${icon('send', 'sm')} ${tr('Gửi Thiệp Tri Ân', 'Send Card')}</button>
          `)}
        </div>
      `;
    }
    const mobileOnlyFast = isMobileCardViewport();
    const editorMode = mobileOnlyFast ? 'fast' : (cardDesignState.editorMode || 'canva');
    let editorSrc = `./editor/index.html?kind=thanks&recipient=${encodeURIComponent(recName)}&department=${encodeURIComponent(recDept)}&message=${encodeURIComponent(cardMsg)}`;
    if (editorMode === 'fast') {
      editorSrc = `./cards/kudos_fast.html?kind=thanks&to=${encodeURIComponent(recName)}&from=${encodeURIComponent(tx(u.name))}&role=${encodeURIComponent(generalRoleTitle(u))}&date=${encodeURIComponent(dateLabel(ENV.businessDate))}&occasion=kaizen`;
    } else {
      editorSrc = recognitionInteractiveUrl(editorMode, recName) || editorSrc;
    }

    return `
      <div class="studio-page-layout" style="display:flex; flex-direction:column; width:100%; height:100%; flex:1 1 0%; min-height:0; overflow:hidden; gap:8px;">
        <!-- TOP STUDIO COMMAND BAR -->
        <form id="card-form" data-editor-mode="${editorMode}" novalidate style="margin:0; display:flex; flex-direction:column; flex:1 1 0%; height:100%; min-height:0; overflow:hidden; gap:8px;">
          <div class="studio-header-card" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px 16px; padding:10px 16px; background:var(--surface); border:1px solid var(--line); border-radius:10px; box-shadow:0 2px 8px rgba(0,0,0,0.04); flex-shrink:0;">
            ${mobileOnlyFast ? '' : `
            <!-- STUDIO MODE SELECTOR (DESKTOP ONLY) -->
            <div class="studio-mode-pills row gap4 items-center wrap" style="background:var(--page); padding:3px 6px; border-radius:8px; border:1px solid var(--line); flex-shrink:0;">
              <button type="button" class="btn ${editorMode === 'canva' ? 'primary' : 'ghost'} xs t-caption fw-semibold desktop-card-mode" data-action="switch-card-editor-mode" data-mode="canva" style="padding:5px 9px;">
                🎨 Canva Studio
              </button>
              <button type="button" class="btn ${editorMode === 'fast' ? 'primary' : 'ghost'} xs t-caption fw-semibold" data-action="switch-card-editor-mode" data-mode="fast" style="padding:5px 9px;">
                ⚡ ${tr('Soạn thiệp nhanh', 'Quick Card')}
              </button>
              <button type="button" class="btn ${editorMode === 'interactive_zodiac' ? 'primary' : 'ghost'} xs t-caption fw-semibold desktop-card-mode" data-action="switch-card-editor-mode" data-mode="interactive_zodiac" style="padding:5px 9px;">
                ⭐ ${tr('Bản Đồ Sao', 'Star Map')}
              </button>
              <button type="button" class="btn ${editorMode === 'interactive_cartoon' ? 'primary' : 'ghost'} xs t-caption fw-semibold desktop-card-mode" data-action="switch-card-editor-mode" data-mode="interactive_cartoon" style="padding:5px 9px;">
                🎁 ${tr('Hộp Quà Động', 'Animated Gift')}
              </button>
            </div>

            <!-- VERTICAL SEPARATOR -->
            <div class="portal-cmd-sep" style="width:1px; height:24px; background:var(--line); flex-shrink:0;"></div>
            `}

            <!-- CONTROLS: RECIPIENT & VISIBILITY & SUBMIT CTA -->
            <div class="row gap12 items-center wrap studio-controls-row" style="flex:1 1 auto; justify-content:flex-end;">
              <div class="row gap8 items-center" style="min-width:0;">
                <label for="card-recipient" class="form-label" style="color:var(--ink-light); white-space:nowrap; flex-shrink:0;">${tr('Người nhận:', 'To:')}</label>
                <select id="card-recipient" name="recipient" class="studio-select">
                  ${db.people.filter(p => p.id !== u.id).map(p => `
                    <option value="${p.id}" ${p.id === recipient ? 'selected' : ''}>
                      ${esc(tx(p.name) + S.common.dot + generalRoleTitle(p))}
                    </option>
                  `).join('')}
                </select>
              </div>

              <div class="row gap8 items-center" style="min-width:0;">
                <label class="form-label" style="color:var(--ink-light); white-space:nowrap; flex-shrink:0;">${tr('Phạm vi:', 'Visibility:')}</label>
                <select name="visibility" class="studio-select">
                  <option value="private" ${state.formContext?.visibility !== 'public' ? 'selected' : ''}>🔒 ${tr('Riêng tư', 'Private')}</option>
                  <option value="public" ${state.formContext?.visibility === 'public' ? 'selected' : ''}>🌐 ${tr('Tường công khai', 'Public Wall')}</option>
                </select>
              </div>

              <button type="submit" class="btn primary t-label fw-bold" style="background:linear-gradient(135deg, #F59E0B, #D97706); color:#0A1628; border:none; padding:7px 14px; min-height:36px; border-radius:8px; box-shadow:0 2px 8px rgba(245,158,11,0.35); display:inline-flex; align-items:center; gap:6px; cursor:pointer; white-space:nowrap; transition:all 0.15s ease;">
                ${icon('send','sm')} ${tr('Gửi Thiệp Tri Ân', 'Send Card')}
              </button>
            </div>
          </div>

          <!-- FULL-WIDTH CANVA CANVAS FRAME -->
          <div id="canva-editor-frame-container" style="flex:1 1 0%; height:100%; min-height:0; width:100%; border-radius:10px; overflow:hidden; border:1px solid var(--line); box-shadow:0 4px 16px rgba(0,0,0,0.06); background:#f8f9fb; position:relative;">
            <iframe 
              id="ild-canva-iframe" 
              src="${editorSrc}" 
              data-recipient-name="${esc(recName)}"
              data-recipient-department="${esc(recDept)}"
              style="width:100%; height:100%; border:none; display:block;"
              title="${esc(tr('Trình thiết kế đồ họa iLD Studio', 'iLD Studio Card Designer'))}"
              allow="clipboard-write"
            ></iframe>
          </div>
        </form>
      </div>
    `;
  }

  function syncRecognitionRecipient(select) {
    const recipient = person(select.value);
    const frame = select.form?.querySelector('#ild-canva-iframe');
    if (!recipient || !frame) return;
    state.formContext = { ...state.formContext, recipient: recipient.id };
    const mode = select.form.dataset.editorMode;
    const interactiveUrl = recognitionInteractiveUrl(mode, recipient.name);
    if (interactiveUrl) {
      frame.src = interactiveUrl;
      return;
    }
    if (mode === 'fast') {
      frame.contentWindow?.postMessage({action:'ILD_SET_CARD_DATA', recipient:recipient.name}, cardEditorOrigin());
      return;
    }
    const department = recipient.department || 'Phân xưởng sản xuất';
    if (location.protocol !== 'file:') {
      const canvas = frame.contentWindow?.canvasEditor?.canvas;
      if (canvas?.getObjects().length > 1) {
        const objects = canvas.getObjects();
        objects.find(object => object.text === frame.dataset.recipientName)?.set('text', recipient.name);
        objects.find(object => object.text === `Đơn vị: ${frame.dataset.recipientDepartment}`)?.set('text', `Đơn vị: ${department}`);
        canvas.requestRenderAll();
        frame.dataset.recipientName = recipient.name;
        frame.dataset.recipientDepartment = department;
        return;
      }
      const url = new URL(frame.src);
      url.searchParams.set('recipient', recipient.name);
      url.searchParams.set('department', department);
      frame.src = url.href;
      return;
    }
    frame.contentWindow?.postMessage({
      action:'ILD_SET_CARD_DATA', kind:'thanks', recipient:recipient.name, department, message:cardDesignState.wishMessage
    }, cardEditorOrigin());
  }

  async function exportRecognitionArtwork(request) {
    const { frame, mode } = request;
    if (mode === 'canva' && location.protocol !== 'file:') {
      let editor;
      for (let attempt = 0; attempt < 40; attempt++) {
        if (!request.form.isConnected || currentUser()?.id !== request.sender) return null;
        editor = frame.contentWindow?.canvasEditor;
        if (editor?.canvas?.getObjects().length > 1) {
          const quote = editor.canvas.getObjects().find(object => object.type === 'textbox' && /^".+"$/s.test(object.text || ''));
          return {dataUrl:await editor.preview(), message:quote?.text.slice(1, -1)};
        }
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      return null;
    }
    return new Promise(resolve => {
      request.receive = resolve;
      frame.contentWindow.postMessage({action:'ILD_REQUEST_EXPORT', requestId:request.id}, cardEditorOrigin());
    });
  }

  async function submitCard(form) {
    if (pendingRecognitionSend?.form === form) return;
    const u = currentUser();
    const fd = new FormData(form);
    const recipient = String(fd.get('recipient'));
    const visibility = fd.get('visibility') || 'private';
    clearError(form);
    const recPerson = person(recipient);
    if (!u || !recPerson || recipient === u.id) return formError(form, S.recognition.invalidRecipient);
    if (!['private', 'public'].includes(visibility)) return formError(form, S.common.required);

    const mode = form.dataset.editorMode;
    const isQuickMob = form.dataset.mobileQuick === '1';
    const frame = form.querySelector('#ild-canva-iframe');
    if (!isQuickMob && !frame?.contentWindow) return formError(form, S.common.error);
    const design = {
      recipientName: recPerson.name,
      message: cardDesignState.wishMessage || tr('Cảm ơn bạn đã đồng hành và hỗ trợ.', 'Thank you for your teamwork and support.'),
      senderName: u.name,
      date: ENV.businessDate
    };
    let cardValue = 0;
    if (isQuickMob) {
      const quickMsg = String(fd.get('message') || '').trim();
      if (!validText(quickMsg, 5, 500)) return formError(form, S.common.required);
      cardValue = Number(fd.get('value') || 0) || 0;
      design.mode = 'template';
      design.templateId = 'TY_1';
      design.message = quickMsg;
      design.wishMessage = quickMsg;
    } else if (recognitionInteractiveUrl(mode, recPerson.name)) {
      design.mode = 'interactive';
      design.templateId = mode;
    } else {
      const request = {id:uid('CE'), form, frame, mode, sender:u.id};
      const controls = Array.from(form.querySelectorAll('button:not(:disabled), select:not(:disabled)'));
      pendingRecognitionSend = request;
      controls.forEach(control => { control.disabled = true; });
      form.setAttribute('aria-busy', 'true');
      toast(tr('Đang kết xuất thiệp…', 'Rendering card…'));
      let timeout;
      let artwork;
      try {
        artwork = await Promise.race([
          exportRecognitionArtwork(request),
          new Promise(resolve => { timeout = setTimeout(resolve, 10000); })
        ]);
      } catch {
        artwork = null;
      } finally {
        clearTimeout(timeout);
        if (pendingRecognitionSend === request) pendingRecognitionSend = null;
        controls.forEach(control => { control.disabled = false; });
        form.removeAttribute('aria-busy');
      }
      if (!form.isConnected || currentUser()?.id !== u.id || state.route !== 'card-new') return;
      if (typeof artwork?.dataUrl !== 'string' || !/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(artwork.dataUrl)) {
        const message = tr('Chưa thể xuất ảnh thiệp. Vui lòng thử gửi lại.', 'Unable to export card image. Please try again.');
        formError(form, message);
        toast(message, true);
        return;
      }
      design.mode = 'canva';
      design.dataUrl = artwork.dataUrl;
      design.message = String(artwork.message || '').trim() || design.message;
    }

    const isPublicPending = visibility === 'public';
    const c = {
      id: uid('C'),
      sender: u.id,
      recipient,
      value: cardValue,
      message: design.message,
      visibility,
      status: isPublicPending ? 'pending' : 'approved',
      design,
      date: ENV.businessDate,
      opened: [],
      hearts: [],
      claps: [],
      moderator: null
    };

    const notificationsBefore = db.notifications.slice();
    db.cards.unshift(c);
    if (isPublicPending) {
      (db.people || []).filter(p => moderator(p) && p.id !== u.id).forEach(m => {
        notify(m.id, tr(`Thiệp tri ân công khai mới từ ${u.name} đang chờ duyệt lên tường.`, `New public card from ${tx(u.name)} awaits wall approval.`), 'recognition', c.id, 'card');
      });
    } else {
      notify(recipient, fmt(S.recognition.notification, { sender: tx(u.name) }), 'recognition', c.id, 'card');
    }
    if (!persist()) {
      db.cards.splice(db.cards.indexOf(c), 1);
      db.notifications.splice(0, db.notifications.length, ...notificationsBefore);
      formError(form, state.kiosk ? tr('Không thể gửi thiệp ở chế độ thiết bị dùng chung.', 'Cannot send card in shared terminal mode.') : tr('Không thể lưu thiệp. Vui lòng thử lại sau khi kiểm tra bộ nhớ trình duyệt.', 'Could not save card. Check browser storage and try again.'));
      return;
    }
    state.recognitionTab = 'sent';
    go('recognition');
    renderHeader();
    toast(isPublicPending ? tr('Đã gửi thiệp công khai! Thiệp đang chờ Quản lý duyệt trước khi hiển thị lên Tường tri ân.', 'Public card sent and pending Manager approval.') : S.recognition.sent);
    playSound();
  }

  function approveCard(id) {
    const u = currentUser();
    const c = (db.cards || []).find(item => item.id === id);
    if (!c) return toast(S.common.notFound, true);
    if (!canModerateCard(c, u)) return toast(S.common.denied, true);
    c.status = 'approved';
    c.moderator = u.id;
    notify(c.recipient, fmt(S.recognition.notification, { sender: personName(c.sender) }), 'recognition', c.id, 'card');
    if (c.sender && c.sender !== u.id) {
      notify(c.sender, tr('Thiệp tri ân của bạn đã được duyệt đăng lên Tường công khai!', 'Your recognition card has been approved for the Public Wall!'), 'recognition', c.id, 'card');
    }
    persist();
    renderHeader();
    renderPage(true);
    toast(tr('Đã duyệt thiệp lên Tường tri ân công khai', 'Approved card for Public Wall'));
  }

  function rejectCard(id) {
    const u = currentUser();
    const c = (db.cards || []).find(item => item.id === id);
    if (!c) return toast(S.common.notFound, true);
    if (!canModerateCard(c, u)) return toast(S.common.denied, true);
    c.status = 'rejected';
    c.moderator = u.id;
    if (c.sender && c.sender !== u.id) {
      notify(c.sender, tr('Thiệp công khai chưa phù hợp tiêu chuẩn đăng tường. Bạn có thể gửi lại ở chế độ Riêng tư.', 'Public card did not meet wall guidelines. You can resend it privately.'), 'recognition', c.id, 'card');
    }
    persist();
    renderHeader();
    renderPage(true);
    toast(tr('Đã từ chối đăng thiệp lên tường công khai', 'Rejected public wall card'));
  }

  // Management Recognition Analytics & Report
  function renderRecognitionReportPage() {
    const u=currentUser();
    if(!isLeadOrHead(u)) return heading(tr('Báo cáo Ghi nhận', 'Recognition Report'))+empty();
    const cards = db.cards;
    const sentCount = cards.length;
    const publicCount = cards.filter(c=>c.visibility==='public').length;
    const privateCount = cards.filter(c=>c.visibility==='private').length;

    // Aggregate by Department
    const deptStats = {};
    db.people.forEach(p=>{
      if(!deptStats[p.department]) deptStats[p.department] = { dept: p.department, sent: 0, received: 0 };
    });
    cards.forEach(c=>{
      const s = person(c.sender), r = person(c.recipient);
      if(s&&deptStats[s.department]) deptStats[s.department].sent++;
      if(r&&deptStats[r.department]) deptStats[r.department].received++;
    });
    const depts = Object.values(deptStats).sort((a,b)=>(b.sent+b.received)-(a.sent+a.received));
    const maxVal = Math.max(1, ...depts.map(d=>d.sent+d.received));

    // Aggregate by Core Value
    const valCounts = [0,0,0,0];
    cards.forEach(c=>{ if(c.value>=0&&c.value<=3) valCounts[c.value]++; });
    const totalVals = Math.max(1, valCounts.reduce((a,b)=>a+b, 0));
    const valColors = ['#5D4037','#2E7D32','#C5A059','#C8102E'];

    // Bar chart SVG
    const barSvg = `<svg class="chart-svg" viewBox="0 0 500 ${depts.length*40+20}" aria-label="${esc(tr('Biểu đồ số thiệp theo phòng ban', 'Cards by department chart'))}">
      ${depts.map((d,i)=>{
        const y = i * 40 + 10;
        const barW = Math.max(4, Math.round(((d.sent+d.received)/maxVal)*300));
        return `<text x="120" y="${y+18}" text-anchor="end" font-size="12" fill="var(--ink)" font-family="inherit">${esc(tx(d.dept))}</text>
        <rect x="130" y="${y}" width="${barW}" height="24" rx="4" fill="var(--primary)" opacity=".85"/>
        <text x="${138+barW}" y="${y+17}" font-size="12" font-weight="700" fill="var(--primary)" font-family="inherit">${d.sent+d.received} <tspan font-weight="400" font-size="11" fill="var(--muted)">(${d.sent} ${tr('gửi', 'sent')} / ${d.received} ${tr('nhận', 'recv')})</tspan></text>`;
      }).join('')}
    </svg>`;

    // Donut chart SVG
    const circumference = 377; // 2 * PI * 60
    let accum = 0;
    const donutSlices = valCounts.map((count,i)=>{
      const len = (count / totalVals) * circumference;
      const slice = `<circle cx="100" cy="100" r="60" fill="none" stroke="${valColors[i]}" stroke-width="26" stroke-dasharray="${len} ${circumference}" stroke-dashoffset="${-accum}" transform="rotate(-90 100 100)"/>`;
      accum += len;
      return slice;
    }).join('');

    const donutSvg = `<div class="row gap24 wrap" style="align-items:center;justify-content:center">
      <svg width="200" height="200" viewBox="0 0 200 200" aria-label="${esc(tr('Biểu đồ tỷ lệ giá trị cốt lõi', 'Core values breakdown chart'))}">
        ${donutSlices}
        <text x="100" y="96" text-anchor="middle" font-size="24" font-weight="800" fill="var(--ink)" font-family="inherit">${sentCount}</text>
        <text x="100" y="116" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="inherit">${tr('TỔNG THIỆP', 'TOTAL CARDS')}</text>
      </svg>
      <div class="stack-sm">
        ${S.recognition.values.map((v,i)=>`<div class="row gap8">
          <span style="width:12px;height:12px;border-radius:2px;background:${valColors[i]}"></span>
          <span class="small ink"><strong>${v}</strong>: ${valCounts[i]} ${tr('thiệp', 'cards')} (${Math.round(valCounts[i]/totalVals*100)}%)</span>
        </div>`).join('')}
      </div>
    </div>`;

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      const nonZeroDepts = depts.filter(d => (d.sent + d.received) > 0);
      const topDepts = nonZeroDepts.length ? nonZeroDepts : depts.slice(0, 4);
      const deptMax = Math.max(1, ...topDepts.map(d => d.sent + d.received));
      return `
        <div class="m-page">
          ${mSubpageHeader({
            title: tr('Báo cáo Tri ân', 'Recognition Report'),
            fallback: 'recognition',
            rightHtml: `<button type="button" class="m-icon-btn" data-action="export-recognition-csv" aria-label="${esc(tr('Xuất CSV', 'Export CSV'))}">${icon('download', 'sm')}</button>`
          })}
          <div class="m-kpi-strip">
            <div class="m-kpi-cell"><span class="m-kpi-val num">${sentCount}</span><span class="m-kpi-lbl">${tr('Tổng thiệp', 'Total')}</span></div>
            <div class="m-kpi-cell"><span class="m-kpi-val num is-success">${publicCount}</span><span class="m-kpi-lbl">${tr('Công khai', 'Public')}</span></div>
            <div class="m-kpi-cell"><span class="m-kpi-val num">${privateCount}</span><span class="m-kpi-lbl">${tr('Riêng tư', 'Private')}</span></div>
          </div>
          <div class="m-sub-body stack gap14">
            <section class="panel panel-pad">
              <h3 style="font-size:15px;margin:0 0 12px">${tr('Thiệp theo Phòng ban', 'Cards by Department')}</h3>
              <div class="stack gap10">
                ${topDepts.map(d => {
                  const tot = d.sent + d.received;
                  const pct = Math.round((tot / deptMax) * 100);
                  return `
                    <div>
                      <div class="between small mb4"><strong>${esc(tx(d.dept))}</strong><span class="num muted">${tot} (${d.sent} ${tr('gửi', 'sent')} / ${d.received} ${tr('nhận', 'recv')})</span></div>
                      <div style="height:8px;border-radius:99px;background:var(--soft);overflow:hidden"><div style="width:${pct}%;height:100%;background:var(--primary)"></div></div>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>
            <section class="panel panel-pad">
              <h3 style="font-size:15px;margin:0 0 12px">${tr('Theo Giá trị cốt lõi', 'By Core Value')}</h3>
              ${donutSvg}
            </section>
          </div>
        </div>
      `;
    }

    return `<div class="form-page-wrap" style="max-width:1080px">
      <div class="nav-back-row">
        <div>
          <h1>${tr('Báo cáo Ghi nhận & Tri ân', 'Recognition & Appreciation Report')}</h1>
        </div>
        <div class="row gap12">
          ${btn(S.common.back,'back-to-recognition','left')}
          ${btn(tr('Xuất CSV', 'Export CSV'),'export-recognition-csv','download','primary')}
        </div>
      </div>

      <div class="stats recognition-report-stats">
        <div class="stat"><div class="value num">${sentCount}</div><small>${tr('Tổng thiệp gửi', 'Total Cards Sent')}</small></div>
        <div class="stat"><div class="value num" style="color:var(--success)">${publicCount}</div><small>${tr('Thiệp công khai', 'Public Wall Cards')}</small></div>
        <div class="stat"><div class="value num" style="color:var(--warn-text)">${privateCount}</div><small>${tr('Thiệp riêng tư', 'Private Cards')}</small></div>
        <div class="stat"><div class="value num">${esc(tx(depts[0]?.dept||'N/A'))}</div><small>${tr('Phòng ban dẫn đầu', 'Top Department')}</small></div>
      </div>

      <div class="report-grid">
        <div class="report-panel">
          <h3>${tr('Số lượng thiệp theo Phòng ban', 'Cards by Department')}</h3>
          ${barSvg}
        </div>
        <div class="report-panel">
          <h3>${tr('Phân bổ theo Giá trị cốt lõi', 'Core Values Distribution')}</h3>
          ${donutSvg}
        </div>
      </div>

      <section class="mt32">
        <div class="section-heading"><h3>${tr('Danh sách chi tiết thiệp gần đây', 'Recent Cards Breakdown')}</h3></div>
        <div class="table-wrap">
          <table class="senior-table">
            <thead><tr><th>${tr('Thời gian', 'Date')}</th><th>${tr('Người gửi', 'Sender')}</th><th>${tr('Người nhận', 'Recipient')}</th><th>${tr('Giá trị', 'Core Value')}</th><th>${tr('Chế độ', 'Mode')}</th><th>${tr('Hình thức', 'Visibility')}</th></tr></thead>
            <tbody>
              ${cards.slice(0,10).map(c=>`<tr>
                <td data-label="${tr('Thời gian', 'Date')}" class="num">${shortDate(c.date)}</td>
                <td data-label="${tr('Người gửi', 'Sender')}">${esc(personName(c.sender))} <small class="muted">(${esc(tx(person(c.sender)?.department||''))})</small></td>
                <td data-label="${tr('Người nhận', 'Recipient')}">${esc(personName(c.recipient))} <small class="muted">(${esc(tx(person(c.recipient)?.department||''))})</small></td>
                <td data-label="${tr('Giá trị', 'Core Value')}"><span class="badge neutral">${S.recognition.values[c.value]}</span></td>
                <td data-label="${tr('Chế độ', 'Mode')}"><span class="caption">${c.design?.mode==='freestyle'?tr('Tự vẽ','Freehand'):c.design?.mode==='manual'?tr('Tự phối','Custom'):tr('Mẫu chuẩn','Template')}</span></td>
                <td data-label="${tr('Hình thức', 'Visibility')}"><span class="badge ${c.visibility==='public'?'st-green':'neutral'}">${c.visibility==='public'?S.common.public:S.common.private}</span></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>`;
  }

  function exportRecognitionCsv() {
    const u=currentUser();if(!isLeadOrHead(u))return toast(S.common.denied,true);
    const rows=[
      [tr('# iLD Coffee Vietnam - Bao cao Ghi nhan & Tri an', '# iLD Coffee Vietnam - Recognition & Appreciation Report')],
      [tr('Ngay xuat', 'Export Date'), dateLabel(ENV.businessDate)],
      [tr('Nguoi xuat', 'Exported By'), tx(u.name) + ' (' + generalRoleTitle(u) + ')'],
      [],
      [tr('=== THONG KE THEO PHONG BAN ===', '=== DEPARTMENT STATS ===')],
      [tr('Phong ban', 'Department'), tr('So thiep gui', 'Cards Sent'), tr('So thiep nhan', 'Cards Received'), tr('Tong cong', 'Total')]
    ];

    const deptStats = {};
    db.people.forEach(p=>{ if(!deptStats[p.department]) deptStats[p.department] = { sent: 0, received: 0 }; });
    db.cards.forEach(c=>{
      const s = person(c.sender), r = person(c.recipient);
      if(s&&deptStats[s.department]) deptStats[s.department].sent++;
      if(r&&deptStats[r.department]) deptStats[r.department].received++;
    });
    Object.entries(deptStats).forEach(([dept, st])=>{
      rows.push([tx(dept), st.sent, st.received, st.sent + st.received]);
    });

    rows.push([], [tr('=== CHI TIET TUNG THIEP ===', '=== CARD DETAILS ===')], [tr('Ma thiep', 'Card ID'), tr('Ngay gui', 'Date'), tr('Nguoi gui', 'Sender'), tr('Phong ban gui', 'Sender Dept'), tr('Nguoi nhan', 'Recipient'), tr('Phong ban nhan', 'Recipient Dept'), tr('Gia tri cot loi', 'Core Value'), tr('Che do thiet ke', 'Design Mode'), tr('Hinh thuc', 'Visibility'), tr('Trang thai', 'Status'), tr('Loi nhan', 'Message')]);
    db.cards.forEach(c=>{
      const s = person(c.sender), r = person(c.recipient);
      rows.push([
        c.id,
        c.date,
        personName(c.sender),
        tx(s?.department||''),
        personName(c.recipient),
        tx(r?.department||''),
        S.recognition.values[c.value]||'',
        c.design?.mode||'template',
        c.visibility==='public'?S.common.public:S.common.private,
        c.status,
        tx(c.message)
      ]);
    });

    const csv = rows.map(r=>r.map(v=>{
      let str = String(v??'');
      if(/^[=+@\-\t\r]/.test(str)) str = "'" + str;
      return '"' + str.replace(/"/g, '""') + '"';
    }).join(',')).join('\r\n');

    downloadBlob(new Blob(['\ufeff', csv], {type:'text/csv;charset=utf-8'}), tr('iLD_Bao-cao-Ghi-nhan_2026-11-02.csv', 'iLD_Recognition-Report_2026-11-02.csv'));
    toast(tr('Đã xuất báo cáo CSV ghi nhận thành công.', 'Recognition CSV exported successfully.'));
  }
  function reactCard(id,kind) {const c=db.cards.find(c=>c.id===id),u=currentUser();if(!c||!canReadCard(c,u)||c.visibility!=='public'||!['hearts','claps'].includes(kind))return toast(S.common.denied,true);const list=c[kind],i=list.indexOf(u.id);if(i>=0)list.splice(i,1);else list.push(u.id);persist();renderPage(true);}
  function queueReveal(card,delay) {const id=card.dataset.card;if(frostTimers.has(id))clearTimeout(frostTimers.get(id));const guard=epoch;frostTimers.set(id,setTimeout(()=>{frostTimers.delete(id);if(guard===epoch)revealCard(id);},delay));}
  function cancelReveal(card) {const id=card?.dataset.card;if(!id)return;clearTimeout(frostTimers.get(id));frostTimers.delete(id);}
  function revealCard(id) {
    const c=db?.cards.find(c=>c.id===id),u=currentUser();
    if(!c||!u||!canReadCard(c,u)||c.recipient!==u.id||c.sender===u.id||c.opened.includes(u.id))return;
    c.opened.push(u.id);persist();
    const el=$('#card-'+id);
    if(el){
      const content=$('.frost-content',el), cover=$('.frost-overlay',el);
      const keyboardFocus=!!cover && document.activeElement===cover && cover.matches(':focus-visible');
      el.classList.remove('frosted');el.classList.add('revealed');
      if(content){
        content.removeAttribute('aria-hidden');content.inert=false;
        if(keyboardFocus){content.tabIndex=-1;content.focus({preventScroll:true});}
      }
      if(cover){cover.setAttribute('aria-hidden','true');cover.tabIndex=-1;later(()=>cover.remove(),350);}
    }
    playSound('ting');
  }

  document.addEventListener('input', (event) => {
    const control = event.target.closest('[data-action]');
    if (!control || control.disabled) return;
    const action = control.dataset.action;
    if (action === 'set-sound-vol') {
      const val = Number(control.value) / 100;
      Settings.set('sound.volume', val);
      const label = control.closest('.setting-row')?.querySelector('.setting-label');
      if (label) label.textContent = tr(`Âm lượng (${control.value}%)`, `Volume (${control.value}%)`);
    } else if (action === 'search-library') {
      state.librarySearch = control.value;
      const grid = document.querySelector('.doc-library-grid');
      if (grid) {
        const activeTab = state.libraryTab || 'valid';
        const q = (state.librarySearch || '').toLowerCase().trim();
        const allDocs = db.documents || [];
        let displayed = allDocs;
        if (activeTab === 'valid') displayed = allDocs.filter(d => docStatus(d) === 'valid');
        else if (activeTab === 'expired') displayed = allDocs.filter(d => docStatus(d) === 'expired');
        if (q) displayed = displayed.filter(d => d.title.toLowerCase().includes(q) || tx(d.title).toLowerCase().includes(q) || d.id.toLowerCase().includes(q));
        grid.innerHTML = displayed.map(d => {
          const st = docStatus(d);
          const isExp = st === 'expired';
          return `
            <div class="doc-card ${isExp?'expired':''}" data-action="read-document" data-id="${d.id}">
              <div class="row between items-center">
                <span class="badge ${isExp?'st-red':'st-green'}">
                  ${icon(isExp?'lock':'checkCircle','sm')} ${isExp?tr('Hết hiệu lực','Expired'):tr('Còn hiệu lực','Active')}
                </span>
                <span class="num small muted">${d.id}</span>
              </div>
              <h4 class="doc-card-title">${esc(tx(d.title))}</h4>
              <p class="small muted" style="overflow-wrap:anywhere">${esc(d.name)}</p>
              <div class="row between items-center mt-2 small muted">
                <span>${dateLabel(d.effective)} – ${dateLabel(d.expires)}</span>
                ${icon('arrow','sm')}
              </div>
            </div>
          `;
        }).join('') || empty();
      }
    }
  });

  document.addEventListener('change', (event) => {
    const control = event.target.closest('[data-action]');
    if (!control || control.disabled) return;
    const action = control.dataset.action;
    if (action === 'set-sound-ev') {
      const evName = control.dataset.event;
      if (evName) {
        const cur = Settings.get('sound.events') || {};
        cur[evName] = control.checked;
        Settings.set('sound.events', { ...cur });
      }
    }
  });


  const mayRemember = (mode, checked) => !mode.kiosk && !!checked;

function renderWishDetailPage(id) {
    const w = db.wishes.find(item => item.id === id);
    if (!w) {
      toast(S.common.notFound, true);
      go('birthday');
      return '';
    }
    const isSecret = !!w.secret;
    const recipientText = isSecret ? tr('Đồng nghiệp bí mật', 'Secret Colleague') : personName(w.recipient);
    const senderText = w.senderHidden ? tr('Đồng nghiệp ẩn danh', 'Anonymous Colleague') : personName(w.sender);

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return `
        <div class="m-page">
          ${mSubpageHeader({ title: tr('Lời chúc sinh nhật', 'Birthday Wish'), fallback: 'birthday' })}
          <div class="m-sub-body">
            <div class="panel panel-pad stack gap14">
              <div class="between items-center gap8">
                <span class="caption muted num">${dateLabel(w.date)}</span>
                ${isSecret ? `<span class="badge st-amber">${tr('Sinh nhật bí mật', 'Secret Birthday')}</span>` : ''}
              </div>
              <div class="row gap12 items-center">
                ${avatar(w.sender)}
                <div><strong>${esc(senderText)}</strong><div class="small muted">${tr('gửi tới', 'to')} ${esc(recipientText)}</div></div>
              </div>
              <div class="message"><p class="m0">${esc(tx(w.message))}</p></div>
              ${w.design ? `<div>${renderCardArtwork(w.design)}</div>` : ''}
            </div>
          </div>
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow(tr('Chi tiết lời chúc sinh nhật', 'Birthday Wish Details'), 'birthday')}
        <div class="panel panel-pad" style="max-width:640px;margin:0 auto">
          <div class="between wrap mb20">
            <span class="small muted">${tr('Ngày gửi:', 'Sent:')} ${dateLabel(w.date)}</span>
            ${isSecret ? `<span class="badge st-amber">${tr('Sinh nhật bí mật', 'Secret Birthday')}</span>` : ''}
          </div>
          <div class="row gap12 items-center mb20">
            ${avatar(w.sender)}
            <div>
              <strong>${esc(senderText)}</strong>
              <div class="small muted">${tr('gửi tới', 'to')} ${esc(recipientText)}</div>
            </div>
          </div>
          <div class="message mb24">
            <p>${esc(tx(w.message))}</p>
          </div>
          ${w.design ? `
            <div class="mt20">
              ${renderCardArtwork(w.design)}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  /* === BIRTHDAY SECRET PAGE === */
  function renderBirthdaySecretPage() {
    const u = currentUser();
    const today = ENV.businessDate;
    const mmdd = today.slice(5);
    const secretPeople = (db.people || []).filter(p => p.birthdayVisibility === 'secret' && (p.birthday || p.birthdate || '').slice(-5) === mmdd);

    if (typeof isMobileShell === 'function' && isMobileShell() && !state.mobileFullStudio) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({ title: tr('Sinh nhật bí mật', 'Secret Birthday'), fallback: 'birthday' })}
          <div class="m-sub-body">
            <div class="notice mb14">
              ${icon('cake','sm')} <strong>${tr(`Hôm nay có ${secretPeople.length || 1} đồng nghiệp sinh nhật!`, `${secretPeople.length || 1} colleague has a secret birthday today!`)}</strong>
            </div>
            <form id="birthday-secret-form" data-mobile-quick="1" class="stack gap14" novalidate>
              <div class="m-detail-meta">
                <span class="caption muted">${tr('Người nhận', 'Recipient')}</span>
                <div class="row gap8 items-center mt4">
                  ${icon('lock', 'sm')} <strong>${tr('Bạn đồng nghiệp bí mật', 'Secret Colleague')}</strong>
                </div>
              </div>
              <div class="field">
                <label for="secret-wish-msg">${tr('Lời chúc *', 'Birthday Message *')}</label>
                <textarea id="secret-wish-msg" name="designerWish" rows="4" maxlength="500" required>${tr('Chúc mừng sinh nhật bạn đồng nghiệp bí mật! Chúc bạn luôn an toàn và ngập tràn niềm vui!', 'Happy Birthday to our secret colleague! Wishing you safety and joy always!')}</textarea>
              </div>
              <label class="check"><input type="checkbox" name="senderHidden"><span><strong>${tr('Gửi ẩn danh', 'Send anonymously')}</strong></span></label>
              <button type="button" class="btn ghost" data-action="m-open-card-studio">🎨 ${tr('Mở iLD Studio thiết kế thiệp', 'Open iLD Studio Card Designer')}</button>
            </form>
          </div>
          ${mStickyFooter(`
            <button type="button" class="btn ghost" data-action="go-back" data-fallback="birthday">${esc(S.common.cancel)}</button>
            <button type="submit" form="birthday-secret-form" class="btn primary grow">${icon('send','sm')} ${tr('Gửi lời chúc', 'Send Wish')}</button>
          `)}
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow(tr('Gửi lời chúc sinh nhật bí mật', 'Send Secret Birthday Wish'), 'birthday')}
        <div class="panel panel-pad">
          <div class="notice mb20">
            ${icon('cake','sm')} <strong>${tr(`Hôm nay có ${secretPeople.length || 1} đồng nghiệp sinh nhật!`, `${secretPeople.length || 1} colleague has a secret birthday today!`)}</strong> ${tr('Hãy gửi lời chúc chân thành để tiếp thêm năng lượng cho đồng đội.', 'Send a warm birthday message to brighten their day.')}
          </div>

          <form id="birthday-secret-form" novalidate>
            <div class="stack gap16">
              <div class="secret-recipient-row">
                <span class="caption muted">${tr('Người nhận lời chúc', 'Recipient')}</span>
                <div class="row gap8 items-center mt4">
                  <span class="secret-lock-icon">${icon('lock','sm')}</span>
                  <span class="font-semibold ink">${tr('Bạn đồng nghiệp bí mật', 'Secret Colleague')}</span>
                  <span class="badge neutral" style="font-size:11px">${tr('Bảo mật danh tính', 'Identity Protected')}</span>
                </div>
              </div>

              ${isMobileCardViewport()
                ? `<div style="height:560px;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:#FAF8F6;"><iframe id="ild-canva-iframe" src="./cards/kudos_fast.html?kind=birthday&to=${encodeURIComponent(tr('Bạn đồng nghiệp bí mật', 'Secret Colleague'))}&from=${encodeURIComponent(tx(u?.name || ''))}&role=${encodeURIComponent(generalRoleTitle(u))}&date=${encodeURIComponent(dateLabel(ENV.businessDate))}&occasion=anniversary" style="width:100%;height:100%;border:none;display:block;" title="${esc(tr('Soạn thiệp nhanh', 'Quick Card'))}"></iframe></div>`
                : renderCardDesigner({ kind:'birthday', isSecret:true })}

              <div class="field mt12">
                <label class="check">
                  <input type="checkbox" name="senderHidden">
                  <span><strong>${tr('Gửi ẩn danh', 'Send anonymously')}</strong> (${tr('Người nhận sẽ không biết bạn là ai', 'Your identity stays hidden from the recipient')})</span>
                </label>
              </div>

              <div class="row gap12 mt20" style="justify-content:flex-end">
                <button type="button" class="btn ghost" data-action="go-back" data-fallback="birthday">${S.common.cancel}</button>
                <button type="submit" class="btn primary">${icon('send','sm')} ${tr('Gửi lời chúc', 'Send Wish')}</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  }


  /* === ROLE-BASED DASHBOARDS (1-SCREEN DESKTOP) === */
