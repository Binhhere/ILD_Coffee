// === MOBILE UI PRIMITIVES (SHARED DATA/STATE WITH PC, ZALO-INSPIRED CLEAN SHELL) ===
const ROUTE_SCROLL_POS = new Map();
const MOBILE_HIDE_TABBAR_ROUTES = new Set([
  'ticket-new', 'news-compose', 'card-new', 'birthday-new', 'birthday-secret',
  'application-new', 'job-new', 'talent-pool-new', 'provision-new'
]);

function currentScrollKey(route = state.route, param = state.routeParam) {
  return param ? `${route}/${param}` : String(route || 'home');
}

function saveCurrentRouteScroll() {
  if (typeof document === 'undefined') return;
  const sc = $('#content-scroll');
  if (!sc) return;
  ROUTE_SCROLL_POS.set(currentScrollKey(), sc.scrollTop || 0);
}

function mTopbar({ title = '', actionsHtml = '', showSearch = true, showBell = true, subRowHtml = '' } = {}) {
  const u = currentUser();
  const unreadNotifs = u
    ? (db?.notifications || []).filter(n => n.to === u.id && !n.read && isNotificationAllowed(n.type, n.route, u, !!n.emergency)).length
    : 0;
  return `
    <header class="m-topbar" id="m-topbar">
      <div class="m-topbar-main">
        <div class="m-topbar-title-wrap">
          <h1 class="m-topbar-title">${esc(title)}</h1>
        </div>
        <div class="m-topbar-actions">
          ${actionsHtml}
          ${showSearch ? `
            <button type="button" class="m-icon-btn" data-action="open-mobile-search" aria-label="${esc(S.header.search)}">
              ${icon('search', 'sm')}
            </button>
          ` : ''}
          ${showBell && u ? `
            <button type="button" class="m-icon-btn" data-action="open-mobile-notifications" aria-label="${esc(S.header.notifications)}${unreadNotifs ? ` (${unreadNotifs} ${tr('chưa đọc', 'unread')})` : ''}">
              ${icon('bell', 'sm')}
              ${unreadNotifs > 0 ? `<span class="m-bell-badge num">${unreadNotifs > 99 ? '99+' : unreadNotifs}</span>` : ''}
            </button>
          ` : ''}
        </div>
      </div>
      ${subRowHtml ? `<div class="m-topbar-sub">${subRowHtml}</div>` : ''}
    </header>
  `;
}

function mSubpageHeader({ title = '', fallback = 'home', rightHtml = '' } = {}) {
  return `
    <header class="m-sub-header" id="m-topbar">
      <button type="button" class="m-back-btn" data-action="go-back" data-fallback="${esc(fallback)}" aria-label="${esc(S.common.back)}">
        ${icon('left', 'sm')}
      </button>
      <h1 class="m-sub-title">${esc(title)}</h1>
      <div class="m-sub-actions">${rightHtml}</div>
    </header>
  `;
}

function mChipStrip(items, activeKey, actionName, attrName = 'data-key', extraClass = '') {
  return `
    <div class="m-chip-strip ${extraClass}" role="tablist">
      ${items.map(it => {
        const active = String(it.key) === String(activeKey);
        return `
          <button type="button" class="m-chip ${active ? 'is-active' : ''} ${it.tone ? 'is-' + it.tone : ''}"
                  data-action="${esc(actionName)}" ${attrName}="${esc(it.key)}"
                  aria-pressed="${active}">
            ${it.icon ? icon(it.icon, 'xs') : ''}
            <span>${esc(it.label)}</span>
            ${it.count !== undefined && it.count !== null ? `<span class="m-chip-count num">${it.count}</span>` : ''}
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function mFlatRow({ code = '', title = '', metaLeft = '', metaRight = '', badgeHtml = '', urgent = false, secure = false, action = '', id = '', extraAttr = '', iconLeft = '' } = {}) {
  return `
    <button type="button" class="m-flat-row ${urgent ? 'is-urgent' : ''} ${secure ? 'is-secure' : ''}"
            ${action ? `data-action="${esc(action)}"` : ''} ${id ? `data-id="${esc(id)}"` : ''} ${extraAttr}>
      ${iconLeft ? `<span class="m-flat-ico">${icon(iconLeft, 'sm')}</span>` : ''}
      <span class="m-flat-body">
        ${code ? `
          <span class="m-flat-top">
            <span class="m-flat-code num">${esc(code)}</span>
            ${badgeHtml}
          </span>
          <strong class="m-flat-title">${esc(title)}</strong>
        ` : (badgeHtml ? `
          <span class="m-flat-inline-head">
            <strong class="m-flat-title">${esc(title)}</strong>
            ${badgeHtml}
          </span>
        ` : `<strong class="m-flat-title">${esc(title)}</strong>`)}
        ${(metaLeft || metaRight) ? `
          <span class="m-flat-meta">
            <span class="m-flat-meta-l">${metaLeft}</span>
            <span class="m-flat-meta-r num">${metaRight}</span>
          </span>
        ` : ''}
      </span>
    </button>
  `;
}

function mEmptyState({ iconName = 'box', title = 'Chưa có dữ liệu', subtitle = '', actionLabel = '', action = '' } = {}) {
  return `
    <div class="m-empty" role="status">
      <div class="m-empty-ico">${icon(iconName, 'lg')}</div>
      <strong class="m-empty-title">${esc(title)}</strong>
      ${subtitle ? `<p class="m-empty-sub">${esc(subtitle)}</p>` : ''}
      ${actionLabel && action ? `<button type="button" class="btn primary m-empty-btn" data-action="${esc(action)}">${esc(actionLabel)}</button>` : ''}
    </div>
  `;
}

function mFab({ label = '', iconName = 'plus', action = '', extraAttr = '' } = {}) {
  return `
    <button type="button" class="m-fab" data-action="${esc(action)}" aria-label="${esc(label)}" ${extraAttr}>
      ${icon(iconName, 'sm')}
      ${label ? `<span>${esc(label)}</span>` : ''}
    </button>
  `;
}

function mStickyFooter(innerHtml) {
  return `<div class="m-sticky-footer">${innerHtml}</div>`;
}

/* === BOTTOM SHEET CONTROLLER (LOCKS BACKGROUND SCROLL & HANDLES BACK) === */
function isSheetOpen() {
  return !!(state.bottomSheet && $('#m-sheet-backdrop'));
}

let _sheetCloseTimer = null;
function openBottomSheet({ id = 'sheet', title = '', bodyHtml = '', footerHtml = '', fullHeight = false } = {}) {
  const root = $('#modal-root');
  if (!root) return;
  if (_sheetCloseTimer) { clearTimeout(_sheetCloseTimer); _sheetCloseTimer = null; }
  closeModal(true, true, false, true);
  state.bottomSheet = { id, title };
  if (typeof history !== 'undefined' && history.pushState && (!history.state || !history.state.__mSheet)) {
    try { history.pushState({ ...(history.state || {}), __mSheet: id }, ''); } catch (e) {}
  }
  root.innerHTML = `
    <div id="m-sheet-backdrop" class="m-sheet-backdrop" data-action="close-bottom-sheet" role="dialog" aria-modal="true" aria-labelledby="m-sheet-title">
      <section class="m-sheet ${fullHeight ? 'is-full' : ''}" data-sheet-id="${esc(id)}">
        <div class="m-sheet-handle-row"><span class="m-sheet-handle" aria-hidden="true"></span></div>
        <header class="m-sheet-head">
          <h2 id="m-sheet-title" class="m-sheet-title">${esc(title)}</h2>
          <button type="button" class="m-icon-btn" data-action="close-bottom-sheet" aria-label="${esc(S.common.close)}">
            ${icon('close', 'sm')}
          </button>
        </header>
        <div class="m-sheet-body">${bodyHtml}</div>
        ${footerHtml ? `<footer class="m-sheet-foot">${footerHtml}</footer>` : ''}
      </section>
    </div>
  `;
  const sc = $('#content-scroll');
  if (sc) sc.classList.add('is-scroll-locked');
  later(() => {
    const focusTarget = $('input:not([type="hidden"]), select, textarea, button', $('.m-sheet-body')) || $('.m-sheet-head button');
    focusTarget?.focus?.({ preventScroll: true });
  }, 40);
}

function closeBottomSheet(fromHistory = false) {
  const hadSheet = !!state.bottomSheet;
  state.bottomSheet = null;
  const sc = $('#content-scroll');
  if (sc) sc.classList.remove('is-scroll-locked');
  const bd = $('#m-sheet-backdrop');
  if (bd) {
    const reduce = typeof isReducedMotion === 'function' && isReducedMotion();
    if (!fromHistory && !reduce && !bd.classList.contains('is-closing')) {
      bd.classList.add('is-closing');
      if (_sheetCloseTimer) clearTimeout(_sheetCloseTimer);
      _sheetCloseTimer = setTimeout(() => {
        _sheetCloseTimer = null;
        if (bd.parentNode) bd.remove();
      }, 220);
    } else {
      bd.remove();
    }
  }
  if (!fromHistory && hadSheet && typeof history !== 'undefined' && history.state && history.state.__mSheet) {
    try { history.back(); } catch (e) {}
  }
}

/* === MOBILE GLOBAL SEARCH SHEET & NOTIFICATION INBOX SHEET === */
function openMobileSearch() {
  openBottomSheet({
    id: 'mobile-search',
    title: S.common.search,
    fullHeight: true,
    bodyHtml: `
      <div class="m-search-box">
        <span class="m-search-ico">${icon('search', 'sm')}</span>
        <input id="global-search" type="search" inputmode="search" enterkeyhint="search" placeholder="${esc(tr('Tìm phiếu, quy chế, bản tin...', 'Search cases, policies, news...'))}" aria-label="${esc(S.header.search)}" autocomplete="off">
      </div>
      <div id="search-results" class="m-search-results"></div>
    `
  });
  updateSearch('');
  later(() => { $('#global-search')?.focus(); }, 60);
}

function openMobileNotifications() {
  const u = currentUser();
  if (!u) return;
  const items = (db?.notifications || []).filter(notif => notif.to === u.id && isNotificationAllowed(notif.type, notif.route, u, !!notif.emergency));
  const unreadCount = items.filter(n => !n.read).length;
  const allowNews = u?.settings?.notify?.news !== false;
  const sampleHtml = allowNews ? `
    <button type="button" class="m-notif-row" data-action="open-news" data-id="N2">
      <span class="m-notif-ico">${icon('news', 'sm')}</span>
      <span class="m-notif-copy"><strong>${esc(S.notifications.sample1)}</strong><small>${esc(S.notifications.sampleTime)}</small></span>
    </button>
    <button type="button" class="m-notif-row" data-action="open-news" data-id="N3">
      <span class="m-notif-ico">${icon('shield', 'sm')}</span>
      <span class="m-notif-copy"><strong>${esc(S.notifications.sample2)}</strong><small>${esc(S.notifications.sampleTime)}</small></span>
    </button>
  ` : '';
  const itemsHtml = items.map(n => `
    <button type="button" class="m-notif-row ${!n.read ? 'is-unread' : ''}" data-action="open-notification" data-id="${esc(n.id)}">
      <span class="m-notif-ico">${icon(n.type === 'card' ? 'heart' : n.type === 'wish' ? 'cake' : n.type === 'news' ? 'news' : 'bell', 'sm')}</span>
      <span class="m-notif-copy">
        <strong>${esc(tx(n.text))}</strong>
        <small>${dateLabel(n.date)}</small>
      </span>
      ${!n.read ? `<span class="m-unread-dot" aria-label="${esc(tr('Chưa đọc', 'Unread'))}"></span>` : ''}
    </button>
  `).join('');

  openBottomSheet({
    id: 'mobile-notifications',
    title: S.header.notifications + (unreadCount ? ` (${unreadCount})` : ''),
    bodyHtml: (itemsHtml || sampleHtml)
      ? `<div class="m-notif-list">${itemsHtml}${sampleHtml}</div>`
      : mEmptyState({ iconName: 'bell', title: tr('Chưa có thông báo mới', 'No new notifications'), subtitle: tr('Mọi cập nhật phiếu và bản tin khẩn sẽ hiện tại đây.', 'Case updates and urgent announcements appear here.') }),
    footerHtml: items.length ? `<button type="button" class="btn ghost w100" data-action="notifications-read">${icon('check', 'sm')}<span>${esc(S.header.markRead)}</span></button>` : ''
  });
}
