// === CLIENT ROUTER & PAGE DISPATCHER ===
function parseRoute(hash = location.hash) {
    const raw = (hash || '').replace(/^#\/?/, '').trim();
    if (!raw) return { route:'home', id:null, param:null, query:{} };
    const [pathPart, queryPart] = raw.split('?');
    const parts = pathPart.split('/');
    const route = parts[0] || 'home';
    const param = parts.slice(1).join('/') || null;
    const query = {};
    if (queryPart) {
      new URLSearchParams(queryPart).forEach((v, k) => { query[k] = v; });
    }
    return { route, id: param, param, query };
  }

  const TAB_TRANSITION_ORDER = ['tickets', 'news', 'home', 'chatbot', 'more'];
  function resolveNavDirection(prevRoute, nextRoute, dirHint = null) {
    if (dirHint) return dirHint;
    if (!prevRoute || prevRoute === nextRoute) return 'fade';
    const pi = TAB_TRANSITION_ORDER.indexOf(prevRoute);
    const ni = TAB_TRANSITION_ORDER.indexOf(nextRoute);
    if (pi !== -1 && ni !== -1) {
      return ni > pi ? 'next' : 'prev';
    }
    if (typeof ROUTE_PARENTS !== 'undefined' && ROUTE_PARENTS[prevRoute] === nextRoute) {
      return 'back';
    }
    return 'forward';
  }

  function captureLeavingRouteSnapshot(prevRoute = state.route, dirHint = state._navDir) {
    if (typeof document === 'undefined' || !prevRoute || isReducedMotion()) return;
    const root = $('#page');
    const scroll = $('#content-scroll');
    if (!root || !root.innerHTML.trim()) return;
    state._leavingRouteSnapshot = {
      prevRoute,
      navDir: dirHint || resolveNavDirection(prevRoute, state.route),
      html: root.innerHTML,
      scrollTop: scroll ? (scroll.scrollTop || 0) : 0,
      padTop: scroll ? getComputedStyle(scroll).paddingTop : '0px',
    };
  }

  function go(route, param = null, replace = false, dirHint = null) {
    if (typeof stopCremaSpeech === 'function') stopCremaSpeech();
    if (!ALL_ROUTES.includes(route)) route = 'home';
    if (typeof saveCurrentRouteScroll === 'function') saveCurrentRouteScroll();
    const prevRoute = state.route;
    const navDir = resolveNavDirection(prevRoute, route, dirHint);
    state._navDir = navDir;
    const hash = param ? `#${route}/${param}` : `#${route}`;
    if (typeof closeBottomSheet === 'function' && state.bottomSheet) closeBottomSheet(true);
    closeModal(true, true, true, true);
    state.drawer = false;
    state.popover = false;
    state.searchOpen = false;
    state.profileMenuOpen = false;
    if (!replace && state.route) {
      NAV_HISTORY.push({ route: state.route, param: state.routeParam });
      if (NAV_HISTORY.length > 50) NAV_HISTORY.shift();
    }
    if (location.hash === hash) {
      if (prevRoute !== route) captureLeavingRouteSnapshot(prevRoute, navDir);
      state.route = route;
      state.routeParam = param;
      renderShell();
    } else {
      if (replace) {
        location.replace(hash);
      } else {
        location.hash = hash;
      }
    }
  }

  function goBack(fallback = null) {
    if (typeof closeBottomSheet === 'function' && state.bottomSheet) { closeBottomSheet(); return; }
    closeModal(true);
    state._restoreScrollOnRender = true;
    if (NAV_HISTORY.length > 0) {
      const prev = NAV_HISTORY.pop();
      if (prev && prev.route) {
        go(prev.route, prev.param, true, 'back');
        return;
      }
    }
    const defFallback = fallback || ROUTE_PARENTS[state.route] || 'home';
    go(defFallback, null, true, 'back');
  }

  /* === SETTINGS MODULE === */
  const PREFS_DEFAULTS = {
    theme: 'light', // 'light' | 'dark' | 'system'
    lang: 'vi', // 'vi' | 'en'
    concept: 'espresso', // 'espresso' | 'herbal'
    fontScale: 2, // fixed large text default
    density: 'compact', // fixed compact density default
    motion: 'full', // full motion default
    deviceMode: 'auto', // 'auto' | 'desktop' | 'phone'
    navStyle: 'top', // 'top' (Scroll-Morphing Pill Header)
    sound: {
      enabled: false,
      volume: 0.6,
      events: { notify:true, success:true, reveal:true }
    },
    notify: {
      tickets: true,
      recruitment: true,
      recognition: true,
      birthday: true,
      news: true
    }
  };

function renderPage(keepScroll=false) {
    const u = currentUser();
    if (!u && !['settings','privacy','forgot'].includes(state.route)) return;
    const root = $('#page'); if (!root) return;
    const scroll = $('#content-scroll');
    const savedPos = (state._restoreScrollOnRender && typeof ROUTE_SCROLL_POS !== 'undefined')
      ? (ROUTE_SCROLL_POS.get(currentScrollKey()) || 0)
      : 0;
    state._restoreScrollOnRender = false;
    const top = keepScroll ? (scroll ? scroll.scrollTop : 0) : savedPos;
    if (document.body) document.body.dataset.route = state.route;
    if (scroll) scroll.dataset.route = state.route;
    root.dataset.route = state.route;
    if (scroll) {
      let scrollTicking = false;
      let lastScrollY = top;
      scroll.onscroll = () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
          scrollTicking = false;
          const curY = scroll.scrollTop;
          const condensed = curY > 36;
          if (state.headerCondensed !== condensed) {
            state.headerCondensed = condensed;
            const navEl = $('#topnav');
            if (navEl) navEl.classList.toggle('is-condensed', condensed);
          }
          const mTop = $('#m-topbar');
          if (mTop && mTop.classList.contains('m-topbar')) {
            if (curY > 72 && curY > lastScrollY + 6) mTop.classList.add('is-hidden');
            else if (curY < lastScrollY - 4 || curY <= 36) mTop.classList.remove('is-hidden');
          }
          lastScrollY = curY;
          const topBtn = $('#scroll-top-btn');
          if (topBtn) {
            const showTop = curY > 180;
            topBtn.hidden = !showTop;
            topBtn.classList.toggle('is-visible', showTop);
          }
        });
      };
    }
    const renderers = {
      home: renderHome,
      tickets: renderTickets,
      hr: renderHR,
      recruitment: renderRecruitment,
      chatbot: renderCrema,
      news: renderNews,
      birthday: renderBirthday,
      recognition: renderRecognition,
      'ticket-new': renderTicketFormPage,
      'job-new': renderJobFormPage,
      'job-detail': renderJobDetailPage,
      'application-new': renderApplicationFormPage,
      'talent-pool-new': renderTalentPoolFormPage,
      'news-compose': renderNewsComposePage,
      'card-new': renderCardFormPage,
      'birthday-new': renderBirthdayWishPage,
      'provision-new': renderProvisionPage,
      'recognition-report': renderRecognitionReportPage,
      ticket: renderTicketDetailPage,
      'ticket-lookup': renderTicketLookupPage,
      scan: renderScannerPage,
      'sla-report': renderSlaReportPage,
      application: renderApplicationDetailPage,
      'news-article': renderNewsDetailPage,
      doc: renderDocDetailPage,
      library: renderLibraryPage,
      'crema-admin': renderCremaAdminPage,
      privacy: renderPrivacyPage,
      forgot: renderForgotPage,
      account: renderAccountPage,
      password: renderPasswordPage,
      wish: renderWishDetailPage,
      more: renderMorePage,
      settings: renderSettingsPage,
      'birthday-secret': renderBirthdaySecretPage,
      'plant-telemetry': renderPlantTelemetryPage
    };
    const prevRoute = state.lastRenderedRoute;
    const snap = state._leavingRouteSnapshot;
    state._leavingRouteSnapshot = null;
    const routeChanged = !keepScroll && prevRoute !== state.route;
    state.lastRenderedRoute = state.route;
    if (window._routeGhostTimer) { clearTimeout(window._routeGhostTimer); window._routeGhostTimer = null; }
    $$('.route-exit-ghost').forEach(el => el.remove());

    const workspace = $('.workspace');
    const liveHtml = root.innerHTML.trim();
    const prevHtml = liveHtml ? root.innerHTML : (snap ? snap.html : '');
    const prevScrollTop = liveHtml ? (scroll ? (scroll.scrollTop || 0) : 0) : (snap ? snap.scrollTop : 0);
    const prevPadTop = liveHtml ? (scroll ? getComputedStyle(scroll).paddingTop : '0px') : (snap ? snap.padTop : '0px');
    const ghostPrevRoute = snap?.prevRoute || prevRoute;
    const navDir = state._navDir || snap?.navDir || (routeChanged ? resolveNavDirection(prevRoute, state.route) : 'fade');
    state._navDir = null;
    const shouldAnimateRoute = routeChanged && !!prevRoute && !isReducedMotion() && prevHtml.trim().length > 0;

    if (shouldAnimateRoute && workspace && scroll) {
      const ghost = document.createElement('div');
      ghost.className = `route-exit-ghost dir-${navDir}`;
      ghost.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('div');
      inner.className = 'route-exit-inner';
      inner.style.paddingTop = prevPadTop;
      const clonePage = document.createElement('div');
      clonePage.className = root.className.replace(/\b(entering|dir-\S+)\b/g, '').trim() || 'page';
      if (ghostPrevRoute) clonePage.dataset.route = ghostPrevRoute;
      clonePage.innerHTML = prevHtml;
      clonePage.style.transform = prevScrollTop ? `translateY(-${prevScrollTop}px)` : '';
      inner.appendChild(clonePage);
      ghost.appendChild(inner);
      workspace.appendChild(ghost);
      requestAnimationFrame(() => requestAnimationFrame(() => ghost.classList.add('is-leaving')));
      window._routeGhostTimer = setTimeout(() => {
        window._routeGhostTimer = null;
        $$('.route-exit-ghost').forEach(el => el.remove());
        root.classList.remove('entering', 'dir-next', 'dir-prev', 'dir-forward', 'dir-back', 'dir-fade');
      }, 300);
    }

    root.classList.remove('entering', 'dir-next', 'dir-prev', 'dir-forward', 'dir-back', 'dir-fade');
    const fn = renderers[state.route] || renderHome;
    root.innerHTML = fn(state.routeParam);
    if (routeChanged) {
      void root.offsetWidth;
      root.classList.add('entering', `dir-${navDir}`);
      if (!shouldAnimateRoute) {
        window._routeGhostTimer = setTimeout(() => {
          window._routeGhostTimer = null;
          root.classList.remove('entering', 'dir-next', 'dir-prev', 'dir-forward', 'dir-back', 'dir-fade');
        }, 300);
      }
    }
    scroll.scrollTop = top;
    if (top > 0 && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        const scNow = $('#content-scroll');
        if (scNow) scNow.scrollTop = top;
      });
    }
    const topBtnInit = $('#scroll-top-btn');
    if (topBtnInit) {
      const showTopInit = scroll.scrollTop > 180;
      topBtnInit.hidden = !showTopInit;
      topBtnInit.classList.toggle('is-visible', showTopInit);
    }
    if (!keepScroll) {
      state.headerCondensed = false;
      $('#topnav')?.classList.remove('is-condensed');
    }
    $$('.thank-card.frosted .frost-content',root).forEach(el=>el.inert=true);
    if(state.route==='chatbot'){
      scrollChat();
      if (typeof scheduleCremaIdleHints === 'function') scheduleCremaIdleHints(2400);
    } else if (typeof cancelCremaIdleHints === 'function') {
      cancelCremaIdleHints();
    }
    if(state.route==='ticket-new')renderTicketFiles();
    if(state.route==='card-new'||state.route==='birthday-new'||state.route==='birthday-secret'){
      if(cardDesignState.mode==='paint'||cardDesignState.mode==='freestyle'||cardDesignState.mode==='manual'){
        initPaintStudio('paint-overlay', 'paint-canvas');
      }
    }
  }
