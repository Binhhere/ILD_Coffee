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

  function go(route, param = null, replace = false) {
    if (typeof stopCremaSpeech === 'function') stopCremaSpeech();
    if (!ALL_ROUTES.includes(route)) route = 'home';
    const hash = param ? `#${route}/${param}` : `#${route}`;
    closeModal(true);
    state.drawer = false;
    state.popover = false;
    state.searchOpen = false;
    state.profileMenuOpen = false;
    if (!replace && state.route) {
      NAV_HISTORY.push({ route: state.route, param: state.routeParam });
      if (NAV_HISTORY.length > 50) NAV_HISTORY.shift();
    }
    if (location.hash === hash) {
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
    closeModal(true);
    if (NAV_HISTORY.length > 0) {
      const prev = NAV_HISTORY.pop();
      if (prev && prev.route) {
        go(prev.route, prev.param, true);
        return;
      }
    }
    const defFallback = fallback || ROUTE_PARENTS[state.route] || 'home';
    go(defFallback, null, true);
  }

  /* === SETTINGS MODULE === */
  const PREFS_DEFAULTS = {
    theme: 'system', // 'light' | 'dark' | 'system'
    concept: 'espresso', // 'espresso' | 'herbal'
    fontScale: 1, // 0: 15px, 1: 16px, 2: 18px
    density: 'comfortable', // 'comfortable' | 'compact'
    motion: 'auto', // 'auto' | 'reduce' | 'full'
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
    if (!u && !['settings','privacy','help','forgot'].includes(state.route)) return;
    const root = $('#page'); if (!root) return;
    const scroll = $('#content-scroll'), top = keepScroll ? scroll.scrollTop : 0;
    document.body.dataset.route = state.route;
    if (scroll) scroll.dataset.route = state.route;
    root.dataset.route = state.route;
    if (scroll) {
      let scrollTicking = false;
      scroll.onscroll = () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
          scrollTicking = false;
          const bar = $('#reading-bar');
          if (bar) {
            const max = scroll.scrollHeight - scroll.clientHeight;
            const pct = max > 0 ? Math.min(100, Math.round((scroll.scrollTop / max) * 100)) : 100;
            bar.style.width = pct + '%';
          }
          const condensed = scroll.scrollTop > 36;
          if (state.headerCondensed !== condensed) {
            state.headerCondensed = condensed;
            const navEl = $('#topnav');
            if (navEl) navEl.classList.toggle('is-condensed', condensed);
          }
          const topBtn = $('#scroll-top-btn');
          if (topBtn) {
            const showTop = scroll.scrollTop > 180;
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
      help: renderHelpPage,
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
    const routeChanged = !keepScroll && state.lastRenderedRoute !== state.route;
    state.lastRenderedRoute = state.route;
    root.classList.remove('entering');
    const fn = renderers[state.route] || renderHome;
    root.innerHTML = fn(state.routeParam);
    if (routeChanged) {
      void root.offsetWidth;
      root.classList.add('entering');
    }
    scroll.scrollTop = top;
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
    if(state.route==='chatbot')scrollChat();
    if(state.route==='ticket-new')renderTicketFiles();
    if(state.route==='card-new'||state.route==='birthday-new'||state.route==='birthday-secret'){
      if(cardDesignState.mode==='paint'||cardDesignState.mode==='freestyle'||cardDesignState.mode==='manual'){
        initPaintStudio('paint-overlay', 'paint-canvas');
      }
    }
  }
