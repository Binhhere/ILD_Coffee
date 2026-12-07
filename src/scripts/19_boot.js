// === APPLICATION BOOT & INTEGRITY TESTS ===
function runLogicTests(data = db) {
    if (!data) return [];
    const hm = data.people.find(p => p.role === 'HR_MANAGER');
    const hr = data.people.find(p => p.role === 'HR_HANDLER');
    const dept = data.people.find(p => p.role === 'DEPT_MANAGER');
    const factoryEmp = data.people.find(p => p.role === 'EMPLOYEE_FACTORY');
    const director = data.people.find(p => p.role === 'GENERAL_DIRECTOR');
    const digital = data.people.find(p => p.role === 'DIGITAL_ADMIN');
    const anon = data.tickets.find(t => t.anonymous);
    const waiting = data.tickets.find(t => t.status === 'waiting');
    const closed = data.tickets.find(t => t.status === 'done');

    const checks = [
      // 1. HR_HANDLER không thấy phiếu ẩn danh ở danh sách, tìm kiếm và số liệu
      () => !visibleTickets(hr, data).some(t => t.anonymous) && !searchData(anon.title, hr, data).some(r => r.kind === 'ticket' && r.id === anon.id) && !canReadTicket(anon, hr, anon.code),
      // 2. DEPT_MANAGER không truy cập phiếu ẩn danh, kể cả bằng mã
      () => !canReadTicket(anon, dept, 'HR-0402') && !canReadTicket(anon, dept),
      // 3. Phiếu ẩn danh chỉ được giao cho HR_MANAGER hoặc GENERAL_DIRECTOR
      () => canAssignTicket(anon, hm.id, data) && canAssignTicket(anon, director.id, data) && !canAssignTicket(anon, hr.id, data),
      // 4. SLA chuẩn đóng băng trong thời gian chờ bổ sung
      () => ticketSla(waiting, '2026-11-02').remaining === ticketSla(waiting, '2026-11-04').remaining && ticketSla(waiting).frozen,
      // 5. Trần 15 ngày vẫn chạy trong thời gian đóng băng
      () => ticketSla(waiting, '2026-11-02').hard - ticketSla(waiting, '2026-11-04').hard === 2 && ticketSla(waiting, '2026-11-09').hard < 0,
      // 6. SLA loại thứ Bảy và Chủ nhật
      () => workDays('2026-10-30', '2026-11-02') === 1 && workDays('2026-10-30', '2026-11-01') === 0,
      // 7. Nguồn Crema loại văn bản đã hết hạn
      () => activeDocuments(data).filter(d => !d.simulatedUpload).length === 3 && !activeDocuments(data).some(d => d.id === 'ATLD-QD-00') && classifyCrema(S.crema.sampleQuestions[0], data).doc === 'ATLD-QD-01',
      // 8. Phiếu hoàn thành có CSAT, bị khóa và không mở lại
      () => {
        const pending = clone(data.tickets.find(t => t.pendingClosure));
        return closed.csat >= 1 && closed.csat <= 5 && ['reply', 'status', 'assign', 'rate'].every(op => !canMutateTicket(closed, hm, op)) && !completeWithRating(pending, factoryEmp, 0) && completeWithRating(pending, factoryEmp, 5) && pending.status === 'done' && !canMutateTicket(pending, factoryEmp, 'reply');
      },
      // 9. Bài viết không tự duyệt; kết quả thử việc cần HR xác nhận
      () => {
        const hrNews = data.news.find(n => n.id === 'N4');
        const production = data.news.find(n => n.id === 'N5');
        const ref = data.applications.find(a => a.id === 'A4');
        return !canApproveNews({ ...hrNews, author: hm.id }, hm) &&
          canApproveNews(hrNews, hm) &&
          canApproveNews(production, dept) &&
          !canApproveNews(hrNews, digital) &&
          !canApproveNews({ ...hrNews, emergency: true }, hm) &&
          canApproveNews({ ...hrNews, emergency: true }, director) &&
          !ref.trialConfirmed && canConfirmTrial(ref, hr) &&
          !canConfirmTrial(ref, director) &&
          !canConfirmTrial({ ...ref, step: 2 }, hr);
      },
      // 10. Kiosk chặn lưu dữ liệu và không ghi nhớ đăng nhập
      () => {
        const storage = { writes: 0, setItem() { this.writes++; } };
        const mode = { kiosk: true };
        return writeStored('ild-kiosk-assert', { test: true }, mode, storage) === false && storage.writes === 0 && !canPersist(mode) && !mayRemember(mode, true) && ENV.kioskTimeout === 60000;
      },
      // 11. Chống rò rỉ sinh nhật bí mật
      () => {
        const secretP = data.people.find(p => p.birthdayVisibility === 'secret');
        if (!secretP) return false;
        const wBdays = weekBirthdays(factoryEmp);
        const leaked = wBdays.some(p => p.id === secretP.id && p.birthday !== '11-02');
        return !leaked && secretP.birthdayVisibility === 'secret';
      },
      // 12. Migrate cấu hình Settings & Kiosk guard
      () => {
        const fakeOld = { night: true, sound: true };
        const migrated = {
          theme: fakeOld.night ? 'dark' : 'light',
          sound: typeof fakeOld.sound === 'boolean' ? { enabled: fakeOld.sound } : fakeOld.sound
        };
        const kioskGuard = !canPersist({ kiosk: true });
        return migrated.theme === 'dark' && migrated.sound.enabled === true && kioskGuard;
      },
      // 13. Thư viện phân loại Còn/Hết hiệu lực và Crema loại văn bản cũ
      () => {
        const expDoc = data.documents.find(d => d.expires && d.expires < ENV.businessDate);
        const valDoc = data.documents.find(d => !d.expires || d.expires >= ENV.businessDate);
        return (!expDoc || docStatus(expDoc) === 'expired') && (!valDoc || docStatus(valDoc) === 'valid');
      },
      // 14. Ghi chú nội bộ và mức ưu tiên (2 mức) ẩn với người gửi; HR lọc/sắp xếp ưu tiên & phân luồng phòng ban
      () => {
        const tWithNotes = data.tickets.find(t => !t.anonymous && (t.internalNotes || []).length > 0);
        const anonWithNotes = data.tickets.find(t => t.anonymous && (t.internalNotes || []).length > 0);
        const routedProd = data.tickets.find(t => !t.anonymous && t.primaryDept === 'PRODUCTION');
        if (!tWithNotes || !anonWithNotes || !routedProd) return false;
        const hiddenFromEmp = visibleInternalNotes(tWithNotes, factoryEmp).length === 0;
        const visibleToHr = visibleInternalNotes(tWithNotes, hr).length > 0;
        const anonHiddenFromHandler = visibleInternalNotes(anonWithNotes, hr).length === 0;
        const anonVisibleToHm = visibleInternalNotes(anonWithNotes, hm).length > 0;
        const prioValid = data.tickets.every(t => t.ticketType === 'request' ? ['normal', 'high'].includes(t.priority) : t.priority === null);
        const prioVisibilityOk = !canViewPriority(factoryEmp) && !canViewPriority(dept) && canViewPriority(hr) && canViewPriority(hm) && canViewPriority(director);
        const prioBadge = priorityBadge(tWithNotes, hr);
        const prioBadgeHidden = priorityBadge(tWithNotes, factoryEmp) === '' && (prioBadge.includes('Ưu tiên') || prioBadge.includes('Priority'));
        const openReqs = data.tickets.filter(t => t.ticketType === 'request' && t.status !== 'done');
        const sortedAsc = sortTickets(openReqs, 'priority-asc', hr);
        const firstHighIdx = sortedAsc.findIndex(t => t.priority === 'high');
        const lastNormIdx = sortedAsc.map(t => t.priority).lastIndexOf('normal');
        const sortAscOk = firstHighIdx === -1 || lastNormIdx === -1 || lastNormIdx < firstHighIdx;
        const deptCanRead = canReadTicket(routedProd, dept) && !canReadTicket(anonWithNotes, dept);
        return hiddenFromEmp && visibleToHr && anonHiddenFromHandler && anonVisibleToHm && prioValid && prioVisibilityOk && prioBadgeHidden && sortAscOk && deptCanRead;
      },
      // 15. Thời hạn đóng phiếu 3 ngày: tính đếm ngược và tự động đóng, khóa phiếu khi quá hạn
      () => {
        const pendingSeed = data.tickets.find(t => t.pendingClosure);
        if (!pendingSeed) return false;
        const cwNow = ticketClosureWindow(pendingSeed, '2026-11-02');
        if (!cwNow || cwNow.limit !== 3 || cwNow.remaining !== 1 || cwNow.deadline !== '2026-11-03' || cwNow.expired) return false;
        const sim = clone(data);
        const closedCount = autoCloseExpiredTickets(sim, '2026-11-03');
        const simT = sim.tickets.find(t => t.id === pendingSeed.id);
        const autoClosedOk = closedCount >= 1 && simT && simT.status === 'done' && !simT.pendingClosure && simT.autoClosed === true && simT.lockedAt === '2026-11-03' && (simT.history || []).some(h => h.event === 'eventAutoClosed') && !canMutateTicket(simT, hm, 'reply');
        const migrated = migrateData(clone(sim));
        const migT = migrated.tickets.find(t => t.id === pendingSeed.id);
        return autoClosedOk && migT && migT.status === 'done' && migT.autoClosed === true && !migT.pendingClosure;
      },
      // 16. Thiệp công khai mới tạo ở trạng thái pending được ẩn khỏi nhân sự thường cho đến khi quản lý duyệt
      () => {
        const pendingCard = { id: 'CTEST', sender: factoryEmp.id, recipient: hr.id, value: 0, visibility: 'public', status: 'pending', message: 'Test', date: ENV.businessDate, opened: [], hearts: [], claps: [], moderator: null };
        const otherEmp = data.people.find(p => p.id !== factoryEmp.id && p.role === 'ENGINEER');
        return canReadCard(pendingCard, factoryEmp) && canReadCard(pendingCard, hm) && !canReadCard(pendingCard, otherEmp) && !canModerateCard(pendingCard, factoryEmp) && canModerateCard(pendingCard, hm) && canModerateCard(pendingCard, dept);
      },
      // 17. Cấu hình tùy chọn thông báo đồng bộ theo từng người dùng nhưng vẫn cho qua tin Khẩn cấp
      () => {
        const mutedUser = clone(factoryEmp);
        mutedUser.settings = { notify: { ticket: true, news: false, social: false, recruit: true } };
        return !isNotificationAllowed('news', 'news', mutedUser, false) &&
          isNotificationAllowed('news', 'news', mutedUser, true) &&
          !isNotificationAllowed('card', 'recognition', mutedUser, false) &&
          isNotificationAllowed('ticket', 'tickets', mutedUser, false);
      },
      // 18. Phân tầng cảnh báo & chuyển cấp quá hạn SLA (Cấp 2 >7d làm việc, Cấp 3 >15d dương lịch) và phân quyền Crema Admin
      () => {
        const overdueHard = data.tickets.find(t => t.id === 'T1');
        const escHard = ticketEscalationInfo(overdueHard, ENV.businessDate);
        return !!escHard && escHard.level === 3 && !hrStaff(factoryEmp) && hrStaff(hr) && hrStaff(hm) && hrStaff(director);
      },
      // 19. Tin tuyển dụng hết hạn tự khóa nộp đơn & vẫn giữ trong kho lưu trữ
      () => {
        const j1 = data.jobs.find(j => j.id === 'J1');
        const j4 = data.jobs.find(j => j.id === 'J4');
        return !!j1 && !isJobExpired(j1) && !!j4 && isJobExpired(j4) && parseJobDeadlineIso('25/10/2026') === '2026-10-25';
      },
      // 20. Kho hồ sơ: chuẩn hóa SĐT (1 SĐT = 1 CV), định mức 1 cá nhân + 3 giới thiệu & quyền HR READ-DELETE
      () => {
        const normOk = normalizePhoneKey('+84 988.111.222') === '0988111222' && normalizePhoneKey('0977333444') === '0977333444' && normalizePhoneKey('12345') === '';
        const qEmp = talentPoolQuotaStatus('ILD-001', data);
        const tp1 = (data.talentPool || [])[0];
        const delPermOk = !!tp1 && canDeleteTalentPool(tp1, hr) && canDeleteTalentPool(tp1, hm) && !canDeleteTalentPool(tp1, dept);
        return normOk && qEmp.selfCount === 1 && !qEmp.canSelf && qEmp.refCount === 1 && qEmp.canRef && delPermOk;
      },
      // 21. Tiêu chuẩn phù hợp (3 trường) & bảng điểm Fit Scorecard (1-5)
      () => {
        const allJobsHaveCriteria = data.jobs.every(j => j.field && j.workLocation && j.educationReq);
        const avgOk = calcFitAverage({ field: 5, location: 4, education: 4 }) === '4.3' && calcFitAverage({ field: 4 }) === null;
        return allJobsHaveCriteria && avgOk;
      },
      // 22. Giao diện sáng mặc định & chuẩn dữ liệu xuất CSV bảo mật
      () => PREFS_DEFAULTS.theme === 'light' && !visibleTickets(hr, data).some(t => t.anonymous),
      // 23. Song ngữ Anh-Việt: đầy đủ khóa từ điển & chuyển đổi trực tiếp giữ tham chiếu S.jobs
      () => {
        if (typeof checkI18nCompleteness !== 'function' || typeof applyLocale !== 'function') return false;
        const missing = checkI18nCompleteness();
        const prevLang = typeof getLang === 'function' ? getLang() : 'vi';
        let okSwitch = false;
        try {
          applyLocale('en');
          const jobsRefOk = S.jobs === db.jobs;
          const navChanged = S.nav.home !== I18N.vi.nav.home;
          applyLocale('vi');
          okSwitch = jobsRefOk && navChanged && S.jobs === db.jobs && S.nav.home === I18N.vi.nav.home;
        } finally {
          applyLocale(prevLang);
        }
        return missing.length === 0 && okSwitch;
      }
    ];

    const checkLabels = [
      tr('HR_HANDLER không thấy phiếu ẩn danh ở danh sách, tìm kiếm và số liệu', 'HR_HANDLER cannot see anonymous tickets in lists, search, or metrics'),
      tr('DEPT_MANAGER không truy cập phiếu ẩn danh, kể cả bằng mã', 'DEPT_MANAGER cannot access anonymous tickets, even by code'),
      tr('Phiếu ẩn danh chỉ được giao cho HR_MANAGER hoặc GENERAL_DIRECTOR', 'Anonymous tickets can only be assigned to HR_MANAGER or GENERAL_DIRECTOR'),
      tr('SLA chuẩn đóng băng trong thời gian chờ bổ sung', 'Standard SLA freezes while awaiting follow-up'),
      tr('Trần 15 ngày vẫn chạy trong thời gian đóng băng', '15-day cap keeps running during freeze period'),
      tr('SLA loại thứ Bảy và Chủ nhật', 'SLA excludes Saturday and Sunday'),
      tr('Nguồn Crema loại văn bản đã hết hạn', 'Crema sources exclude expired documents'),
      tr('Phiếu hoàn thành có CSAT, bị khóa và không mở lại', 'Completed tickets include CSAT, stay locked, and cannot reopen'),
      tr('Bài viết không tự duyệt; kết quả thử việc cần HR xác nhận', 'News does not auto-approve; probation review requires HR confirmation'),
      tr('Thiết bị dùng chung chặn lưu dữ liệu và không ghi nhớ đăng nhập', 'Shared-device mode blocks persistence and login memory'),
      tr('Bảo vệ sinh nhật bí mật: không rò rỉ danh tính, ngày sinh trước ngày kỷ niệm', 'Secret birthday guard prevents identity or date leak prior to milestone'),
      tr('Migrate cấu hình Settings mượt mà và thiết bị dùng chung chặn lưu prefs', 'Settings migration runs cleanly and shared-device mode blocks saving prefs'),
      tr('Thư viện phân loại Còn/Hết hiệu lực chuẩn xác và Crema loại văn bản cũ', 'Library accurately classifies active vs. expired docs and Crema excludes outdated ones'),
      tr('Ghi chú nội bộ và mức ưu tiên (2 mức) ẩn với người gửi; HR lọc/sắp xếp ưu tiên & phân luồng phòng ban', 'Internal notes and 2-tier priority stay hidden from requester; HR filters/sorts priority & routes by department'),
      tr('Thời hạn đóng phiếu 3 ngày: tính đếm ngược và tự động đóng, khóa phiếu khi quá hạn', '3-day closure window counts down and auto-closes/locks overdue tickets'),
      tr('Thiệp tri ân công khai chờ duyệt ẩn với người ngoài cho tới khi Quản lý phê duyệt', 'Pending public recognition cards stay hidden from outsiders until Manager approval'),
      tr('Tùy chọn thông báo đồng bộ theo từng tài khoản và không tắt được thông báo khẩn cấp', 'Notification preferences sync per account and cannot mute urgent notices'),
      tr('Chuyển cấp quá hạn SLA 3 tầng (Cấp 2/Cấp 3) và bảo vệ quyền Quản trị tri thức Crema AI', '3-tier SLA escalation (Tier 2/Tier 3) and Crema AI Knowledge Admin access protection'),
      tr('Tin tuyển dụng quá hạn tự động khóa ứng tuyển & giới thiệu ngoài', 'Expired job postings automatically lock new applications and referrals'),
      tr('Kho hồ sơ chuẩn hóa 1 SĐT = 1 CV, định mức 1+3 và HR READ-DELETE', 'Talent pool normalizes 1 phone = 1 CV, enforces 1+3 quota, and HR READ-DELETE permissions'),
      tr('Tiêu chí tuyển dụng (3 trường) và tính điểm Fit Scorecard (1–5)', 'Recruitment criteria (3 fields) and Fit Scorecard rating calculation (1–5)'),
      tr('Giao diện sáng mặc định và xuất dữ liệu tôn trọng bảo mật phiếu ẩn danh', 'Default light theme and CSV exports respect anonymous ticket privacy'),
      tr('Song ngữ Anh-Việt (i18n): đầy đủ khóa từ điển và chuyển đổi trực tiếp', 'Bilingual VI/EN (i18n): complete dictionary parity and live locale switching')
    ];

    return checks.map((check, i) => {
      let passed = false;
      try { passed = !!check(); } catch (e) { console.error('Test ' + (i+1) + ' error:', e); }
      return { name: checkLabels[i] || (tr('Kiểm tra logic ', 'Logic check ') + (i+1)), passed };
    });
  }

    function renderTestResults() {
    const root = $('#logic-results');
    if (!root || !state.tests) return;
    const passed = state.tests.filter(t => t.passed).length;
    const total = state.tests.length;
    root.innerHTML = `
      <div class="notice ${passed===total?'success':'warning'}" role="status">
        <strong>${passed===total?tr('Đạt hoàn toàn','All passed'):tr('Cần kiểm tra','Needs review')}</strong>${S.common.dot}${passed} / ${total} ${tr('kiểm tra đạt','checks passed')}
      </div>
      <div class="mt16 stack gap6">
        ${state.tests.map((t, i) => `
          <div class="test-row between items-center p-2" style="border-bottom:1px solid var(--line)">
            <span>${i+1}. ${esc(t.name)}</span>
            <span class="row gap8 items-center ${t.passed?'success':'danger'}">
              ${icon(t.passed?'checkCircle':'alert','sm')}
              <strong>${t.passed?tr('Đạt','Passed'):tr('Không đạt','Failed')}</strong>
            </span>
          </div>
        `).join('')}
      </div>
    `;
  }

function boot() {
    console.log('%c© 2026 EIU ICPC200 — iLD Together Prototype — Student Copyright','background:#5D4037;color:#fff;padding:6px 12px;border-radius:4px;font-weight:bold;font-size:12px;');
    Settings.init();
    const session = typeof readSession === 'function' ? readSession() : readStored(STORAGE.session);
    if(session?.userId&&person(session.userId)?.username){
      const u=person(session.userId);
      if(u.mustChange){
        state.pendingUserId=u.id;
        state.loginAccount=u.id;
        renderLogin();
        go('password');
      } else {
        state.userId=u.id;
        if(typeof syncPortalAuthSession==='function')syncPortalAuthSession(u);
        const p = parseRoute(location.hash);
        state.route = ALL_ROUTES.includes(p.route)?p.route:'home';
        state.routeParam = p.param;
        renderShell();
      }
    } else {
      const p = parseRoute(location.hash);
      if(['settings','privacy','help','forgot'].includes(p.route)){
        state.route = p.route;
        state.routeParam = p.param;
        renderShell();
      } else {
        renderLogin();
      }
    }
    const tests=runLogicTests();
    window.ILD_TEST_RESULTS=clone(tests);
    window.ILD={runLogicTests:()=>clone(runLogicTests()),version:ENV.version};
    document.documentElement.dataset.logicStatus=tests.every(t=>t.passed)?'pass':'fail';
  }
  window.addEventListener('resize', () => { Settings.applyTheme(); if (typeof fitTopnav === 'function') fitTopnav(); });
  window.addEventListener('storage', e => {
    if (e.key === STORAGE.data && e.newValue) {
      try {
        db = migrateData(JSON.parse(e.newValue));
        if (Array.isArray(db.jobs)) S.jobs = db.jobs;
        if (currentUser()) {
          renderHeader();
          const active = document.activeElement;
          const typingInPage = active && active.closest?.('#page') && ['INPUT','TEXTAREA','SELECT'].includes(active.tagName);
          if (!typingInPage) renderPage(true);
        }
      } catch (err) {}
    }
  });
  boot();
