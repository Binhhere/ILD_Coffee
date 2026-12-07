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
        mobileList = mobileList.filter(n => normalize([n.title, tx(n.title), ...(n.body || []).flatMap(p => [p, tx(p)]), n.category || '', tx(n.category || '')].join(' ')).includes(newsQ));
      }

      const activeTabKey = view === 'pending' ? 'v_pending' : (view === 'archive' ? 'v_archive' : (filterKind === 'ALL' ? 'k_ALL' : 'k_' + filterKind));
      const chips = [
        { key: 'k_ALL', label: S.common.all, count: activeList.filter(n => !n.emergency).length },
        { key: 'k_news', label: tr('Tin tức', 'News') },
        { key: 'k_action', label: tr('Chỉ thị', 'Directives') },
        { key: 'k_rule', label: tr('Quy chế', 'Policies') },
        { key: 'v_archive', label: tr('Lưu trữ', 'Archive'), count: archiveList.length },
        ...(canReviewQueue ? [{ key: 'v_pending', label: tr('Chờ duyệt', 'Pending'), count: pendingItems.length, tone: pendingApproveCount > 0 ? 'danger' : '' }] : [])
      ];
      const topActions = canCompose
        ? `<button type="button" class="m-icon-btn" data-action="compose-news" aria-label="${esc(tr('Soạn bản tin', 'Compose news'))}">${icon('plus', 'sm')}</button>`
        : '';

      return `
        <div class="m-page">
          ${mTopbar({ title: tr('Bản tin', 'News'), actionsHtml: topActions })}
          ${emgItem && view === 'active' ? `
            <button type="button" class="m-emg-strip" data-action="open-news" data-id="${esc(emgItem.id)}">
              <span class="badge st-red nowrap">${tr('KHẨN', 'URGENT')}</span>
              <span class="m-emg-title">${esc(tx(emgItem.title))}</span>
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
              <input id="news-search" type="search" inputmode="search" placeholder="${esc(S.news.searchPlaceholder)}" value="${esc(state.newsSearch || '')}" aria-label="${esc(S.news.searchPlaceholder)}">
              ${state.newsSearch ? `<button type="button" class="m-icon-btn" data-action="clear-news-search" aria-label="${esc(tr('Xóa tìm kiếm', 'Clear search'))}">${icon('close', 'xs')}</button>` : ''}
            </div>
          </div>
          <div class="m-pad stack gap12">
            ${mobileList.length ? mobileList.map(n => storyHTML(n)).join('') : mEmptyState({ iconName: 'news', title: tr('Chưa có bản tin trong mục này', 'No posts in this section') })}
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
      allNews = allNews.filter(n => normalize([n.title, tx(n.title), ...(n.body || []).flatMap(p => [p, tx(p)]), n.category || '', tx(n.category || '')].join(' ')).includes(newsQ));
    }

    // Find urgent announcement for emergency banner (only in active view)
    const urgent = (db.news || []).find(n => (n.emergency || n.urgent) && n.status === 'published' && (!n.expires || n.expires >= ENV.businessDate));

    const kindPills = [
      { key: 'ALL', label: tr('Tất cả thể loại', 'All categories'), icon: '' },
      { key: 'news', label: tr('Tin tức & Sự kiện', 'News & Events'), icon: '📰' },
      { key: 'action', label: tr('Chỉ thị & Hành động', 'Directives & Actions'), icon: '⚡' },
      { key: 'rule', label: tr('Quy chế & Chính sách', 'Rules & Policies'), icon: '📋' }
    ];

    return `
      <div class="news-page-container">
        ${canCompose ? `<div class="news-top-actions mb16 row gap10 wrap" style="display:flex;justify-content:flex-end">${canReviewQueue ? `<button type="button" class="btn ${view === 'pending' ? 'primary' : 'ghost'}" data-action="set-news-view" data-view="${view === 'pending' ? 'active' : 'pending'}">${icon('shield','sm')} <span>${tr('Chờ duyệt / Cần chỉnh sửa', 'Pending Approval / Revisions')}</span> <span class="badge ${pendingApproveCount > 0 ? 'st-amber' : 'neutral'} num">${pendingItems.length}</span></button>` : ''}<button type="button" class="btn primary" data-action="compose-news">${icon('plus','sm')} ${tr('Soạn bản tin', 'Compose News')}</button></div>` : (canReviewQueue ? `<div class="news-top-actions mb16" style="display:flex;justify-content:flex-end"><button type="button" class="btn ${view === 'pending' ? 'primary' : 'ghost'}" data-action="set-news-view" data-view="${view === 'pending' ? 'active' : 'pending'}">${icon('shield','sm')} <span>${tr('Chờ duyệt / Cần chỉnh sửa', 'Pending Approval / Revisions')}</span> <span class="badge ${pendingApproveCount > 0 ? 'st-amber' : 'neutral'} num">${pendingItems.length}</span></button></div>` : '')}

        ${urgent && view === 'active' ? `
          <section class="emergency safety-stripe mb20" aria-label="${esc(tr('Thông báo khẩn từ Ban Giám đốc', 'Urgent Notice from Executive Board'))}">
            <span style="display:inline-flex;color:#DC2626">${icon('shield','lg')}</span>
            <div style="flex:1">
              <strong>${tr('THÔNG BÁO TỪ BAN GIÁM ĐỐC', 'EXECUTIVE NOTICE')} · ${esc(tx(urgent.title))}</strong>
              <p>${esc(tx(urgent.excerpt || urgent.summary || ''))}</p>
            </div>
            <button type="button" class="text-link" data-action="open-news" data-id="${urgent.id}">
              ${tr('Xem thông báo', 'View notice')} ${icon('arrow','sm')}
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
              <input id="news-search" type="search" placeholder="${esc(S.news.searchPlaceholder)}" value="${esc(state.newsSearch || '')}" aria-label="${esc(S.news.searchPlaceholder)}">
              ${state.newsSearch ? `<button type="button" class="icon-btn sm" data-action="clear-news-search" aria-label="${esc(tr('Xóa tìm kiếm', 'Clear search'))}">${icon('close', 'xs')}</button>` : ''}
            </div>
            ${view !== 'active' ? `<button type="button" class="btn small ghost" data-action="set-news-view" data-view="active">${icon('news','sm')} <span>${tr('Về bản tin hiện hành', 'Back to Active News')}</span></button>` : ''}
            <button type="button" class="btn small text-link muted" data-action="toggle-news-archive" style="display:inline-flex;align-items:center;gap:6px;background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:7px 14px;font-size:12.5px;color:var(--muted);white-space:nowrap">
              ${icon(view === 'archive' ? 'news' : 'clock', 'sm')}
              <span>${view === 'archive' ? tr('Đang xem Lưu trữ', 'Viewing Archive') : tr('Văn bản hết hạn (Archive)', 'Expired Documents (Archive)')}</span>
            </button>
          </div>
        </div>

        ${view === 'pending' ? `
          <div class="panel panel-pad mb20" style="background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;padding:12px 18px;border-radius:6px;font-size:13px;display:flex;align-items:center;gap:10px">
            ${icon('shield','sm')}
            <span>${tr('Danh sách bản tin đang chờ cấp quản lý phê duyệt hoặc bị trả lại để tác giả chỉnh sửa. Tác giả không thể tự phê duyệt bài của chính mình.', 'Posts awaiting management approval or returned to the author for revision. Authors cannot self-approve their own posts.')}</span>
          </div>
        ` : ''}

        ${view === 'archive' ? `
          <div class="panel panel-pad mb20" style="background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;padding:12px 18px;border-radius:6px;font-size:13px;display:flex;align-items:center;gap:10px">
            ${icon('clock','sm')}
            <span>${tr('Các văn bản này chỉ để tham khảo lịch sử. Crema không sử dụng nội dung đã hết hiệu lực.', 'These documents are for historical reference only. Crema excludes expired documents.')}</span>
          </div>
        ` : ''}

        ${allNews.length ? `
          <div class="news-page-grid">
            ${allNews.map(n => storyHTML(n)).join('')}
          </div>
        ` : `
          <div class="panel panel-pad text-center p-8" style="background:var(--surface);border-radius:8px;border:1px dashed var(--line);padding:40px 20px">
            <div style="font-size:32px;margin-bottom:8px">📭</div>
            <h4 style="color:var(--ink);margin:0 0 4px">${view === 'pending' ? tr('Không có bản tin nào đang chờ duyệt', 'No posts pending approval') : tr('Không tìm thấy bản tin phù hợp', 'No matching posts found')}</h4>
            <p class="small muted" style="margin:0">${view === 'pending' ? tr('Mọi bài viết đã được xử lý hoặc chưa có bản thảo mới gửi lên.', 'All submissions have been reviewed or no drafts were submitted.') : tr('Thử đổi khối phòng ban hoặc thể loại văn bản khác.', 'Try changing the department or document category filter.')}</p>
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
    const deptLabel = n.dept === 'HR' ? tr('Nhân sự', 'HR') : (n.dept === 'HSE' ? tr('An toàn', 'HSE') : (n.dept === 'PRODUCTION' ? tr('Sản xuất', 'Production') : 'iLD Coffee'));
    const pubDate = n.published ? n.published.split('-').slice(1).reverse().join('/') : '31/10';
    const dispTitle = tx(n.title);

    return `
      <article class="story ${expired ? 'expired' : ''}" data-action="open-news" data-id="${n.id}" tabindex="0" role="button" aria-label="${esc(dispTitle)}">
        <img class="story-image" src="${imgUrl}" alt="" loading="lazy" onerror="this.onerror=null;this.src='ild.png';">
        <div class="story-body">
          ${isPending ? `<span class="badge st-amber mb8">${icon('clock','xs')} ${canYouApprove ? tr('CHỜ BẠN PHÊ DUYỆT', 'AWAITING YOUR APPROVAL') : tr('CHỜ PHÊ DUYỆT', 'PENDING APPROVAL')}</span>` : ''}
          ${isRejected ? `<span class="badge st-red mb8">${icon('alert','xs')} ${tr('CẦN CHỈNH SỬA', 'NEEDS REVISION')}</span>` : ''}
          ${expired ? `<span class="story-expired-badge mb8">${icon('clock','sm')} ${tr('ĐÃ HẾT HẠN', 'EXPIRED')}</span>` : ''}
          <h3>${esc(dispTitle)}</h3>
          <p class="story-description">${esc(tx(n.excerpt || n.summary || ''))}</p>
          <div class="story-foot">
            <span>${pubDate} · ${deptLabel}</span>
            <span class="story-read-status ${isRead ? 'read' : 'unread'}">
              ${icon(isRead ? 'check' : 'clock', 'sm')}
              ${isPending ? tr('Bản thảo', 'Draft') : isRejected ? tr('Bị trả lại', 'Returned') : (isRead ? tr('Đã đọc', 'Read') : tr('Chưa đọc', 'Unread'))}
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
      { key: 'hero', label: tr('iLD Coffee Toàn cảnh trụ sở chính', 'iLD Coffee Headquarters Overview') },
      { key: 'factory', label: tr('Phân xưởng sấy thăng hoa Bến Cát', 'Ben Cat Freeze-Drying Plant') },
      { key: 'together', label: tr('Tập thể kỹ sư và nhân viên iLD', 'iLD Coffee Engineers & Staff') },
      { key: 'harvest', label: tr('Vùng nguyên liệu cà phê Robusta', 'Robusta Coffee Sourcing Region') },
      { key: 'tanks', label: tr('Hệ thống bồn trích ly và tháp sấy', 'Extraction Tanks & Spray-Drying Towers') },
      { key: 'tanks2', label: tr('Cụm thiết bị áp suất cao', 'High-Pressure Processing Skid') },
      { key: 'beans', label: tr('Hạt cà phê nhân xanh sàng chọn', 'Selected Green Coffee Beans') },
      { key: 'machine', label: tr('Dây chuyền đóng gói chân không', 'Vacuum Packaging Line') },
      { key: 'clean', label: tr('Vệ sinh công nghiệp CIP tiêu chuẩn', 'Standard CIP Industrial Sanitation') },
      { key: 'lab', label: tr('Phòng thí nghiệm QA/QC vi sinh', 'QA/QC Microbiology Laboratory') },
      { key: 'crew', label: tr('Đội ngũ kỹ thuật vận hành', 'Operations Engineering Team') }
    ];

    const depts = [
      { key: 'ALL', label: tr('Toàn nhà máy (Tất cả đơn vị)', 'All Plant (All Departments)') },
      { key: 'PRODUCTION', label: tr('Khối Sản xuất (Kỹ sư xưởng)', 'Production (Plant Engineers)') },
      { key: 'HSE', label: tr('Khối An toàn (HSE)', 'Safety & Environment (HSE)') },
      { key: 'HR', label: tr('Khối Nhân sự (HR)', 'Human Resources (HR)') },
      { key: 'TECH', label: tr('Khối Kỹ thuật & Bảo trì', 'Engineering & Maintenance') },
      { key: 'QA', label: tr('Khối Đảm bảo Chất lượng (QA/QC)', 'Quality Assurance (QA/QC)') }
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
          ${mSubpageHeader({ title: isEdit ? tr('Sửa bản tin', 'Edit News') : tr('Soạn bản tin', 'Compose News'), fallback: 'news' })}
          <div class="m-sub-body">
            ${old?.status === 'rejected' && old?.rejectReason ? `
              <div class="notice warning mb12">
                <strong>${tr('Cần sửa', 'Needs revision')} (${esc(personName(old.rejectedBy) || tr('Quản lý', 'Manager'))}):</strong> ${esc(old.rejectReason)}
              </div>
            ` : ''}
            <form id="compose-news-form" data-id="${isEdit ? old.id : ''}" class="stack gap14" novalidate>
              <div class="field">
                <label style="font-weight:700">${tr('Cấp độ thông báo', 'Priority Level')}</label>
                <div class="stack gap8">
                  <label class="check"><input type="radio" name="priority" value="normal" ${!old?.emergency ? 'checked' : ''}><span>${tr('Thông thường (Chuyên mục)', 'Standard (Category Feed)')}</span></label>
                  <label class="check"><input type="radio" name="priority" value="emergency" ${old?.emergency ? 'checked' : ''}><span>${tr('Khẩn cấp (Ghim đầu trang)', 'Emergency (Pin to top banner)')}</span></label>
                </div>
              </div>
              <div class="field">
                <label for="news-kind">${tr('Loại hình văn bản *', 'Document Type *')}</label>
                <select id="news-kind" name="kind" required>
                  <option value="news" ${old?.kind === 'news' ? 'selected' : ''}>${tr('Tin tức &amp; Sự kiện', 'News &amp; Events')}</option>
                  <option value="action" ${old?.kind === 'action' ? 'selected' : ''}>${tr('Chỉ thị &amp; Hành động', 'Directives &amp; Actions')}</option>
                  <option value="rule" ${old?.kind === 'rule' ? 'selected' : ''}>${tr('Quy chế &amp; Chính sách', 'Rules &amp; Policies')}</option>
                </select>
              </div>
              <div class="field">
                <label for="news-category">${tr('Chuyên mục *', 'Category *')}</label>
                <select id="news-category" name="category" required>
                  ${categories.map(c => `<option value="${c}" ${old?.category === c ? 'selected' : ''}>${esc(tx(c))}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-dept">${tr('Đơn vị phê duyệt *', 'Approval Department *')}</label>
                <select id="news-dept" name="dept" required>
                  ${depts.map(d => `<option value="${d.key}" ${old?.dept === d.key ? 'selected' : ''}>${d.label}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-title">${tr('Tiêu đề bản tin *', 'Headline *')}</label>
                <input id="news-title" name="title" type="text" placeholder="${esc(tr('Nhập tiêu đề rõ ràng...', 'Enter a clear headline...'))}" value="${esc(old?.title || '')}" required minlength="6">
              </div>
              <div class="field">
                <label for="news-lead">${tr('Tóm tắt ngắn *', 'Summary *')}</label>
                <textarea id="news-lead" name="lead" rows="2" placeholder="${esc(tr('1–2 câu mở đầu...', '1–2 opening sentences...'))}" required>${esc(old?.lead || old?.summary || '')}</textarea>
              </div>
              <div class="field">
                <label for="news-image">${tr('Ảnh bìa *', 'Cover Photo *')}</label>
                <select id="news-image" name="image" required>
                  ${availablePhotos.map(p => `<option value="${p.key}" ${old?.image === p.key ? 'selected' : ''}>${p.label}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-body1">${tr('Nội dung chính *', 'Main Content *')}</label>
                <textarea id="news-body1" name="body1" rows="5" placeholder="${esc(tr('Nội dung chi tiết...', 'Detailed content...'))}" required>${esc(body1Val)}</textarea>
              </div>
              <details class="panel panel-pad">
                <summary class="small" style="font-weight:700;cursor:pointer">${tr('Tùy chọn thêm (Mã VB, Trích dẫn, Thời hạn)', 'More Options (Doc Code, Quote, Dates)')}</summary>
                <div class="stack gap12 mt12">
                  <div class="field"><label for="news-docNo">${tr('Mã số văn bản', 'Document Number')}</label><input id="news-docNo" name="docNo" type="text" value="${esc(old?.docNo || '')}"></div>
                  <div class="field"><label for="news-pull">${tr('Trích dẫn nổi bật', 'Pull Quote')}</label><input id="news-pull" name="pull" type="text" value="${esc(old?.pull || old?.quote || '')}"></div>
                  <div class="field"><label for="news-effective">${tr('Hiệu lực từ', 'Effective From')}</label><input id="news-effective" name="effective" type="date" value="${old?.effective || ENV.businessDate}" required></div>
                  <div class="field"><label for="news-expires">${tr('Hết hạn', 'Expires On')}</label><input id="news-expires" name="expires" type="date" value="${old?.expires || '2026-12-31'}" required></div>
                  <div class="field"><label for="news-signedBy">${tr('Người ký duyệt', 'Signed By')}</label><input id="news-signedBy" name="signedBy" type="text" value="${esc(old?.signedBy || '')}"></div>
                </div>
              </details>
            </form>
          </div>
          ${mStickyFooter(`
            <button type="button" class="btn ghost" data-action="back-to-news">${S.common.cancel}</button>
            <button type="submit" form="compose-news-form" class="btn primary grow">${icon('send','sm')} ${isEdit ? tr('Gửi duyệt lại', 'Resubmit') : tr('Gửi phê duyệt', 'Submit for Approval')}</button>
          `)}
        </div>
      `;
    }
    return `
      <div class="news-article-page-wrap">
        <div class="row between items-center wrap gap12 mb20">
          <button type="button" class="btn ghost btn-sm" data-action="back-to-news">
            ${tr('← Hủy &amp; Quay lại Bản tin', '← Cancel &amp; Back to News')}
          </button>
          <h2 style="font-size:20px;font-weight:700;color:var(--text);margin:0;flex:1 1 220px">
            ${isEdit ? tr('Chỉnh sửa bản tin: ', 'Edit Post: ') + esc(tx(old.title)) : tr('Soạn bản tin &amp; Thông tri mới', 'Compose News &amp; Notice')}
          </h2>
        </div>

        <div class="news-article-container">
          ${old?.status === 'rejected' && old?.rejectReason ? `
            <div class="notice warning mb20" style="background:#FEF2F2;border-color:#FCA5A5;color:#991B1B">
              <strong>${tr('Yêu cầu chỉnh sửa từ', 'Revision requested by')} ${esc(personName(old.rejectedBy) || tr('Quản lý', 'Manager'))}:</strong> ${esc(old.rejectReason)}
            </div>
          ` : ''}
          <form id="compose-news-form" data-id="${isEdit ? old.id : ''}" class="stack gap18" novalidate>
            <!-- Priority selector -->
            <div class="field">
              <label style="font-weight:700;font-size:13.5px;color:var(--text)">${tr('Cấp độ thông báo', 'Priority Level')}</label>
              <div class="row gap16 mt6 wrap" style="padding:10px 14px;background:var(--soft);border-radius:8px">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:14px;font-weight:600">
                  <input type="radio" name="priority" value="normal" ${!old?.emergency ? 'checked' : ''}>
                  <span>${tr('Thông thường (Thẻ tin chuyên mục)', 'Standard (Category Card)')}</span>
                </label>
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:14px;font-weight:600;color:#991B1B">
                  <input type="radio" name="priority" value="emergency" ${old?.emergency ? 'checked' : ''}>
                  <span>${tr('Khẩn cấp (Chỉ Tổng Giám đốc ký duyệt · Ghim banner đầu trang)', 'Emergency (General Director approval · Top pinned banner)')}</span>
                </label>
              </div>
            </div>

            <!-- 3-col: Kind, Category & Dept -->
            <div class="grid col3 gap16 news-compose-col3">
              <div class="field">
                <label for="news-kind">${tr('Loại hình văn bản', 'Document Type')} <span style="color:#DC2626">*</span></label>
                <select id="news-kind" name="kind" required>
                  <option value="news" ${old?.kind === 'news' ? 'selected' : ''}>📰 ${tr('Tin tức & Sự kiện', 'News & Events')}</option>
                  <option value="action" ${old?.kind === 'action' ? 'selected' : ''}>⚡ ${tr('Chỉ thị & Hành động', 'Directives & Actions')}</option>
                  <option value="rule" ${old?.kind === 'rule' ? 'selected' : ''}>📋 ${tr('Quy chế & Chính sách', 'Rules & Policies')}</option>
                </select>
              </div>
              <div class="field">
                <label for="news-category">${tr('Chuyên mục', 'Category')} <span style="color:#DC2626">*</span></label>
                <select id="news-category" name="category" required>
                  ${categories.map(c => `<option value="${c}" ${old?.category === c ? 'selected' : ''}>${esc(tx(c))}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-dept">${tr('Đơn vị phụ trách phê duyệt', 'Approval Department')} <span style="color:#DC2626">*</span></label>
                <select id="news-dept" name="dept" required>
                  ${depts.map(d => `<option value="${d.key}" ${old?.dept === d.key ? 'selected' : ''}>${d.label}</option>`).join('')}
                </select>
              </div>
            </div>

            <!-- 2-col: docNo & kicker -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-docNo">${tr('Mã số văn bản (docNo / code)', 'Document Number (docNo / code)')}</label>
                <input id="news-docNo" name="docNo" type="text" placeholder="${esc(tr('Ví dụ: TB-TGĐ-2026/118, TB-HSE-2026/89', 'e.g. GD-2026/118, HSE-2026/89'))}" value="${esc(old?.docNo || '')}">
              </div>
              <div class="field">
                <label for="news-kicker">${tr('Nhãn thể loại nhỏ (kicker)', 'Section Kicker Label')}</label>
                <input id="news-kicker" name="kicker" type="text" placeholder="${esc(tr('Ví dụ: THÔNG BÁO KHẨN · AN TOÀN HSE', 'e.g. URGENT NOTICE · HSE SAFETY'))}" value="${esc(old?.kicker || '')}">
              </div>
            </div>

            <!-- Title -->
            <div class="field">
              <label for="news-title">${tr('Tiêu đề bài viết', 'Headline')} <span style="color:#DC2626">*</span></label>
              <input id="news-title" name="title" type="text" placeholder="${esc(tr('Nhập tiêu đề trang trọng, rõ ràng...', 'Enter a clear, formal headline...'))}" value="${esc(old?.title || '')}" required minlength="6">
            </div>

            <!-- Lead / Standfirst / Summary -->
            <div class="field">
              <label for="news-lead">${tr('Đoạn dẫn nhập / Tóm tắt (lead / standfirst)', 'Lead Summary')} <span style="color:#DC2626">*</span></label>
              <textarea id="news-lead" name="lead" rows="2" placeholder="${esc(tr('Tóm tắt cô đọng 1-2 câu mở đầu cho bài viết...', 'Concise 1–2 sentence opening summary...'))}" required>${esc(old?.lead || old?.summary || '')}</textarea>
            </div>

            <!-- Primary Image & Caption -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-image">${tr('Ảnh bìa chính (Hero Image)', 'Cover Image')} <span style="color:#DC2626">*</span></label>
                <select id="news-image" name="image" required>
                  ${availablePhotos.map(p => `<option value="${p.key}" ${old?.image === p.key ? 'selected' : ''}>${p.label} (${p.key})</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-caption">${tr('Chú thích ảnh bìa chính (caption)', 'Cover Image Caption')}</label>
                <input id="news-caption" name="caption" type="text" placeholder="${esc(tr('Ví dụ: Khu vực bồn sấy và đường ống cứu hỏa', 'e.g. Drying tower zone and fire suppression line'))}" value="${esc(old?.caption || '')}">
              </div>
            </div>

            <!-- Body 1 -->
            <div class="field">
              <label for="news-body1">${tr('Nội dung thân bài - Phần 1 (body1)', 'Body Content - Part 1')} <span style="color:#DC2626">*</span></label>
              <textarea id="news-body1" name="body1" rows="5" placeholder="${esc(tr('Nội dung chính các đoạn đầu tiên (mỗi đoạn cách nhau bằng một dòng trống)...', 'Main opening paragraphs (separate paragraphs with a blank line)...'))}" required>${esc(body1Val)}</textarea>
            </div>

            <!-- Pullquote / Highlight Quote -->
            <div class="field">
              <label for="news-pull">${tr('Trích dẫn nổi bật (pull / quote)', 'Pull Quote / Highlight')}</label>
              <input id="news-pull" name="pull" type="text" placeholder="${esc(tr('Câu nói nổi bật, slogan hoặc thông điệp nhấn mạnh...', 'Key quote, slogan, or highlighted takeaway...'))}" value="${esc(old?.pull || old?.quote || '')}">
            </div>

            <!-- Secondary Image Checkbox & Fields -->
            <div class="panel panel-pad bg-soft" style="border:1px dashed var(--line);border-radius:8px;padding:16px">
              <label class="form-label" style="display:flex;align-items:center;gap:8px;cursor:pointer;color:var(--text)">
                <input type="checkbox" id="has-image2-toggle" name="hasImage2" ${old?.image2 ? 'checked' : ''} onchange="document.getElementById('image2-fields-wrap').style.display = this.checked ? 'grid' : 'none'">
                <span>${tr('Đính kèm ảnh minh họa thứ 2 trong bài viết (image2)', 'Attach a second inline photo (image2)')}</span>
              </label>

              <div id="image2-fields-wrap" class="grid col2 gap16 mt14" style="display:${old?.image2 ? 'grid' : 'none'}">
                <div class="field">
                  <label for="news-image2">${tr('Ảnh minh họa 2', 'Second Photo')}</label>
                  <select id="news-image2" name="image2">
                    ${availablePhotos.map(p => `<option value="${p.key}" ${old?.image2 === p.key ? 'selected' : ''}>${p.label} (${p.key})</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label for="news-caption2">${tr('Chú thích ảnh 2 (caption2)', 'Second Photo Caption')}</label>
                  <input id="news-caption2" name="caption2" type="text" placeholder="${esc(tr('Ví dụ: Đội an toàn kiểm tra thiết bị trước giờ diễn tập', 'e.g. Safety team inspecting gear before drill'))}" value="${esc(old?.caption2 || '')}">
                </div>
              </div>
            </div>

            <!-- Body 2 -->
            <div class="field">
              <label for="news-body2">${tr('Nội dung thân bài - Phần 2 (body2 - sau ảnh minh họa 2)', 'Body Content - Part 2 (below second photo)')}</label>
              <textarea id="news-body2" name="body2" rows="4" placeholder="${esc(tr('Nội dung chi tiết tiếp theo, các điều khoản kỹ thuật, phân công nhiệm vụ...', 'Follow-up details, technical clauses, team assignments...'))}">${esc(body2Val)}</textarea>
            </div>

            <!-- Signed By & Role -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-signedBy">${tr('Người ký duyệt (signedBy)', 'Signatory Name')}</label>
                <input id="news-signedBy" name="signedBy" type="text" placeholder="${esc(tr('Ví dụ: Anh D, Anh A', 'e.g. Mr. D, Mr. A'))}" value="${esc(old?.signedBy || '')}">
              </div>
              <div class="field">
                <label for="news-signedRole">${tr('Chức vụ thẩm quyền (signedRole)', 'Signatory Title')}</label>
                <input id="news-signedRole" name="signedRole" type="text" placeholder="${esc(tr('Ví dụ: Tổng Giám đốc, Trưởng phòng HSE', 'e.g. General Director, HSE Manager'))}" value="${esc(old?.signedRole || '')}">
              </div>
            </div>

            <!-- DocCode & Tags -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-docCode">${tr('Mã văn bản PDF đính kèm (docCode)', 'Attached PDF Doc Code')}</label>
                <input id="news-docCode" name="docCode" type="text" placeholder="e.g. PCCC-2026-Q4-Drill" value="${esc(old?.docCode || '')}">
              </div>
              <div class="field">
                <label for="news-tags">${tr('Thẻ hashtag (phân cách bằng dấu phẩy)', 'Hashtags (comma-separated)')}</label>
                <input id="news-tags" name="tags" type="text" placeholder="#HSE, #FireSafety, #WorkplaceSafety" value="${esc(tagsVal)}">
              </div>
            </div>

            <!-- Effective & Expiry dates -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-effective">${tr('Ngày bắt đầu hiệu lực', 'Effective From')} <span style="color:#DC2626">*</span></label>
                <input id="news-effective" name="effective" type="date" value="${old?.effective || ENV.businessDate}" required>
              </div>
              <div class="field">
                <label for="news-expires">${tr('Ngày hết hạn hiệu lực', 'Expiration Date')} <span style="color:#DC2626">*</span></label>
                <input id="news-expires" name="expires" type="date" value="${old?.expires || '2026-12-31'}" required>
              </div>
            </div>

            <!-- Submit row -->
            <div class="notice small" style="margin:0">
              ${tr('Bài viết sau khi gửi sẽ chuyển sang hàng đợi <strong>Chờ phê duyệt</strong> (Trưởng phòng HR / Trưởng bộ phận hoặc Tổng Giám đốc) trước khi công bố toàn nhà máy.', 'Once submitted, the post moves to the <strong>Pending Approval</strong> queue (HR Manager, Dept Manager, or General Director) before plant-wide release.')}
            </div>
            <div class="row between items-center wrap gap12 pt16 mt8" style="border-top:1px solid var(--line)">
              <button type="button" class="btn ghost" data-action="back-to-news">${S.common.cancel}</button>
              <div class="row gap12">
                <button type="submit" class="btn primary">
                  ${icon('send','sm')} ${isEdit ? tr('Lưu & Gửi duyệt lại', 'Save & Resubmit') : tr('Gửi phê duyệt bài viết', 'Submit for Approval')}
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

    if (!title || !lead || !body1Text) return toast(tr('Vui lòng điền đầy đủ các thông tin bắt buộc.', 'Please fill in all required fields.'), true);
    if (expires < effective) return toast(tr('Ngày hết hạn hiệu lực phải lớn hơn hoặc bằng ngày bắt đầu hiệu lực.', 'Expiration date must be on or after effective date.'), true);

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
      notify(p.id, tr(`Bản tin mới chờ phê duyệt: "${title}"`, `New post pending approval: "${title}"`), 'news-article', targetId, 'news', isUrgent);
    });

    persist();
    showBrew(tr('Đang gửi bản tin vào hàng đợi phê duyệt', 'Submitting post for approval'), '1013 → 0,5 mbar');
    setTimeout(() => {
      hideBrew();
      toast(tr('Đã gửi bản tin vào hàng đợi chờ cấp quản lý phê duyệt', 'Post submitted to management approval queue'));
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
      toast(tr('Đã hủy trạng thái xác nhận đọc.', 'Read receipt cleared.'));
    } else {
      n.readBy.push(u.id);
      toast(tr('Đã xác nhận đọc bản tin.', 'Marked as read.'));
    }
    persist();
    renderPage(true);
  }

  function approveNews(id) {
    const u = currentUser();
    const n = (db.news || []).find(item => item.id === id);
    if (!n) return toast(S.common.notFound, true);
    if (!canApproveNews(n, u)) {
      return toast(n.author === u?.id ? tr('Tác giả không được tự phê duyệt bài viết của chính mình.', 'Authors cannot approve their own posts.') : S.common.denied, true);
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
      notify(n.author, tr(`Bản tin "${n.title}" đã được phê duyệt và xuất bản.`, `Post "${tx(n.title)}" has been approved and published.`), 'news-article', n.id, 'news', !!n.emergency);
    }
    persist();
    renderHeader();
    toast(tr('Đã phê duyệt và xuất bản bản tin', 'Post approved and published'));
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
    if (!reason) return toast(tr('Vui lòng nhập lý do từ chối.', 'Please provide a rejection reason.'), true);
    n.status = 'rejected';
    n.rejectReason = reason;
    n.rejectedAt = ENV.businessDate;
    n.rejectedBy = u.id;
    state.newsRejectOpen = null;
    if (n.author && n.author !== u.id) {
      notify(n.author, tr(`Bản tin "${n.title}" cần chỉnh sửa: ${reason}`, `Post "${tx(n.title)}" needs revision: ${reason}`), 'news-article', n.id, 'news');
    }
    persist();
    renderHeader();
    toast(tr('Đã trả lại bản tin cho tác giả chỉnh sửa', 'Returned post to author for revision'));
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

    const reactionDefs = [
      { key: 'heart', emoji: '❤️', label: tr('Yêu thích', 'Love'), base: 18 },
      { key: 'wow', emoji: '😮', label: tr('Bất ngờ', 'Wow'), base: 6 },
      { key: 'smile', emoji: '😄', label: tr('Vui vẻ', 'Happy'), base: 3 },
      { key: 'sad', emoji: '😢', label: tr('Chia sẻ', 'Empathy'), base: 1 },
      { key: 'coffee', emoji: '☕', label: tr('Cà phê', 'Coffee'), base: 34 },
      { key: 'clap', emoji: '👏', label: tr('Đồng lòng', 'Applaud'), base: 26 }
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

    const dispTitle = tx(n.title);
    const dispKicker = tx(n.kicker || n.category || tr('BẢN TIN', 'NEWS'));
    const dispLead = tx(n.lead || n.excerpt || '');
    const dispPull = tx(n.pull || n.quote || '');

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({
            title: dispTitle,
            fallback: 'news',
            rightHtml: canEdit ? `<button type="button" class="m-icon-btn" data-action="edit-news" data-id="${esc(n.id)}" aria-label="${esc(tr('Chỉnh sửa bài viết', 'Edit post'))}">${icon('file', 'sm')}</button>` : ''
          })}
          <div class="m-sub-body">
            ${!published ? `
              <div class="notice warning mb12">
                ${n.status === 'pending' ? tr('<strong>Chờ phê duyệt:</strong> Chưa công bố toàn nhà máy.', '<strong>Pending approval:</strong> Not yet published.') : `<strong>${tr('Cần sửa:', 'Needs revision:')}</strong> ${esc(n.rejectReason || '')}`}
              </div>
            ` : ''}
            ${expired ? `<div class="notice warning mb12">${tr('Văn bản đã hết hiệu lực.', 'This document has expired.')}</div>` : ''}
            <div class="m-detail-meta">
              <div class="between items-center gap8 mb8">
                <span class="badge ${n.emergency ? 'st-red' : 'neutral'}">${esc(dispKicker)}</span>
                <span class="badge ${expired ? 'st-red' : 'st-green'} nowrap">${expired ? tr('Hết hạn', 'Expired') : tr('Hiệu lực', 'Active')}</span>
              </div>
              <h2 style="font-size:19px;line-height:1.35;margin:0 0 8px">${esc(dispTitle)}</h2>
              <p class="small muted m0">${esc(personName(n.author) || tx(n.author) || tr('Ban Giám đốc', 'Executive Board'))} · ${dateLabel(n.published || n.effective)} · ${tr('Hạn', 'Exp')} ${dateLabel(n.expires)}</p>
            </div>
            ${heroImg ? `<img src="${heroImg}" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin-bottom:12px" onerror="this.onerror=null;this.src='ild.png';">` : ''}
            ${dispLead ? `<p style="font-size:16px;font-weight:600;line-height:1.6;margin:0 0 12px">${esc(dispLead)}</p>` : ''}
            <div class="stack gap10" style="font-size:15.5px;line-height:1.65">
              ${body1List.map(p => `<p class="m0">${esc(tx(p))}</p>`).join('')}
              ${dispPull ? `<blockquote style="margin:6px 0;padding:10px 14px;border-left:3px solid #F59E0B;background:var(--soft);border-radius:6px;font-style:italic">${esc(dispPull)}</blockquote>` : ''}
              ${body2List.map(p => `<p class="m0">${esc(tx(p))}</p>`).join('')}
            </div>
            ${n.docCode ? `
              <div class="panel panel-pad mt14 between items-center gap8">
                <strong class="small">${esc(n.docCode)}</strong>
                <button type="button" class="btn ghost sm" onclick="toast('${tr('Đang tải', 'Downloading')} ${esc(n.docCode)}.pdf...', false)">${icon('download','xs')} ${tr('Tải PDF', 'Download PDF')}</button>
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
                <strong class="small" style="display:block;margin-bottom:10px">${tr('Phê duyệt bản tin', 'Post Approval')}</strong>
                <div class="row gap8">
                  <button type="button" class="btn danger ghost grow" data-action="toggle-news-reject" data-id="${n.id}">${tr('Từ chối', 'Reject')}</button>
                  <button type="button" class="btn primary grow" data-action="approve-news" data-id="${n.id}">${tr('Phê duyệt', 'Approve')}</button>
                </div>
                ${inlineReject ? `
                  <form id="reject-news-form" data-id="${n.id}" class="stack gap8 mt12" novalidate>
                    <textarea name="reason" rows="2" placeholder="${esc(tr('Lý do từ chối...', 'Reason for rejection...'))}" required></textarea>
                    <button type="submit" class="btn danger">${tr('Xác nhận từ chối', 'Confirm Rejection')}</button>
                  </form>
                ` : ''}
              </div>
            ` : ''}
          </div>
          ${published ? mStickyFooter(`
            <button type="button" class="btn ${hasClapped ? 'primary' : 'ghost'}" data-action="pick-reaction" data-id="${n.id}" data-key="clap">👏 ${tr('Đồng lòng', 'Applaud')}</button>
            <button type="button" class="btn ${isRead ? 'gold-btn' : 'primary'} grow" data-action="toggle-read-news" data-id="${n.id}">${icon('checkCircle','sm')} ${isRead ? tr('Đã xác nhận đọc', 'Marked Read') : tr('Đánh dấu đã đọc', 'Mark as Read')}</button>
          `) : ''}
        </div>
      `;
    }
    return `
      <div class="news-article-page-wrap">
        <div class="mb16 row between items-center">
          <button type="button" class="btn ghost btn-sm" data-action="back-to-news">
            ${tr('← Quay lại Bản tin', '← Back to News')}
          </button>
          ${canEdit ? `<button type="button" class="btn ghost btn-sm" data-action="edit-news" data-id="${n.id}">${icon('file','sm')} ${tr('Chỉnh sửa bài viết', 'Edit Post')}</button>` : ''}
        </div>

        ${!published ? `
          <div class="notice mb20" style="background:${n.status === 'rejected' ? '#FEF2F2' : '#FEF3C7'};border-color:${n.status === 'rejected' ? '#FCA5A5' : '#F59E0B'};color:${n.status === 'rejected' ? '#991B1B' : '#92400E'}">
            ${n.status === 'pending'
              ? tr(`<strong>⏳ Đang chờ phê duyệt:</strong> Bản thảo đang chờ ${n.emergency ? 'Tổng Giám đốc' : 'Trưởng phòng HR / Trưởng bộ phận / Ban Giám đốc'} kiểm duyệt. Chưa công bố cho toàn nhà máy.`, `<strong>⏳ Pending approval:</strong> Draft awaiting review by ${n.emergency ? 'General Director' : 'HR Manager / Dept Manager / Executive Board'}. Not yet published.`)
              : n.status === 'rejected'
                ? `<strong>✕ ${tr('Cần chỉnh sửa', 'Needs revision')} (${esc(personName(n.rejectedBy) || tr('Quản lý', 'Manager'))}):</strong> ${esc(n.rejectReason || tr('Vui lòng rà soát lại nội dung.', 'Please review content.'))}`
                : tr('Bản nháp chưa xuất bản.', 'Unpublished draft.')}
            ${n.status === 'rejected' && canEdit ? `<div class="mt10"><button type="button" class="btn primary sm" data-action="edit-news" data-id="${n.id}">${icon('file','sm')} ${tr('Chỉnh sửa &amp; Gửi duyệt lại', 'Edit &amp; Resubmit')}</button></div>` : ''}
          </div>
        ` : ''}

        ${expired ? `
          <div class="notice mb20" style="background:#FEF2F2;border-color:#FCA5A5;color:#991B1B">
            ${tr('Văn bản đã hết hiệu lực. Không sử dụng để hướng dẫn nghiệp vụ hiện tại.', 'This document has expired. Do not use it for current operational guidance.')}
          </div>
        ` : ''}

        <article class="news-article-container">
          <!-- 2-column header: kicker/category vs validity -->
          <div class="row between items-center wrap gap12 mb12">
            <div class="news-article-kicker">
              <span>${esc(dispKicker)}</span>
              ${n.docNo ? `<span style="color:#64748B">· ${tr('Mã:', 'Ref:')} ${esc(n.docNo)}</span>` : ''}
            </div>
            <div class="news-article-validity ${expired ? 'expired' : 'valid'}">
              ${expired ? tr('● Đã hết hiệu lực', '● Expired') : tr('● Còn hiệu lực', '● Active')}
              <span class="small muted" style="margin-left:6px;font-weight:normal">${tr('Hạn:', 'Exp:')} ${dateLabel(n.expires)}</span>
            </div>
          </div>

          <!-- Large H1 Title -->
          <h1 class="news-article-title">${esc(dispTitle)}</h1>

          <!-- Meta row: Author, Published, Expiry, Read Status -->
          <div class="news-article-meta-row row between items-center wrap gap12 mb16">
            <div class="row gap16 wrap items-center">
              <span><span class="meta-label">${tr('Tác giả:', 'Author:')}</span> <strong>${esc(personName(n.author) || tx(n.author) || tr('Ban Giám đốc', 'Executive Board'))}</strong></span>
              <span><span class="meta-label">${tr('Ngày đăng:', 'Published:')}</span> <strong>${dateLabel(n.published || n.effective)}</strong></span>
              <span><span class="meta-label">${tr('Thời hạn:', 'Valid until:')}</span> <strong>${dateLabel(n.expires)}</strong></span>
              <span><span class="meta-label">${tr('Trạng thái:', 'Status:')}</span> <strong style="color:${isRead?'#15803D':'#D97706'}">${isRead ? tr('Đã đọc', 'Read') : tr('Chưa đọc', 'Unread')}</strong></span>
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
            ${n.caption ? `<div class="news-article-caption mb20">${esc(tx(n.caption))}</div>` : '<div class="mb20"></div>'}
          ` : ''}

          <!-- Lead / Standfirst -->
          ${dispLead ? `
            <div class="news-article-lead mb20" style="font-size:16px;font-weight:500;line-height:1.75;color:#1E3A8A;background:#F8FAFC;padding:16px 20px;border-left:4px solid #1E3A8A;border-radius:6px">
              ${esc(dispLead)}
            </div>
          ` : ''}

          <!-- Body 1 -->
          <div class="news-article-content mb20">
            ${body1List.map(p => `<p>${esc(tx(p))}</p>`).join('')}
          </div>

          <!-- Pullquote / Highlight Quote -->
          ${dispPull ? `
            <div class="article-pullquote mb24" style="margin:24px 0;padding:18px 24px;background:#FFFBEB;border-left:4px solid #F59E0B;border-radius:6px;font-style:italic;font-size:16px;color:#92400E;line-height:1.7">
              "${esc(dispPull)}"
            </div>
          ` : ''}

          <!-- Image 2 + Caption 2 -->
          ${img2 ? `
            <div class="news-article-body2-img-wrap mb8">
              <img class="news-article-body2-img" src="${img2}" alt="" onerror="this.onerror=null;this.src='ild.png';">
            </div>
            ${n.caption2 ? `<div class="news-article-caption mb20">${esc(tx(n.caption2))}</div>` : '<div class="mb20"></div>'}
          ` : ''}

          <!-- Body 2 -->
          ${body2List.length > 0 ? `
            <div class="news-article-content mb20">
              ${body2List.map(p => `<p>${esc(tx(p))}</p>`).join('')}
            </div>
          ` : ''}

          <!-- Signoff block -->
          ${(n.signedRole || n.signedBy) ? `
            <div class="news-article-signoff pt16 mt24" style="border-top:1px solid var(--line);text-align:right">
              <div style="font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:0.05em">${tr('THẨM QUYỀN KÝ DUYỆT', 'AUTHORIZED SIGNATORY')}</div>
              <div style="font-size:15px;font-weight:700;color:var(--text);margin-top:4px">${esc(tx(n.signedRole || 'Tổng Giám đốc'))}</div>
              <div style="font-size:14px;color:var(--muted);font-style:italic">${esc(tx(n.signedBy || 'Anh D'))}</div>
            </div>
          ` : ''}

          <!-- PDF Attachment -->
          ${n.docCode ? `
            <div class="panel panel-pad mt24 mb24 row between items-center wrap gap12 bg-soft" style="border:1px dashed var(--line);border-radius:8px;padding:14px 18px">
              <div class="row gap12 items-center">
                ${icon('document','lg')}
                <div>
                  <strong style="font-size:13.5px">${esc(n.docCode)}</strong>
                  <div class="small muted">${tr('Văn bản pháp quy có giá trị pháp lý nội bộ · Đính kèm theo quy định quản lý chất lượng', 'Official internal directive · Attached under quality management policy')}</div>
                </div>
              </div>
              <button type="button" class="btn ghost btn-sm" onclick="toast('${tr('Đang tải văn bản', 'Downloading')} ${esc(n.docCode)}.pdf...', false)">${icon('download','sm')} ${tr('Tải văn bản PDF', 'Download PDF')}</button>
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
                    <span>${tr('Đồng lòng', 'Applaud')}</span>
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
                  ${icon('checkCircle','sm')} ${isRead ? tr('Đã xác nhận đọc', 'Marked Read') : tr('Đánh dấu đã đọc', 'Mark as Read')}
                </button>
              </div>
            </div>
          ` : ''}

          <!-- Approval controls for management if pending -->
          ${canApprove ? `
            <div class="panel panel-pad mt24 bg-soft row between items-center wrap gap12" style="border:1px solid #FCD34D;background:#FFFBEB;border-radius:8px">
              <div>
                <strong style="color:#92400E">${tr('Phê duyệt bản tin từ cấp quản lý', 'Management Post Approval')}</strong>
              </div>
              <div class="row gap8">
                <button type="button" class="btn danger" data-action="toggle-news-reject" data-id="${n.id}">${icon('close','sm')} ${tr('Từ chối', 'Reject')}</button>
                <button type="button" class="btn primary" data-action="approve-news" data-id="${n.id}">${icon('checkCircle','sm')} ${tr('Phê duyệt & Đăng tải', 'Approve & Publish')}</button>
              </div>
            </div>

            ${inlineReject ? `
              <div class="inline-panel mt16" style="border-color:var(--danger)">
                <h4 style="color:var(--danger)">${tr('Nhập lý do từ chối bản tin', 'Enter rejection reason')}</h4>
                <form id="reject-news-form" data-id="${n.id}" class="mt12" novalidate>
                  <div class="field">
                    <textarea name="reason" rows="3" placeholder="${esc(tr('Nhập lý do để tác giả hiệu chỉnh lại...', 'Provide feedback so the author can revise...'))}" required></textarea>
                  </div>
                  <div class="row gap8 mt12" style="justify-content:flex-end">
                    <button type="button" class="btn ghost" data-action="toggle-news-reject" data-id="${n.id}">${S.common.cancel}</button>
                    <button type="submit" class="btn danger">${tr('Xác nhận Từ chối', 'Confirm Rejection')}</button>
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
