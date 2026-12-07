// === INTERNAL NEWS & ANNOUNCEMENTS MODULE ===
function newsListForTab(tab) {return visibleNews().filter(n=>tab==='archive'?effectiveNewsState(n)==='archived':tab==='pending'?n.expires>=ENV.businessDate&&(n.status!=='published'||n.effective>ENV.businessDate):n.status==='published'&&n.effective<=ENV.businessDate&&n.expires>=ENV.businessDate).sort((a,b)=>(b.emergency?1:0)-(a.emergency?1:0)||b.published.localeCompare(a.published));}
  function warningStripe() {const id=uid('stripe');return `<svg class="warning-stripe" aria-hidden="true"><defs><pattern id="${id}" width="16" height="8" patternUnits="userSpaceOnUse"><path d="M-4 8 4 0m4 8 8-8m0 8 8-8" stroke="currentColor" stroke-width="3"/></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;}
      function getArticleKind(n) {
    if (n.kind) return n.kind;
    const cat = (n.category || '').toUpperCase();
    const kicker = (n.kicker || '').toUpperCase();
    const title = (n.title || '').toUpperCase();
    if (cat.includes('QUY ĐỊNH') || cat.includes('CHÍNH SÁCH') || cat.includes('TIÊU CHUẨN') || cat.includes('QUY CHẾ') || title.includes('LOTO') || title.includes('BẢO HIỂM')) {
      return 'rule';
    }
    if (cat.includes('CHỈ THỊ') || cat.includes('HÀNH ĐỘNG') || title.includes('DIỄN TẬP') || title.includes('KẾ HOẠCH') || title.includes('BẢO TRÌ') || n.emergency || n.urgent) {
      return 'action';
    }
    return 'news';
  }

  function renderNews() {
    const u = currentUser();
    const canCompose = newsWriter(u);
    const canReviewQueue = canCompose || newsApprover(u) || hasRole(u, 'DEPT_MANAGER');
    const view = ['active', 'pending', 'archive'].includes(state.newsView) ? state.newsView : 'active';
    const filterDept = state.newsDept || 'ALL'; // 'ALL', 'PRODUCTION', 'HSE', 'HR'
    const filterKind = state.newsKind || 'ALL'; // 'ALL', 'news', 'action', 'rule'

    const pendingItems = canReviewQueue ? (db.news || []).filter(n => (n.status === 'pending' || n.status === 'rejected') && canReadNews(n, u)) : [];
    const pendingApproveCount = pendingItems.filter(n => canApproveNews(n, u)).length;

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      const activeList = (db.news || []).filter(n =>
        n.status === 'published' && (!n.expires || n.expires >= ENV.businessDate) && canReadNews(n, u)
      );
      const archiveList = (db.news || []).filter(n =>
        n.status === 'published' && n.expires && n.expires < ENV.businessDate && canReadNews(n, u)
      );
      const emgItem = activeList.find(n => n.emergency);
      let mobileList = view === 'pending' ? pendingItems : (view === 'archive' ? archiveList : activeList.filter(n => !n.emergency));
      if (view === 'active' && filterKind !== 'ALL') {
        mobileList = mobileList.filter(n => (n.kind || 'news') === filterKind);
      }
      const newsQ = normalize(state.newsSearch || '');
      if (newsQ) {
        mobileList = mobileList.filter(n => normalize(n.title + ' ' + (n.body || []).join(' ') + ' ' + (n.category || '')).includes(newsQ));
      }

      const activeTabKey = view === 'pending' ? 'v_pending' : (view === 'archive' ? 'v_archive' : (filterKind === 'ALL' ? 'k_ALL' : 'k_' + filterKind));
      const chips = [
        { key: 'k_ALL', label: 'Tất cả', count: activeList.filter(n => !n.emergency).length },
        { key: 'k_news', label: 'Tin tức' },
        { key: 'k_action', label: 'Chỉ thị' },
        { key: 'k_rule', label: 'Quy chế' },
        { key: 'v_archive', label: 'Lưu trữ', count: archiveList.length },
        ...(canReviewQueue ? [{ key: 'v_pending', label: 'Chờ duyệt', count: pendingItems.length, tone: pendingApproveCount > 0 ? 'danger' : '' }] : [])
      ];
      const topActions = canCompose
        ? `<button type="button" class="m-icon-btn" data-action="compose-news" aria-label="Soạn bản tin">${icon('plus', 'sm')}</button>`
        : '';

      return `
        <div class="m-page">
          ${mTopbar({ title: 'Bản tin', actionsHtml: topActions })}
          ${emgItem && view === 'active' ? `
            <button type="button" class="m-emg-strip" data-action="open-news" data-id="${esc(emgItem.id)}">
              <span class="badge st-red nowrap">KHẨN</span>
              <span class="m-emg-title">${esc(emgItem.title)}</span>
            </button>
          ` : ''}
          <div class="m-chip-strip" role="tablist">
            ${chips.map(ch => {
              const active = ch.key === activeTabKey;
              const isViewChip = ch.key.startsWith('v_');
              const attr = isViewChip
                ? `data-action="set-news-view" data-view="${ch.key.slice(2)}"`
                : `data-action="m-news-kind" data-kind="${ch.key.slice(2)}"`;
              return `
                <button type="button" class="m-chip ${active ? 'is-active' : ''} ${ch.tone ? 'is-' + ch.tone : ''}" ${attr} aria-pressed="${active}">
                  <span>${esc(ch.label)}</span>
                  ${ch.count !== undefined ? `<span class="m-chip-count num">${ch.count}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
          <div class="m-pad" style="background:var(--surface);border-bottom:1px solid var(--line)">
            <div class="m-search-box" style="margin-bottom:0">
              <span class="m-search-ico">${icon('search', 'sm')}</span>
              <input id="news-search" type="search" inputmode="search" placeholder="${esc(S.news.searchPlaceholder)}" value="${esc(state.newsSearch || '')}" aria-label="Tìm bản tin nội bộ">
              ${state.newsSearch ? `<button type="button" class="m-icon-btn" data-action="clear-news-search" aria-label="Xóa tìm kiếm">${icon('close', 'xs')}</button>` : ''}
            </div>
          </div>
          <div class="m-pad stack gap12">
            ${mobileList.length ? mobileList.map(n => storyHTML(n)).join('') : mEmptyState({ iconName: 'news', title: 'Chưa có bản tin trong mục này' })}
          </div>
        </div>
      `;
    }

    let allNews = [];
    if (view === 'pending' && canReviewQueue) {
      allNews = pendingItems.slice();
    } else if (view === 'archive') {
      allNews = (db.news || []).filter(n => n.status === 'published' && n.expires && n.expires < ENV.businessDate);
    } else {
      allNews = (db.news || []).filter(n => n.status === 'published' && (!n.expires || n.expires >= ENV.businessDate));
    }

    if (filterDept !== 'ALL') {
      allNews = allNews.filter(n => n.dept === filterDept || n.audience === filterDept || n.dept === 'ALL');
    }

    if (filterKind !== 'ALL') {
      allNews = allNews.filter(n => (n.kind || getArticleKind(n)) === filterKind);
    }
    const newsQ = normalize(state.newsSearch || '');
    if (newsQ) {
      allNews = allNews.filter(n => normalize(n.title + ' ' + (n.body || []).join(' ') + ' ' + (n.category || '')).includes(newsQ));
    }

    // Find urgent announcement for emergency banner (only in active view)
    const urgent = (db.news || []).find(n => (n.emergency || n.urgent) && n.status === 'published' && (!n.expires || n.expires >= ENV.businessDate));

    const kindPills = [
      { key: 'ALL', label: 'Tất cả thể loại', icon: '' },
      { key: 'news', label: 'Tin tức & Sự kiện', icon: '📰' },
      { key: 'action', label: 'Chỉ thị & Hành động', icon: '⚡' },
      { key: 'rule', label: 'Quy chế & Chính sách', icon: '📋' }
    ];

    return `
      <div class="news-page-container">
        ${canCompose ? `<div class="news-top-actions mb16 row gap10 wrap" style="display:flex;justify-content:flex-end">${canReviewQueue ? `<button type="button" class="btn ${view === 'pending' ? 'primary' : 'ghost'}" data-action="set-news-view" data-view="${view === 'pending' ? 'active' : 'pending'}">${icon('shield','sm')} <span>Chờ duyệt / Cần chỉnh sửa</span> <span class="badge ${pendingApproveCount > 0 ? 'st-amber' : 'neutral'} num">${pendingItems.length}</span></button>` : ''}<button type="button" class="btn primary" data-action="compose-news">${icon('plus','sm')} Soạn bản tin</button></div>` : (canReviewQueue ? `<div class="news-top-actions mb16" style="display:flex;justify-content:flex-end"><button type="button" class="btn ${view === 'pending' ? 'primary' : 'ghost'}" data-action="set-news-view" data-view="${view === 'pending' ? 'active' : 'pending'}">${icon('shield','sm')} <span>Chờ duyệt / Cần chỉnh sửa</span> <span class="badge ${pendingApproveCount > 0 ? 'st-amber' : 'neutral'} num">${pendingItems.length}</span></button></div>` : '')}

        ${urgent && view === 'active' ? `
          <section class="emergency safety-stripe mb20" aria-label="Thông báo khẩn từ Ban Giám đốc">
            <span style="display:inline-flex;color:#DC2626">${icon('shield','lg')}</span>
            <div style="flex:1">
              <strong>THÔNG BÁO TỪ BAN GIÁM ĐỐC · ${esc(urgent.title)}</strong>
              <p>${esc(urgent.excerpt || urgent.summary || '')}</p>
            </div>
            <button type="button" class="text-link" data-action="open-news" data-id="${urgent.id}">
              Xem thông báo ${icon('arrow','sm')}
            </button>
          </section>
        ` : ''}

        <!-- Thanh công cụ: Lọc theo Thể loại văn bản (Category Pills) + Nút Văn bản hết hạn (Archive) -->
        <div class="toolbar between items-center wrap gap12 mb20" style="display:flex;align-items:center;justify-content:space-between">
          <div class="category-pills-row row gap8 wrap" style="display:flex;gap:8px;flex-wrap:wrap">
            ${kindPills.map(p => `
              <button type="button" class="category-pill-btn ${filterKind === p.key ? 'active' : ''}" data-action="news-filter-kind" data-kind="${p.key}">
                ${p.icon ? `<span>${p.icon}</span>` : ''}
                <span>${p.label}</span>
              </button>
            `).join('')}
          </div>
          <div class="row gap8 items-center wrap">
            <div class="news-search-wrap">
              <span class="search-icon-prefix">${icon('search', 'sm')}</span>
              <input id="news-search" type="search" placeholder="${esc(S.news.searchPlaceholder)}" value="${esc(state.newsSearch || '')}" aria-label="Tìm bản tin nội bộ">
              ${state.newsSearch ? `<button type="button" class="icon-btn sm" data-action="clear-news-search" aria-label="Xóa tìm kiếm">${icon('close', 'xs')}</button>` : ''}
            </div>
            ${view !== 'active' ? `<button type="button" class="btn small ghost" data-action="set-news-view" data-view="active">${icon('news','sm')} <span>Về bản tin hiện hành</span></button>` : ''}
            <button type="button" class="btn small text-link muted" data-action="toggle-news-archive" style="display:inline-flex;align-items:center;gap:6px;background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:7px 14px;font-size:12.5px;color:var(--muted);white-space:nowrap">
              ${icon(view === 'archive' ? 'news' : 'clock', 'sm')}
              <span>${view === 'archive' ? 'Đang xem Lưu trữ' : 'Văn bản hết hạn (Archive)'}</span>
            </button>
          </div>
        </div>

        ${view === 'pending' ? `
          <div class="panel panel-pad mb20" style="background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;padding:12px 18px;border-radius:6px;font-size:13px;display:flex;align-items:center;gap:10px">
            ${icon('shield','sm')}
            <span>Danh sách bản tin đang chờ cấp quản lý phê duyệt hoặc bị trả lại để tác giả chỉnh sửa. Tác giả không thể tự phê duyệt bài của chính mình.</span>
          </div>
        ` : ''}

        ${view === 'archive' ? `
          <div class="panel panel-pad mb20" style="background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;padding:12px 18px;border-radius:6px;font-size:13px;display:flex;align-items:center;gap:10px">
            ${icon('clock','sm')}
            <span>Các văn bản này chỉ để tham khảo lịch sử. Crema không sử dụng nội dung đã hết hiệu lực.</span>
          </div>
        ` : ''}

        ${allNews.length ? `
          <div class="news-page-grid">
            ${allNews.map(n => storyHTML(n)).join('')}
          </div>
        ` : `
          <div class="panel panel-pad text-center p-8" style="background:var(--surface);border-radius:8px;border:1px dashed var(--line);padding:40px 20px">
            <div style="font-size:32px;margin-bottom:8px">📭</div>
            <h4 style="color:var(--ink);margin:0 0 4px">${view === 'pending' ? 'Không có bản tin nào đang chờ duyệt' : 'Không tìm thấy bản tin phù hợp'}</h4>
            <p class="small muted" style="margin:0">${view === 'pending' ? 'Mọi bài viết đã được xử lý hoặc chưa có bản thảo mới gửi lên.' : 'Thử đổi khối phòng ban hoặc thể loại văn bản khác.'}</p>
          </div>
        `}
      </div>
    `;
  }

  function storyHTML(n) {
    const u = currentUser();
    const isRead = n.readBy && n.readBy.includes(u?.id);
    const expired = n.expires && n.expires < ENV.businessDate;
    const isPending = n.status === 'pending';
    const isRejected = n.status === 'rejected';
    const canYouApprove = isPending && canApproveNews(n, u);
    const imgUrl = n.image ? (photos[n.image] || photos.factory) : photos.factory;
    const deptLabel = n.dept === 'HR' ? 'Nhân sự' : (n.dept === 'HSE' ? 'An toàn' : (n.dept === 'PRODUCTION' ? 'Sản xuất' : 'iLD Coffee'));
    const pubDate = n.published ? n.published.split('-').slice(1).reverse().join('/') : '31/10';

    return `
      <article class="story ${expired ? 'expired' : ''}" data-action="open-news" data-id="${n.id}" tabindex="0" role="button" aria-label="${esc(n.title)}">
        <img class="story-image" src="${imgUrl}" alt="" loading="lazy" onerror="this.onerror=null;this.src='ild.png';">
        <div class="story-body">
          ${isPending ? `<span class="badge st-amber mb8">${icon('clock','xs')} ${canYouApprove ? 'CHỜ BẠN PHÊ DUYỆT' : 'CHỜ PHÊ DUYỆT'}</span>` : ''}
          ${isRejected ? `<span class="badge st-red mb8">${icon('alert','xs')} CẦN CHỈNH SỬA</span>` : ''}
          ${expired ? `<span class="story-expired-badge mb8">${icon('clock','sm')} ĐÃ HẾT HẠN</span>` : ''}
          <h3>${esc(n.title)}</h3>
          <p class="story-description">${esc(n.excerpt || n.summary || '')}</p>
          <div class="story-foot">
            <span>${pubDate} · ${deptLabel}</span>
            <span class="story-read-status ${isRead ? 'read' : 'unread'}">
              ${icon(isRead ? 'check' : 'clock', 'sm')}
              ${isPending ? 'Bản thảo' : isRejected ? 'Bị trả lại' : (isRead ? 'Đã đọc' : 'Chưa đọc')}
            </span>
          </div>
        </div>
      </article>
    `;
  }

  function openNewsArticle(id) {
    go('news-article', id);
  }

  function renderNewsComposePage(id) {
    const u = currentUser();
    if (!newsWriter(u)) {
      toast(S.common.denied, true);
      go('news');
      return '';
    }
    const old = id ? (db.news || []).find(n => n.id === id) : null;
    const isEdit = !!old;

    const availablePhotos = [
      { key: 'hero', label: 'iLD Coffee Toàn cảnh trụ sở chính' },
      { key: 'factory', label: 'Phân xưởng sấy thăng hoa Bến Cát' },
      { key: 'together', label: 'Tập thể kỹ sư và nhân viên iLD' },
      { key: 'harvest', label: 'Vùng nguyên liệu cà phê Robusta' },
      { key: 'tanks', label: 'Hệ thống bồn trích ly và tháp sấy' },
      { key: 'tanks2', label: 'Cụm thiết bị áp suất cao' },
      { key: 'beans', label: 'Hạt cà phê nhân xanh sàng chọn' },
      { key: 'machine', label: 'Dây chuyền đóng gói chân không' },
      { key: 'clean', label: 'Vệ sinh công nghiệp CIP tiêu chuẩn' },
      { key: 'lab', label: 'Phòng thí nghiệm QA/QC vi sinh' },
      { key: 'crew', label: 'Đội ngũ kỹ thuật vận hành' }
    ];

    const depts = [
      { key: 'ALL', label: 'Toàn nhà máy (Tất cả đơn vị)' },
      { key: 'PRODUCTION', label: 'Khối Sản xuất (Kỹ sư xưởng)' },
      { key: 'HSE', label: 'Khối An toàn (HSE)' },
      { key: 'HR', label: 'Khối Nhân sự (HR)' },
      { key: 'TECH', label: 'Khối Kỹ thuật & Bảo trì' },
      { key: 'QA', label: 'Khối Đảm bảo Chất lượng (QA/QC)' }
    ];

    const categories = [
      'Cuộc sống iLD',
      'Chính sách nhân sự',
      'Thông báo Sản xuất',
      'Thông báo an toàn',
      'Tiêu chuẩn chất lượng',
      'Môi trường & EHS',
      'Văn hóa doanh nghiệp'
    ];

    const body1Val = old?.body1 ? old.body1.join('\n\n') : (Array.isArray(old?.body) ? old.body.join('\n\n') : (old?.body || ''));
    const body2Val = old?.body2 ? old.body2.join('\n\n') : '';
    const tagsVal = old?.tags ? old.tags.join(', ') : '';

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({ title: isEdit ? 'Sửa bản tin' : 'Soạn bản tin', fallback: 'news' })}
          <div class="m-sub-body">
            ${old?.status === 'rejected' && old?.rejectReason ? `
              <div class="notice warning mb12">
                <strong>Cần sửa (${esc(personName(old.rejectedBy) || 'Quản lý')}):</strong> ${esc(old.rejectReason)}
              </div>
            ` : ''}
            <form id="compose-news-form" data-id="${isEdit ? old.id : ''}" class="stack gap14" novalidate>
              <div class="field">
                <label style="font-weight:700">Cấp độ thông báo</label>
                <div class="stack gap8">
                  <label class="check"><input type="radio" name="priority" value="normal" ${!old?.emergency ? 'checked' : ''}><span>Thông thường (Chuyên mục)</span></label>
                  <label class="check"><input type="radio" name="priority" value="emergency" ${old?.emergency ? 'checked' : ''}><span>Khẩn cấp (Ghim đầu trang)</span></label>
                </div>
              </div>
              <div class="field">
                <label for="news-kind">Loại hình văn bản *</label>
                <select id="news-kind" name="kind" required>
                  <option value="news" ${old?.kind === 'news' ? 'selected' : ''}>Tin tức &amp; Sự kiện</option>
                  <option value="action" ${old?.kind === 'action' ? 'selected' : ''}>Chỉ thị &amp; Hành động</option>
                  <option value="rule" ${old?.kind === 'rule' ? 'selected' : ''}>Quy chế &amp; Chính sách</option>
                </select>
              </div>
              <div class="field">
                <label for="news-category">Chuyên mục *</label>
                <select id="news-category" name="category" required>
                  ${categories.map(c => `<option value="${c}" ${old?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-dept">Đơn vị phê duyệt *</label>
                <select id="news-dept" name="dept" required>
                  ${depts.map(d => `<option value="${d.key}" ${old?.dept === d.key ? 'selected' : ''}>${d.label}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-title">Tiêu đề bản tin *</label>
                <input id="news-title" name="title" type="text" placeholder="Nhập tiêu đề rõ ràng..." value="${esc(old?.title || '')}" required minlength="6">
              </div>
              <div class="field">
                <label for="news-lead">Tóm tắt ngắn *</label>
                <textarea id="news-lead" name="lead" rows="2" placeholder="1–2 câu mở đầu..." required>${esc(old?.lead || old?.summary || '')}</textarea>
              </div>
              <div class="field">
                <label for="news-image">Ảnh bìa *</label>
                <select id="news-image" name="image" required>
                  ${availablePhotos.map(p => `<option value="${p.key}" ${old?.image === p.key ? 'selected' : ''}>${p.label}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-body1">Nội dung chính *</label>
                <textarea id="news-body1" name="body1" rows="5" placeholder="Nội dung chi tiết..." required>${esc(body1Val)}</textarea>
              </div>
              <details class="panel panel-pad">
                <summary class="small" style="font-weight:700;cursor:pointer">Tùy chọn thêm (Mã VB, Trích dẫn, Thời hạn)</summary>
                <div class="stack gap12 mt12">
                  <div class="field"><label for="news-docNo">Mã số văn bản</label><input id="news-docNo" name="docNo" type="text" value="${esc(old?.docNo || '')}"></div>
                  <div class="field"><label for="news-pull">Trích dẫn nổi bật</label><input id="news-pull" name="pull" type="text" value="${esc(old?.pull || old?.quote || '')}"></div>
                  <div class="field"><label for="news-effective">Hiệu lực từ</label><input id="news-effective" name="effective" type="date" value="${old?.effective || ENV.businessDate}" required></div>
                  <div class="field"><label for="news-expires">Hết hạn</label><input id="news-expires" name="expires" type="date" value="${old?.expires || '2026-12-31'}" required></div>
                  <div class="field"><label for="news-signedBy">Người ký duyệt</label><input id="news-signedBy" name="signedBy" type="text" value="${esc(old?.signedBy || '')}"></div>
                </div>
              </details>
            </form>
          </div>
          ${mStickyFooter(`
            <button type="button" class="btn ghost" data-action="back-to-news">Hủy</button>
            <button type="submit" form="compose-news-form" class="btn primary grow">${icon('send','sm')} ${isEdit ? 'Gửi duyệt lại' : 'Gửi phê duyệt'}</button>
          `)}
        </div>
      `;
    }
    return `
      <div class="news-article-page-wrap">
        <div class="row between items-center wrap gap12 mb20">
          <button type="button" class="btn ghost btn-sm" data-action="back-to-news">
            ← Hủy &amp; Quay lại Bản tin
          </button>
          <h2 style="font-size:20px;font-weight:700;color:var(--text);margin:0;flex:1 1 220px">
            ${isEdit ? 'Chỉnh sửa bản tin: ' + esc(old.title) : 'Soạn bản tin &amp; Thông tri mới'}
          </h2>
        </div>

        <div class="news-article-container">
          ${old?.status === 'rejected' && old?.rejectReason ? `
            <div class="notice warning mb20" style="background:#FEF2F2;border-color:#FCA5A5;color:#991B1B">
              <strong>Yêu cầu chỉnh sửa từ ${esc(personName(old.rejectedBy) || 'Quản lý')}:</strong> ${esc(old.rejectReason)}
            </div>
          ` : ''}
          <form id="compose-news-form" data-id="${isEdit ? old.id : ''}" class="stack gap18" novalidate>
            <!-- Priority selector -->
            <div class="field">
              <label style="font-weight:700;font-size:13.5px;color:var(--text)">Cấp độ thông báo</label>
              <div class="row gap16 mt6 wrap" style="padding:10px 14px;background:var(--soft);border-radius:8px">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:14px;font-weight:600">
                  <input type="radio" name="priority" value="normal" ${!old?.emergency ? 'checked' : ''}>
                  <span>Thông thường (Thẻ tin chuyên mục)</span>
                </label>
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:14px;font-weight:600;color:#991B1B">
                  <input type="radio" name="priority" value="emergency" ${old?.emergency ? 'checked' : ''}>
                  <span>Khẩn cấp (Chỉ Tổng Giám đốc ký duyệt · Ghim banner đầu trang)</span>
                </label>
              </div>
            </div>

            <!-- 3-col: Kind, Category & Dept -->
            <div class="grid col3 gap16 news-compose-col3">
              <div class="field">
                <label for="news-kind">Loại hình văn bản <span style="color:#DC2626">*</span></label>
                <select id="news-kind" name="kind" required>
                  <option value="news" ${old?.kind === 'news' ? 'selected' : ''}>📰 Tin tức & Sự kiện</option>
                  <option value="action" ${old?.kind === 'action' ? 'selected' : ''}>⚡ Chỉ thị & Hành động</option>
                  <option value="rule" ${old?.kind === 'rule' ? 'selected' : ''}>📋 Quy chế & Chính sách</option>
                </select>
              </div>
              <div class="field">
                <label for="news-category">Chuyên mục <span style="color:#DC2626">*</span></label>
                <select id="news-category" name="category" required>
                  ${categories.map(c => `<option value="${c}" ${old?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-dept">Đơn vị phụ trách phê duyệt <span style="color:#DC2626">*</span></label>
                <select id="news-dept" name="dept" required>
                  ${depts.map(d => `<option value="${d.key}" ${old?.dept === d.key ? 'selected' : ''}>${d.label}</option>`).join('')}
                </select>
              </div>
            </div>

            <!-- 2-col: docNo & kicker -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-docNo">Mã số văn bản (docNo / code)</label>
                <input id="news-docNo" name="docNo" type="text" placeholder="Ví dụ: TB-TGĐ-2026/118, TB-HSE-2026/89" value="${esc(old?.docNo || '')}">
              </div>
              <div class="field">
                <label for="news-kicker">Nhãn thể loại nhỏ (kicker)</label>
                <input id="news-kicker" name="kicker" type="text" placeholder="Ví dụ: THÔNG BÁO KHẨN · AN TOÀN HSE" value="${esc(old?.kicker || '')}">
              </div>
            </div>

            <!-- Title -->
            <div class="field">
              <label for="news-title">Tiêu đề bài viết <span style="color:#DC2626">*</span></label>
              <input id="news-title" name="title" type="text" placeholder="Nhập tiêu đề trang trọng, rõ ràng..." value="${esc(old?.title || '')}" required minlength="6">
            </div>

            <!-- Lead / Standfirst / Summary -->
            <div class="field">
              <label for="news-lead">Đoạn dẫn nhập / Tóm tắt (lead / standfirst) <span style="color:#DC2626">*</span></label>
              <textarea id="news-lead" name="lead" rows="2" placeholder="Tóm tắt cô đọng 1-2 câu mở đầu cho bài viết..." required>${esc(old?.lead || old?.summary || '')}</textarea>
            </div>

            <!-- Primary Image & Caption -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-image">Ảnh bìa chính (Hero Image) <span style="color:#DC2626">*</span></label>
                <select id="news-image" name="image" required>
                  ${availablePhotos.map(p => `<option value="${p.key}" ${old?.image === p.key ? 'selected' : ''}>${p.label} (${p.key})</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-caption">Chú thích ảnh bìa chính (caption)</label>
                <input id="news-caption" name="caption" type="text" placeholder="Ví dụ: Khu vực bồn sấy và đường ống cứu hỏa" value="${esc(old?.caption || '')}">
              </div>
            </div>

            <!-- Body 1 -->
            <div class="field">
              <label for="news-body1">Nội dung thân bài - Phần 1 (body1) <span style="color:#DC2626">*</span></label>
              <textarea id="news-body1" name="body1" rows="5" placeholder="Nội dung chính các đoạn đầu tiên (mỗi đoạn cách nhau bằng một dòng trống)..." required>${esc(body1Val)}</textarea>
            </div>

            <!-- Pullquote / Highlight Quote -->
            <div class="field">
              <label for="news-pull">Trích dẫn nổi bật (pull / quote)</label>
              <input id="news-pull" name="pull" type="text" placeholder="Câu nói nổi bật, slogan hoặc thông điệp nhấn mạnh..." value="${esc(old?.pull || old?.quote || '')}">
            </div>

            <!-- Secondary Image Checkbox & Fields -->
            <div class="panel panel-pad bg-soft" style="border:1px dashed var(--line);border-radius:8px;padding:16px">
              <label class="form-label" style="display:flex;align-items:center;gap:8px;cursor:pointer;color:var(--text)">
                <input type="checkbox" id="has-image2-toggle" name="hasImage2" ${old?.image2 ? 'checked' : ''} onchange="document.getElementById('image2-fields-wrap').style.display = this.checked ? 'grid' : 'none'">
                <span>Đính kèm ảnh minh họa thứ 2 trong bài viết (image2)</span>
              </label>

              <div id="image2-fields-wrap" class="grid col2 gap16 mt14" style="display:${old?.image2 ? 'grid' : 'none'}">
                <div class="field">
                  <label for="news-image2">Ảnh minh họa 2</label>
                  <select id="news-image2" name="image2">
                    ${availablePhotos.map(p => `<option value="${p.key}" ${old?.image2 === p.key ? 'selected' : ''}>${p.label} (${p.key})</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label for="news-caption2">Chú thích ảnh 2 (caption2)</label>
                  <input id="news-caption2" name="caption2" type="text" placeholder="Ví dụ: Đội an toàn kiểm tra thiết bị trước giờ diễn tập" value="${esc(old?.caption2 || '')}">
                </div>
              </div>
            </div>

            <!-- Body 2 -->
            <div class="field">
              <label for="news-body2">Nội dung thân bài - Phần 2 (body2 - sau ảnh minh họa 2)</label>
              <textarea id="news-body2" name="body2" rows="4" placeholder="Nội dung chi tiết tiếp theo, các điều khoản kỹ thuật, phân công nhiệm vụ...">${esc(body2Val)}</textarea>
            </div>

            <!-- Signed By & Role -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-signedBy">Người ký duyệt (signedBy)</label>
                <input id="news-signedBy" name="signedBy" type="text" placeholder="Ví dụ: Anh D, Anh A" value="${esc(old?.signedBy || '')}">
              </div>
              <div class="field">
                <label for="news-signedRole">Chức vụ thẩm quyền (signedRole)</label>
                <input id="news-signedRole" name="signedRole" type="text" placeholder="Ví dụ: Tổng Giám đốc, Trưởng phòng HSE" value="${esc(old?.signedRole || '')}">
              </div>
            </div>

            <!-- DocCode & Tags -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-docCode">Mã văn bản PDF đính kèm (docCode)</label>
                <input id="news-docCode" name="docCode" type="text" placeholder="Ví dụ: PCCC-2026-Dien-tap-Q4" value="${esc(old?.docCode || '')}">
              </div>
              <div class="field">
                <label for="news-tags">Thẻ hashtag (phân cách bằng dấu phẩy)</label>
                <input id="news-tags" name="tags" type="text" placeholder="#HSE, #PCCC, #AnToanLaoDong" value="${esc(tagsVal)}">
              </div>
            </div>

            <!-- Effective & Expiry dates -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-effective">Ngày bắt đầu hiệu lực <span style="color:#DC2626">*</span></label>
                <input id="news-effective" name="effective" type="date" value="${old?.effective || ENV.businessDate}" required>
              </div>
              <div class="field">
                <label for="news-expires">Ngày hết hạn hiệu lực <span style="color:#DC2626">*</span></label>
                <input id="news-expires" name="expires" type="date" value="${old?.expires || '2026-12-31'}" required>
              </div>
            </div>

            <!-- Submit row -->
            <div class="notice small" style="margin:0">
              Bài viết sau khi gửi sẽ chuyển sang hàng đợi <strong>Chờ phê duyệt</strong> (Trưởng phòng HR / Trưởng bộ phận hoặc Tổng Giám đốc) trước khi công bố toàn nhà máy.
            </div>
            <div class="row between items-center wrap gap12 pt16 mt8" style="border-top:1px solid var(--line)">
              <button type="button" class="btn ghost" data-action="back-to-news">Hủy bỏ</button>
              <div class="row gap12">
                <button type="submit" class="btn primary">
                  ${icon('send','sm')} ${isEdit ? 'Lưu & Gửi duyệt lại' : 'Gửi phê duyệt bài viết'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function openComposeNews(id = null) {
    go('news-compose', id);
  }

  function submitNews(form) {
    const u = currentUser();
    if (!newsWriter(u)) return toast(S.common.denied, true);
    const f = new FormData(form);
    const title = String(f.get('title') || '').trim();
    const lead = String(f.get('lead') || '').trim();
    const body1Text = String(f.get('body1') || '').trim();
    const body2Text = String(f.get('body2') || '').trim();
    const pull = String(f.get('pull') || '').trim();
    const kind = String(f.get('kind') || 'news').trim();
    const category = String(f.get('category') || 'Cuộc sống iLD').trim();
    const dept = String(f.get('dept') || 'ALL').trim();
    const docNo = String(f.get('docNo') || '').trim();
    const kicker = String(f.get('kicker') || category.toUpperCase()).trim();
    const tagsStr = String(f.get('tags') || '').trim();
    const imgChoice = String(f.get('image') || 'factory').trim();
    const caption = String(f.get('caption') || '').trim();
    const hasImage2 = !!f.get('hasImage2');
    const image2 = hasImage2 ? String(f.get('image2') || 'crew').trim() : null;
    const caption2 = hasImage2 ? String(f.get('caption2') || '').trim() : '';
    const signedBy = String(f.get('signedBy') || '').trim();
    const signedRole = String(f.get('signedRole') || '').trim();
    const docCode = String(f.get('docCode') || '').trim();
    const effective = String(f.get('effective') || ENV.businessDate).trim();
    const expiresInput = String(f.get('expires') || '').trim();
    const expires = expiresInput || '2026-12-31';
    const priority = String(f.get('priority') || 'normal');
    const isUrgent = priority === 'emergency';

    if (!title || !lead || !body1Text) return toast('Vui lòng điền đầy đủ các thông tin bắt buộc.', true);
    if (expires < effective) return toast('Ngày hết hạn hiệu lực phải lớn hơn hoặc bằng ngày bắt đầu hiệu lực.', true);

    const tags = tagsStr ? tagsStr.split(/[\s,]+/).filter(t => t.length > 0).map(t => t.startsWith('#') ? t : '#' + t) : [];
    const body1 = body1Text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    const body2 = body2Text ? body2Text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean) : [];
    const combinedBody = [...body1, ...body2];

    const isEdit = !!form.dataset.id;
    const old = isEdit ? (db.news || []).find(n => n.id === form.dataset.id) : null;
    const nextNum = Math.max(0, ...(db.news || []).map(x => Number(String(x.id).replace(/\D/g, '')) || 0)) + 1;
    const targetId = old ? old.id : ('N' + nextNum);

    const fields = {
      id: targetId,
      no: old?.no || String(nextNum).padStart(2, '0'),
      title,
      summary: lead,
      excerpt: lead,
      lead,
      body1,
      body2,
      body: combinedBody,
      pull,
      kind,
      category,
      dept,
      audience: dept,
      docNo: docNo || null,
      kicker: kicker || category,
      tags,
      image: imgChoice,
      caption,
      image2,
      caption2,
      signedBy: signedBy || (isUrgent ? 'Ban Giám đốc iLD Coffee' : null),
      signedRole: signedRole || (isUrgent ? 'Ban Giám đốc' : null),
      docCode: docCode || null,
      effective,
      expires,
      emergency: isUrgent,
      urgent: isUrgent,
      status: 'pending',
      published: old?.published || ENV.businessDate,
      author: old?.author || u.id,
      approver: null,
      approvedAt: null,
      rejectReason: null,
      rejectedAt: null,
      rejectedBy: null,
      readBy: old?.readBy || [u.id],
      reactionsMap: old?.reactionsMap || { heart: [], wow: [], smile: [], sad: [], coffee: [], clap: [] },
      reactions: old?.reactions || [[], [], [], []]
    };

    if (old) {
      Object.assign(old, fields);
    } else {
      if (!db.news) db.news = [];
      db.news.unshift(fields);
    }

    (db.people || []).filter(p => canApproveNews(fields, p)).forEach(p => {
      notify(p.id, `Bản tin mới chờ phê duyệt: "${title}"`, 'news-article', targetId, 'news', isUrgent);
    });

    persist();
    showBrew('Đang gửi bản tin vào hàng đợi phê duyệt', '1013 → 0,5 mbar');
    setTimeout(() => {
      hideBrew();
      toast('Đã gửi bản tin vào hàng đợi chờ cấp quản lý phê duyệt');
      go('news-article', targetId);
    }, 450);
  }

  function toggleArticleReaction(id, key) {
    const n = (db.news || []).find(item => item.id === id);
    const u = currentUser();
    if (!n || !u) return;

    if (!n.reactionsMap) {
      n.reactionsMap = { heart: [], wow: [], smile: [], sad: [], coffee: [], clap: [] };
    }
    if (!n.reactionsMap[key]) {
      n.reactionsMap[key] = [];
    }

    const idx = n.reactionsMap[key].indexOf(u.id);
    if (idx !== -1) {
      n.reactionsMap[key].splice(idx, 1);
    } else {
      n.reactionsMap[key].push(u.id);
    }

    persist();
    renderPage(true);
  }

  function toggleReadNews(id) {
    const n = (db.news || []).find(item => item.id === id);
    const u = currentUser();
    if (!n || !u) return;
    if (!n.readBy) n.readBy = [];
    const idx = n.readBy.indexOf(u.id);
    if (idx !== -1) {
      n.readBy.splice(idx, 1);
      toast('Đã hủy trạng thái xác nhận đọc.');
    } else {
      n.readBy.push(u.id);
      toast('Đã xác nhận đọc bản tin.');
    }
    persist();
    renderPage(true);
  }

  function approveNews(id) {
    const u = currentUser();
    const n = (db.news || []).find(item => item.id === id);
    if (!n) return toast(S.common.notFound, true);
    if (!canApproveNews(n, u)) {
      return toast(n.author === u?.id ? 'Tác giả không được tự phê duyệt bài viết của chính mình.' : S.common.denied, true);
    }
    n.status = 'published';
    n.approver = u.id;
    n.approvedAt = ENV.businessDate;
    n.published = ENV.businessDate;
    n.rejectReason = null;
    if (n.emergency) {
      n.signedBy = n.signedBy || u.name;
      n.signedRole = n.signedRole || u.job;
    }
    if (n.author && n.author !== u.id) {
      notify(n.author, `Bản tin "${n.title}" đã được phê duyệt và xuất bản.`, 'news-article', n.id, 'news', !!n.emergency);
    }
    persist();
    renderHeader();
    toast('Đã phê duyệt và xuất bản bản tin');
    renderPage();
  }

  function openRejectNews(id) {
    const u = currentUser();
    const n = (db.news || []).find(item => item.id === id);
    if (!n) return toast(S.common.notFound, true);
    if (!canApproveNews(n, u)) return toast(S.common.denied, true);
    state.newsRejectOpen = state.newsRejectOpen === id ? null : id;
    renderPage(true);
  }

  function submitRejectNews(form) {
    const u = currentUser();
    const n = (db.news || []).find(item => item.id === form.dataset.id);
    if (!n) return toast(S.common.notFound, true);
    if (!canApproveNews(n, u)) return toast(S.common.denied, true);
    const reason = String(new FormData(form).get('reason') || '').trim();
    if (!reason) return toast('Vui lòng nhập lý do từ chối.', true);
    n.status = 'rejected';
    n.rejectReason = reason;
    n.rejectedAt = ENV.businessDate;
    n.rejectedBy = u.id;
    state.newsRejectOpen = null;
    if (n.author && n.author !== u.id) {
      notify(n.author, `Bản tin "${n.title}" cần chỉnh sửa: ${reason}`, 'news-article', n.id, 'news');
    }
    persist();
    renderHeader();
    toast('Đã trả lại bản tin cho tác giả chỉnh sửa');
    renderPage();
  }

  function reactNews(id, index) {
    const n = (db.news || []).find(item => item.id === id);
    const u = currentUser();
    if (!n || !u) return;
    if (!n.reactions) n.reactions = [[], [], [], []];
    while (n.reactions.length < 4) n.reactions.push([]);
    const arr = n.reactions[index] || [];
    const pos = arr.indexOf(u.id);
    if (pos >= 0) arr.splice(pos, 1);
    else arr.push(u.id);
    persist();
    renderPage(true);
  }

  function markNewsRead(id) {
    const n = (db.news || []).find(item => item.id === id);
    const u = currentUser();
    if (!n || !u) return;
    if (!n.readBy) n.readBy = [];
    if (!n.readBy.includes(u.id)) n.readBy.push(u.id);
    persist();
    renderPage(true);
    toast(S.news.readSaved);
  }

  function birthdayPeopleOn(dateISO = ENV.businessDate, viewer = currentUser()) {
    const mmdd = String(dateISO).slice(5);
    return (db?.people || []).filter(p => {
      const b = (p.birthday || p.birthdate || '').slice(-5);
      if (!b || b !== mmdd) return false;
      const vis = p.birthdayVisibility || (p.showBirthday === false ? 'hidden' : 'public');
      if (vis === 'public') return true;
      if (viewer && p.id === viewer.id) return true;
      return false;
    });
  }

  function weekBirthdays(u = currentUser()) {
    return db.people.filter(p=>p.birthday&&p.birthday>='11-02'&&p.birthday<='11-08'&&(p.birthdayVisibility==='public'||p.id===u?.id)).sort((a,b)=>a.birthday.localeCompare(b.birthday));
  }

function renderNewsDetailPage(id) {
    const n = (db.news || []).find(item => item.id === id);
    const u = currentUser();
    if (!n) {
      toast(S.common.notFound, true);
      go('news');
      return '';
    }
    if (!canReadNews(n, u)) {
      toast(S.common.denied, true);
      go('news');
      return '';
    }
    const published = n.status === 'published';
    const expired = n.expires && n.expires < ENV.businessDate;
    const isRead = u && n.readBy && n.readBy.includes(u.id);
    const canApprove = !published && canApproveNews(n, u);
    const inlineReject = state.newsRejectOpen === id;
    const canEdit = u && (n.author === u.id || hasRole(u, 'HR_MANAGER', 'GENERAL_DIRECTOR')) && newsWriter(u);

    // Auto mark read if user opens published article
    if (u && published && (!n.readBy || !n.readBy.includes(u.id))) {
      if (!n.readBy) n.readBy = [];
      n.readBy.push(u.id);
      persist();
    }

    // 6 reaction definitions matching Image 7 & 8:
    // ❤️ 18  😮 6  😄 3  😢 1  ☕ 34  👏 26
    const reactionDefs = [
      { key: 'heart', emoji: '❤️', label: 'Yêu thích', base: 18 },
      { key: 'wow', emoji: '😮', label: 'Bất ngờ', base: 6 },
      { key: 'smile', emoji: '😄', label: 'Vui vẻ', base: 3 },
      { key: 'sad', emoji: '😢', label: 'Chia sẻ', base: 1 },
      { key: 'coffee', emoji: '☕', label: 'Cà phê', base: 34 },
      { key: 'clap', emoji: '👏', label: 'Đồng lòng', base: 26 }
    ];

    if (!n.reactionsMap) {
      n.reactionsMap = { heart: [], wow: [], smile: [], sad: [], coffee: [], clap: [] };
    }

    const hasClapped = u && n.reactionsMap.clap && n.reactionsMap.clap.includes(u.id);

    const body1List = n.body1 || (Array.isArray(n.body) ? n.body : (n.body ? n.body.split('\n') : []));
    const body2List = n.body2 || [];
    const tagsList = n.tags || (n.category ? [n.category] : []);

    const heroImg = n.image ? (photos[n.image] || n.image) : null;
    const img2 = n.image2 ? (photos[n.image2] || n.image2) : null;

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({
            title: n.title,
            fallback: 'news',
            rightHtml: canEdit ? `<button type="button" class="m-icon-btn" data-action="edit-news" data-id="${esc(n.id)}" aria-label="Chỉnh sửa bài viết">${icon('file', 'sm')}</button>` : ''
          })}
          <div class="m-sub-body">
            ${!published ? `
              <div class="notice warning mb12">
                ${n.status === 'pending' ? '<strong>Chờ phê duyệt:</strong> Chưa công bố toàn nhà máy.' : `<strong>Cần sửa:</strong> ${esc(n.rejectReason || '')}`}
              </div>
            ` : ''}
            ${expired ? `<div class="notice warning mb12">Văn bản đã hết hiệu lực.</div>` : ''}
            <div class="m-detail-meta">
              <div class="between items-center gap8 mb8">
                <span class="badge ${n.emergency ? 'st-red' : 'neutral'}">${esc(n.kicker || n.category || 'BẢN TIN')}</span>
                <span class="badge ${expired ? 'st-red' : 'st-green'} nowrap">${expired ? 'Hết hạn' : 'Hiệu lực'}</span>
              </div>
              <h2 style="font-size:19px;line-height:1.35;margin:0 0 8px">${esc(n.title)}</h2>
              <p class="small muted m0">${esc(personName(n.author) || n.author || 'Ban Giám đốc')} · ${dateLabel(n.published || n.effective)} · Hạn ${dateLabel(n.expires)}</p>
            </div>
            ${heroImg ? `<img src="${heroImg}" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin-bottom:12px" onerror="this.onerror=null;this.src='ild.png';">` : ''}
            ${(n.lead || n.excerpt) ? `<p style="font-size:16px;font-weight:600;line-height:1.6;margin:0 0 12px">${esc(n.lead || n.excerpt)}</p>` : ''}
            <div class="stack gap10" style="font-size:15.5px;line-height:1.65">
              ${body1List.map(p => `<p class="m0">${esc(p)}</p>`).join('')}
              ${(n.pull || n.quote) ? `<blockquote style="margin:6px 0;padding:10px 14px;border-left:3px solid #F59E0B;background:var(--soft);border-radius:6px;font-style:italic">${esc(n.pull || n.quote)}</blockquote>` : ''}
              ${body2List.map(p => `<p class="m0">${esc(p)}</p>`).join('')}
            </div>
            ${n.docCode ? `
              <div class="panel panel-pad mt14 between items-center gap8">
                <strong class="small">${esc(n.docCode)}</strong>
                <button type="button" class="btn ghost sm" onclick="toast('Đang tải ${esc(n.docCode)}.pdf...', false)">${icon('download','xs')} Tải PDF</button>
              </div>
            ` : ''}
            ${published ? `
              <div class="row gap8 wrap mt16">
                ${reactionDefs.map(r => {
                  const cnt = r.base + ((n.reactionsMap && n.reactionsMap[r.key]) ? n.reactionsMap[r.key].length : 0);
                  const active = u && n.reactionsMap[r.key] && n.reactionsMap[r.key].includes(u.id);
                  return `<button type="button" class="reaction-count-chip ${active ? 'active' : ''}" data-action="pick-reaction" data-id="${n.id}" data-key="${r.key}"><span class="rc-emoji">${r.emoji}</span><span class="rc-num">${cnt}</span></button>`;
                }).join('')}
              </div>
            ` : ''}
            ${canApprove ? `
              <div class="panel panel-pad mt16">
                <strong class="small" style="display:block;margin-bottom:10px">Phê duyệt bản tin</strong>
                <div class="row gap8">
                  <button type="button" class="btn danger ghost grow" data-action="toggle-news-reject" data-id="${n.id}">Từ chối</button>
                  <button type="button" class="btn primary grow" data-action="approve-news" data-id="${n.id}">Phê duyệt</button>
                </div>
                ${inlineReject ? `
                  <form id="reject-news-form" data-id="${n.id}" class="stack gap8 mt12" novalidate>
                    <textarea name="reason" rows="2" placeholder="Lý do từ chối..." required></textarea>
                    <button type="submit" class="btn danger">Xác nhận từ chối</button>
                  </form>
                ` : ''}
              </div>
            ` : ''}
          </div>
          ${published ? mStickyFooter(`
            <button type="button" class="btn ${hasClapped ? 'primary' : 'ghost'}" data-action="pick-reaction" data-id="${n.id}" data-key="clap">👏 Đồng lòng</button>
            <button type="button" class="btn ${isRead ? 'gold-btn' : 'primary'} grow" data-action="toggle-read-news" data-id="${n.id}">${icon('checkCircle','sm')} ${isRead ? 'Đã xác nhận đọc' : 'Đánh dấu đã đọc'}</button>
          `) : ''}
        </div>
      `;
    }
    return `
      <div class="news-article-page-wrap">
        <div class="mb16 row between items-center">
          <button type="button" class="btn ghost btn-sm" data-action="back-to-news">
            ← Quay lại Bản tin
          </button>
          ${canEdit ? `<button type="button" class="btn ghost btn-sm" data-action="edit-news" data-id="${n.id}">${icon('file','sm')} Chỉnh sửa bài viết</button>` : ''}
        </div>

        ${!published ? `
          <div class="notice mb20" style="background:${n.status === 'rejected' ? '#FEF2F2' : '#FEF3C7'};border-color:${n.status === 'rejected' ? '#FCA5A5' : '#F59E0B'};color:${n.status === 'rejected' ? '#991B1B' : '#92400E'}">
            ${n.status === 'pending'
              ? `<strong>⏳ Đang chờ phê duyệt:</strong> Bản thảo đang chờ ${n.emergency ? 'Tổng Giám đốc' : 'Trưởng phòng HR / Trưởng bộ phận / Ban Giám đốc'} kiểm duyệt. Chưa công bố cho toàn nhà máy.`
              : n.status === 'rejected'
                ? `<strong>✕ Cần chỉnh sửa (${esc(personName(n.rejectedBy) || 'Quản lý')}):</strong> ${esc(n.rejectReason || 'Vui lòng rà soát lại nội dung.')}`
                : 'Bản nháp chưa xuất bản.'}
            ${n.status === 'rejected' && canEdit ? `<div class="mt10"><button type="button" class="btn primary sm" data-action="edit-news" data-id="${n.id}">${icon('file','sm')} Chỉnh sửa &amp; Gửi duyệt lại</button></div>` : ''}
          </div>
        ` : ''}

        ${expired ? `
          <div class="notice mb20" style="background:#FEF2F2;border-color:#FCA5A5;color:#991B1B">
            Văn bản đã hết hiệu lực. Không sử dụng để hướng dẫn nghiệp vụ hiện tại.
          </div>
        ` : ''}

        <article class="news-article-container">
          <!-- 2-column header: kicker/category vs validity -->
          <div class="row between items-center wrap gap12 mb12">
            <div class="news-article-kicker">
              <span>${esc(n.kicker || n.category || 'THÔNG BÁO')}</span>
              ${n.docNo ? `<span style="color:#64748B">· Mã: ${esc(n.docNo)}</span>` : ''}
            </div>
            <div class="news-article-validity ${expired ? 'expired' : 'valid'}">
              ${expired ? '● Đã hết hiệu lực' : '● Còn hiệu lực'}
              <span class="small muted" style="margin-left:6px;font-weight:normal">Hạn: ${dateLabel(n.expires)}</span>
            </div>
          </div>

          <!-- Large H1 Title -->
          <h1 class="news-article-title">${esc(n.title)}</h1>

          <!-- Meta row: Author, Published, Expiry, Read Status -->
          <div class="news-article-meta-row row between items-center wrap gap12 mb16">
            <div class="row gap16 wrap items-center">
              <span><span class="meta-label">Tác giả:</span> <strong>${esc(personName(n.author) || n.author || 'Ban Giám đốc')}</strong></span>
              <span><span class="meta-label">Ngày đăng:</span> <strong>${dateLabel(n.published || n.effective)}</strong></span>
              <span><span class="meta-label">Thời hạn:</span> <strong>${dateLabel(n.expires)}</strong></span>
              <span><span class="meta-label">Trạng thái:</span> <strong style="color:${isRead?'#15803D':'#D97706'}">${isRead ? 'Đã đọc' : 'Chưa đọc'}</strong></span>
            </div>
          </div>

          <!-- Tags -->
          ${tagsList.length > 0 ? `
            <div class="news-article-tags-row mb20">
              ${tagsList.map(t => `<span class="news-pill-tag">${esc(t.startsWith('#')?t:'#'+t)}</span>`).join('')}
            </div>
          ` : ''}

          <!-- Hero Image & Caption -->
          ${heroImg ? `
            <div class="news-article-hero-wrap mb8">
              <img class="news-article-hero-img" src="${heroImg}" alt="" onerror="this.onerror=null;this.src='ild.png';">
            </div>
            ${n.caption ? `<div class="news-article-caption mb20">${esc(n.caption)}</div>` : '<div class="mb20"></div>'}
          ` : ''}

          <!-- Lead / Standfirst -->
          ${(n.lead || n.excerpt) ? `
            <div class="news-article-lead mb20" style="font-size:16px;font-weight:500;line-height:1.75;color:#1E3A8A;background:#F8FAFC;padding:16px 20px;border-left:4px solid #1E3A8A;border-radius:6px">
              ${esc(n.lead || n.excerpt)}
            </div>
          ` : ''}

          <!-- Body 1 -->
          <div class="news-article-content mb20">
            ${body1List.map(p => `<p>${esc(p)}</p>`).join('')}
          </div>

          <!-- Pullquote / Highlight Quote -->
          ${(n.pull || n.quote) ? `
            <div class="article-pullquote mb24" style="margin:24px 0;padding:18px 24px;background:#FFFBEB;border-left:4px solid #F59E0B;border-radius:6px;font-style:italic;font-size:16px;color:#92400E;line-height:1.7">
              "${esc(n.pull || n.quote)}"
            </div>
          ` : ''}

          <!-- Image 2 + Caption 2 -->
          ${img2 ? `
            <div class="news-article-body2-img-wrap mb8">
              <img class="news-article-body2-img" src="${img2}" alt="" onerror="this.onerror=null;this.src='ild.png';">
            </div>
            ${n.caption2 ? `<div class="news-article-caption mb20">${esc(n.caption2)}</div>` : '<div class="mb20"></div>'}
          ` : ''}

          <!-- Body 2 -->
          ${body2List.length > 0 ? `
            <div class="news-article-content mb20">
              ${body2List.map(p => `<p>${esc(p)}</p>`).join('')}
            </div>
          ` : ''}

          <!-- Signoff block -->
          ${(n.signedRole || n.signedBy) ? `
            <div class="news-article-signoff pt16 mt24" style="border-top:1px solid var(--line);text-align:right">
              <div style="font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:0.05em">THẨM QUYỀN KÝ DUYỆT</div>
              <div style="font-size:15px;font-weight:700;color:var(--text);margin-top:4px">${esc(n.signedRole || 'Tổng Giám đốc')}</div>
              <div style="font-size:14px;color:var(--muted);font-style:italic">${esc(n.signedBy || 'Anh D')}</div>
            </div>
          ` : ''}

          <!-- PDF Attachment -->
          ${n.docCode ? `
            <div class="panel panel-pad mt24 mb24 row between items-center wrap gap12 bg-soft" style="border:1px dashed var(--line);border-radius:8px;padding:14px 18px">
              <div class="row gap12 items-center">
                ${icon('document','lg')}
                <div>
                  <strong style="font-size:13.5px">${esc(n.docCode)}</strong>
                  <div class="small muted">Văn bản pháp quy có giá trị pháp lý nội bộ · Đính kèm theo quy định quản lý chất lượng</div>
                </div>
              </div>
              <button type="button" class="btn ghost btn-sm" onclick="toast('Đang tải văn bản ${esc(n.docCode)}.pdf...', false)">${icon('download','sm')} Tải văn bản PDF</button>
            </div>
          ` : ''}

          <!-- Bottom Reaction Bar with Mint Pill & Capsule Popover -->
          ${published ? `
            <div class="news-reaction-bar pt20 mt24 row between items-center wrap gap16">
              <div class="row gap12 items-center wrap">
                <!-- Mint Pill Button with Hover/Click Capsule Picker -->
                <div class="news-reaction-trigger-wrap" style="position:relative;display:inline-block">
                  <button type="button" class="news-donglong-btn ${hasClapped ? 'active' : ''}" data-action="toggle-reaction-picker" data-id="${n.id}">
                    <span>👏</span>
                    <span>Đồng lòng</span>
                  </button>

                  <div class="reaction-picker-capsule ${state.reactionPickerOpen === n.id ? 'open' : ''}">
                    ${reactionDefs.map(r => {
                      const userReacted = u && n.reactionsMap[r.key] && n.reactionsMap[r.key].includes(u.id);
                      return `
                        <button type="button" class="emoji-pick-btn ${userReacted ? 'active' : ''}" data-action="pick-reaction" data-id="${n.id}" data-key="${r.key}" title="${r.label}">
                          ${r.emoji}
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>

                <!-- 6 Reaction Count Chips -->
                <div class="row gap8 items-center wrap">
                  ${reactionDefs.map(r => {
                    const count = r.base + ((n.reactionsMap && n.reactionsMap[r.key]) ? n.reactionsMap[r.key].length : 0);
                    const userReacted = u && n.reactionsMap[r.key] && n.reactionsMap[r.key].includes(u.id);
                    return `
                      <button type="button" class="reaction-count-chip ${userReacted ? 'active' : ''}" data-action="pick-reaction" data-id="${n.id}" data-key="${r.key}">
                        <span class="rc-emoji">${r.emoji}</span>
                        <span class="rc-num">${count}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <!-- Mark as Read Button -->
              <div>
                <button type="button" class="btn ${isRead ? 'gold-btn' : 'primary'} btn-sm" data-action="toggle-read-news" data-id="${n.id}">
                  ${icon('checkCircle','sm')} ${isRead ? 'Đã xác nhận đọc' : 'Đánh dấu đã đọc'}
                </button>
              </div>
            </div>
          ` : ''}

          <!-- Approval controls for management if pending -->
          ${canApprove ? `
            <div class="panel panel-pad mt24 bg-soft row between items-center wrap gap12" style="border:1px solid #FCD34D;background:#FFFBEB;border-radius:8px">
              <div>
                <strong style="color:#92400E">Phê duyệt bản tin từ cấp quản lý</strong>
              </div>
              <div class="row gap8">
                <button type="button" class="btn danger" data-action="toggle-news-reject" data-id="${n.id}">${icon('close','sm')} Từ chối</button>
                <button type="button" class="btn primary" data-action="approve-news" data-id="${n.id}">${icon('checkCircle','sm')} Phê duyệt & Đăng tải</button>
              </div>
            </div>

            ${inlineReject ? `
              <div class="inline-panel mt16" style="border-color:var(--danger)">
                <h4 style="color:var(--danger)">Nhập lý do từ chối bản tin</h4>
                <form id="reject-news-form" data-id="${n.id}" class="mt12" novalidate>
                  <div class="field">
                    <textarea name="reason" rows="3" placeholder="Nhập lý do để tác giả hiệu chỉnh lại..." required></textarea>
                  </div>
                  <div class="row gap8 mt12" style="justify-content:flex-end">
                    <button type="button" class="btn ghost" data-action="toggle-news-reject" data-id="${n.id}">Hủy</button>
                    <button type="submit" class="btn danger">Xác nhận Từ chối</button>
                  </div>
                </form>
              </div>
            ` : ''}
          ` : ''}
        </article>
      </div>
    `;
  }

  /* === WISH DETAIL PAGE === */
