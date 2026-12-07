// === APPLICATION SHELL: HEADER, SIDEBAR, TOPNAV, FOOTER ===
function renderDemo() {
    const root=$('#demo'); if(root) root.innerHTML='';
  }
  function renderLogin() {
    renderDemo();
    const coreAccounts = (db||makeSeed()).people.filter(p => ['ILD-001','ILD-002','ILD-003','ILD-004'].includes(p.id));
    const selected = state.loginAccount || 'ILD-001';
    const chosen = coreAccounts.find(p => p.id === selected) || coreAccounts[0];
    const roleTags = {
      EMPLOYEE_FACTORY: tr('Kỹ sư nhà máy', 'Plant Engineer'),
      HR_HANDLER: tr('Chuyên viên Nhân sự', 'HR Specialist'),
      HR_MANAGER: tr('Quản lý Nhân sự', 'HR Manager'),
      GENERAL_DIRECTOR: tr('Ban Giám đốc', 'General Director')
    };
    $('#app').innerHTML=`<main class="login">
      <div class="login-art">
        <img src="ild.png" class="login-art-photo" alt="${esc(tr('Nhà máy iLD Coffee', 'iLD Coffee Plant'))}" onerror="if(!this.dataset.step){this.dataset.step=1;this.src='04_Assets/images/ild.png';}else if(this.dataset.step==='1'){this.dataset.step=2;this.src='../04_Assets/images/ild.png';}else{this.style.display='none';}">
        <div class="login-art-overlay"></div>
        <div class="login-brand">${wordmark()}<span class="brand-company">${S.brand.company}</span><span class="brand-vn">${S.brand.vn}</span><span class="login-address">${S.brand.address}</span></div>
      </div>
      <div class="login-side"><div class="sheet-handle"></div><div class="login-form-wrap"><div class="login-eyebrow">${S.portal}</div><h1 class="login-title">${wordmark(null,'ink')}${togetherMark()}</h1>
      <form id="login-form" class="login-form" novalidate>
        <div class="field">
          <label for="login-username">${esc(tr('Vai trò truy cập', 'Access role'))}</label>
          <select id="login-username" name="username" class="login-select">
            ${coreAccounts.map(p => `<option value="${esc(p.id)}" ${p.id === chosen.id ? 'selected' : ''}>${esc(roleTags[p.role] || generalRoleTitle(p))} — ${esc(tx(p.name))}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="login-password">${esc(S.login.password)}</label>
          <input id="login-password" name="password" type="password" class="login-input" placeholder="${esc(tr('Nhập mật khẩu', 'Enter password'))}" autocomplete="off">
        </div>
        <button type="submit" class="btn primary login-submit"><span>${esc(S.login.title)}</span>${icon('arrow')}</button>
      </form></div></div></main>`;
    updateStatusbar();
  }
  
  function notificationPopover(items) {
    const u = currentUser();
    const allowNews = u?.settings?.notify?.news !== false;
    const sampleHtml = allowNews ? `<button class="notification-item" data-action="open-news" data-id="N2">${icon('news')}<span><p>${S.notifications.sample1}</p><small class="muted">${S.notifications.sampleTime}</small></span></button><button class="notification-item" data-action="open-news" data-id="N3">${icon('shield')}<span><p>${S.notifications.sample2}</p><small class="muted">${S.notifications.sampleTime}</small></span></button>` : '';
    const itemsHtml = items.map(n=>`<button class="notification-item" data-action="open-notification" data-id="${n.id}">${icon(n.type==='card'?'heart':n.type==='wish'?'cake':n.type==='news'?'news':'bell')}<span><p>${esc(tx(n.text))}</p><small class="muted">${dateLabel(n.date)}</small></span>${!n.read?'<span class="demo-dot"></span>':''}</button>`).join('');
    const emptyHtml = (!sampleHtml && !itemsHtml) ? `<div class="p-4 text-center small muted">${esc(tr('Không có thông báo mới phù hợp bộ lọc.', 'No notifications match your filters.'))}</div>` : '';
    return `<section class="popover morph-tray-panel" aria-label="${S.header.notifications}"><div class="popover-heading between"><h3>${S.header.notifications}</h3>${ibtn(S.header.markRead,'notifications-read','check')}</div>${sampleHtml}${itemsHtml}${emptyHtml}</section>`;
  }
  function brandLogo() {return `<div class="brand-logo">${wordmark()}<span class="brand-company">${S.brand.company}</span><span class="brand-vn">${S.brand.vn}</span></div>`;}
  function logoutWrap() {return `<div class="logout-wrap"><button type="button" class="logout-pill" data-action="logout-pill">${icon('door')}<span>${S.common.logout}</span></button><span class="logout-note" aria-hidden="false">${S.login.logout}</span></div>`;}
  
  function renderSidebar() {
    renderHeader();
  }
  
  /* ---- Origin Ported: Photos, Brew Loader & Door Logout ---- */
  const photos = {
    hero: 'https://images.pexels.com/photos/30837719/pexels-photo-30837719.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1500&h=650',
    factory: 'https://images.pexels.com/photos/29798818/pexels-photo-29798818.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=850&h=560',
    together: 'https://images.pexels.com/photos/27777797/pexels-photo-27777797.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=850&h=560',
    harvest: 'https://images.pexels.com/photos/7125687/pexels-photo-7125687.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=850&h=560',
    tanks: 'https://images.pexels.com/photos/17765433/pexels-photo-17765433.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400',
    tanks2: 'https://images.pexels.com/photos/10040001/pexels-photo-10040001.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400',
    beans: 'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=850&h=560',
    machine: 'https://images.pexels.com/photos/2159065/pexels-photo-2159065.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=850&h=560',
    clean: 'https://images.pexels.com/photos/4099467/pexels-photo-4099467.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=850&h=560',
    lab: 'https://images.pexels.com/photos/3825586/pexels-photo-3825586.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=850&h=560',
    crew: 'https://images.pexels.com/photos/3184433/pexels-photo-3184433.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=850&h=560'
  };

  function doorText() {
    const h = new Date().getHours(), m = new Date().getMinutes();
    const after = h > 16 || (h === 16 && m >= 30);
    return after
      ? tr('Cảm ơn sự vất vả của bạn hôm nay.', 'Thank you for your hard work today.')
      : tr('Hãy nhớ uống đủ nước bên cạnh cà phê nhé.', 'Stay hydrated alongside your coffee today.');
  }

  function doorHTML() {
    return `<div class="cup-wrap"><button type="button" class="cup-out" data-action="door-logout" aria-label="${esc(S.common.logout)}" title="${esc(S.common.logout)}"><svg class="cup-svg" viewBox="0 0 40 40" aria-hidden="true"><path class="cup-steam s1" d="M14 14c-2-3 2-4 0-7"/><path class="cup-steam s2" d="M20 13c-2-3 2-4 0-7"/><path class="cup-steam s3" d="M26 14c-2-3 2-4 0-7"/><rect class="cup-fill" x="9.5" y="21" width="21" height="10" rx="1"/><path class="cup-body" d="M9 18h22v9a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6Zm22 2h2a3.5 3.5 0 0 1 0 7h-2M6 36h28"/></svg></button><div class="cup-label"><strong data-action="door-logout">${esc(S.common.logout)}</strong><span class="door-msg">${esc(doorText())}</span></div></div>`;
  }

  let brewSeq = 0;
  function brewMarkup(text = null, sub = '1013 → 0,5 mbar') {
    const label = text || tr('Đang xác thực', 'Signing in');
    const uidBrew = `brew-${++brewSeq}`;
    return `<div class="brew-stage"><div class="brew" role="status" aria-live="polite" aria-label="${esc(label)}"><svg class="brew-svg" viewBox="0 0 128 128" aria-hidden="true"><defs><clipPath id="${uidBrew}-clip"><path d="M40 66h48l-4.4 28.4c-.4 2.6-2.6 4.6-5.2 4.6H49.6c-2.6 0-4.8-2-5.2-4.6Z"/></clipPath><linearGradient id="${uidBrew}-liquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#C99A52"/><stop offset="100%" stop-color="#8A5A22"/></linearGradient></defs><circle class="brew-ring-track" cx="64" cy="64" r="60"/><circle class="brew-ring-run" cx="64" cy="64" r="60"/><ellipse class="brew-glow" cx="64" cy="88" rx="40" ry="10"/><g class="brew-scene"><path class="brew-stream-body" d="M64 15V45"/><path class="brew-stream-shine" d="M64 15V45"/><circle class="brew-drip" cx="64" cy="48" r="1.9"/><g clip-path="url(#${uidBrew}-clip)"><g class="brew-liquid"><rect x="38" y="66" width="52" height="36" fill="url(#${uidBrew}-liquid)"/><rect class="brew-crema" x="38" y="66" width="52" height="4.6" fill="#EFD9AC"/><circle class="brew-bubble b1" cx="52" cy="73" r="1.4"/><circle class="brew-bubble b2" cx="68" cy="71" r="1.1"/><circle class="brew-bubble b3" cx="60" cy="76" r="1"/></g></g><path class="cup-line" d="M38 64h52l-5 30a6 6 0 0 1-6 5H49a6 6 0 0 1-6-5Z"/><path class="cup-line" d="M90 70h4.5a8.5 8.5 0 0 1 0 17H90"/><path class="saucer" d="M30 109h68"/><path class="brew-steam s1" d="M52 57c-3-5 3-8 0-14"/><path class="brew-steam s2" d="M64 55c-3-6 3-9 0-16"/><path class="brew-steam s3" d="M76 57c-3-5 3-8 0-14"/></g></svg></div><p class="brew-text">${esc(label)}</p>${sub ? `<p class="brew-sub">${esc(sub)}</p>` : ''}</div>`;
  }

  function showBrew(text = null, sub = '1013 → 0,5 mbar') {
    const loader = $('#brew-loader');
    if (!loader) return;
    loader.innerHTML = brewMarkup(text || tr('Đang xác thực', 'Signing in'), sub);
    loader.hidden = false;
    loader.classList.remove('hidden');
  }

  function hideBrew() {
    const loader = $('#brew-loader');
    if (!loader) return;
    loader.hidden = true;
    loader.classList.add('hidden');
    loader.innerHTML = '';
  }

  function renderHeader() {
    renderTopnav();
    const mobileBell = $('#mobile-more-bell');
    const u = currentUser();
    if (mobileBell && u) {
      const focusedAction = mobileBell.contains(document.activeElement) ? document.activeElement.dataset.action : '';
      mobileBell.innerHTML = mobileNotificationMarkup(u);
      if (focusedAction) $('[data-action="notifications"]', mobileBell)?.focus({ preventScroll: true });
    }
  }

  function mobileNotificationMarkup(u) {
    const items = db.notifications.filter(notif => notif.to === u.id && isNotificationAllowed(notif.type, notif.route, u, !!notif.emergency));
    const unread = items.some(notif => !notif.read);
    return `
      <button type="button" class="mobile-more-action" data-action="notifications" aria-controls="mobile-notification-panel" aria-expanded="${!!state.popover}">
        ${icon('bell', 'sm')}<span>${S.header.notifications}${unread ? `<span class="sr-only">, ${esc(tr('có mục chưa xem', 'unread items'))}</span>` : ''}</span>
        ${unread ? '<span class="notification-dot" aria-hidden="true"></span>' : ''}
        ${icon('chevron', 'sm')}
      </button>
      <div id="mobile-notification-panel"${state.popover ? '' : ' hidden'}>${state.popover ? notificationPopover(items) : ''}</div>
    `;
  }

  function renderTopnav(n) {
    const root = $('#topnav'), u = currentUser();
    if (!root) return;
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      root.innerHTML = '';
      root.hidden = true;
      return;
    }
    root.hidden = false;
    if (!u) {
      root.innerHTML = `<a class="topnav-brand" href="#home" aria-label="${esc(S.app)}">${wordmark(24)}<span class="topnav-brand-text"><span class="brand-company">${S.brand.company}</span><span class="brand-vn">${S.brand.vn}</span></span></a>`;
      return;
    }
    if (n === undefined) {
      n = visibleTickets().filter(t => t.status !== 'done').length;
    }
    const notifications = db.notifications.filter(notif => notif.to === u.id && isNotificationAllowed(notif.type, notif.route, u, !!notif.emergency));
    const unread = notifications.some(notif => !notif.read);
    const activeRoute = r => state.route === r || ROUTE_PARENTS[state.route] === r;
    const allTopRoutes = ['home', 'tickets', 'recruitment', 'chatbot', 'news', 'recognition'];
    const parentRoute = ROUTE_PARENTS[state.route] || 'home';
    const isSub = !!ROUTE_PARENTS[state.route];
    const currentLabel = typeof getRouteTitle === 'function' ? getRouteTitle(state.route) : (ROUTE_TITLES[state.route] || S.nav[state.route] || S.app);
    const currentIcon = NAV_ICONS[parentRoute] || NAV_ICONS[state.route] || 'home';

    root.classList.toggle('is-condensed', !!state.headerCondensed);
    root.classList.toggle('has-tray-open', !!(state.popover || state.profileMenuOpen || state.dragShelfOpen));

    const dragTrayHtml = state.dragShelfOpen ? `
      <div class="morph-tray morph-shelf-tray" role="region" aria-label="${esc(tr('Khay thả tệp nhanh', 'Quick drop tray'))}">
        <div class="morph-shelf-head">
          <div class="row gap8 items-center">
            <span class="morph-shelf-dot"></span>
            <strong>${esc(tr('Thả tài liệu vào ngăn nghiệp vụ', 'Drop file into workspace'))}</strong>
            <span class="small muted">${esc(tr('Ảnh hiện trường hoặc PDF tối đa 1,5 MB', 'Floor photos or PDFs up to 1.5 MB'))}</span>
          </div>
          <button type="button" class="icon-btn" data-action="close-drag-shelf" aria-label="${esc(S.common.close)}">${icon('close','sm')}</button>
        </div>
        <div class="morph-shelf-zones">
          <div class="morph-drop-zone" data-drop-zone="ticket">
            <span class="morph-drop-ico">${icon('ticket','md')}</span>
            <div class="morph-drop-copy">
              <strong>${esc(tr('Đính kèm tạo Phiếu HR', 'Attach to new HR Case'))}</strong>
              <small>${esc(tr('Tự động mở biểu mẫu gửi yêu cầu / khiếu nại và gắn sẵn tệp', 'Open request or complaint form with file pre-attached'))}</small>
            </div>
          </div>
          <div class="morph-drop-zone is-crema" data-drop-zone="crema">
            <span class="morph-drop-ico">${icon('bean','md')}</span>
            <div class="morph-drop-copy">
              <strong>${esc(tr('Phân tích cùng Crema AI', 'Analyze with Crema AI'))}</strong>
              <small>${esc(tr('Tra cứu nhanh quy chuẩn an toàn HSE, PPE, PCCC từ ảnh', 'Look up HSE, PPE, or fire safety rules from image'))}</small>
            </div>
          </div>
        </div>
      </div>
    ` : '';

    const profileTrayHtml = !state.dragShelfOpen && state.profileMenuOpen ? `
      <div class="profile-popover morph-tray-panel" role="menu">
        <div class="morph-profile-card">
          ${avatar(u.id)}
          <div class="min-w-0">
            <strong>${esc(tx(u.name))}</strong>
            <small>${esc(generalRoleTitle(u))}</small>
            <span class="morph-profile-id num">${esc(u.id)}</span>
          </div>
        </div>
        <div class="profile-popover-divider"></div>
        <button type="button" class="profile-popover-item" data-action="account">${icon('user','sm')}<span>${S.common.account}</span></button>
        <button type="button" class="profile-popover-item" data-action="navigate" data-route="library">${icon('file','sm')}<span>${esc(tr('Thư viện quy chế', 'Policy Library'))}</span></button>
        <button type="button" class="profile-popover-item" data-action="settings">${icon('settings','sm')}<span>${esc(tr('Cài đặt', 'Settings'))}</span></button>
        <div class="profile-popover-divider"></div>
        <button type="button" class="profile-popover-item danger" data-action="logout">${icon('door','sm')}<span>${S.common.logout}</span></button>
      </div>
    ` : '';

    root.innerHTML = `
      <div class="morph-bar-row">
        <div class="morph-left">
          ${isSub ? `<button type="button" class="icon-btn mobile-only morph-back-btn" data-action="go-back" data-fallback="${parentRoute}" aria-label="${esc(S.common.back)}">${icon('left')}</button>` : ''}
          <a class="topnav-brand" href="#home" aria-label="${esc(S.app)}">
            ${wordmark(24)}
            <span class="topnav-brand-text">
              <span class="brand-company">${S.brand.company}</span>
              <span class="brand-vn">${S.brand.vn}</span>
            </span>
          </a>
          <div class="morph-context-pill">
            ${icon(currentIcon,'sm')}
            <span class="morph-context-title">${esc(currentLabel)}</span>
            ${n && activeRoute('tickets') ? `<span class="count-badge num">${n}</span>` : ''}
            <span class="morph-context-chevron" aria-hidden="true">${icon('chevron','sm')}</span>
          </div>
        </div>
        <nav class="topnav-links" aria-label="${S.menu}">
          ${allTopRoutes.map(r => `
            <a href="#${r}" class="topnav-item ${activeRoute(r)?'active':''}" ${activeRoute(r)?'aria-current="page"':''}>
              ${icon(NAV_ICONS[r],'sm')}<span>${S.nav[r]}</span>${r==='tickets'&&n?`<span class="count-badge num">${n}</span>`:''}
            </a>
          `).join('')}
        </nav>
        <div class="topnav-actions">
          <button type="button" class="header-lock-btn icon-btn" data-action="rest-lock" aria-label="${esc(tr('Khóa màn hình', 'Lock screen'))}" title="${esc(tr('Khóa màn hình (Chế độ nghỉ ngơi)', 'Lock screen (Rest mode)'))}"><span class="lock-icon-wrap" id="header-lock-icon">${icon('unlock','sm')}</span></button>
          <button type="button" class="search-trigger" data-action="search" aria-label="${S.header.search}" title="${S.header.search}">${icon('search')}<kbd class="search-kbd">${/Mac|iPhone|iPad/.test(navigator.platform)?S.header.macShortcut:S.header.shortcut}</kbd></button>
          <div class="bell-wrap">
            ${ibtn(S.header.notifications,'notifications','bell',state.popover?'active':'',`aria-expanded="${state.popover}"`)}
            ${unread?'<span class="notification-dot"></span>':''}
            ${!state.dragShelfOpen && state.popover?notificationPopover(notifications):''}
          </div>
          <div class="morph-profile-wrap">
            <button type="button" class="profile" data-action="profile-menu" aria-label="${S.common.account}">
              ${avatar(u.id)}
              <span class="profile-copy"><strong>${esc(tx(u.name).split(' ').slice(-2).join(' '))}</strong><small>${esc(generalRoleTitle(u))}</small></span>
              <span class="profile-chevron" aria-hidden="true">${icon('chevron','sm')}</span>
            </button>
            ${profileTrayHtml}
          </div>
        </div>
      </div>
      ${dragTrayHtml}
    `;
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(fitTopnav);
  }

  function fitTopnav() {
    if (typeof window === 'undefined') return;
    const bar = $('#topnav');
    if (!bar) return;
    const nav = $('.topnav-links', bar);
    if (!nav || nav.clientWidth <= 0) return;

    bar.style.removeProperty('--topnav-fs');
    bar.style.removeProperty('--topnav-px');
    bar.style.removeProperty('--topnav-item-gap');
    bar.removeAttribute('data-topnav-tight');

    if (nav.scrollWidth <= nav.clientWidth + 1) return;

    bar.setAttribute('data-topnav-tight', '1');
    if (nav.scrollWidth <= nav.clientWidth + 1) return;

    for (let fs = 13.5; fs >= 10.5; fs -= 0.5) {
      const ratio = (fs - 10.5) / 3.0;
      const px = (5 + ratio * 5).toFixed(1);
      const gap = (3 + ratio * 2).toFixed(1);
      bar.style.setProperty('--topnav-fs', `${fs}px`);
      bar.style.setProperty('--topnav-px', `${px}px`);
      bar.style.setProperty('--topnav-item-gap', `${gap}px`);
      if (nav.scrollWidth <= nav.clientWidth + 1) return;
    }

    bar.setAttribute('data-topnav-tight', '2');
    for (let fs = 12.5; fs >= 10.5; fs -= 0.5) {
      const ratio = (fs - 10.5) / 2.0;
      const px = (4 + ratio * 4).toFixed(1);
      bar.style.setProperty('--topnav-fs', `${fs}px`);
      bar.style.setProperty('--topnav-px', `${px}px`);
      if (nav.scrollWidth <= nav.clientWidth + 1) return;
    }
  }

  function tabbarMarkup() {
    if (typeof isMobileShell === 'function' && isMobileShell() && typeof MOBILE_HIDE_TABBAR_ROUTES !== 'undefined' && MOBILE_HIDE_TABBAR_ROUTES.has(state.route)) {
      return '';
    }
    const sections = ['tickets', 'news', 'home', 'chatbot', 'more'];
    const solidIcons = {
      tickets: '<path d="M4 5h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1Z"/><path class="nav-cut" d="M14 8v2m0 4v2"/>',
      news: '<rect x="4" y="3" width="16" height="18" rx="2"/><path class="nav-cut" d="M8 8h8M8 12h8M8 16h5"/>',
      home: '<path d="M2.5 10.5 12 3l9.5 7.5-1.4 1.6-1.1-.9V20a1 1 0 0 1-1 1h-4v-6h-4v6H6a1 1 0 0 1-1-1v-8.8l-1.1.9Z"/>',
      chatbot: '<path d="M18.5 4.2c4 3.5 2.6 10-1.5 14s-9.7 4.6-13 1.3S2.1 9.7 6.1 5.7s8.9-4.5 12.4-1.5Z"/><path class="nav-cut" d="M17.8 4.6c-6.5 1.3-3.5 10.6-12.6 14.5"/>',
      more: '<circle cx="12" cy="7.5" r="4.2"/><path d="M4 20a8 8 0 0 1 16 0v1H4Z"/>'
    };
    const parent = ROUTE_PARENTS[state.route];
    const activeRoute = sections.includes(state.route) ? state.route : (sections.includes(parent) ? parent : 'more');
    const labels = { tickets: tr('Phiếu', 'Cases'), news: S.nav.news, home: S.nav.home, chatbot: S.nav.chatbot, more: tr('Cá nhân', 'Me') };
    const openTicketCount = (typeof visibleTickets === 'function' && currentUser())
      ? visibleTickets().filter(t => t.status !== 'done').length
      : 0;
    return `
      <nav class="tabbar" aria-label="${S.menu}" data-active-index="${sections.indexOf(activeRoute)}">
        ${sections.map(route => {
          const active = activeRoute === route;
          const glyph = active ? `<svg class="icon nav-solid" viewBox="0 0 24 24" aria-hidden="true">${solidIcons[route]}</svg>` : icon(route === 'more' ? 'user' : NAV_ICONS[route], 'sm');
          const badgeHtml = route === 'tickets' && openTicketCount > 0
            ? `<span class="tab-badge num" aria-label="${openTicketCount} ${esc(tr('phiếu mở', 'open cases'))}">${openTicketCount > 99 ? '99+' : openTicketCount}</span>`
            : '';
          return `<a class="tab-item${active ? ' active' : ''}" href="#${route}" aria-label="${esc(labels[route])}"${active ? ' aria-current="page"' : ''}>${glyph}${badgeHtml}<span>${esc(labels[route])}</span></a>`;
        }).join('')}
      </nav>
    `;
  }


  const NAV_HISTORY = [];

function renderShell() {
    if(!currentUser()){state.standby?renderStandby():renderLogin();return;}
    renderDemo();$('#app').innerHTML=`<div class="shell no-sidebar"><header id="topnav" class="topnav morph-header ${state.headerCondensed?'is-condensed':''} ${(state.popover||state.profileMenuOpen||state.dragShelfOpen)?'has-tray-open':''}"></header><div class="workspace"><div id="content-scroll" class="content-scroll"><main id="page" class="page"></main></div></div><button type="button" id="scroll-top-btn" class="scroll-top-btn" data-action="scroll-to-top" aria-label="${esc(tr('Cuộn lên đầu trang', 'Scroll to top'))}" title="${esc(tr('Lên đầu trang', 'Back to top'))}" hidden>${icon('chevronUp','sm')}</button>${tabbarMarkup()}</div>`;
    renderHeader();renderPage();updateStatusbar();
  }
