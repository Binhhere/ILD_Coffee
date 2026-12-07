// === GLOBAL EVENT LISTENERS, SCANNER & KIOSK TIMERS ===
function resetKioskTimer() {
    clearTimeout(kioskTimer);
    if (!state.kiosk) return;
    lastActivity = Date.now();
    kioskTimer = setTimeout(() => {
      if (state.kiosk) finishLogout();
    }, ENV.kioskTimeout);
  }
  function kioskActivity() {
    if (!state.kiosk) return;
    if (Date.now() - lastActivity >= ENV.kioskTimeout) finishLogout();
    else resetKioskTimer();
  }
  function checkKioskOnReturn() {
    if (state.kiosk && Date.now() - lastActivity >= ENV.kioskTimeout) finishLogout();
  }
  function toggleKiosk() {
    if (state.kiosk) {
      state.kiosk = false;
      clearTimeout(kioskTimer);
      persist();
      if (currentUser()) openAccount();
      else go('settings', 'kiosk');
      toast(S.account.disabled);
      return;
    }
    setModal(S.account.kioskConfirm, `<p class="modal-description">${S.account.kioskWarning}</p><div class="notice">${S.account.kioskHelp}</div><div class="modal-actions">${btn(S.common.cancel, currentUser() ? 'account' : 'settings')}${btn(S.account.enable, 'confirm-kiosk', 'shield', 'primary')}</div>`, { type:'kiosk-confirm' });
  }
  function enableKiosk() {
    state.kiosk = true;
    state.rememberAfterChange = false;
    clearAppStorage();
    state.draft = null;
    closeModal(true);
    if (currentUser()) openAccount();
    else go('settings', 'kiosk');
    resetKioskTimer();
    toast(S.account.enabled);
  }


  /* === CHẾ ĐỘ NGHỈ NGƠI & TỰ ĐỘNG KHÓA MÀN HÌNH (DESKTOP REST LOCK) === */
  let restLockTimer = null;
  const REST_LOCK_TIMEOUT = 5 * 60 * 1000; // 5 phút treo máy không thao tác
  let isRestLocked = false;
  let restClockInterval = null;

  function isDesktopScreen() {
    const device = $('#device');
    const isPhoneClass = device ? device.classList.contains('is-phone') : false;
    return window.innerWidth > 768 && !state.preview && !isPhoneClass;
  }

  function resetRestLockTimer() {
    clearTimeout(restLockTimer);
    if (!currentUser() || isRestLocked || !isDesktopScreen()) return;
    restLockTimer = setTimeout(() => {
      if (currentUser() && !isRestLocked && isDesktopScreen()) {
        triggerRestLock(true);
      }
    }, REST_LOCK_TIMEOUT);
  }

  function animateAndTriggerRestLock(btnEl) {
    // Tuyệt đối không chặn khi người dùng bấm nút ổ khóa trên màn hình
    clearTimeout(restLockTimer);

    // 1. Đóng ổ khóa (micro-animation chuyển unlock -> lock ngay tức thì)
    if (btnEl) btnEl.classList.add('is-locking');
    const iconEl = btnEl?.querySelector('.lock-icon-wrap') || $('#header-lock-icon');
    if (iconEl) iconEl.innerHTML = icon('lock', 'sm');

    // 2. Chớp đen rồi chuyển màn hình sau 120ms
    setTimeout(() => {
      triggerRestLock(false);
    }, 120);
  }

  function triggerRestLock(auto = false) {
    if (window.matchMedia('(max-width: 768px)').matches) return;
    // Nếu là timer 5 phút tự động kích hoạt, kiểm tra người dùng và màn hình
    if (auto && (!currentUser() || !isDesktopScreen())) return;

    // Tránh kích hoạt đúp nếu rèm đang mở
    const existingCurtain = $('#rest-lock-curtain');
    if (existingCurtain && document.body.contains(existingCurtain) && !existingCurtain.classList.contains('curtain-up')) {
      return;
    }

    isRestLocked = true;
    clearTimeout(restLockTimer);

    // Cập nhật icon trên thanh bar thành khóa đóng
    const headerIcon = $('#header-lock-icon');
    if (headerIcon) headerIcon.innerHTML = icon('lock', 'sm');
    $('.header-lock-btn')?.classList.add('is-locking');

    // Xác định phiên bản ảnh theo thời gian thực (Ảnh 3):
    // Trước 12h: version-white.png (Sáng, nền trắng tinh khôi #FFFFFF)
    // Sau 12h: version-yellow.png (Chiều tối, nền kraft ấm áp #F8F4EB)
    // Màn hình dọc/mobile: ild.png (Tranh vẽ phân xưởng tỉ lệ 1:1)
    const now = new Date();
    const hour = now.getHours();
    const isMorning = hour < 12;
    const isPortrait = window.innerWidth <= 768 && window.innerHeight > window.innerWidth;
    let currentTheme = isPortrait ? 'portrait' : (isMorning ? 'white' : 'yellow');

    function getCandidates(theme) {
      if (theme === 'portrait') {
        return [
          'ild.png',
          './ild.png',
          '04_Assets/images/ild.png',
          '../04_Assets/images/ild.png',
          'ild-code/04_Assets/images/ild.png',
          'ild-code/ild.png',
          'ild-code/01_Modular_Prototype/ild.png',
          'version-white.png',
          '04_Assets/images/version-white.png'
        ];
      }
      if (theme === 'white') {
        return [
          'version-white.png',
          './version-white.png',
          '04_Assets/images/version-white.png',
          '../04_Assets/images/version-white.png',
          'ild-code/04_Assets/images/version-white.png',
          'ild-code/version-white.png',
          'ild-code/01_Modular_Prototype/version-white.png',
          'version white.png',
          'ild.png',
          '04_Assets/images/ild.png'
        ];
      }
      return [
        'version-yellow.png',
        './version-yellow.png',
        '04_Assets/images/version-yellow.png',
        '../04_Assets/images/version-yellow.png',
        'ild-code/04_Assets/images/version-yellow.png',
        'ild-code/version-yellow.png',
        'ild-code/01_Modular_Prototype/version-yellow.png',
        'Version yellow-.png',
        'version yellow.png',
        'ild.png',
        '04_Assets/images/ild.png'
      ];
    }

    let curtain = $('#rest-lock-curtain');
    if (!curtain) {
      curtain = document.createElement('div');
      curtain.id = 'rest-lock-curtain';
      curtain.setAttribute('role', 'dialog');
      curtain.setAttribute('aria-modal', 'true');
      curtain.setAttribute('aria-label', tr('Màn hình nghỉ ngơi', 'Rest screen'));
      const container = $('#device') || document.body;
      container.appendChild(curtain);
    }

    const formatTime = (d) => {
      const h = String(d.getHours()).padStart(2, '0');
      const m = String(d.getMinutes()).padStart(2, '0');
      return `${h}:${m}`;
    };

    const formatDate = (d) => {
      const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const w = weekdays[d.getDay()];
      const day = String(d.getDate()).padStart(2, '0');
      const mon = String(d.getMonth() + 1).padStart(2, '0');
      const yr = d.getFullYear();
      return `${w}, ${day}/${mon}/${yr}`;
    };

    curtain.className = 'rest-lock-curtain';
    curtain.innerHTML = `
      <div class="rest-lock-blackout"></div>
      <div class="rest-lock-switcher" id="rest-lock-switcher" role="toolbar" aria-label="${esc(tr('Chuyển chế độ hình nền Sáng/Chiều', 'Switch Morning/Evening lock backdrop'))}">
        <button type="button" class="rest-lock-switch-btn ${currentTheme === 'white' ? 'active' : ''}" data-theme="white" title="${esc(tr('Hình nền phiên bản Trắng (Sáng)', 'Morning light theme'))}">
          ${tr('☀️ Sáng', '☀️ Morning')}
        </button>
        <button type="button" class="rest-lock-switch-btn ${currentTheme === 'yellow' ? 'active' : ''}" data-theme="yellow" title="${esc(tr('Hình nền phiên bản Vàng (Chiều/Tối)', 'Evening warm theme'))}">
          ${tr('🌙 Chiều', '🌙 Evening')}
        </button>
      </div>
      <div class="rest-lock-stage">
        <div class="rest-lock-canvas ${currentTheme === 'portrait' ? 'is-portrait' : ''}">
          <img class="rest-lock-img" alt="" />
          <div class="rest-lock-info-box">
            <div class="rest-lock-time-big" id="rest-lock-live-time">${formatTime(now)}</div>
            <div class="rest-lock-date-row">${formatDate(now)}</div>
          </div>
        </div>
      </div>
      <div class="rest-lock-flash"></div>
    `;

    function applyWallpaperTheme(theme) {
      currentTheme = theme;
      const bg = theme === 'yellow' ? '#F8F4EB' : '#FFFFFF';
      curtain.style.backgroundColor = bg;
      
      const imgEl = curtain.querySelector('.rest-lock-img');
      const canvasEl = curtain.querySelector('.rest-lock-canvas');
      if (canvasEl) {
        if (theme === 'portrait') canvasEl.classList.add('is-portrait');
        else canvasEl.classList.remove('is-portrait');
      }

      const switcher = curtain.querySelector('#rest-lock-switcher');
      if (switcher) {
        switcher.querySelectorAll('.rest-lock-switch-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.theme === theme);
        });
      }

      if (imgEl) {
        const candidates = getCandidates(theme);
        let idx = 0;
        function tryNextSrc() {
          if (idx < candidates.length) {
            imgEl.onerror = () => {
              idx++;
              tryNextSrc();
            };
            imgEl.src = candidates[idx];
          }
        }
        tryNextSrc();
      }
    }

    applyWallpaperTheme(currentTheme);

    // Event listener cho switcher Sáng / Chiều
    const switcherEl = curtain.querySelector('#rest-lock-switcher');
    if (switcherEl) {
      switcherEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const btn = e.target.closest('.rest-lock-switch-btn');
        if (!btn || !btn.dataset.theme) return;
        applyWallpaperTheme(btn.dataset.theme);
      });
    }

    // Click anywhere on curtain to unlock
    curtain.onclick = (e) => {
      e.stopPropagation();
      unlockRestLock();
    };

    // Live clock update
    clearInterval(restClockInterval);
    restClockInterval = setInterval(() => {
      const tEl = $('#rest-lock-live-time');
      if (tEl) tEl.textContent = formatTime(new Date());
    }, 1000);

    // Hiệu ứng: Màn hình chớp đen rồi ảnh version mới hiện lên từ từ
    requestAnimationFrame(() => {
      setTimeout(() => {
        curtain.classList.add('revealed');
      }, 150);
    });
  }

  function unlockRestLock() {
    const curtain = $('#rest-lock-curtain');
    if (!curtain || curtain.classList.contains('curtain-up')) {
      isRestLocked = false;
      return;
    }

    clearInterval(restClockInterval);

    // 1. Chớp sáng trắng
    curtain.classList.add('flashing');

    // 2. Kéo rèm trượt lên để quay lại giao diện web demo đang làm dở
    setTimeout(() => {
      curtain.classList.add('curtain-up');
    }, 120);

    // 3. Phục hồi icon ổ khóa mở trên thanh bar
    const headerIcon = $('#header-lock-icon');
    if (headerIcon) headerIcon.innerHTML = icon('unlock', 'sm');
    $('.header-lock-btn')?.classList.remove('is-locking');

    // 4. Sau khi rèm trượt xong (650ms), dọn dẹp và re-arm bộ đếm 5 phút
    setTimeout(() => {
      curtain.classList.remove('curtain-up', 'revealed', 'flashing');
      curtain.remove();
      isRestLocked = false;
      resetRestLockTimer();
    }, 750);
  }

  // Lắng nghe thao tác người dùng để tự động reset bộ đếm 5 phút
  ['mousemove', 'mousedown', 'keydown', 'scroll'].forEach(evt => {
    window.addEventListener(evt, () => {
      if (isRestLocked) {
        if (evt === 'keydown') unlockRestLock();
      } else {
        resetRestLockTimer();
      }
    }, { passive: true });
  });

  function updateStatusbar() {
    const bar = document.querySelector('#statusbar');
    if (!bar) return;
    bar.innerHTML = `<span class="num">${new Intl.DateTimeFormat('vi-VN',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())}</span><span class="row gap8" aria-label="${S.mobile.signal}">${icon('signal','sm')}${icon('wifi','sm')}${icon('battery','sm')}</span>`;
  }
  function stopCamera() {
    cameraEpoch++;
    clearTimeout(cameraTimer);
    cameraTimer = null;
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      cameraStream = null;
    }
    const v = document.querySelector('#qr-video');
    if (v) v.srcObject = null;
  }
  function openScanner(scope = 'ticket') {
    if (scope === 'ticket' && !currentUser()) return;
    go('scan', scope);
  }
  function useQrValue(value, scope, form = null) {
    if (scope === 'ticket') return lookupTicket(value, form);
    const username = String(value).trim().replace(/^ILD:/i, '');
    if (!db) db = makeSeed();
    const u = db.people.find(p => p.username === username);
    if (!u) {
      if (form) formError(form, S.qr.invalid);
      else toast(S.qr.invalid, true);
      return false;
    }
    stopCamera();
    closeModal(true);
    state.loginAccount = u.id;
    state.standby = false;
    renderLogin();
    document.querySelector('#login-password')?.focus();
    return true;
  }
  async function startCamera(scope) {
    stopCamera();
    const guard = epoch, session = cameraEpoch, status = document.querySelector('#qr-status');
    if (!navigator.mediaDevices?.getUserMedia) {
      if (status) status.textContent = S.qr.fallback;
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (guard !== epoch || session !== cameraEpoch) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      cameraStream = stream;
      const v = document.querySelector('#qr-video');
      if (v) {
        v.srcObject = stream;
        v.classList.remove('hidden');
      }
      if (status) status.textContent = S.qr.detecting;
      if (window.BarcodeDetector) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const scan = async () => {
          if (cameraStream !== stream || session !== cameraEpoch) return;
          try {
            const barcodes = await detector.detect(v);
            if (barcodes.length) {
              useQrValue(barcodes[0].rawValue, scope);
              return;
            }
          } catch {}
          cameraTimer = setTimeout(scan, 200);
        };
        scan();
      }
    } catch {
      if (status) status.textContent = S.qr.permission;
    }
  }


  let state_lastPointer='';
  async function handleClick(event) {
    state_lastPointer=state.lastPointerType||state_lastPointer;
    // Auto-close Crema attach popover menu when clicking outside
    if (state.cremaAttachMenuOpen && !event.target.closest('.crema-attach-wrap')) {
      if (typeof toggleCremaAttachInPlace === 'function') toggleCremaAttachInPlace(false);
      else { state.cremaAttachMenuOpen = false; renderPage(true); }
    }
    if (state.recognitionSendMenuOpen && !event.target.closest('.dropdown-action-wrap')) {
      state.recognitionSendMenuOpen = false;
      renderPage(true);
    }
    // Auto-close Recognition send dropdown when clicking outside
    if (state.recognitionSendMenuOpen && !event.target.closest('.dropdown-action-wrap')) {
      state.recognitionSendMenuOpen = false;
      renderPage(true);
    }
    // Auto-close Crema conversation menu when clicking outside
    if (state.openConvMenuId && !event.target.closest('.crema-conv-dropdown-menu') && !event.target.closest('.conv-more-btn')) {
      state.openConvMenuId = null;
      renderPage(true);
    }
    // Auto-save Crema inline rename when clicking outside
    if (state.renamingConvId && !event.target.closest('.conv-rename-input')) {
      const renameInput = $('.conv-rename-input');
      if (renameInput) {
        renameCremaConversation(state.renamingConvId, state.userId, renameInput.value);
      }
      state.renamingConvId = null;
      renderPage(true);
    }
    const link=event.target.closest('a[href^="#"]');if(link&&ALL_ROUTES.includes(link.hash.slice(1))){event.preventDefault();go(link.hash.slice(1));return;}
    const control=event.target.closest('[data-action]');if(!control||control.disabled)return;
    const action=control.dataset.action,id=control.dataset.id,index=Number(control.dataset.index);
    if (action === 'open-application' && event.target.closest('.jb-td-check, .jb-check-hit, .jb-card-check-wrap, .jb-k-check-wrap')) return;
    // Ngoại lệ ưu tiên cao nhất: Khóa màn hình nghỉ ngơi không bao giờ bị chặn
    if(action==='rest-lock'){event.preventDefault();animateAndTriggerRestLock(control);return;}
    if(DEMO_LOCK&&DEMO_BLOCKED_ACTIONS.has(action)){event.preventDefault();toast(S.common.denied);return;}
    if(action==='modal-scrim'){if(event.target===control)closeModal();return;}
    if(action==='close-bottom-sheet'){if(control.id==='m-sheet-backdrop'&&event.target!==control)return;if(typeof closeBottomSheet==='function')closeBottomSheet();return;}
    if(!['checkbox','radio','range'].includes(control.type)) event.preventDefault();
    switch(action){
      case 'close-drag-shelf': {
        state.dragShelfOpen = false;
        renderHeader();
        break;
      }
      case 'demo-role':switchDemo(id);break;
      case 'open-plant-telemetry':go('plant-telemetry');break;
      case 'settings': {
        const tab = control.dataset.tab || 'appearance';
        go('settings', tab);
        break;
      }
      case 'switch-settings-tab': {
        const tab = control.dataset.tab || 'appearance';
        state.settingsTab = tab;
        go('settings', tab);
        break;
      }
      case 'set-pref': {
        const key = control.dataset.key;
        let val = control.dataset.val;
        if (key === 'fontScale') val = Number(val);
        Settings.set(key, val);
        if (key === 'lang' && typeof applyLocale === 'function') {
          applyLocale(val);
          renderShell();
          break;
        }
        renderPage(true);
        break;
      }
      case 'reset-settings-group': {
        const group = control.dataset.group;
        Settings.reset(group);
        renderPage(true);
        break;
      }
      case 'toggle-sound-master': {
        const cur = !!Settings.get('sound.enabled');
        Settings.set('sound.enabled', !cur);
        renderPage(true);
        break;
      }
      case 'test-sound': {
        playSound('success');
        break;
      }
      case 'set-sound-vol': {
        const vol = Number(control.value) / 100;
        Settings.set('sound.volume', vol);
        break;
      }
      case 'set-sound-ev': {
        const ev = control.dataset.event;
        const cur = !!Settings.get('sound.events.' + ev);
        Settings.set('sound.events.' + ev, !cur);
        break;
      }
      case 'toggle-notify-pref': {
        const type = control.dataset.type;
        const u = currentUser();
        if (u) {
          u.settings = u.settings || { notify: {} };
          u.settings.notify = u.settings.notify || {};
          u.settings.notify[type] = !u.settings.notify[type];
          persist();
          renderHeader();
          renderPage(true);
          toast(tr('Đã cập nhật tùy chọn thông báo', 'Notification preferences updated'));
        }
        break;
      }
      case 'set-birthday-visibility': {
        const vis = control.value;
        const u = currentUser();
        if (u) {
          u.birthdayVisibility = vis;
          u.settings = u.settings || {};
          u.settings.birthdayVisibility = vis;
          persist();
          renderPage(true);
          toast(tr('Đã lưu tùy chọn hiển thị ngày sinh', 'Birthday visibility updated'));
        }
        break;
      }
      case 'clear-drafts': {
        localStorage.removeItem(STORAGE.draft);
        state.draft = null;
        toast(tr('Đã xóa bản nháp', 'Drafts cleared'));
        break;
      }
      case 'reset-demo-data': {
        const ok = await confirmDialog({
          title: tr('Khôi phục dữ liệu mặc định', 'Reset default demo data'),
          message: tr('Thao tác này sẽ xóa sạch thay đổi và khôi phục dữ liệu mặc định. Bạn có chắc chắn không?', 'This will erase local changes and restore the default demo dataset. Continue?'),
          confirmText: tr('Xóa & Khôi phục', 'Reset data'),
          cancelText: S.common.cancel,
          danger: true
        });
        if (ok) {
          localStorage.removeItem(STORAGE.data);
          db = makeSeed();
          persist();
          toast(tr('Đã khôi phục dữ liệu mặc định', 'Default data restored'));
          go('home');
        }
        break;
      }
            case 'reset-user-password': {
        const target = person(id);
        if (!target) return;
        const ok = await confirmDialog({
          title: tr('Đặt lại mật khẩu', 'Reset password'),
          message: tr(`Bạn có chắc muốn đặt lại mật khẩu mặc định (iLD@2026) cho ${target.name} (${target.id})? Người dùng sẽ phải đổi mật khẩu ở lần đăng nhập tới.`, `Reset default password (iLD@2026) for ${tx(target.name)} (${target.id})? They will be prompted to change it on next sign-in.`),
          confirmText: tr('Đặt lại mật khẩu', 'Reset password'),
          cancelText: S.common.cancel
        });
        if (ok) {
          target.mustChange = true;
          persist();
          renderPage(true);
          toast(tr(`Đã đặt lại mật khẩu cho ${target.name}`, `Password reset for ${tx(target.name)}`));
        }
        break;
      }
      case 'reset-password-flag': {
        const ok = await confirmDialog({
          title: tr('Yêu cầu đổi mật khẩu toàn bộ', 'Force password reset for all'),
          message: tr('Thao tác này sẽ yêu cầu TẤT CẢ nhân viên phải đổi mật khẩu trong lần đăng nhập kế tiếp. Bạn có chắc chắn không?', 'All personnel will be required to change their password on next sign-in. Continue?'),
          confirmText: tr('Xác nhận toàn bộ', 'Confirm all'),
          cancelText: S.common.cancel,
          danger: true
        });
        if (ok) {
          db.people.forEach(p => { if (p.username) p.mustChange = true; });
          persist();
          renderPage(true);
          toast(tr('Đã bật cờ yêu cầu đổi mật khẩu cho toàn bộ tài khoản', 'Password-change flag enabled for all accounts'));
        }
        break;
      }
      case 'profile-menu': {
        state.profileMenuOpen = !state.profileMenuOpen;
        if (state.profileMenuOpen) { state.popover = false; state.dragShelfOpen = false; }
        renderHeader();
        break;
      }
      case 'go-back': {
        const fallback = control.dataset.fallback || 'home';
        if (typeof goBack === 'function') goBack(fallback);
        else go(fallback, null, true);
        break;
      }
      case 'birthday-secret': {
        go('birthday-secret');
        break;
      }
      case 'toggle-recruit-inline': {
        const mode = control.dataset.mode;
        state.recruitInlineAction = state.recruitInlineAction === mode ? null : mode;
        renderPage(true);
        break;
      }
      case 'quick-advance-status': {
        const appId = control.dataset.id;
        const target = control.dataset.target;
        if (typeof advanceCandidateStatus === 'function') {
          const reduceMotion = isReducedMotion();
          if (control.classList.contains('jb-k-advance-btn') && !reduceMotion) {
            state.advancingAppId = appId;
            renderPage(true);
            later(() => {
              state.advancingAppId = null;
              advanceCandidateStatus(appId, target);
            }, 160);
          } else {
            advanceCandidateStatus(appId, target);
          }
        }
        break;
      }
      case 'toggle-topnav-more': {
        state.topnavMoreOpen = !state.topnavMoreOpen;
        renderHeader();
        break;
      }
      case 'close-topnav-more': {
        state.topnavMoreOpen = false;
        renderHeader();
        break;
      }
      case 'toggle-news-reject': {
        const id = control.dataset.id;
        state.newsRejectOpen = state.newsRejectOpen === id ? null : id;
        renderPage(true);
        break;
      }
      case 'set-library-tab': {
        state.libraryTab = control.dataset.tab;
        renderPage(true);
        break;
      }
            case 'toggle-fullscreen-editor': {
        const existing = $('#ild-canva-fullscreen-modal');
        if (existing) {
          existing.remove();
          break;
        }
        const iframe = $('#ild-canva-iframe');
        const src = iframe ? iframe.src : './editor/index.html';
        const modal = document.createElement('div');
        modal.id = 'ild-canva-fullscreen-modal';
        modal.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:99999;background:#000;display:flex;flex-direction:column;';
        modal.innerHTML = `
          <div style="background:#1F385C;color:#fff;padding:10px 20px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #C29B38;">
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="background:#FFD700;color:#1F385C;font-weight:800;font-size:12px;padding:3px 10px;border-radius:4px;letter-spacing:0.5px;">iLD Studio</span>
              <span style="font-size:15px;font-weight:700;color:#fff;">${tr('Chế độ thiết kế toàn màn hình (Chuẩn Canva)', 'Fullscreen Card Designer')}</span>
            </div>
            <button type="button" class="btn ghost sm" style="color:#FFD700;border-color:rgba(255,215,0,0.4);" onclick="document.getElementById('ild-canva-fullscreen-modal').remove()">
              ${tr('✕ Thu nhỏ lại', '✕ Exit fullscreen')}
            </button>
          </div>
          <iframe src="${src}" style="flex:1;width:100%;height:100%;border:none;" allow="clipboard-write"></iframe>
        `;
        document.body.appendChild(modal);
        break;
      }
      case 'refresh-editor-template': {
        const iframe = $('#ild-canva-iframe');
        if (iframe && iframe.contentWindow) {
          const kind = control.dataset.kind || 'thanks';
          iframe.contentWindow.postMessage({
            action: 'ILD_SET_CARD_DATA',
            kind: kind,
            recipient: cardDesignState.recipientName || tr('Đồng nghiệp', 'Colleague'),
            department: tr('Phân xưởng sản xuất', 'Production Workshop'),
            message: cardDesignState.wishMessage || ''
          }, '*');
          toast(tr('Đã nạp lại mẫu thiết kế chuẩn iLD Coffee', 'Reloaded iLD Coffee template'));
        }
        break;
      }
      case 'sync-wish-recipient-select': {
        const p = person(control.value);
        if (p) {
          cardDesignState.recipientName = tx(p.name);
          const iframe = $('#ild-canva-iframe');
          if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage({
              action: 'ILD_SET_CARD_DATA',
              kind: cardDesignState.currentKind || 'thanks',
              recipient: tx(p.name),
              department: tx(p.department) || tr('Phân xưởng sản xuất', 'Production Workshop'),
              message: cardDesignState.wishMessage || ''
            }, '*');
          }
        }
        break;
      }
      case 'set-designer-mode': {
        cardDesignState.mode = control.dataset.mode;
        renderPage(true);
        if (cardDesignState.mode === 'paint') {
          later(() => initPaintStudio('paint-overlay', 'paint-canvas'), 20);
        }
        break;
      }
      case 'select-artisan-template': {
        cardDesignState.templateId = control.dataset.id;
        const tm = getArtisanTemplate(cardDesignState.templateId, cardDesignState.currentKind || 'thanks');
        cardDesignState.wishMessage = tm.defaultWish;
        renderPage(true);
        break;
      }
      case 'set-quick-wish': {
        cardDesignState.wishMessage = control.dataset.msg;
        const textarea = $('#template-wish-input');
        if (textarea) textarea.value = control.dataset.msg;
        const previewMsg = $('#preview-artisan-msg');
        if (previewMsg) previewMsg.textContent = control.dataset.msg;
        $$('.quick-wish-pill').forEach(b => b.classList.toggle('active', b.dataset.msg === control.dataset.msg));
        break;
      }
      case 'set-template-id': {
        cardDesignState.templateId = control.dataset.id;
        renderPage(true);
        break;
      }
      case 'set-core-value': {
        cardDesignState.coreValue = Number(control.dataset.val);
        break;
      }
      case 'set-canvas-color': {
        cardDesignState.drawColor = control.dataset.color;
        $$('.color-swatch-btn').forEach(b => b.classList.toggle('active', b.dataset.color === cardDesignState.drawColor));
        const eraserBtn = $('button[data-action="canvas-eraser"]');
        if (eraserBtn) eraserBtn.classList.toggle('active', cardDesignState.drawColor === '#FFFFFF');
        break;
      }
      case 'set-canvas-width': {
        cardDesignState.drawWidth = Number(control.dataset.width);
        $$('.draw-size-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.width) === cardDesignState.drawWidth));
        break;
      }
      case 'canvas-eraser': {
        cardDesignState.drawColor = '#FFFFFF';
        $$('.color-swatch-btn').forEach(b => b.classList.toggle('active', b.dataset.color === '#FFFFFF'));
        const eraserBtn = $('button[data-action="canvas-eraser"]');
        if (eraserBtn) eraserBtn.classList.add('active');
        toast(tr('Đã chọn tẩy', 'Eraser selected'));
        break;
      }
      case 'canvas-undo': {
        if (cardDesignState.drawHistory && cardDesignState.drawHistory.length) {
          cardDesignState.drawHistory.pop();
          initPaintStudio('paint-overlay', 'paint-canvas');
        }
        break;
      }
      case 'canvas-clear': {
        cardDesignState.drawHistory = [];
        initPaintStudio('paint-overlay', 'paint-canvas');
        break;
      }
      case 'add-paint-sticker': {
        const icon = control.dataset.icon;
        cardDesignState.stickers = cardDesignState.stickers || [];
        cardDesignState.stickers.push({
          id: uid('ST'),
          icon,
          x: 20 + Math.floor(Math.random() * 60),
          y: 20 + Math.floor(Math.random() * 60)
        });
        renderPage(true);
        later(() => initPaintStudio('paint-overlay', 'paint-canvas'), 20);
        break;
      }
      case 'remove-paint-sticker': {
        const id = control.dataset.id;
        cardDesignState.stickers = (cardDesignState.stickers || []).filter(s => s.id !== id);
        renderPage(true);
        later(() => initPaintStudio('paint-overlay', 'paint-canvas'), 20);
        break;
      }
      case 'add-paint-text': {
        cardDesignState.texts = cardDesignState.texts || [];
        const defaultTxt = (cardDesignState.currentKind === 'thanks') ? tr('Trân trọng cảm ơn bạn!', 'Thank you so much!') : tr('Chúc mừng sinh nhật!', 'Happy Birthday!');
        cardDesignState.texts.push({
          id: uid('TX'),
          text: defaultTxt,
          x: 30 + Math.floor(Math.random() * 40),
          y: 25 + Math.floor(Math.random() * 40),
          color: '#4A2E18'
        });
        renderPage(true);
        later(() => initPaintStudio('paint-overlay', 'paint-canvas'), 20);
        break;
      }
      case 'remove-paint-text': {
        const id = control.dataset.id;
        cardDesignState.texts = (cardDesignState.texts || []).filter(t => t.id !== id);
        renderPage(true);
        later(() => initPaintStudio('paint-overlay', 'paint-canvas'), 20);
        break;
      }
      case 'set-paint-text-color': {
        const id = control.dataset.id;
        const color = control.dataset.color;
        const item = (cardDesignState.texts || []).find(t => t.id === id);
        if (item) {
          item.color = color;
          const textEl = $(`.paint-editable-text[data-id="${id}"]`);
          if (textEl) textEl.style.color = color;
          const box = control.closest('.movable-text');
          if (box) {
            box.querySelectorAll('.color-dot-btn').forEach(btn => {
              btn.classList.toggle('active', btn.dataset.color === color);
            });
          }
        }
        break;
      }
      case 'add-manual-item': {
        const icon = control.dataset.icon;
        cardDesignState.stickers = cardDesignState.stickers || [];
        cardDesignState.stickers.push({
          id: uid('M'),
          icon,
          x: 20 + Math.random() * 60,
          y: 20 + Math.random() * 60
        });
        renderPage(true);
        later(() => initPaintStudio('paint-overlay', 'paint-canvas'), 20);
        break;
      }
      case 'remove-manual-item': {
        const idx = Number(control.dataset.index);
        if (cardDesignState.manualItems && cardDesignState.manualItems[idx]) {
          cardDesignState.manualItems.splice(idx, 1);
          renderPage(true);
        }
        break;
      }

      case 'privacy':openPrivacy();break;
      case 'forgot':go('forgot');break;
      case 'show-password':{const field=$('#'+control.dataset.target);if(!field)break;const visible=field.type==='password';field.type=visible?'text':'password';control.innerHTML=icon(visible?'eyeOff':'eye');control.setAttribute('aria-label',visible?S.login.hidePassword:S.login.showPassword);control.title=visible?S.login.hidePassword:S.login.showPassword;break;}
      case 'close-modal':closeModal();break;
      case 'go-home':go('home');break;
      case 'navigate':go(control.dataset.route);break;
      case 'drawer':state.drawer=true;$('#sidebar')?.classList.add('drawer-open');$('.drawer-scrim')?.classList.add('open');break;
      case 'drawer-close':state.drawer=false;$('#sidebar')?.classList.remove('drawer-open');$('.drawer-scrim')?.classList.remove('open');break;
      case 'more':openMore();break;
      case 'account':openAccount();break;
      case 'change-password':openPassword();break;
      case 'provision':openProvision();break;
      case 'reset-password-flag':resetPasswordFlag();break;
      case 'kiosk':toggleKiosk();break;
      case 'confirm-kiosk':enableKiosk();break;
      case 'rest-lock':triggerRestLock();break;
      case 'door-logout':
      case 'logout':{
        const wrap=control.closest('.cup-wrap');
        const coarse=matchMedia('(hover: none), (pointer: coarse)').matches;
        if(coarse&&wrap&&!wrap.classList.contains('open')){
          wrap.classList.add('open');
          break;
        }
        if(wrap){
          wrap.classList.add('leaving');
          setTimeout(()=>startLogout(),620);
        } else startLogout();
        break;
      }
      case 'logout-pill':{const wrap=control.closest('.logout-wrap');if(event.detail!==0&&(state_lastPointer==='touch'||state_lastPointer==='pen')&&!wrap.classList.contains('hint'))wrap.classList.add('hint');else startLogout();break;}
      case 'search':if(typeof isMobileShell==='function'&&isMobileShell()&&typeof openMobileSearch==='function')openMobileSearch();else openSearch();break;
      case 'open-mobile-search':if(typeof openMobileSearch==='function')openMobileSearch();else openSearch();break;
      case 'open-mobile-notifications':if(typeof openMobileNotifications==='function')openMobileNotifications();break;
      case 'search-result':
        if(typeof closeBottomSheet==='function'&&state.bottomSheet)closeBottomSheet(true);
        closeModal(true,true,true);
        if(control.dataset.kind==='module') go(id);
        else if(control.dataset.kind==='ticket') openTicket(id);
        else if(control.dataset.kind==='news') openNewsArticle(id);
        else if(control.dataset.kind==='doc') openDocument(id);
        else if(control.dataset.kind==='action') {
          if (id === 'create-ticket') openTicketForm();
          else if (id === 'lookup-anon') go('ticket-lookup');
          else if (id === 'send-kudo') { openCardForm(); }
          else if (id === 'ask-crema') go('chatbot');
        }
        break;
      case 'notifications':state.popover=!state.popover;if(state.popover){state.profileMenuOpen=false;state.dragShelfOpen=false;}renderHeader();break;
      case 'notifications-read':db.notifications.filter(n=>n.to===state.userId).forEach(n=>n.read=true);persist();renderHeader();if(state.bottomSheet?.id==='mobile-notifications'&&typeof openMobileNotifications==='function')openMobileNotifications();toast(S.notifications.allRead);break;
      case 'open-notification':openNotification(id);break;
      case 'new-ticket':openTicketForm();break;
      case 'new-service-ticket':openTicketForm(control.dataset.anonymous==='true', control.dataset.service||null, control.dataset.ticketType||'request');break;
      case 'new-anonymous-ticket':openTicketForm(true,'report','report');break;
      case 'new-named-ticket':openTicketForm(false,'payroll','request');break;
      case 'select-ticket-type': {
        const nextType = ['request', 'complaint', 'report'].includes(control.dataset.type) ? control.dataset.type : 'request';
        const form = $('#ticket-form');
        if (!form) break;
        const hiddenType = $('input[name="ticketType"]', form);
        if (hiddenType?.value === nextType) break;
        const wasAnonymous = $('input[name="anonymous"]', form)?.value === 'true';
        const anonymous = nextType === 'report' || (nextType === 'complaint' && wasAnonymous);
        if (hiddenType) hiddenType.value = nextType;
        $$('.ticket-type-card', form).forEach(card => {
          const isAct = card.dataset.type === nextType;
          card.classList.toggle('active', isAct);
          card.setAttribute('aria-pressed', String(isAct));
        });
        const dyn = $('#ticket-form-dynamic', form);
        if (dyn) dyn.innerHTML = renderTicketFormDynamicSection({ ticketType: nextType, anonymous });
        const submitLbl = $('#ticket-submit-label', form);
        if (submitLbl) submitLbl.textContent = nextType === 'report' ? tr('Gửi báo cáo', 'Submit report') : nextType === 'complaint' ? tr('Gửi khiếu nại', 'Submit complaint') : tr('Gửi yêu cầu', 'Submit request');
        syncRequesterStrip(anonymous);
        saveTicketDraft();
        break;
      }
      case 'dept-receive-ticket': {
        const t = db?.tickets.find(x => x.id === control.dataset.id);
        const u = currentUser();
        if (!canDeptReceiveTicket(t, u)) return toast(S.common.denied, true);
        t.deptReceived = true;
        t.deptReceivedAt = ENV.businessDate;
        t.deptReceivedBy = u.id;
        if (['new', 'assigned'].includes(t.status)) t.status = 'progress';
        t.history = t.history || [];
        t.history.push({
          date: ENV.businessDate,
          event: 'eventDeptReceived',
          actor: u.id,
          note: tr(`${S.tickets.depts[t.primaryDept] || t.primaryDept} tiếp nhận xử lý (${u.name})`, `${S.tickets.depts[t.primaryDept] || t.primaryDept} acknowledged case (${tx(u.name)})`)
        });
        persist();
        toast(S.tickets.deptReceivedToast);
        renderPage(true);
        break;
      }
      case 'toggle-send-card-menu':
        event.stopPropagation();
        state.recognitionSendMenuOpen = !state.recognitionSendMenuOpen;
        renderPage(true);
        $('[data-action="toggle-send-card-menu"]')?.focus({ preventScroll: true });
        break;
      case 'go-birthday-from-menu':
        state.recognitionSendMenuOpen = false;
        go('birthday');
        break;
      case 'open-ticket':openTicket(id,control.dataset.token||null);break;
      case 'ticket-detail-tab':state.ticketDetailTab=control.dataset.tab==='internal'?'internal':'public';renderPage(true);break;
      case 'lookup-ticket':go('ticket-lookup');break;
      case 'scan-ticket':openScanner('ticket');break;
      case 'scan-account':openScanner('account');break;
      case 'camera-start':startCamera(control.dataset.scope);break;
      case 'standby-login':if(!db)db=makeSeed();state.standby=false;renderLogin();break;
      case 'copy-code':{const t=db?.tickets.find(t=>t.code===control.dataset.code);if(t&&canReadTicket(t,currentUser(),control.dataset.code))copyText(t.code,control);else if(state.modal?.type==='ticket-sent'&&t?.id===state.modal.id)copyText(t.code,control);else toast(S.common.denied,true);break;}
      case 'map-room':{const form=$('#ticket-form');if(form&&index>=0&&index<5){$('[name="location"]',form).value=index;$('#factory-map').innerHTML=mapMarkup(index);saveTicketDraft();}break;}
      case 'toggle-anonymous':{
        const input = $('input[name="anonymous"]');
        if(input){
          const current = input.value === 'true';
          input.value = !current;
          control.setAttribute('aria-checked', String(!current));
          control.classList.toggle('active', !current);
          const block = $('#anonymous-recipient-block');
          if(block) block.classList.toggle('hidden', current);
          syncRequesterStrip(!current);
          saveTicketDraft();
        }
        break;
      }
      case 'choose-ticket-files':$('#ticket-files')?.click();break;
      case 'remove-ticket-file':state.ticketFiles.splice(index,1);renderTicketFiles();saveTicketDraft();break;
      case 'ticket-state':transitionTicket(id,control.dataset.status);break;
      case 'set-ticket-priority':updateTicketPriority(control.dataset.id,control.dataset.priority);break;
      case 'assign-ticket':assignTicket(id);break;
      case 'request-close':case 'request-close-ticket':requestClose(id);break;
      case 'select-rating':{const form=$('#rating-form'),rating=Number(control.dataset.rating);if(form){$('[name="rating"]',form).value=rating;$$('.star',form).forEach(b=>{const active=Number(b.dataset.rating)<=rating;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(Number(b.dataset.rating)===rating));});}break;}
      case 'ticket-attachment':downloadTicketAttachment(id,index);break;
      case 'sla-report':
        if(!confidential(currentUser()))return toast(S.common.denied,true);
        go('sla-report');
        break;
      case 'open-library':go('library');break;
      case 'open-crema-admin':
        if (typeof window !== 'undefined' && window.innerWidth <= 1024) state.cremaSidebarCollapsed = true;
        go('crema-admin');
        if (typeof loadCremaAdminData === 'function') loadCremaAdminData(false);
        break;
      case 'set-faq-filter':state.faqBacklogFilter=control.dataset.filter||'pending';renderPage(true);break;
      case 'refresh-faq-backlog':
        if (typeof loadCremaAdminData === 'function') { loadCremaAdminData(true); }
        else { toast(tr('Đã làm mới danh sách FAQ Backlog (đã khử PII)', 'FAQ Backlog refreshed (PII scrubbed)')); renderPage(true); }
        break;
      case 'ingest-preset-doc':if(typeof ingestPresetDoc==='function')ingestPresetDoc();break;
      case 'toggle-crema-citation': {
        const msgId = control.dataset.msgId;
        const citIdx = Number(control.dataset.idx);
        const cur = state.openCremaCitation;
        if (cur && cur.msgId === msgId && Number(cur.idx) === citIdx) {
          state.openCremaCitation = null;
        } else {
          state.openCremaCitation = { msgId, idx: citIdx };
        }
        renderPage(true);
        break;
      }
      case 'crema-followup': {
        const fq = control.dataset.query || '';
        if (fq) askCrema(fq);
        break;
      }
      case 'export-sla':exportSla();break;
      case 'export-all-tickets':exportAllTickets();break;
      case 'export-recruitment-csv':exportRecruitmentCsv();break;
      case 'open-new-job':go('job-new');break;
      case 'open-talent-pool-new':openTalentPoolForm();break;
      case 'edit-talent-pool':openTalentPoolForm(id);break;
      case 'set-recruit-subtab':state.recruitSubTab=control.dataset.tab||'jobs';renderPage(true);break;
      case 'delete-talent-pool':deleteTalentPoolEntry(id);break;
      case 'download-talent-pool-cv':downloadTalentPoolCv(id);break;
      case 'choose-talent-cv':$('#talent-pool-cv')?.click();break;
      
      case 'set-ticket-stage': {
        state.ticketFilter = control.dataset.stage || 'all';
        renderPage(true);
        break;
      }
      case 'sort-tickets-col': {
        const col = control.dataset.col || 'sla';
        const cur = state.ticketSort || 'sla';
        if (col === 'sla') state.ticketSort = cur === 'sla' ? 'sla-desc' : 'sla';
        else if (col === 'date') state.ticketSort = cur === 'date-desc' ? 'date-asc' : 'date-desc';
        else if (col === 'priority') state.ticketSort = cur === 'priority-desc' ? 'priority-asc' : 'priority-desc';
        renderPage(true);
        break;
      }
      case 'complete-triage': {
        const t = db?.tickets.find(x => x.id === control.dataset.id);
        const u = currentUser();
        if (!t || !canProcessTicket(t, u)) return toast(S.common.denied, true);
        const chosenAssignee = $('#triage-assignee')?.value || u.id;
        const chosenDept = t.anonymous ? 'HR' : ($('#triage-primary-dept')?.value || t.primaryDept || 'HR');
        if (!canAssignTicket(t, chosenAssignee)) return toast(S.common.denied, true);
        t.received = true;
        t.receivedAt = ENV.businessDate;
        t.receivedBy = u.id;
        t.assignee = chosenAssignee;
        t.primaryDept = chosenDept;
        t.deptReceived = chosenDept === 'HR';
        t.status = chosenDept === 'HR' ? 'progress' : 'assigned';
        t.history = t.history || [];
        t.history.push({
          date: ENV.businessDate,
          event: 'eventReceived',
          actor: u.id,
          note: tr(`${u.name} tiếp nhận & phân loại: Chủ trì [${S.tickets.depts[chosenDept] || chosenDept}], Phụ trách [${personName(chosenAssignee)}]`, `${tx(u.name)} triaged & assigned: Lead [${S.tickets.depts[chosenDept] || chosenDept}], Assignee [${tx(personName(chosenAssignee))}]`)
        });
        if (t.creator) notify(t.creator, tr(`Phiếu ${t.code} đã được tiếp nhận và phân loại xử lý.`, `Case ${t.code} has been acknowledged and assigned.`), 'tickets', t.id, 'ticket');
        persist();
        renderHeader();
        toast(tr(`Đã tiếp nhận & phân loại phiếu ${t.code}`, `Acknowledged & triaged case ${t.code}`));
        go('ticket', t.id);
        break;
      }
      case 'receive-ticket': {
        const t = db?.tickets.find(x => x.id === control.dataset.id);
        const u = currentUser();
        if (!t || !canProcessTicket(t, u)) return toast(S.common.denied, true);
        t.received = true;
        t.receivedAt = ENV.businessDate;
        t.receivedBy = u.id;
        if (t.status === 'new') {
          t.status = 'assigned';
          t.assignee = t.assignee || u.id;
        }
        t.history = t.history || [];
        t.history.push({
          date: ENV.businessDate,
          event: 'eventReceived',
          actor: u.id,
          note: tr(`Đơn vị tiếp nhận bởi ${u.name}`, `Unit intake recorded by ${tx(u.name)}`)
        });
        persist();
        toast(tr('Đã tiếp nhận xử lý phiếu.', 'Case acknowledged.'));
        go('ticket', t.id);
        break;
      }
      case 'toggle-assign-dept':
      case 'open-assign-dept': {
        const t = db?.tickets.find(x => x.id === (control.dataset.id || state.currentTicket));
        if (!t || !canProcessTicket(t, currentUser())) return toast(S.common.denied, true);
        state.deptCoordOpen = !state.deptCoordOpen;
        renderPage(true);
        break;
      }
      case 'cancel-assign-dept': {
        state.deptCoordOpen = false;
        renderPage(true);
        break;
      }
      case 'pause-sla': {
        const t = db?.tickets.find(x => x.id === control.dataset.id);
        const u = currentUser();
        if (!t || !canProcessTicket(t, u)) return toast(S.common.denied, true);
        t.status = 'waiting';
        t.pauses = t.pauses || [];
        t.pauses.push({ from: ENV.businessDate, to: null });
        t.history = t.history || [];
        t.history.push({
          date: ENV.businessDate,
          event: 'eventWaiting',
          actor: u.id,
          note: tr('Tạm dừng SLA chờ kỹ sư bổ sung thông tin', 'SLA paused awaiting engineer details')
        });
        t.messages = t.messages || [];
        t.messages.push({
          id: `M${Date.now()}`,
          sender: u.id,
          text: tr('[Thông báo từ ban xử lý] Yêu cầu kỹ sư cung cấp thêm thông tin chứng từ. Đồng hồ SLA tạm dừng cho đến khi nhận được phản hồi.', '[Handler Notice] Please provide additional details or documents. Standard SLA clock is paused until reply.'),
          date: ENV.businessDate
        });
        persist();
        toast(tr('Đã tạm dừng SLA.', 'SLA paused.'));
        go('ticket', t.id);
        break;
      }
      case 'resume-sla': {
        const t = db?.tickets.find(x => x.id === control.dataset.id);
        const u = currentUser();
        if (!t || !canProcessTicket(t, u)) return toast(S.common.denied, true);
        t.status = 'progress';
        if (t.pauses?.length) {
          const last = t.pauses[t.pauses.length - 1];
          if (last && !last.to) last.to = ENV.businessDate;
        }
        t.history = t.history || [];
        t.history.push({
          date: ENV.businessDate,
          event: 'eventProgress',
          actor: u.id,
          note: tr('Tiếp tục xử lý sau khi nhận đủ thông tin, kích hoạt lại đồng hồ SLA', 'Resumed processing after receiving info; SLA clock restarted')
        });
        persist();
        toast(tr('Đã kích hoạt lại đồng hồ SLA.', 'SLA clock resumed.'));
        go('ticket', t.id);
        break;
      }

      case 'claim-ticket':claimTicket(id);break;
      case 'open-ticket-filter-sheet':
        if (typeof openTicketFilterSheet === 'function') openTicketFilterSheet();
        break;
      case 'open-ticket-sort-sheet':
        if (typeof openTicketSortSheet === 'function') openTicketSortSheet();
        break;
      case 'm-toggle-ticket-mine': {
        state.ticketMine = !state.ticketMine;
        renderPage(true);
        if (state.bottomSheet?.id === 'ticket-filter' && typeof openTicketFilterSheet === 'function') {
          openTicketFilterSheet();
        }
        break;
      }
      case 'm-set-ticket-type': {
        state.ticketTypeFilter = control.dataset.value || 'all';
        renderPage(true);
        if (state.bottomSheet?.id === 'ticket-filter' && typeof openTicketFilterSheet === 'function') {
          openTicketFilterSheet();
        }
        break;
      }
      case 'm-set-ticket-prio': {
        state.ticketPriorityFilter = control.dataset.value || 'all';
        renderPage(true);
        if (state.bottomSheet?.id === 'ticket-filter' && typeof openTicketFilterSheet === 'function') {
          openTicketFilterSheet();
        }
        break;
      }
      case 'm-set-ticket-sort': {
        state.ticketSort = control.dataset.value || 'sla';
        if (typeof closeBottomSheet === 'function') closeBottomSheet();
        renderPage(true);
        break;
      }
      case 'reset-ticket-filters': {
        state.ticketFilter = 'all';
        state.ticketTypeFilter = 'all';
        state.ticketPriorityFilter = 'all';
        state.ticketMine = false;
        if (state.bottomSheet && typeof closeBottomSheet === 'function') closeBottomSheet();
        renderPage(true);
        break;
      }
      case 'm-open-ticket-timeline': {
        if (typeof openTicketTimelineSheet === 'function') openTicketTimelineSheet(control.dataset.id || state.currentTicket);
        break;
      }
      case 'open-job-detail': {
        state.selectedJob = index;
        state.jobDetailTab = 'pipeline';
        state.jobStageFilter = 'all';
        go('job-detail', String(index));
        break;
      }
      case 'open-job-stage': {
        event.stopPropagation();
        state.selectedJob = index;
        state.jobDetailTab = 'pipeline';
        state.jobStageFilter = control.dataset.stage || 'all';
        go('job-detail', String(index));
        break;
      }
      case 'set-job-status-filter': {
        state.jobStatusFilter = control.dataset.status || 'all';
        renderPage(true);
        break;
      }
      case 'set-job-detail-tab': {
        state.jobDetailTab = control.dataset.tab === 'info' ? 'info' : 'pipeline';
        renderPage(true);
        break;
      }
      case 'set-job-stage-filter': {
        state.jobStageFilter = control.dataset.stage || 'all';
        renderPage(true);
        break;
      }
      case 'set-recruit-view': {
        const v = control.dataset.view;
        state.recruitViewMode = (v === 'kanban' || v === 'card') ? v : 'list';
        if (canPersist(state)) {
          try { localStorage.setItem(RECRUIT_VIEW_KEY, state.recruitViewMode); } catch {}
        }
        renderPage(true);
        break;
      }
      case 'toggle-job-switcher': {
        event.stopPropagation();
        state.jobSwitcherOpen = !state.jobSwitcherOpen;
        renderPage(true);
        break;
      }
      case 'pick-job-switcher': {
        state.jobSwitcherOpen = false;
        state.selectedJob = index;
        state.jobStageFilter = 'all';
        go('job-detail', String(index));
        break;
      }
      case 'clear-recruit-search': {
        if (state.recruitFilter) state.recruitFilter.search = '';
        renderPage(true);
        later(() => $('#recruit-search')?.focus({ preventScroll: true }), 20);
        break;
      }
      case 'set-job-sort': {
        if (!state.recruitFilter) state.recruitFilter = { job: 'all', type: 'all', status: 'all', search: '', sort: 'date-desc' };
        state.recruitFilter.sort = control.dataset.sort === 'name-asc' ? 'name-asc' : 'date-desc';
        renderPage(true);
        break;
      }
      case 'toggle-kanban-aux-cols': {
        state.kanbanHideEmptyAux = !state.kanbanHideEmptyAux;
        renderPage(true);
        break;
      }
      case 'reset-job-filters': {
        state.jobStageFilter = 'all';
        state.recruitFilter = { job: 'all', type: 'all', status: 'all', search: '', sort: 'date-desc' };
        if (state.bottomSheet && typeof closeBottomSheet === 'function') closeBottomSheet();
        renderPage(true);
        break;
      }
      case 'open-recruit-filter-sheet': {
        if (typeof openRecruitFilterSheet === 'function') openRecruitFilterSheet();
        break;
      }
      case 'm-set-recruit-type': {
        if (!state.recruitFilter) state.recruitFilter = { job: 'all', type: 'all', status: 'all', search: '', sort: 'date-desc' };
        state.recruitFilter.type = control.dataset.value || 'all';
        renderPage(true);
        if (state.bottomSheet?.id === 'recruit-filter' && typeof openRecruitFilterSheet === 'function') openRecruitFilterSheet();
        break;
      }
      case 'm-set-recruit-sort': {
        if (!state.recruitFilter) state.recruitFilter = { job: 'all', type: 'all', status: 'all', search: '', sort: 'date-desc' };
        state.recruitFilter.sort = control.dataset.value === 'name-asc' ? 'name-asc' : 'date-desc';
        if (typeof closeBottomSheet === 'function') closeBottomSheet();
        renderPage(true);
        break;
      }
      case 'cycle-job-sort': {
        if (!state.recruitFilter) state.recruitFilter = { job: 'all', type: 'all', status: 'all', search: '', sort: 'date-desc' };
        state.recruitFilter.sort = state.recruitFilter.sort === 'name-asc' ? 'date-desc' : 'name-asc';
        renderPage(true);
        break;
      }
      case 'clear-job-chip': {
        const chip = control.dataset.chip;
        if (chip === 'stage') state.jobStageFilter = 'all';
        if (chip === 'type' && state.recruitFilter) state.recruitFilter.type = 'all';
        if (chip === 'search' && state.recruitFilter) state.recruitFilter.search = '';
        if (chip === 'sort' && state.recruitFilter) state.recruitFilter.sort = 'date-desc';
        renderPage(true);
        break;
      }
      case 'toggle-select-all-visible': {
        event.stopPropagation();
        let visibleApps = visibleApplications().filter(a => a.job === index);
        if ((state.jobStageFilter || 'all') !== 'all') visibleApps = visibleApps.filter(a => getRecruitStatus(a).id === state.jobStageFilter);
        if ((state.recruitFilter?.type || 'all') !== 'all') visibleApps = visibleApps.filter(a => a.type === state.recruitFilter.type);
        const q = normalize(state.recruitFilter?.search || '');
        if (q) visibleApps = visibleApps.filter(a => normalize(a.candidate + ' ' + personName(a.owner) + ' ' + (a.specialty || '') + ' ' + (a.id || '')).includes(q));
        const ids = visibleApps.map(a => a.id);
        state.appDecisions = state.appDecisions && typeof state.appDecisions === 'object' ? state.appDecisions : {};
        const allAdv = ids.length > 0 && ids.every(appId => state.appDecisions[appId] === 'advance');
        ids.forEach(appId => {
          if (allAdv) delete state.appDecisions[appId];
          else state.appDecisions[appId] = 'advance';
        });
        state.selectedApps = Object.keys(state.appDecisions);
        renderPage(true);
        break;
      }
      case 'focus-bulk-panel': {
        state.appDecisions = state.appDecisions && typeof state.appDecisions === 'object' ? state.appDecisions : {};
        if (!Object.keys(state.appDecisions).length) {
          const jobApps = visibleApplications().filter(a => a.job === index && !['hired','rejected'].includes(getRecruitStatus(a).id));
          if (!jobApps.length) {
            toast(tr('Không có ứng viên đang xử lý để gửi phản hồi.', 'No active candidates available for feedback.'), true);
            break;
          }
          jobApps.forEach(a => { state.appDecisions[a.id] = 'advance'; });
          state.selectedApps = Object.keys(state.appDecisions);
          renderPage(true);
        }
        setTimeout(() => {
          const panel = $('#bulk-recruit-panel');
          if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 40);
        break;
      }
      case 'toggle-job-status': {
        const jobs = typeof getJobs === 'function' ? getJobs() : S.jobs;
        const j = jobs[index];
        if (!j || !recruiter(currentUser())) return toast(S.common.denied, true);
        j.status = j.status === 'closed' ? 'open' : 'closed';
        persist();
        renderPage(true);
        toast(j.status === 'closed' ? tr(`Đã đóng vị trí "${j.title}"`, `Closed position "${tx(j.title)}"`) : tr(`Đã mở lại vị trí "${j.title}"`, `Reopened position "${tx(j.title)}"`));
        break;
      }
      case 'toggle-app-select': {
        event.stopPropagation();
        state.appDecisions = state.appDecisions && typeof state.appDecisions === 'object' ? state.appDecisions : {};
        const cur = state.appDecisions[id];
        if (!cur) state.appDecisions[id] = 'advance';
        else if (cur === 'advance') state.appDecisions[id] = 'reject';
        else delete state.appDecisions[id];
        state.selectedApps = Object.keys(state.appDecisions);
        renderPage(true);
        break;
      }
      case 'remove-app-decision': {
        event.stopPropagation();
        if (state.appDecisions && typeof state.appDecisions === 'object') {
          delete state.appDecisions[id];
        }
        state.selectedApps = Object.keys(state.appDecisions || {});
        renderPage(true);
        break;
      }
      case 'select-all-job-apps': {
        state.appDecisions = state.appDecisions && typeof state.appDecisions === 'object' ? state.appDecisions : {};
        const jobApps = visibleApplications().filter(a => a.job === index && !['hired','rejected'].includes(getRecruitStatus(a).id));
        jobApps.forEach(a => { state.appDecisions[a.id] = 'advance'; });
        state.selectedApps = Object.keys(state.appDecisions);
        renderPage(true);
        break;
      }
      case 'clear-selected-apps': {
        state.appDecisions = {};
        state.selectedApps = [];
        renderPage(true);
        break;
      }
      case 'scroll-to-top': {
        const sc = $('#content-scroll');
        if (sc) {
          const rm = isReducedMotion();
          sc.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
        }
        break;
      }
      case 'apply-job':openApplicationForm(index,'internal');break;
      case 'refer-job':openApplicationForm(index,'external');break;
      case 'open-application':openApplication(id);break;
      case 'choose-cv':$('#application-cv')?.click();break;
      case 'download-cv':downloadCV(id);break;
            case 'recruit-change-status-modal':openRecruitChangeStatusModal(id);break;
      case 'recruit-req-info':openRecruitRequestInfoModal(id);break;
      case 'recruit-reject-modal':openRecruitRejectModal(id);break;
      case 'recruit-confirm-success':case 'confirm-trial':confirmTrial(id);break;
      case 'close-submodal':if(state.modal?.id)openApplication(state.modal.id);else closeModal();break;
      case 'toggle-crema-sidebar': {
        if (typeof toggleCremaSidebarInPlace === 'function') toggleCremaSidebarInPlace();
        else {
          const isNarrow = typeof window !== 'undefined' && window.innerWidth <= 1024;
          const cur = state.cremaSidebarCollapsed == null ? isNarrow : !!state.cremaSidebarCollapsed;
          state.cremaSidebarCollapsed = !cur;
          renderPage(true);
        }
        break;
      }
      case 'close-crema-sidebar':
        if (typeof toggleCremaSidebarInPlace === 'function') toggleCremaSidebarInPlace(true);
        else {
          state.cremaSidebarCollapsed = true;
          renderPage(true);
        }
        break;
      case 'toggle-crema-speech':
        if (typeof toggleCremaSpeech === 'function') toggleCremaSpeech();
        break;
      case 'toggle-crema-attach-menu': {
        event.stopPropagation();
        if (typeof toggleCremaAttachInPlace === 'function') toggleCremaAttachInPlace();
        else {
          state.cremaAttachMenuOpen = !state.cremaAttachMenuOpen;
          renderPage(true);
        }
        if (state.cremaAttachMenuOpen) {
          later(() => $('.crema-attach-popover .crema-attach-menu-item')?.focus(), 25);
        } else {
          later(() => ($('#crema-plus-btn') || $('#crema-dock-plus-btn'))?.focus(), 25);
        }
        break;
      }
      case 'crema-trigger-upload': {
        if (typeof toggleCremaAttachInPlace === 'function') toggleCremaAttachInPlace(false);
        else { state.cremaAttachMenuOpen = false; renderPage(true); }
        later(() => $('#crema-file-input')?.click(), 30);
        break;
      }
      case 'crema-trigger-camera': {
        if (typeof toggleCremaAttachInPlace === 'function') toggleCremaAttachInPlace(false);
        else { state.cremaAttachMenuOpen = false; renderPage(true); }
        later(() => $('#crema-camera-input')?.click(), 30);
        break;
      }
      case 'remove-crema-attachment': {
        event.stopPropagation();
        const attachId = control.dataset.id;
        if (typeof removeCremaPendingAttachment === 'function') {
          removeCremaPendingAttachment(attachId);
        }
        break;
      }
      case 'view-chat-image': {
        const msgId = control.dataset.msgId;
        const idx = parseInt(control.dataset.idx || '0', 10);
        const images = (typeof cremaSessionImages !== 'undefined' && cremaSessionImages[msgId]) ? cremaSessionImages[msgId] : [];
        const img = images[idx];
        if (img) {
          setModal(img.name || S.crema.imageModalTitle, `
            <div class="chat-lightbox-content text-center">
              <img src="${img.url}" alt="${esc(img.name)}" class="chat-lightbox-img" style="max-width:100%;max-height:75vh;border-radius:var(--radius-sm);object-fit:contain;box-shadow:0 12px 36px rgba(0,0,0,0.25);">
            </div>
          `, { wide: true });
        }
        break;
      }
      case 'new-crema-chat':
        if (typeof stopCremaSpeech === 'function') stopCremaSpeech();
        if (typeof window !== 'undefined' && window.innerWidth <= 1024) state.cremaSidebarCollapsed = true;
        state.cremaActiveConvId = null;
        state.openConvMenuId = null;
        state.renamingConvId = null;
        go('chatbot');
        break;
      case 'nav-crema-docs':
        if (typeof stopCremaSpeech === 'function') stopCremaSpeech();
        if (typeof window !== 'undefined' && window.innerWidth <= 1024) state.cremaSidebarCollapsed = true;
        state.newsKind = 'rule';
        go('news');
        break;
      case 'open-crema-conv': {
        if (typeof stopCremaSpeech === 'function') stopCremaSpeech();
        if (typeof window !== 'undefined' && window.innerWidth <= 1024) state.cremaSidebarCollapsed = true;
        const convId = control.dataset.id;
        state.cremaActiveConvId = convId;
        state.openConvMenuId = null;
        state.renamingConvId = null;
        go('chatbot', convId);
        break;
      }
      case 'toggle-crema-conv-menu': {
        event.stopPropagation();
        const convId = control.dataset.id;
        state.openConvMenuId = state.openConvMenuId === convId ? null : convId;
        renderPage(true);
        if (state.openConvMenuId) {
          later(() => $('.crema-conv-dropdown-menu .conv-menu-item')?.focus(), 25);
        }
        break;
      }
      case 'pin-crema-conv': {
        event.stopPropagation();
        const convId = control.dataset.id;
        pinCremaConversation(convId, state.userId);
        state.openConvMenuId = null;
        renderPage(true);
        break;
      }
      case 'start-rename-crema-conv': {
        event.stopPropagation();
        const convId = control.dataset.id;
        state.renamingConvId = convId;
        state.openConvMenuId = null;
        renderPage(true);
        later(() => {
          const inp = $('.conv-rename-input');
          if (inp) { inp.focus(); inp.select(); }
        }, 30);
        break;
      }
      case 'confirm-delete-crema-conv': {
        event.stopPropagation();
        const convId = control.dataset.id;
        state.openConvMenuId = null;
        setModal(tr('Xóa cuộc trò chuyện này?', 'Delete this conversation?'), `
          <p class="muted mb20">${esc(tr('Không thể hoàn tác.', 'This action cannot be undone.'))}</p>
          <div class="modal-actions between">
            <button type="button" class="btn ghost" data-action="close-modal">${esc(S.common.cancel)}</button>
            <button type="button" class="btn danger" data-action="do-delete-crema-conv" data-id="${convId}">${esc(tr('Xóa', 'Delete'))}</button>
          </div>
        `, { type: 'delete-conv' });
        break;
      }
      case 'do-delete-crema-conv': {
        const convId = control.dataset.id;
        deleteCremaConversation(convId, state.userId);
        closeModal(true);
        if (state.cremaActiveConvId === convId) {
          state.cremaActiveConvId = null;
          go('chatbot');
        } else {
          renderPage(true);
        }
        toast(tr('Đã xóa cuộc trò chuyện', 'Conversation deleted'));
        break;
      }
      case 'crema-suggestion':askCrema(S.crema.sampleQuestions[index]);break;
      case 'resolve-faq':resolveFaq(id);break;
      case 'read-document':openDocument(id,control.dataset.clause||null);break;
      case 'document-archive':go('library');break;
      case 'download-document':downloadDocument(id);break;
      case 'news-filter-dept':
        state.newsDept = control.dataset.dept || 'ALL';
        showBrew(tr('Đang lọc bản tin', 'Filtering news'), '1013 → 0,5 mbar');
        setTimeout(() => { hideBrew(); renderPage(); }, 180);
        break;
      case 'news-filter-kind':
        state.newsKind = control.dataset.kind || 'ALL';
        showBrew(tr('Đang lọc thể loại', 'Filtering category'), '1013 → 0,5 mbar');
        setTimeout(() => { hideBrew(); renderPage(); }, 180);
        break;
      case 'clear-news-search':
        state.newsSearch = '';
        renderPage(true);
        later(() => $('#news-search')?.focus({ preventScroll: true }), 20);
        break;
      case 'm-news-kind': {
        state.newsView = 'active';
        state.newsKind = control.dataset.kind || 'ALL';
        renderPage(true);
        break;
      }
      case 'set-news-view':
        state.newsView = ['active', 'pending', 'archive'].includes(control.dataset.view) ? control.dataset.view : 'active';
        renderPage();
        break;
      case 'toggle-news-archive':
        state.newsView = (state.newsView === 'archive' ? 'active' : 'archive');
        showBrew(tr('Đang chuyển chế độ lưu trữ', 'Switching archive view'), '1013 → 0,5 mbar');
        setTimeout(() => { hideBrew(); renderPage(); }, 180);
        break;
      case 'news-tab':if(['current','pending','archive'].includes(control.dataset.tab)){state.newsTab=control.dataset.tab;renderPage();}break;
      case 'compose-news':go('news-compose');break;
      case 'edit-news':go('news-compose', id);break;
      case 'open-news':go('news-article', id);break;
      case 'back-to-news':go('news');break;
      case 'toggle-reaction-picker':state.reactionPickerOpen = (state.reactionPickerOpen === id ? null : id); renderPage(true); break;
      case 'pick-reaction':toggleArticleReaction(id, control.dataset.key);break;
      case 'toggle-read-news':toggleReadNews(id);break;
      case 'approve-news':approveNews(id);break;
      case 'reject-news':openRejectNews(id);break;
      case 'react-news':reactNews(id,index);break;
      case 'read-news':toggleReadNews(id);break;
      case 'birthday-prev':case 'birthday-next':{const date=new Date(Date.UTC(state.calendarYear,state.calendarMonth+(action==='birthday-next'?1:-1),1));state.calendarYear=date.getUTCFullYear();state.calendarMonth=date.getUTCMonth();state.calendarDay=null;renderPage(true);break;}
      case 'birthday-day':state.calendarDay=control.dataset.date;renderPage(true);break;
      case 'birthday-week':state.calendarDay=null;renderPage(true);break;
      case 'birthday-wish':state.mobileFullStudio=false;openBirthdayWish(id);break;
      case 'wish-detail':openWishDetail(id);break;
      case 'recognition-tab':
        if(control.dataset.tab==='birthday-link'){go('birthday');break;}
        if(['wall','mine','sent','pending'].includes(control.dataset.tab)){
          state.recognitionTab=control.dataset.tab;
          renderPage(true);
          document.getElementById(`wall-tab-${state.recognitionTab}`)?.focus({ preventScroll: true });
        }
        break;
      case 'open-recognition-pending':state.recognitionTab='pending';go('recognition');break;
      case 'approve-card':approveCard(id);break;
      case 'reject-card':rejectCard(id);break;
      case 'navigate-birthday':go('birthday');break;
      case 'nav-recognition-mine':state.recognitionTab='mine';go('recognition');break;
      case 'nav-recognition-sent':state.recognitionTab='sent';go('recognition');break;
      case 'new-card':state.recognitionSendMenuOpen=false;state.mobileFullStudio=false;openCardForm();break;
      case 'm-open-card-studio':state.mobileFullStudio=true;renderPage(true);break;
      case 'react-card':reactCard(id,control.dataset.kind);break;
      case 'reveal-card':revealCard(id);break;
      case 'home-primary':if(moderator(currentUser())){state.newsView='pending';state.newsTab='pending';go('news');}else go('tickets');break;
      // New form page back buttons & feature actions
      case 'back-to-tickets':go('tickets');break;
      case 'back-to-recruitment':go('recruitment');break;
      case 'back-to-news':go('news');break;
      case 'back-to-recognition':state.mobileFullStudio=false;go('recognition');break;
      case 'back-to-birthday':state.mobileFullStudio=false;go('birthday');break;
      case 'back-to-home':go('home');break;
      case 'recognition-report':go('recognition-report');break;
      case 'export-recognition-csv':exportRecognitionCsv();break;
      case 'toggle-show-birthday':{const u=currentUser();if(u){u.showBirthday=u.showBirthday===false;persist();openAccount();toast(S.common.saved);}break;}
      case 'set-card-mode':state.cardMode=control.dataset.mode;renderPage();break;
      case 'switch-card-editor-mode':{
        cardDesignState.editorMode = control.dataset.mode;
        renderPage();
        break;
      }
      case 'select-card-template':{
        state.cardTemplate=control.dataset.template;
        $$('.template-card-choice').forEach(b=>b.classList.toggle('active',b.dataset.template===state.cardTemplate));
        const tm=getTemplateObj(state.cardTemplate),preview=$('#live-card-preview');
        if(preview){
          preview.style.background=tm.bg;
          preview.style.borderColor=tm.border;
          preview.style.color=tm.textColor;
          $('#live-card-body')?.style.setProperty('color',tm.textColor);
        }
        break;
      }
      case 'set-draw-color':{
        state.drawColor=control.dataset.color;
        $$('.draw-color').forEach(c=>c.classList.toggle('active',c.dataset.color===state.drawColor));
        break;
      }
      case 'set-draw-width':{
        state.drawWidth=Number(control.dataset.width);
        $$('.draw-size-btn').forEach(b=>b.classList.toggle('active',Number(b.dataset.width)===state.drawWidth));
        break;
      }
      case 'draw-undo':{
        (state.drawHistory||[]).pop();
        initDrawCanvas('card-canvas');
        break;
      }
      case 'draw-clear':{
        state.drawHistory=[];
        initDrawCanvas('card-canvas');
        break;
      }
      case 'set-manual-bg':{
        state.manualBg=control.dataset.bg;
        const bg=getManualBgObj(state.manualBg),board=$('#manual-board');
        if(board){
          board.style.background=bg.css;
          board.style.color=bg.textColor;
          $('#live-manual-body')?.style.setProperty('color',bg.textColor);
        }
        break;
      }
      case 'add-manual-sticker':{
        state.manualStickers=state.manualStickers||[];
        const b=$('#manual-board')?.getBoundingClientRect();
        const maxX=b?Math.max(40,b.width-60):300, maxY=b?Math.max(40,b.height-60):180;
        state.manualStickers.push({
          id:uid('ST'),
          icon:control.dataset.icon,
          x:Math.floor(20+Math.random()*(maxX-40)),
          y:Math.floor(20+Math.random()*(maxY-40))
        });
        renderPage(true);
        break;
      }
      case 'remove-manual-sticker':{
        const idx=Number(control.dataset.index);
        if(Number.isInteger(idx)&&state.manualStickers){
          state.manualStickers.splice(idx,1);
          renderPage(true);
        }
        break;
      }
    }
  }
  document.addEventListener('click',handleClick);
  document.addEventListener('submit',event=>{const form=event.target;if(!(form instanceof HTMLFormElement))return;event.preventDefault();if(DEMO_LOCK&&DEMO_BLOCKED_FORMS.has(form.id)){closeModal();toast(S.common.denied);return;}const handlers={'login-form':authenticate,'compose-news-form':submitNews,'password-form':submitPassword,'provision-form':submitProvision,'ticket-form':submitTicket,'ticket-reply-form':submitReply,'internal-note-form':submitInternalNote,'assign-dept-form':f=>submitAssignDept(f,f.dataset.id),'rating-form':submitRating,'application-form':submitApplication,'talent-pool-form':submitTalentPool,'app-fit-score-form':submitFitScore,'birthday-secret-form':submitBirthdaySecretWish,'recruit-change-status-form':submitRecruitChangeStatus,'recruit-req-info-form':submitRecruitRequestInfo,'recruit-reject-form':submitRecruitReject,'bulk-recruit-form':submitBulkRecruit,'news-form':submitNews,'reject-news-form':submitRejectNews,'birthday-form':submitBirthdayWish,'new-job-form':submitNewJob,'card-form':submitCard,'crema-ingest-form':submitCremaIngest};if(handlers[form.id])handlers[form.id](form);else if(form.id==='lookup-form')lookupTicket(new FormData(form).get('code'),form);else if(form.id==='qr-form')useQrValue(new FormData(form).get('code'),form.dataset.scope,form);else if(form.id==='crema-form')askCrema(new FormData(form).get('question'));});
  document.addEventListener('input',event=>{
    const id=event.target.id;
    if(id==='global-search')updateSearch(event.target.value);
    if(id==='recruit-search'){
      const pos = event.target.selectionStart;
      state.recruitFilter.search=event.target.value;
      renderPage(true);
      const inp = $('#recruit-search');
      if (inp) {
        inp.focus({ preventScroll: true });
        if (typeof pos === 'number') { try { inp.setSelectionRange(pos, pos); } catch {} }
      }
    }
    if(id==='news-search'){
      const pos = event.target.selectionStart;
      state.newsSearch = event.target.value;
      renderPage(true);
      const inp = $('#news-search');
      if (inp) {
        inp.focus({ preventScroll: true });
        if (typeof pos === 'number') { try { inp.setSelectionRange(pos, pos); } catch {} }
      }
    }
    if(event.target.dataset?.action==='search-library'){
      const pos = event.target.selectionStart;
      state.librarySearch = event.target.value;
      renderPage(true);
      const inp = $('[data-action="search-library"]');
      if (inp) {
        inp.focus({ preventScroll: true });
        if (typeof pos === 'number') { try { inp.setSelectionRange(pos, pos); } catch {} }
      }
    }
    if(id==='crema-input'){
      const val = (event.target.value || '').trim();
      const form = event.target.closest('form');
      if (form) form.classList.toggle('has-text', val.length > 0);
      if (event.target.tagName === 'TEXTAREA') {
        event.target.style.height = 'auto';
        event.target.style.height = Math.min(event.target.scrollHeight, 120) + 'px';
      }
      cremaVoiceEdited = true;
      if (val.length > 0) {
        if (typeof hideCremaIdleHints === 'function') hideCremaIdleHints();
      } else {
        if (typeof scheduleCremaIdleHints === 'function') scheduleCremaIdleHints(2400);
      }
      if (typeof updateCremaHintSlot === 'function') {
        updateCremaHintSlot();
      }
    }
    if(id==='card-message'||id==='wish-message'){
      const text=event.target.value||'';
      const liveBody=$('#live-card-body'), liveMan=$('#live-manual-body');
      if(liveBody) liveBody.textContent = text || tr('Cảm ơn bạn đã luôn tận tâm và hỗ trợ đồng đội!', 'Thank you for your dedication and support!');
      if(liveMan) liveMan.textContent = text || tr('Cảm ơn bạn đã luôn đồng hành và hỗ trợ đồng nghiệp!', 'Thank you for always supporting the team!');
    }
    if(id==='template-wish-input'){
      const text = event.target.value || '';
      cardDesignState.wishMessage = text;
      const previewMsg = $('#preview-artisan-msg');
      if (previewMsg) previewMsg.textContent = text || getArtisanTemplate(cardDesignState.templateId).defaultWish;
    }
    if(id==='template-recipient-input'){
      const text = event.target.value || '';
      cardDesignState.recipientName = text;
      const previewRec = $('#preview-artisan-recipient');
      if (previewRec) {
        if (text.trim()) {
          previewRec.textContent = text;
          previewRec.classList.remove('is-placeholder');
        } else {
          previewRec.textContent = tr('Tên người nhận', 'Recipient name');
          previewRec.classList.add('is-placeholder');
        }
      }
    }
    if(id==='ticket-body'){
      const c=$('#ticket-body-count');
      if(c) c.textContent=`(${(event.target.value||'').length} / 4000 ${tr('ký tự', 'chars')})`;
    }
    if(id==='ticket-reply'){
      const c=$('#ticket-reply-count');
      if(c) c.textContent=`(${(event.target.value||'').length} / 4000 ${tr('ký tự', 'chars')})`;
    }
    if(id==='internal-note-input'){
      const c=$('#internal-note-count');
      if(c) c.textContent=`(${(event.target.value||'').length} / 4000 ${tr('ký tự', 'chars')})`;
    }
    if(event.target.closest('#ticket-form')&&event.target.type!=='file')saveTicketDraft();
  });
  function syncRequesterStrip(isAnon) {
    const u = currentUser();
    if (!u) return;
    const nEl = $('#req-info-name'), cEl = $('#req-info-code'), dEl = $('#req-info-dept');
    if (nEl) nEl.textContent = isAnon ? S.tickets.anonymousSender : tx(u.name);
    if (cEl) cEl.textContent = isAnon ? tr('Đã ẩn', 'Hidden') : u.id;
    if (dEl) dEl.textContent = isAnon ? tr('Bảo mật danh tính', 'Identity protected') : (tx(u.department) || 'iLD Coffee');
  }
  document.addEventListener('change',event=>{
    const el=event.target;
    if(el.id==='demo-extra'&&el.value)switchDemo(el.value);
    if(el.id==='crema-file-input'||el.id==='crema-camera-input'){
      if(el.files&&el.files.length&&typeof handleCremaFiles==='function'){
        handleCremaFiles(el.files);
        el.value='';
      }
    }
    if(el.id==='login-username'){state.loginAccount=el.value;const hint=$('#login-hint span');if(hint)hint.textContent=S.login.hint;}
    if(el.id==='ticket-type-filter'){state.ticketTypeFilter=el.value;renderPage(true);}
    if(el.id==='ticket-filter'){state.ticketFilter=el.value;renderPage(true);}
    if(el.id==='ticket-priority-filter'){state.ticketPriorityFilter=el.value;renderPage(true);}
    if(el.id==='ticket-sort'){state.ticketSort=el.value;renderPage(true);}
    if(el.id==='ticket-detail-priority'){updateTicketPriority(el.dataset.id,el.value);}
    if(el.id==='ticket-service'){
      const extra=$('#service-extra-fields');
      if(extra) extra.innerHTML=renderServiceExtraFields(el.value);
      saveTicketDraft();
    }
    if(el.id==='ticket-mine'){state.ticketMine=el.checked;renderPage(true);}
    if(el.id==='ticket-files')addTicketFiles(el);
    if(el.id==='application-cv'){const label=$('#application-cv-name');if(label)label.textContent=el.files[0]?.name||S.recruitment.cv;}
    if(el.id==='talent-pool-cv'){const label=$('#talent-pool-cv-name');if(label)label.textContent=el.files[0]?.name||S.recruitment.cv;}
    if(el.id==='tp-kind'){const nameInp=$('#tp-name');const cur=currentUser();if(nameInp&&cur&&el.value==='self'&&!nameInp.value.trim())nameInp.value=tx(cur.name);}
    if(el.id==='recruit-dept-filter'){state.recruitDeptFilter=el.value;renderPage(true);}
    if(el.id==='recruit-filter-job'){state.recruitFilter.job=el.value;renderPage(true);}
    if(el.id==='recruit-filter-type'){state.recruitFilter.type=el.value;renderPage(true);}
    if(el.id==='recruit-filter-status'){state.recruitFilter.status=el.value;renderPage(true);}
    if(el.id==='recruit-sort'){state.recruitFilter.sort=el.value;renderPage(true);}
    if(el.id==='job-detail-switcher'){
      state.selectedJob = Number(el.value) || 0;
      state.jobStageFilter = 'all';
      go('job-detail', String(state.selectedJob));
    }
    if(el.id==='bulk-target-stage'){
      state.bulkTargetStatus = el.value;
      renderPage(true);
    }
    if(el.id==='bulk-notify-unselected'){
      state.bulkNotifyUnselected = el.checked;
      const wrap = $('#bulk-unselected-msg-wrap');
      if (wrap) wrap.classList.toggle('hidden', !el.checked);
    }
    if (el.id === 'card-recipient') syncRecognitionRecipient(el);
    if (el.name === 'visibility' && el.form?.id === 'card-form') {
      state.formContext = { ...state.formContext, visibility: el.value };
    }
    if(el.id==='wish-recipient'){
      const p=person(el.value);
      const recName = p?.name || '';
      cardDesignState.recipientName = recName;
      const recInput = $('#template-recipient-input');
      if (recInput) recInput.value = recName;
      const previewRec = $('#preview-artisan-recipient');
      if (previewRec) {
        if (recName.trim()) {
          previewRec.textContent = recName;
          previewRec.classList.remove('is-placeholder');
        } else {
          previewRec.textContent = tr('Tên người nhận', 'Recipient name');
          previewRec.classList.add('is-placeholder');
        }
      }
      const recEl=$('#live-card-recipient');
      if(recEl) recEl.textContent = recName || tr('Đồng nghiệp', 'Colleague');
    }
    if(el.closest('#ticket-form')&&el.type!=='file')saveTicketDraft();
  });
  document.addEventListener('keydown',event=>{
    const wallTab = event.target.closest?.('.wall-tabs [role="tab"]');
    if (wallTab && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
      const tabs = Array.from(wallTab.closest('[role="tablist"]').querySelectorAll('[role="tab"]'));
      const index = tabs.indexOf(wallTab);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      event.preventDefault();
      tabs[next]?.click();
      return;
    }
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();if(currentUser())openSearch();else $('#login-username')?.focus();return;}
    if((event.ctrlKey||event.metaKey)&&event.key===','){event.preventDefault();go('settings');return;}
    if(event.key==='Escape'){
      if(state.recognitionSendMenuOpen){
        state.recognitionSendMenuOpen = false;
        renderPage(true);
        $('[data-action="toggle-send-card-menu"]')?.focus({ preventScroll: true });
        return;
      }
      if(state.jobSwitcherOpen){
        state.jobSwitcherOpen = false;
        renderPage(true);
        later(() => $('.jb-title-trigger')?.focus({ preventScroll: true }), 20);
        return;
      }
      if(state.cremaAttachMenuOpen){
        if (typeof toggleCremaAttachInPlace === 'function') toggleCremaAttachInPlace(false);
        else { state.cremaAttachMenuOpen = false; renderPage(true); }
        later(() => ($('#crema-plus-btn') || $('#crema-dock-plus-btn'))?.focus(), 20);
        return;
      }
      if(state.openConvMenuId){
        const prevId = state.openConvMenuId;
        state.openConvMenuId = null;
        renderPage(true);
        later(() => $(`.conv-more-btn[data-id="${prevId}"]`)?.focus(), 20);
        return;
      }
      if(state.renamingConvId){
        state.renamingConvId = null;
        renderPage(true);
        return;
      }
      if(state.dragShelfOpen){state.dragShelfOpen=false;renderHeader();return;}
      if(state.profileMenuOpen){state.profileMenuOpen=false;renderHeader();}
      if(state.topnavMoreOpen){state.topnavMoreOpen=false;renderHeader();}
      if(state.bottomSheet&&typeof closeBottomSheet==='function'){closeBottomSheet();return;}
      if(state.modal)closeModal();
      else if(state.popover){state.popover=false;renderHeader();}
      else if(state.drawer){state.drawer=false;$('#sidebar')?.classList.remove('drawer-open');$('.drawer-scrim')?.classList.remove('open');}
      return;
    }

    // Crema inline rename keyboard handler
    const renameInput = event.target.closest?.('.conv-rename-input');
    if (renameInput) {
      const convId = renameInput.dataset.id;
      if (event.key === 'Enter') {
        event.preventDefault();
        renameCremaConversation(convId, state.userId, renameInput.value);
        state.renamingConvId = null;
        renderPage(true);
        return;
      } else if (event.key === 'Escape') {
        event.preventDefault();
        state.renamingConvId = null;
        renderPage(true);
        return;
      }
    }

    // Crema attach popover keyboard navigation (ArrowUp, ArrowDown)
    if (state.cremaAttachMenuOpen) {
      const menu = $('.crema-attach-popover');
      if (menu) {
        const items = Array.from(menu.querySelectorAll('.crema-attach-menu-item'));
        const activeEl = document.activeElement;
        const currentIndex = items.indexOf(activeEl);
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          const next = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
          items[next]?.focus();
          return;
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          const prev = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
          items[prev]?.focus();
          return;
        }
      }
    }

    // Crema conversation menu keyboard navigation (ArrowUp, ArrowDown, P, R, D)
    if (state.openConvMenuId) {
      const menu = $('.crema-conv-dropdown-menu');
      if (menu) {
        const items = Array.from(menu.querySelectorAll('.conv-menu-item'));
        const activeEl = document.activeElement;
        const currentIndex = items.indexOf(activeEl);

        if (event.key === 'ArrowDown') {
          event.preventDefault();
          const next = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
          items[next]?.focus();
          return;
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          const prev = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
          items[prev]?.focus();
          return;
        } else if (event.key === 'p' || event.key === 'P') {
          event.preventDefault();
          pinCremaConversation(state.openConvMenuId, state.userId);
          state.openConvMenuId = null;
          renderPage(true);
          return;
        } else if (event.key === 'r' || event.key === 'R') {
          event.preventDefault();
          const cid = state.openConvMenuId;
          state.renamingConvId = cid;
          state.openConvMenuId = null;
          renderPage(true);
          later(() => {
            const inp = $('.conv-rename-input');
            if (inp) { inp.focus(); inp.select(); }
          }, 30);
          return;
        } else if (event.key === 'd' || event.key === 'D') {
          event.preventDefault();
          const cid = state.openConvMenuId;
          state.openConvMenuId = null;
          setModal(tr('Xóa cuộc trò chuyện này?', 'Delete this conversation?'), `
            <p class="muted mb20">${esc(tr('Không thể hoàn tác.', 'This action cannot be undone.'))}</p>
            <div class="modal-actions between">
              <button type="button" class="btn ghost" data-action="close-modal">${esc(S.common.cancel)}</button>
              <button type="button" class="btn danger" data-action="do-delete-crema-conv" data-id="${cid}">${esc(tr('Xóa', 'Delete'))}</button>
            </div>
          `, { type: 'delete-conv' });
          return;
        }
      }
    }
    if(event.key==='Tab'&&state.modal){const nodes=$$('button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea,a[href],[tabindex="0"]',$('#modal-root')).filter(el=>el.getClientRects().length&&!el.closest('[aria-hidden="true"]'));const first=nodes[0],last=nodes[nodes.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
    if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&event.target.id==='crema-input'&&event.target.tagName==='TEXTAREA'){
      event.preventDefault();
      const cf=event.target.closest('#crema-form');
      if(cf){
        if(typeof cf.requestSubmit==='function') cf.requestSubmit();
        else cf.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
      }
      return;
    }
    if(event.key==='Enter'&&event.target.closest('#login-form')){event.preventDefault();const lf=$('#login-form');if(lf)authenticate(lf);return;}
    if((event.key==='Enter'||event.key===' ')&&event.target.matches('tr[data-action],article[data-action],div.jb-k-card[data-action],g[data-action]')){event.preventDefault();event.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}
  });
  document.addEventListener('focusin', event => {
    if (event.target && event.target.id === 'crema-input') {
      if (typeof updateCremaHintSlot === 'function') updateCremaHintSlot();
    }
  });
  document.addEventListener('focusout', event => {
    if (event.target && event.target.id === 'crema-input') {
      if (typeof updateCremaHintSlot === 'function') updateCremaHintSlot();
    }
  });
  document.addEventListener('paste', event => {
    const input = event.target.closest?.('#crema-input') || (event.target.id === 'crema-input');
    if (input) {
      const items = (event.clipboardData || event.originalEvent?.clipboardData)?.items;
      if (items) {
        const imageFiles = [];
        for (let i = 0; i < items.length; i++) {
          if (items[i].type && items[i].type.startsWith('image/')) {
            const file = items[i].getAsFile();
            if (file) imageFiles.push(file);
          }
        }
        if (imageFiles.length > 0) {
          event.preventDefault();
          if (typeof handleCremaFiles === 'function') {
            handleCremaFiles(imageFiles);
          }
        }
      }
    }
  });
  let globalDragDepth = 0;
  function hasDraggedFiles(event) {
    const types = event.dataTransfer?.types;
    return !!types && (Array.from(types).includes('Files'));
  }
  document.addEventListener('dragenter', event => {
    if (!currentUser() || !hasDraggedFiles(event)) return;
    if (event.target.closest?.('#crema-form')) return;
    globalDragDepth++;
    if (!state.dragShelfOpen) {
      state.dragShelfOpen = true;
      state.popover = false;
      state.profileMenuOpen = false;
      renderHeader();
    }
  });
  document.addEventListener('dragover', event => {
    const form = event.target.closest?.('#crema-form');
    if (form) {
      event.preventDefault();
      form.classList.add('drag-over');
      return;
    }
    if (currentUser() && hasDraggedFiles(event)) {
      event.preventDefault();
      const zone = event.target.closest?.('[data-drop-zone]');
      $$('[data-drop-zone]').forEach(z => z.classList.toggle('is-over', z === zone));
    }
  });
  document.addEventListener('dragleave', event => {
    const form = event.target.closest?.('#crema-form');
    if (form && (!event.relatedTarget || !form.contains(event.relatedTarget))) {
      form.classList.remove('drag-over');
    }
    if (currentUser() && state.dragShelfOpen) {
      globalDragDepth = Math.max(0, globalDragDepth - 1);
      if (!event.relatedTarget || globalDragDepth === 0) {
        globalDragDepth = 0;
        state.dragShelfOpen = false;
        renderHeader();
      }
    }
  });
  document.addEventListener('drop', async event => {
    const form = event.target.closest?.('#crema-form');
    if (form) {
      event.preventDefault();
      form.classList.remove('drag-over');
      globalDragDepth = 0;
      if (state.dragShelfOpen) { state.dragShelfOpen = false; renderHeader(); }
      if (event.dataTransfer?.files?.length && typeof handleCremaFiles === 'function') {
        handleCremaFiles(event.dataTransfer.files);
      }
      return;
    }
    if (!currentUser() || !hasDraggedFiles(event)) return;
    const zone = event.target.closest?.('[data-drop-zone]');
    event.preventDefault();
    globalDragDepth = 0;
    const files = Array.from(event.dataTransfer?.files || []);
    state.dragShelfOpen = false;
    renderHeader();
    if (!zone || !files.length) return;
    const targetKind = zone.dataset.dropZone;
    if (targetKind === 'crema') {
      go('chatbot');
      later(() => {
        if (typeof handleCremaFiles === 'function') handleCremaFiles(files);
      }, 60);
    } else if (targetKind === 'ticket') {
      const valid = files.filter(f => allowedFileType(f.type) && f.size <= 1.5 * 1024 * 1024).slice(0, 3);
      if (!valid.length) {
        toast(S.tickets.fileLimit, true);
        return;
      }
      try {
        const readAll = await Promise.all(valid.map(readFile));
        state.ticketFiles = [...(state.ticketFiles || []), ...readAll].slice(0, 3);
        openTicketForm();
        toast(tr(`Đã đính kèm ${readAll.length} tệp vào biểu mẫu Phiếu liên hệ`, `Attached ${readAll.length} file(s) to the HR case form`));
      } catch {
        toast(S.common.fileError, true);
      }
    }
  });
  document.addEventListener('pointerdown',event=>{state.lastPointerType=event.pointerType;const card=event.target.closest('.thank-card.frosted');if(card&&event.pointerType!=='mouse')queueReveal(card,700);if(state.profileMenuOpen&&!event.target.closest('.profile')&&!event.target.closest('.profile-popover')){state.profileMenuOpen=false;renderHeader();}
    if(state.topnavMoreOpen&&!event.target.closest('.topnav-more-wrap')){state.topnavMoreOpen=false;renderHeader();}
    if(state.recognitionSendMenuOpen&&!event.target.closest('.dropdown-action-wrap')){state.recognitionSendMenuOpen=false;renderPage(true);}
    if(state.dragShelfOpen&&!event.target.closest('.morph-tray')){state.dragShelfOpen=false;renderHeader();}
    if(state.jobSwitcherOpen&&!event.target.closest('.jb-title-switch-wrap')){state.jobSwitcherOpen=false;renderPage(true);}
    if(state.popover&&!event.target.closest('.bell-wrap')){state.popover=false;renderHeader();}});
  document.addEventListener('pointerover',event=>{const card=event.target.closest('.thank-card.frosted');if(card&&event.pointerType==='mouse'&&matchMedia('(hover:hover)').matches&&(!event.relatedTarget||!card.contains(event.relatedTarget)))queueReveal(card,500);});
  document.addEventListener('pointerout',event=>{const card=event.target.closest('.thank-card.frosted');if(card&&(!event.relatedTarget||!card.contains(event.relatedTarget)))cancelReveal(card);});
  ['pointerup','pointercancel'].forEach(type=>document.addEventListener(type,event=>{if(event.pointerType!=='mouse')cancelReveal(event.target.closest('.thank-card.frosted'));}));
  ['pointerdown','pointerup','pointermove','pointercancel','pointerover','pointerout','keydown','keyup'].forEach(type=>document.addEventListener(type,kioskActivity,{capture:true,passive:true}));
  document.addEventListener('visibilitychange',checkKioskOnReturn);window.addEventListener('focus',checkKioskOnReturn);
  window.addEventListener('hashchange',()=>{
    if (state.bottomSheet && typeof closeBottomSheet === 'function') closeBottomSheet(true);
    if (state.modal) closeModal(true, true, true);
    const p = parseRoute(location.hash);
    const guestAllowed = ['settings','privacy','forgot'].includes(p.route);
    if (!currentUser() && !guestAllowed) {
      state.standby ? renderStandby() : renderLogin();
      return;
    }
    const prevRoute = state.route;
    const dirHint = state._navDir || (typeof resolveNavDirection === 'function' ? resolveNavDirection(prevRoute, p.route) : null);
    if (prevRoute && prevRoute !== p.route && typeof captureLeavingRouteSnapshot === 'function') {
      captureLeavingRouteSnapshot(prevRoute, dirHint);
    }
    state._navDir = dirHint;
    state.route = p.route;
    state.routeParam = p.param;
    state.drawer = false;
    state.popover = false;
    if (currentUser()) {
      renderShell();
      showRouteBrew();
    } else {
      renderShell();
    }
  });
  window.addEventListener('popstate',()=>{
    if (state.bottomSheet && !(history.state && history.state.__mSheet) && typeof closeBottomSheet === 'function') {
      closeBottomSheet(true);
      return;
    }
    if (state.modal && !(history.state && history.state.__mModal)) {
      closeModal(true, true, true);
      return;
    }
    state._restoreScrollOnRender = true;
  });
  let lastMinute='';
  setInterval(()=>{const minute=new Date().toTimeString().slice(0,5);if(minute!==lastMinute){lastMinute=minute;updateStatusbar();}},1000);
