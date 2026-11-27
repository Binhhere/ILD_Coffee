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
    const view = state.newsView || 'active'; // 'active' or 'archive'
    const filterDept = state.newsDept || 'ALL'; // 'ALL', 'PRODUCTION', 'HSE', 'HR'
    const filterKind = state.newsKind || 'ALL'; // 'ALL', 'news', 'action', 'rule'

    // Filter published news
    let allNews = (db.news || []).filter(n => n.status === 'published');
    
    if (view === 'archive') {
      allNews = allNews.filter(n => n.expires && n.expires < ENV.businessDate);
    } else {
      allNews = allNews.filter(n => !n.expires || n.expires >= ENV.businessDate);
    }

    if (filterDept !== 'ALL') {
      allNews = allNews.filter(n => n.dept === filterDept || n.audience === filterDept || n.dept === 'ALL');
    }

    if (filterKind !== 'ALL') {
      allNews = allNews.filter(n => (n.kind || getArticleKind(n)) === filterKind);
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
        ${canCompose ? `<div class="news-top-actions mb16" style="display:flex;justify-content:flex-end"><button type="button" class="btn primary" data-action="compose-news">${icon('plus','sm')} Soạn bản tin</button></div>` : ''}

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
          <button type="button" class="btn small text-link muted" data-action="toggle-news-archive" style="display:inline-flex;align-items:center;gap:6px;background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:7px 14px;font-size:12.5px;color:var(--muted);white-space:nowrap">
            ${icon(view === 'archive' ? 'news' : 'clock', 'sm')}
            <span>${view === 'archive' ? 'Về bản tin hiện hành' : 'Văn bản hết hạn (Archive)'}</span>
          </button>
        </div>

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
            <h4 style="color:var(--ink);margin:0 0 4px">Không tìm thấy bản tin phù hợp</h4>
            <p class="small muted" style="margin:0">Thử đổi khối phòng ban hoặc thể loại văn bản khác.</p>
          </div>
        `}
      </div>
    `;
  }

  function storyHTML(n) {
    const u = currentUser();
    const isRead = n.readBy && n.readBy.includes(u?.id);
    const expired = n.expires && n.expires < ENV.businessDate;
    const imgUrl = n.image ? (photos[n.image] || photos.factory) : photos.factory;
    const deptLabel = n.dept === 'HR' ? 'Nhân sự' : (n.dept === 'HSE' ? 'An toàn' : (n.dept === 'PRODUCTION' ? 'Sản xuất' : 'iLD Coffee'));
    const pubDate = n.published ? n.published.split('-').slice(1).reverse().join('/') : '31/10';

    return `
      <article class="story ${expired ? 'expired' : ''}" data-action="open-news" data-id="${n.id}" tabindex="0" role="button" aria-label="${esc(n.title)}">
        <img class="story-image" src="${imgUrl}" alt="" loading="lazy" onerror="this.src=photos.factory">
        <div class="story-body">
          ${expired ? `<span class="story-expired-badge mb8">${icon('clock','sm')} ĐÃ HẾT HẠN</span>` : ''}
          <h3>${esc(n.title)}</h3>
          <p class="story-description">${esc(n.excerpt || n.summary || '')}</p>
          <div class="story-foot">
            <span>${pubDate} · ${deptLabel}</span>
            <span class="story-read-status ${isRead ? 'read' : 'unread'}">
              ${icon(isRead ? 'check' : 'clock', 'sm')}
              ${isRead ? 'Đã đọc' : 'Chưa đọc'}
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

    return `
      <div class="news-article-page-wrap">
        <div class="row between items-center mb20">
          <button type="button" class="btn ghost btn-sm" data-action="back-to-news">
            ← Hủy & Quay lại Bản tin
          </button>
          <h2 style="font-size:22px;font-weight:700;color:var(--text);margin:0">
            ${isEdit ? 'Chỉnh sửa bản tin: ' + esc(old.title) : 'Soạn bản tin & Thông tri mới'}
          </h2>
          <div style="width:120px"></div>
        </div>

        <div class="news-article-container" style="padding:28px 32px">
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
                  <span>Khẩn cấp (Ghim banner cảnh báo đầu trang)</span>
                </label>
              </div>
            </div>

            <!-- 3-col: Kind, Category & Dept -->
            <div class="grid col3 gap16" style="grid-template-columns: 1fr 1fr 1fr">
              <div class="field">
                <label for="news-kind" style="font-weight:600;font-size:13px">Loại hình văn bản <span style="color:#DC2626">*</span></label>
                <select id="news-kind" name="kind" required>
                  <option value="news" ${old?.kind === 'news' ? 'selected' : ''}>📰 Tin tức & Sự kiện</option>
                  <option value="action" ${old?.kind === 'action' ? 'selected' : ''}>⚡ Chỉ thị & Hành động</option>
                  <option value="rule" ${old?.kind === 'rule' ? 'selected' : ''}>📋 Quy chế & Chính sách</option>
                </select>
              </div>
              <div class="field">
                <label for="news-category" style="font-weight:600;font-size:13px">Chuyên mục <span style="color:#DC2626">*</span></label>
                <select id="news-category" name="category" required>
                  ${categories.map(c => `<option value="${c}" ${old?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-dept" style="font-weight:600;font-size:13px">Đơn vị phụ trách phê duyệt <span style="color:#DC2626">*</span></label>
                <select id="news-dept" name="dept" required>
                  ${depts.map(d => `<option value="${d.key}" ${old?.dept === d.key ? 'selected' : ''}>${d.label}</option>`).join('')}
                </select>
              </div>
            </div>

            <!-- 2-col: docNo & kicker -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-docNo" style="font-weight:600;font-size:13px">Mã số văn bản (docNo / code)</label>
                <input id="news-docNo" name="docNo" type="text" placeholder="Ví dụ: TB-TGĐ-2026/118, TB-HSE-2026/89" value="${esc(old?.docNo || '')}">
              </div>
              <div class="field">
                <label for="news-kicker" style="font-weight:600;font-size:13px">Nhãn thể loại nhỏ (kicker)</label>
                <input id="news-kicker" name="kicker" type="text" placeholder="Ví dụ: THÔNG BÁO KHẨN · AN TOÀN HSE" value="${esc(old?.kicker || '')}">
              </div>
            </div>

            <!-- Title -->
            <div class="field">
              <label for="news-title" style="font-weight:600;font-size:13px">Tiêu đề bài viết <span style="color:#DC2626">*</span></label>
              <input id="news-title" name="title" type="text" placeholder="Nhập tiêu đề trang trọng, rõ ràng..." value="${esc(old?.title || '')}" required minlength="6">
            </div>

            <!-- Lead / Standfirst / Summary -->
            <div class="field">
              <label for="news-lead" style="font-weight:600;font-size:13px">Đoạn dẫn nhập / Tóm tắt (lead / standfirst) <span style="color:#DC2626">*</span></label>
              <textarea id="news-lead" name="lead" rows="2" placeholder="Tóm tắt cô đọng 1-2 câu mở đầu cho bài viết..." required>${esc(old?.lead || old?.summary || '')}</textarea>
            </div>

            <!-- Primary Image & Caption -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-image" style="font-weight:600;font-size:13px">Ảnh bìa chính (Hero Image) <span style="color:#DC2626">*</span></label>
                <select id="news-image" name="image" required>
                  ${availablePhotos.map(p => `<option value="${p.key}" ${old?.image === p.key ? 'selected' : ''}>${p.label} (${p.key})</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="news-caption" style="font-weight:600;font-size:13px">Chú thích ảnh bìa chính (caption)</label>
                <input id="news-caption" name="caption" type="text" placeholder="Ví dụ: Khu vực bồn sấy và đường ống cứu hỏa" value="${esc(old?.caption || '')}">
              </div>
            </div>

            <!-- Body 1 -->
            <div class="field">
              <label for="news-body1" style="font-weight:600;font-size:13px">Nội dung thân bài - Phần 1 (body1) <span style="color:#DC2626">*</span></label>
              <textarea id="news-body1" name="body1" rows="5" placeholder="Nội dung chính các đoạn đầu tiên (mỗi đoạn cách nhau bằng một dòng trống)..." required>${esc(body1Val)}</textarea>
            </div>

            <!-- Pullquote / Highlight Quote -->
            <div class="field">
              <label for="news-pull" style="font-weight:600;font-size:13px">Trích dẫn nổi bật (pull / quote)</label>
              <input id="news-pull" name="pull" type="text" placeholder="Câu nói nổi bật, slogan hoặc thông điệp nhấn mạnh..." value="${esc(old?.pull || old?.quote || '')}">
            </div>

            <!-- Secondary Image Checkbox & Fields -->
            <div class="panel panel-pad bg-soft" style="border:1px dashed var(--line);border-radius:8px;padding:16px">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:600;font-size:13.5px;color:var(--text)">
                <input type="checkbox" id="has-image2-toggle" name="hasImage2" ${old?.image2 ? 'checked' : ''} onchange="document.getElementById('image2-fields-wrap').style.display = this.checked ? 'grid' : 'none'">
                <span>Đính kèm ảnh minh họa thứ 2 trong bài viết (image2)</span>
              </label>

              <div id="image2-fields-wrap" class="grid col2 gap16 mt14" style="display:${old?.image2 ? 'grid' : 'none'}">
                <div class="field">
                  <label for="news-image2" style="font-weight:600;font-size:13px">Ảnh minh họa 2</label>
                  <select id="news-image2" name="image2">
                    ${availablePhotos.map(p => `<option value="${p.key}" ${old?.image2 === p.key ? 'selected' : ''}>${p.label} (${p.key})</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label for="news-caption2" style="font-weight:600;font-size:13px">Chú thích ảnh 2 (caption2)</label>
                  <input id="news-caption2" name="caption2" type="text" placeholder="Ví dụ: Đội an toàn kiểm tra thiết bị trước giờ diễn tập" value="${esc(old?.caption2 || '')}">
                </div>
              </div>
            </div>

            <!-- Body 2 -->
            <div class="field">
              <label for="news-body2" style="font-weight:600;font-size:13px">Nội dung thân bài - Phần 2 (body2 - sau ảnh minh họa 2)</label>
              <textarea id="news-body2" name="body2" rows="4" placeholder="Nội dung chi tiết tiếp theo, các điều khoản kỹ thuật, phân công nhiệm vụ...">${esc(body2Val)}</textarea>
            </div>

            <!-- Signed By & Role -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-signedBy" style="font-weight:600;font-size:13px">Người ký duyệt (signedBy)</label>
                <input id="news-signedBy" name="signedBy" type="text" placeholder="Ví dụ: Đặng Quốc Dũng, Nguyễn Văn An" value="${esc(old?.signedBy || '')}">
              </div>
              <div class="field">
                <label for="news-signedRole" style="font-weight:600;font-size:13px">Chức vụ thẩm quyền (signedRole)</label>
                <input id="news-signedRole" name="signedRole" type="text" placeholder="Ví dụ: Tổng Giám đốc, Trưởng phòng HSE" value="${esc(old?.signedRole || '')}">
              </div>
            </div>

            <!-- DocCode & Tags -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-docCode" style="font-weight:600;font-size:13px">Mã văn bản PDF đính kèm (docCode)</label>
                <input id="news-docCode" name="docCode" type="text" placeholder="Ví dụ: PCCC-2026-Dien-tap-Q4" value="${esc(old?.docCode || '')}">
              </div>
              <div class="field">
                <label for="news-tags" style="font-weight:600;font-size:13px">Thẻ hashtag (phân cách bằng dấu phẩy)</label>
                <input id="news-tags" name="tags" type="text" placeholder="#HSE, #PCCC, #AnToanLaoDong" value="${esc(tagsVal)}">
              </div>
            </div>

            <!-- Effective & Expiry dates -->
            <div class="grid col2 gap16">
              <div class="field">
                <label for="news-effective" style="font-weight:600;font-size:13px">Ngày bắt đầu hiệu lực <span style="color:#DC2626">*</span></label>
                <input id="news-effective" name="effective" type="date" value="${old?.effective || ENV.businessDate}" required>
              </div>
              <div class="field">
                <label for="news-expires" style="font-weight:600;font-size:13px">Ngày hết hạn hiệu lực <span style="color:#DC2626">*</span></label>
                <input id="news-expires" name="expires" type="date" value="${old?.expires || '2026-12-31'}" required>
              </div>
            </div>

            <!-- Submit row -->
            <div class="row between items-center pt16 mt8" style="border-top:1px solid var(--line)">
              <button type="button" class="btn ghost" data-action="back-to-news">Hủy bỏ</button>
              <div class="row gap12">
                <button type="submit" class="btn primary">
                  ${icon('send','sm')} ${isEdit ? 'Lưu & Cập nhật bài viết' : 'Xuất bản bài viết'}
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

    const tags = tagsStr ? tagsStr.split(/[\s,]+/).filter(t => t.length > 0).map(t => t.startsWith('#') ? t : '#' + t) : [];
    const body1 = body1Text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    const body2 = body2Text ? body2Text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean) : [];
    const combinedBody = [...body1, ...body2];

    const isEdit = !!form.dataset.id;
    const old = isEdit ? (db.news || []).find(n => n.id === form.dataset.id) : null;
    const targetId = old ? old.id : ('N' + (db.news.length + 1));

    const fields = {
      id: targetId,
      no: old?.no || (String(db.news.length + 1).padStart(2, '0')),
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
      status: 'published',
      published: old?.published || ENV.businessDate,
      author: old?.author || u.id,
      approver: old?.approver || u.id,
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

    persist();
    showBrew('Đang cập nhật bản tin', '1013 → 0,5 mbar');
    setTimeout(() => {
      hideBrew();
      toast('Đã lưu bản tin thành công');
      go('news-article', targetId);
    }, 500);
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
    if (!newsApprover(u)) return toast(S.common.denied, true);
    const n = (db.news || []).find(item => item.id === id);
    if (!n) return toast(S.common.notFound, true);
    n.status = 'published';
    n.approver = u.id;
    n.approvedAt = ENV.businessDate;
    persist();
    toast('Đã phê duyệt và xuất bản bản tin');
    closeModal();
    renderPage();
  }

  function openRejectNews(id) {
    const u = currentUser();
    if (!newsApprover(u)) return toast(S.common.denied, true);
    const n = (db.news || []).find(item => item.id === id);
    if (!n) return toast(S.common.notFound, true);
    setModal('Từ chối bản tin', `
      <form id="reject-news-form" data-id="${n.id}" class="stack gap12">
        <p class="small muted">Vui lòng nhập lý do từ chối để tác giả hiệu chỉnh lại nội dung.</p>
        <div class="field">
          <label>Lý do từ chối *</label>
          <textarea name="reason" rows="3" required placeholder="Nhập lý do..."></textarea>
        </div>
        <div class="row end gap8 mt12">
          <button type="button" class="btn" onclick="closeModal()">Hủy</button>
          <button type="submit" class="btn danger">Xác nhận từ chối</button>
        </div>
      </form>
    `);
  }

  function submitRejectNews(form) {
    const u = currentUser();
    if (!newsApprover(u)) return toast(S.common.denied, true);
    const n = (db.news || []).find(item => item.id === form.dataset.id);
    if (!n) return toast(S.common.notFound, true);
    const reason = String(new FormData(form).get('reason') || '').trim();
    if (!reason) return toast('Vui lòng nhập lý do từ chối.', true);
    n.status = 'rejected';
    n.rejectReason = reason;
    n.rejectedAt = ENV.businessDate;
    n.rejectedBy = u.id;
    persist();
    toast('Đã từ chối bản tin');
    closeModal();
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
    const published = n.status === 'published';
    const expired = n.expires && n.expires < ENV.businessDate;
    const isRead = u && n.readBy && n.readBy.includes(u.id);
    const canApprove = !published && canApproveNews(n);
    const inlineReject = state.newsRejectOpen === id;
    const canEdit = u && (n.author === u.id || u.role === 'ADMIN' || u.role === 'HR') && newsWriter(u);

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

    return `
      <div class="news-article-page-wrap">
        <div class="mb16 row between items-center">
          <button type="button" class="btn ghost btn-sm" data-action="back-to-news">
            ← Quay lại Bản tin
          </button>
          ${canEdit ? `<button type="button" class="btn ghost btn-sm" data-action="edit-news" data-id="${n.id}">${icon('file','sm')} Chỉnh sửa bài viết</button>` : ''}
        </div>

        <div class="reading-progress" aria-label="Tiến độ đọc"><span id="reading-bar" style="width:0%"></span></div>

        ${!published ? `
          <div class="notice mb20" style="background:#FEF3C7;border-color:#F59E0B;color:#92400E">
            ${n.status === 'pending' ? 'Bản thảo đang chờ Ban Giám đốc / Trưởng phòng phê duyệt. Chưa công bố cho toàn nhà máy.' : 'Bản nháp chưa xuất bản.'}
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
              <img class="news-article-hero-img" src="${heroImg}" alt="" onerror="this.src=photos.factory">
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
              <img class="news-article-body2-img" src="${img2}" alt="" onerror="this.src=photos.factory">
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
              <div style="font-size:14px;color:var(--muted);font-style:italic">${esc(n.signedBy || 'Đặng Quốc Dũng')}</div>
            </div>
          ` : ''}

          <!-- PDF Attachment -->
          ${n.docCode ? `
            <div class="panel panel-pad mt24 mb24 row between items-center bg-soft" style="border:1px dashed var(--line);border-radius:8px;padding:14px 18px">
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
                <p class="small muted" style="margin:2px 0 0">Vui lòng kiểm tra kỹ nội dung, tài liệu đính kèm và phân quyền trước khi phê duyệt.</p>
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
