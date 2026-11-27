// === INTERNAL RECRUITMENT & APPLICATION TRACKING ===
function rewardLabel(a) {
    if(a.type==='internal')return S.recruitment.notApplicable;
    const st=getRecruitStatus(a);
    if(a.trialConfirmed||st.id==='hired'||st.type==='success')return S.recruitment.eligible;
    if(st.id==='probation')return S.recruitment.trial;
    return S.recruitment.notYet;
  }

  // === CANDIDATE AVATAR & VISUAL PIPELINE HELPERS ===
  function renderCandidateCell(a) {
    const name = a.candidate || 'Ứng viên';
    const inits = initials(name) || 'UV';
    const isInternal = a.type === 'internal';
    const ownerPerson = person(a.owner);
    const ownerName = ownerPerson ? ownerPerson.name : personName(a.owner);

    return `
      <div class="candidate-profile-cell">
        <span class="candidate-avatar" aria-hidden="true">${esc(inits)}</span>
        <div class="candidate-info">
          <h3 class="candidate-name">${esc(name)}</h3>
          <div class="candidate-meta small muted">
            <span class="candidate-type-badge ${isInternal ? 'type-internal' : 'type-external'}">
              ${isInternal ? S.recruitment.internal : S.recruitment.external}
            </span>
            ${!isInternal && ownerName ? `<span class="candidate-referrer"> · Người GT: <strong>${esc(ownerName)}</strong></span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  const PIPELINE_STEPS = [
    { id: 'received',  label: 'Tiếp nhận',  icon: 'inbox' },
    { id: 'screening', label: 'Thẩm định', icon: 'filter' },
    { id: 'interview', label: 'Phỏng vấn', icon: 'users' },
    { id: 'probation', label: 'Thử việc',  icon: 'briefcase' },
    { id: 'hired',     label: 'Đã tuyển',  icon: 'check' }
  ];

  function renderCandidatePipeline(a) {
    const st = getRecruitStatus(a);
    const statusId = st.id;
    const isRejected = statusId === 'rejected';
    const isWaiting = statusId === 'waiting';

    let currentIdx = 0;
    if (statusId === 'received') currentIdx = 0;
    else if (statusId === 'screening' || statusId === 'waiting') currentIdx = 1;
    else if (statusId === 'interview') currentIdx = 2;
    else if (statusId === 'probation') currentIdx = 3;
    else if (statusId === 'hired') currentIdx = 4;
    else if (isRejected) currentIdx = a.step !== undefined ? Math.min(a.step, 3) : 1;

    const stepsHtml = PIPELINE_STEPS.map((step, i) => {
      let stateCls = 'future';
      let iconContent = `<span class="future-num">${i + 1}</span>`;

      if (i < currentIdx || (statusId === 'hired' && i <= 4)) {
        stateCls = 'done';
        iconContent = icon('check', 'xs');
      } else if (i === currentIdx) {
        if (isRejected) {
          stateCls = 'rejected';
          iconContent = icon('close', 'xs');
        } else if (isWaiting) {
          stateCls = 'warning';
          iconContent = icon('clock', 'xs');
        } else {
          stateCls = 'active';
          iconContent = icon(step.icon, 'xs');
        }
      }

      return `
        <div class="pipeline-step-node ${stateCls}" title="${esc(step.label)}: ${stateCls === 'done' ? 'Đã hoàn tất' : stateCls === 'active' ? 'Hiện tại' : stateCls === 'warning' ? 'Chờ bổ sung' : stateCls === 'rejected' ? 'Dừng / Từ chối' : 'Chưa đến'}">
          <span class="step-dot">${iconContent}</span>
          <span class="step-label">${esc(step.label)}</span>
        </div>
      `;
    }).join('<div class="pipeline-step-connector"></div>');

    return `
      <div class="candidate-pipeline-wrap">
        <div class="pipeline-stepper-track">
          ${stepsHtml}
        </div>
        <div class="pipeline-badge-row">
          <span class="flat-status-pill ${st.cls}">${icon(st.icon,'xs')}${st.label}</span>
          ${a.type==='external' && !a.cv ? `<span class="flat-status-pill st-red" style="font-size:10.5px">${icon('alert','xs')}Thiếu CV</span>` : ''}
        </div>
      </div>
    `;
  }

  function renderScorecardCell(a) {
    // GHI CHÚ KỸ THUẬT:
    // Scorecard / Rating ứng viên đòi hỏi dữ liệu đánh giá từ Backend
    // (ví dụ: trường candidate.interviewScore hoặc candidate.rating do Hội đồng phỏng vấn ghi nhận).
    // Khi Backend chưa có dữ liệu, hiển thị văn bản tĩnh nhã nhặn, KHÔNG tự bịa số liệu giả, KHÔNG đóng khung giả làm nút bấm.
    if (a.interviewScore !== undefined && a.interviewScore !== null) {
      return `<div class="scorecard-val"><strong class="num">${a.interviewScore}</strong><span class="muted small">/100</span></div>`;
    }
    if (a.rating !== undefined && a.rating !== null) {
      return `<div class="scorecard-val"><strong class="num">${a.rating}</strong><span class="muted small">★</span></div>`;
    }
    return `<span class="scorecard-empty-label muted small" title="Scorecard sẽ hiển thị sau khi hội đồng đánh giá phỏng vấn">— Chưa chấm điểm</span>`;
  }

  function renderRecruitment() {
    const u = currentUser();
    // Phân quyền đăng tin tuyển: CHỈ DÀNH CHO HR RECRUITER (Mai Phương & Chị Yến). Giám đốc KHÔNG có quyền đăng tin.
    const canPostJob = u && recruiter(u);
    // Phân quyền theo dõi và quản lý hồ sơ: Mai Phương, Chị Yến, và Tổng Giám đốc Anh Dũng
    const isManager = u && (recruiter(u) || hrStaff(u) || ['HR_MANAGER','GENERAL_DIRECTOR'].includes(u.role));

    // Lọc tập dữ liệu ứng viên cơ sở
    let allApps = visibleApplications();
    if (!isManager && u) allApps = allApps.filter(a => a.owner === u.id);
    let apps = allApps.slice();

    const rf = state.recruitFilter;
    if(rf.search){const q=normalize(rf.search);apps=apps.filter(a=>normalize(a.candidate).includes(q)||normalize(personName(a.owner)).includes(q));}
    if(rf.job!=='all')apps=apps.filter(a=>String(a.job)===String(rf.job));
    if(rf.type!=='all')apps=apps.filter(a=>a.type===rf.type);
    if(rf.status&&rf.status!=='all')apps=apps.filter(a=>getRecruitStatus(a).id===rf.status);
    if(rf.sort==='date-desc')apps.sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
    else if(rf.sort==='date-asc')apps.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
    else if(rf.sort==='name-asc')apps.sort((a,b)=>a.candidate.localeCompare(b.candidate));

    // Chỉ số tổng quan (Summary Stat Cards) cho cấp Quản lý (đếm trực tiếp từ dữ liệu thực tế)
    const totalCount = allApps.length;
    const screeningCount = allApps.filter(a => ['received', 'screening', 'waiting'].includes(getRecruitStatus(a).id)).length;
    const interviewCount = allApps.filter(a => ['interview', 'probation'].includes(getRecruitStatus(a).id)).length;
    const hiredCount = allApps.filter(a => getRecruitStatus(a).id === 'hired' || a.trialConfirmed).length;
    const conversionPct = totalCount > 0 ? Math.round((hiredCount / totalCount) * 100) : 0;

    const statCards = `
      <div class="recruit-stats-grid">
        <div class="recruit-stat-card">
          <div class="stat-card-top">
            <span class="stat-card-title">Tổng hồ sơ</span>
            <span class="stat-card-icon st-blue">${icon('inbox','sm')}</span>
          </div>
          <div class="stat-card-num num">${totalCount}</div>
          <div class="stat-card-sub">Toàn bộ pipeline tuyển dụng</div>
        </div>
        <div class="recruit-stat-card">
          <div class="stat-card-top">
            <span class="stat-card-title">Thẩm định & Chờ bổ sung</span>
            <span class="stat-card-icon st-violet">${icon('filter','sm')}</span>
          </div>
          <div class="stat-card-num num">${screeningCount}</div>
          <div class="stat-card-sub">Hồ sơ ban đầu & giấy tờ</div>
        </div>
        <div class="recruit-stat-card">
          <div class="stat-card-top">
            <span class="stat-card-title">Phỏng vấn & Thử việc</span>
            <span class="stat-card-icon st-amber">${icon('users','sm')}</span>
          </div>
          <div class="stat-card-num num">${interviewCount}</div>
          <div class="stat-card-sub">Đang đánh giá trực tiếp</div>
        </div>
        <div class="recruit-stat-card">
          <div class="stat-card-top">
            <span class="stat-card-title">Đã tuyển dụng</span>
            <span class="stat-card-icon st-green">${icon('check','sm')}</span>
          </div>
          <div class="stat-card-num num">${hiredCount}</div>
          <div class="stat-card-sub">Hoàn tất đạt chuẩn</div>
        </div>
        <div class="recruit-stat-card">
          <div class="stat-card-top">
            <span class="stat-card-title">Tỷ lệ chuyển đổi</span>
            <span class="stat-card-icon st-red" style="background:#FDF2F4;color:#C8102E;border:1px solid rgba(200,16,46,0.18)">${icon('chart','sm')}</span>
          </div>
          <div class="stat-card-num num" style="color:#C8102E">${conversionPct}%</div>
          <div class="stat-card-sub">${hiredCount}/${totalCount} ứng viên trúng tuyển</div>
        </div>
      </div>
    `;

    // Thanh tìm kiếm & bộ lọc: Rút gọn placeholder để không bị cắt chữ, bổ sung icon kính lúp
    const toolbar = `<div class="recruit-toolbar">
      <div class="recruit-search-wrap">
        <span class="search-icon-prefix">${icon('search','sm')}</span>
        <input id="recruit-search" type="search" placeholder="Tìm theo tên ứng viên hoặc người giới thiệu" value="${esc(rf.search)}" aria-label="Tìm kiếm hồ sơ">
      </div>
      <div class="recruit-filters-row">
        <select id="recruit-filter-job" aria-label="Lọc theo vị trí">
          <option value="all">Tất cả vị trí (${S.jobs.length})</option>
          ${S.jobs.map((j,i)=>`<option value="${i}" ${rf.job===String(i)?'selected':''}>${esc(j.title)}</option>`).join('')}
        </select>
        <select id="recruit-filter-type" aria-label="Lọc theo hình thức">
          <option value="all">Tất cả hình thức</option>
          <option value="internal" ${rf.type==='internal'?'selected':''}>Ứng tuyển nội bộ</option>
          <option value="external" ${rf.type==='external'?'selected':''}>Giới thiệu ngoài</option>
        </select>
        <select id="recruit-filter-status" aria-label="Lọc theo trạng thái">
          <option value="all">Tất cả trạng thái (${RECRUIT_STATUSES.length})</option>
          ${RECRUIT_STATUSES.map(st=>`<option value="${st.id}" ${rf.status===st.id?'selected':''}>${st.label}</option>`).join('')}
        </select>
        <select id="recruit-sort" aria-label="Sắp xếp hồ sơ">
          <option value="date-desc" ${rf.sort==='date-desc'?'selected':''}>Ngày nộp: Mới nhất</option>
          <option value="date-asc" ${rf.sort==='date-asc'?'selected':''}>Ngày nộp: Cũ nhất</option>
          <option value="name-asc" ${rf.sort==='name-asc'?'selected':''}>Tên: A-Z</option>
        </select>
      </div>
    </div>`;

    // Bảng quản lý dashboard chuyên nghiệp cho Mai Phương, Chị Yến, Anh Dũng
    const managerTable = apps.length ? `<div class="table-wrap">
      <table class="recruit-dashboard-table">
        <thead>
          <tr>
            <th>${S.recruitment.candidate}</th>
            <th>${S.recruitment.position}</th>
            <th>Tiến độ Pipeline</th>
            <th class="text-center">Đánh giá (Scorecard)</th>
            <th>${S.recruitment.reward}</th>
            <th class="text-center cell-arrow"><span class="sr-only">Thao tác</span></th>
          </tr>
        </thead>
        <tbody>
          ${apps.map(a => `
            <tr class="clickable" data-action="open-application" data-id="${a.id}" tabindex="0" aria-label="${esc(a.candidate)}">
              <td data-label="${S.recruitment.candidate}">
                ${renderCandidateCell(a)}
              </td>
              <td data-label="${S.recruitment.position}">
                <div class="position-cell">
                  <span class="position-title font-medium">${esc(S.jobs[a.job]?.title || '')}</span>
                  <span class="position-dept small muted">${esc(S.jobs[a.job]?.department || '')}</span>
                </div>
              </td>
              <td data-label="Tiến độ" class="pipeline-column">
                ${renderCandidatePipeline(a)}
              </td>
              <td data-label="Đánh giá" class="text-center">
                ${renderScorecardCell(a)}
              </td>
              <td data-label="${S.recruitment.reward}">
                <span class="caption font-medium" style="color:var(--${a.trialConfirmed ? 'success' : a.step === 3 ? 'warn' : 'muted'})">
                  ${rewardLabel(a)}
                </span>
              </td>
              <td class="text-center cell-arrow">
                <span class="row-arrow muted">${icon('right','sm')}</span>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>` : empty();

    // Bảng cá nhân đơn giản, tinh gọn cho nhân viên (An)
    const employeeTable = apps.length ? `<div class="table-wrap">
      <table class="recruit-employee-table">
        <thead>
          <tr>
            <th>Hồ sơ / Ứng viên</th>
            <th>${S.recruitment.position}</th>
            <th>${S.common.date}</th>
            <th>${S.common.status}</th>
            <th>${S.recruitment.reward}</th>
          </tr>
        </thead>
        <tbody>
          ${apps.map(a => `
            <tr class="clickable" data-action="open-application" data-id="${a.id}" tabindex="0" aria-label="${esc(a.candidate)}">
              <td>
                <div class="profile-simple-cell">
                  <strong>${esc(a.candidate)}</strong>
                  <div class="small muted">${a.type === 'internal' ? S.recruitment.internal : S.recruitment.external}${a.type === 'external' && !a.cv ? ` · <strong style="color:var(--st-red-fg)">${S.recruitment.missingDoc}</strong>` : ''}</div>
                </div>
              </td>
              <td data-label="${S.recruitment.position}">${esc(S.jobs[a.job]?.title || '')}</td>
              <td data-label="${S.common.date}" class="num small muted">${shortDate(a.date)}</td>
              <td data-label="${S.common.status}">${applicationStatusBadge(a)}</td>
              <td data-label="${S.recruitment.reward}">
                <span class="caption" style="color:var(--${a.trialConfirmed ? 'success' : a.step === 3 ? 'warn' : 'muted'})">${rewardLabel(a)}</span>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>` : empty();

    return heading(S.nav.recruitment,S.recruitment.description)+`
      <div class="between wrap gap12 mb16">
        <div class="section-heading" style="margin-bottom:0"><h2>${S.recruitment.jobs}</h2><span class="small muted">${fmt(S.recruitment.jobCount,{n:S.jobs.length})}</span></div>
        ${canPostJob ? btn('Đăng vị trí mới','open-new-job','plus','primary') : ''}
      </div>
      <div class="job-list">${S.jobs.map((j,i)=>`<article class="job"><div class="between"><span class="job-icon">${icon(['factory','tools','flask','coffee','clipboard'][i%5],'lg')}</span><span class="badge success">${icon('check','sm')}${j.openings ? j.openings + ' chỉ tiêu' : S.recruitment.openings}</span></div><span class="caption muted">${esc(j.department+S.common.dot+j.schedule)}</span><h3>${esc(j.title)}</h3><p>${esc(j.description)}</p>${j.deadline ? `<div class="caption muted mt8">${icon('clock','sm')} <span>Hạn nộp: <strong class="num">${esc(j.deadline)}</strong></span></div>` : ''}<div class="job-actions">${btn('Tự ứng tuyển','apply-job','user','primary',`data-index="${i}"`)}${btn('Giới thiệu đồng nghiệp','refer-job','users','btn-referral',`data-index="${i}"`)}</div></article>`).join('')}</div>
      <section class="mt48">
        <div class="section-heading"><h2>${isManager ? 'Quản lý hồ sơ ứng viên' : 'Hồ sơ đã nộp của tôi'}</h2><span class="caption muted">${apps.length} hồ sơ</span></div>
        ${isManager ? statCards + toolbar + managerTable : employeeTable}
        <p class="caption muted mt16">${S.recruitment.rewardNote}</p>
      </section>`;
  }
  function applicationStatusBadge(a) {
    const st = getRecruitStatus(a);
    return `<span class="badge ${st.cls}">${icon(st.icon,'sm')}${st.label}</span>`;
  }

  function renderJobFormPage() {
    const u = currentUser();
    if (!u || !recruiter(u)) {
      return empty();
    }
    return `<div class="form-page-wrap">
      <div class="nav-back-row">
        <div>
          <h1>Đăng thông báo tuyển dụng</h1>
          <p class="small muted mt8">Tạo vị trí tuyển dụng nội bộ và tiếp nhận ứng viên cho nhà máy iLD Coffee</p>
        </div>
        ${btn(S.common.back,'back-to-recruitment','left')}
      </div>
      <div class="form-page-panel">
        <form id="new-job-form" novalidate>
          <div class="stack">
            <div class="field">
              <label for="new-job-title">Tiêu đề vị trí tuyển dụng <strong style="color:var(--st-red-fg)">*</strong></label>
              <input name="title" id="new-job-title" placeholder="VD: Kỹ sư vận hành máy sấy thăng hoa" maxlength="120" required>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="new-job-dept">Phân xưởng / Bộ phận</label>
                <select name="department" id="new-job-dept">
                  <option value="Sấy lạnh">Sấy lạnh</option>
                  <option value="Đóng gói">Đóng gói</option>
                  <option value="Trích ly">Trích ly</option>
                  <option value="Kỹ thuật">Kỹ thuật & Bảo trì</option>
                  <option value="QA lab">QA lab</option>
                  <option value="Kho vận">Kho & Logistics</option>
                  <option value="Nhân sự">Nhân sự & HC</option>
                </select>
              </div>
              <div class="field">
                <label for="new-job-sched">Thời gian làm việc</label>
                <select name="schedule" id="new-job-sched">
                  <option value="Toàn thời gian · Khối Sản xuất">Toàn thời gian · Khối Sản xuất</option>
                  <option value="Theo kế hoạch vận hành phân xưởng">Theo kế hoạch vận hành phân xưởng</option>
                  <option value="Giờ hành chính (HC)">Giờ hành chính (HC)</option>
                  <option value="Kế hoạch luân phiên xưởng">Kế hoạch luân phiên xưởng</option>
                </select>
              </div>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="new-job-deadline">Hạn nộp hồ sơ</label>
                <input name="deadline" id="new-job-deadline" type="text" placeholder="VD: 31/12/2026" value="31/12/2026">
              </div>
              <div class="field">
                <label for="new-job-openings">Số lượng chỉ tiêu</label>
                <input name="openings" id="new-job-openings" type="number" min="1" max="50" value="1">
              </div>
            </div>
            <div class="field">
              <label for="new-job-desc">Mô tả công việc & Yêu cầu cơ bản <strong style="color:var(--st-red-fg)">*</strong></label>
              <textarea name="description" id="new-job-desc" rows="4" placeholder="Nêu trách nhiệm chính, kiểm soát an toàn, yêu cầu kinh nghiệm..." maxlength="1000" required></textarea>
            </div>
          </div>
          <div class="row gap12 mt24" style="justify-content:flex-end">
            ${btn(S.common.cancel,'back-to-recruitment')}
            <button type="submit" class="btn primary">${icon('plus')} Đăng thông báo</button>
          </div>
        </form>
      </div>
    </div>`;
  }

  function submitNewJob(form) {
    const u = currentUser();
    // Phân quyền: CHỈ CÓ HR RECRUITER (Mai Phương & Chị Yến) được đăng tin tuyển dụng. Giám đốc KHÔNG có quyền đăng.
    if (!u || !recruiter(u)) {
      return toast(S.common.denied, true);
    }
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    const department = String(fd.get('department') || '').trim();
    const schedule = String(fd.get('schedule') || '').trim();
    const deadline = String(fd.get('deadline') || '').trim();
    const openings = parseInt(fd.get('openings') || '1', 10);
    const description = String(fd.get('description') || '').trim();

    if (!title || !description) return toast(S.common.required, true);

    const newJob = {
      title,
      department: department || 'Sấy lạnh',
      schedule: schedule || 'Tổ chuyền công nghệ',
      deadline: deadline || '31/12/2026',
      openings: isNaN(openings) || openings < 1 ? 1 : openings,
      description
    };
    S.jobs.unshift(newJob);
    if (!db.jobs) db.jobs = clone(S.jobs);
    else db.jobs.unshift(newJob);
    persist();
    toast('Đã đăng thông báo tuyển dụng thành công!');
    go('recruitment');
  }

function renderApplicationFormPage() {
    const u=currentUser(),ctx=state.formContext||{jobIndex:0,type:'internal'},job=S.jobs[ctx.jobIndex];
    if(!u||!job)return empty();
    const type=ctx.type;
    return `<div class="form-page-wrap">
      <div class="nav-back-row">
        <div><h1>${type==='internal'?S.recruitment.apply:S.recruitment.refer}</h1><p class="small muted mt8">${esc(job.title)} · ${esc(job.department)} · ${S.recruitment.factory}</p></div>
        ${btn(S.common.back,'back-to-recruitment','left')}
      </div>
      <div class="form-page-panel">
        <form id="application-form" data-job="${ctx.jobIndex}" data-type="${type}" novalidate>
          <div class="stack">
            <div class="field"><label for="candidate-name">${S.recruitment.name}</label><input name="name" id="candidate-name" maxlength="100" value="${type==='internal'?esc(u.name):''}" ${type==='internal'?'readonly':''}></div>
            ${type==='external'?`
              <div class="field"><label for="candidate-phone">${S.recruitment.phone}</label><input name="phone" id="candidate-phone" type="tel" inputmode="tel" placeholder="${S.recruitment.phonePlaceholder}" maxlength="12"></div>
              <div class="field"><label for="application-cv">${S.recruitment.cv}</label><input id="application-cv" name="cv" type="file" accept="application/pdf" class="sr-only"><button class="file-zone" type="button" data-action="choose-cv">${icon('upload')}<span><span id="application-cv-name">${S.recruitment.cv}</span><small class="muted" style="display:block">${S.recruitment.cvHelp}</small></span></button></div>
              <label class="check"><input name="consent" type="checkbox"><span>${S.recruitment.consent}</span></label>
            `:`
              <div class="field"><label for="candidate-code">${S.login.employeeCode}</label><input id="candidate-code" value="${esc(u.id)}" readonly></div>
              <p class="notice">${S.recruitment.autofill}</p>
            `}
          </div>
          <div class="row gap12 mt24" style="justify-content:flex-end">
            ${btn(S.common.cancel,'back-to-recruitment')}
            <button type="submit" class="btn primary">${icon('send')}${S.recruitment.send}</button>
          </div>
        </form>
      </div>
    </div>`;
  }

async function submitApplication(form) {
    const u=currentUser(),fd=new FormData(form),job=Number(form.dataset.job),type=form.dataset.type;clearError(form);if(!u||!S.jobs[job]||!['internal','external'].includes(type))return toast(S.common.denied,true);
    const name=type==='internal'?u.name:String(fd.get('name')||'').trim(),phone=String(fd.get('phone')||'').trim(),file=$('#application-cv')?.files[0];if(!validText(name,2,100))return formError(form,S.common.required);
    if(type==='external'&&!/^(0\d{9}|\+84\d{9})$/.test(phone))return formError(form,S.recruitment.phoneInvalid);
    if(type==='external'&&(!fd.has('consent')||!file||file.type!=='application/pdf'||file.size>1.5*1024*1024))return formError(form,S.recruitment.consentRequired);
    const guard=epoch;const submit=$('[type="submit"]',form);submit.disabled=true;
    try{
      const cv=type==='external'?await readFile(file):null;
      if(guard!==epoch)return;
      const initialStatus = (type==='external'&&!cv)?'waiting':'received';
      const a={
        id:uid('A'),
        job,
        type,
        candidate:name,
        phone:type==='external'?phone:'',
        owner:u.id,
        status:initialStatus,
        step:0,
        trialConfirmed:false,
        trialConfirmedBy:null,
        trialConfirmedOn:null,
        date:ENV.businessDate,
        cv,
        consent:type==='external',
        history:[{
          at:ENV.businessDate,
          by:u.id,
          action:'create',
          from:null,
          to:initialStatus,
          note:(type==='external'&&!cv)?'Chưa có CV - chuyển Chờ bổ sung':'Nộp hồ sơ ứng tuyển'
        }]
      };
      db.applications.push(a);
      db.people.filter(recruiter).forEach(p=>notify(p.id,fmt(S.recruitment.newApplicationNotice,{name,job:S.jobs[job].title}),'recruitment',a.id,'application'));
      persist();go('recruitment');toast(S.recruitment.sent);playSound();
    }catch{formError(form,S.common.fileError);submit.disabled=false;}
  }

  function openApplication(id) { go("application", id); return; 
    const a=visibleApplications().find(a=>a.id===id);if(!a)return toast(S.common.notFound,true);
    const u=currentUser(), isRecruiter=recruiter(u), st=getRecruitStatus(a);
    const isFinished = st.type === 'success' || st.type === 'fail';

    let actionButtons = btn(S.common.close, 'close-modal');
    if (isRecruiter) {
      if (!isFinished) {
        actionButtons += `
          ${btn('Yêu cầu bổ sung', 'recruit-req-info', 'clock', '', `data-id="${a.id}"`)}
          ${btn('Từ chối', 'recruit-reject-modal', 'close', 'danger', `data-id="${a.id}"`)}
          ${btn('Chuyển trạng thái', 'recruit-change-status-modal', 'arrow', '', `data-id="${a.id}"`)}
          ${btn('Xác nhận / Hoàn tất', 'recruit-confirm-success', 'checkCircle', 'primary', `data-id="${a.id}"`)}
        `;
      }
    }

    let timelineMarkup = '';
    if (isRecruiter) {
      timelineMarkup = `
        <div class="recruit-timeline mt24">
          <h4>Lịch sử trạng thái</h4>
          <div class="timeline-list">
            ${(a.history||[]).map(h=>{
              const toSt=getRecruitStatus(h.to||h.step);
              const fromSt=h.from?getRecruitStatus(h.from):null;
              const actor=person(h.by);
              return `
                <div class="timeline-item">
                  <div class="timeline-dot ${toSt.cls}"></div>
                  <div class="timeline-body">
                    <div class="between">
                      <span class="timeline-title"><strong>${toSt.label}</strong> ${fromSt?`<span class="muted small">(từ ${fromSt.label})</span>`:''}</span>
                      <span class="caption muted">${shortDate(h.at||h.date)}</span>
                    </div>
                    <div class="timeline-meta caption muted">${actor?esc(actor.name):'Hệ thống'} · ${actionLabel(h.action)}</div>
                    ${h.note?`<p class="timeline-note">${esc(h.note)}</p>`:''}
                  </div>
                </div>
              `;
            }).reverse().join('')}
          </div>
        </div>
      `;
    }

    setModal(S.recruitment.applicationTitle, `
      <h3>${esc(a.candidate)}</h3>
      <div class="row gap8 mt8 wrap">
        ${applicationStatusBadge(a)}
        <span class="small muted">${esc(S.jobs[a.job].title+S.common.dot+(a.type==='internal'?S.recruitment.internal:S.recruitment.external))}</span>
        ${isFinished?`<span class="badge neutral" style="font-size:11px">Đã kết thúc quy trình</span>`:''}
      </div>
      <dl class="detail-facts mt16">
        <dt>${S.recruitment.referrer}</dt><dd>${esc(personName(a.owner))}</dd>
        <dt>${S.common.date}</dt><dd>${dateLabel(a.date)}</dd>
        ${a.type==='external'?`
          <dt>${S.recruitment.phone}</dt><dd>${esc(a.phone||S.common.none)}</dd>
          <dt>${S.recruitment.cv}</dt><dd>${a.cv?btn(S.common.download,'download-cv','download','ghost',`data-id="${a.id}"`):`<span class="badge st-slate">${icon('alert','sm')}${S.recruitment.missingDoc}</span>`}</dd>
        `:''}
        <dt>${S.recruitment.reward}</dt><dd>${rewardLabel(a)}</dd>
      </dl>
      ${timelineMarkup}
      <div class="qr-wrap mt16">${qrSvg('APP:'+a.id,110)}<span class="caption muted">Mã QR hồ sơ (APP:${esc(a.id)})</span></div>
      <div class="notice mt16">${S.recruitment.rewardNote}</div>
      <div class="modal-actions">${actionButtons}</div>
    `, { type:'application', id:a.id, wide:true });
  }

  function openRecruitChangeStatusModal(id) {
    const a=db.applications.find(x=>x.id===id);if(!a||!recruiter(currentUser()))return toast(S.common.denied,true);
    setModal('Chuyển trạng thái hồ sơ', `
      <form id="recruit-change-status-form" data-id="${id}" novalidate>
        <p class="small muted mb16">Ứng viên: <strong>${esc(a.candidate)}</strong> · Vị trí: ${esc(S.jobs[a.job].title)}</p>
        <div class="field">
          <label for="change-status-select">Chọn trạng thái tiếp theo</label>
          <select id="change-status-select" name="status">
            ${RECRUIT_STATUSES.filter(s=>s.type!=='success'&&s.type!=='fail').map(s=>`
              <option value="${s.id}" ${s.id===(a.status||'received')?'selected':''}>${s.label}</option>
            `).join('')}
          </select>
        </div>
        <div class="field mt16">
          <label for="change-status-note">Ghi chú xử lý (tùy chọn)</label>
          <textarea id="change-status-note" name="note" rows="3" placeholder="Nhập ghi chú hoặc kết quả thẩm định..."></textarea>
        </div>
        <div class="modal-actions mt24">
          ${btn(S.common.cancel, 'close-submodal')}
          <button class="btn primary" type="submit">${icon('arrow')} Cập nhật trạng thái</button>
        </div>
      </form>
    `, { type:'recruit-change-status', id, wide:false });
  }

  function submitRecruitChangeStatus(form) {
    const id=form.dataset.id, a=db.applications.find(x=>x.id===id);
    if(!a||!recruiter(currentUser()))return toast(S.common.denied,true);
    const newStatus=String(new FormData(form).get('status')||''), note=String(new FormData(form).get('note')||'').trim();
    if(!newStatus)return;
    const from=a.status||getRecruitStatus(a).id;
    a.status=newStatus;
    const statusToStep={received:0,screening:1,waiting:1,interview:2,probation:3,hired:3,rejected:1};
    if(statusToStep[newStatus]!==undefined) a.step=statusToStep[newStatus];
    a.history=a.history||[];
    a.history.push({at:ENV.businessDate, by:state.userId, action:'change_status', from, to:newStatus, note});
    const targetSt=getRecruitStatus(newStatus);
    notify(a.owner, `Hồ sơ ${a.candidate} đã chuyển sang: ${targetSt.label}`, 'recruitment', a.id, 'application');
    persist(); renderPage(true); openApplication(id); toast(`Đã chuyển trạng thái: ${targetSt.label}`); playSound();
  }

  function openRecruitRequestInfoModal(id) {
    const a=db.applications.find(x=>x.id===id);if(!a||!recruiter(currentUser()))return toast(S.common.denied,true);
    setModal('Yêu cầu bổ sung hồ sơ', `
      <form id="recruit-req-info-form" data-id="${id}" novalidate>
        <p class="small muted mb16">Hồ sơ: <strong>${esc(a.candidate)}</strong> sẽ được chuyển sang trạng thái <strong>Chờ bổ sung</strong>.</p>
        <div class="field">
          <label for="req-info-note">Nội dung cần bổ sung <span class="danger">*</span></label>
          <textarea id="req-info-note" name="note" rows="3" placeholder="Ví dụ: Vui lòng bổ sung CV định dạng PDF hoặc giấy khám sức khỏe..." required></textarea>
        </div>
        <div class="modal-actions mt24">
          ${btn(S.common.cancel, 'close-submodal')}
          <button class="btn primary" type="submit">${icon('send')} Gửi yêu cầu</button>
        </div>
      </form>
    `, { type:'recruit-req-info', id, wide:false });
  }

  function submitRecruitRequestInfo(form) {
    const id=form.dataset.id, a=db.applications.find(x=>x.id===id);
    if(!a||!recruiter(currentUser()))return toast(S.common.denied,true);
    const note=String(new FormData(form).get('note')||'').trim();
    if(!note) return formError(form, S.common.required);
    const from=a.status||getRecruitStatus(a).id;
    a.status='waiting'; a.step=1;
    a.history=a.history||[];
    a.history.push({at:ENV.businessDate, by:state.userId, action:'request_info', from, to:'waiting', note});
    notify(a.owner, `Hồ sơ ${a.candidate} cần bổ sung: ${note}`, 'recruitment', a.id, 'application');
    persist(); renderPage(true); openApplication(id); toast('Đã gửi yêu cầu bổ sung hồ sơ'); playSound();
  }

  function openRecruitRejectModal(id) {
    const a=db.applications.find(x=>x.id===id);if(!a||!recruiter(currentUser()))return toast(S.common.denied,true);
    setModal('Từ chối hồ sơ ứng tuyển', `
      <form id="recruit-reject-form" data-id="${id}" novalidate>
        <p class="small muted mb16">Hồ sơ: <strong>${esc(a.candidate)}</strong> sẽ kết thúc và bị khóa.</p>
        <div class="field">
          <label for="reject-reason">Lý do từ chối (bắt buộc) <span class="danger">*</span></label>
          <textarea id="reject-reason" name="reason" rows="3" placeholder="Nhập lý do từ chối hồ sơ này..." required></textarea>
        </div>
        <div class="modal-actions mt24">
          ${btn(S.common.cancel, 'close-submodal')}
          <button class="btn danger" type="submit">${icon('close')} Xác nhận từ chối</button>
        </div>
      </form>
    `, { type:'recruit-reject', id, wide:false });
  }

  function submitRecruitReject(form) {
    const id=form.dataset.id, a=db.applications.find(x=>x.id===id);
    if(!a||!recruiter(currentUser()))return toast(S.common.denied,true);
    const reason=String(new FormData(form).get('reason')||'').trim();
    if(!reason) return formError(form, 'Vui lòng nhập lý do từ chối');
    const from=a.status||getRecruitStatus(a).id;
    a.status='rejected'; a.rejected=true; a.rejectionReason=reason;
    a.history=a.history||[];
    a.history.push({at:ENV.businessDate, by:state.userId, action:'reject', from, to:'rejected', note:reason});
    notify(a.owner, `Hồ sơ ${a.candidate} đã bị từ chối: ${reason}`, 'recruitment', a.id, 'application');
    persist(); renderPage(true); openApplication(id); toast('Đã từ chối hồ sơ tuyển dụng'); playSound();
  }

  function advanceCandidateStatus(id, nextStatus) {
    const a = db.applications.find(x => x.id === id);
    const u = currentUser();
    if (!a || !recruiter(u)) return toast(S.common.denied, true);
    const from = a.status || getRecruitStatus(a).id;
    const targetSt = getRecruitStatus(nextStatus);

    const statusToStep = { received: 0, screening: 1, waiting: 1, interview: 2, probation: 3, hired: 4, rejected: 1 };
    a.status = nextStatus;
    if (statusToStep[nextStatus] !== undefined) a.step = statusToStep[nextStatus];

    // Rich, authentic contextual notes avoiding repetitive generic text
    let note = '';
    if (nextStatus === 'screening') {
      note = 'Hoàn tất tiếp nhận hồ sơ sơ bộ, chuyển sang bộ phận chuyên môn thẩm định kỹ thuật.';
    } else if (nextStatus === 'interview') {
      note = 'Hồ sơ thẩm định đạt yêu cầu. Lên kế hoạch phỏng vấn chuyên môn và kiểm tra tay nghề tại nhà máy.';
      if (!a.interviewDate) {
        a.interviewDate = '30/10/2026 · 09:30';
        a.interviewLocation = 'Phòng Kỹ thuật & Phân xưởng cơ điện';
        a.interviewPanel = 'Trần Thị Mai Phương (HR), Nguyễn Minh Hoàng (Trưởng BP Sản xuất)';
        a.interviewFormat = 'Phỏng vấn chuyên môn & Kiểm tra tay nghề vận hành tủ điện';
      }
    } else if (nextStatus === 'probation') {
      note = 'Ứng viên đạt kết quả tốt trong buổi phỏng vấn & kiểm tra tay nghề. Bắt đầu giai đoạn thử việc.';
      if (!a.probationPeriod) {
        a.probationPeriod = '01/11/2026 – 31/12/2026 (60 ngày)';
        a.probationDept = S.jobs[a.job]?.department ? 'Phân xưởng ' + S.jobs[a.job]?.department : 'Khối Sản xuất';
        a.probationMentor = 'Lê Thị Yến (HRM) & Giám sát phân xưởng';
        a.probationTarget = 'Nắm vững quy trình vận hành và kiểm soát an toàn HSE phân xưởng.';
      }
    } else if (nextStatus === 'hired') {
      note = 'Đánh giá hoàn tất giai đoạn thử việc đạt yêu cầu. Xác nhận ký kết hợp đồng lao động chính thức.';
      a.trialConfirmed = true;
      a.trialConfirmedBy = u.id;
      a.trialConfirmedOn = ENV.businessDate;
    } else {
      note = `Chuyển trạng thái hồ sơ sang ${targetSt.label}.`;
    }

    a.history = a.history || [];
    a.history.push({
      at: ENV.businessDate,
      by: u.id,
      action: 'change_status',
      from,
      to: nextStatus,
      note
    });

    notify(a.owner, `Hồ sơ ${a.candidate} đã chuyển sang: ${targetSt.label}`, 'recruitment', a.id, 'application');
    persist();
    renderPage(true);
    toast(`Đã chuyển trạng thái: ${targetSt.label}`);
    playSound();
  }

  function confirmTrial(id) {
    const a = db.applications.find(a => a.id === id);
    if (!canConfirmTrial(a)) return toast(S.common.denied, true);
    advanceCandidateStatus(id, 'hired');
  }

  function downloadCV(id) {const a=visibleApplications().find(a=>a.id===id);if(!a||a.type!=='external')return toast(S.common.denied,true);if(a.cv?.data)return downloadDataFile(a.cv);const name=fmt(S.files.cvName,{name:normalize(a.candidate).replace(/ /g,'-')});downloadBlob(makeTextPdf([{title:S.recruitment.cv,lines:[a.candidate,S.jobs[a.job].title,a.phone,S.recruitment.consent]}]),name);}

  function renderStageInfoCard(a, st) {
    const statusId = st.id;
    if (statusId === 'interview') {
      return `
        <div class="stage-info-banner stage-banner-interview">
          <div class="stage-banner-header">
            <span class="stage-banner-icon">${icon('users','sm')}</span>
            <h4>Kế hoạch Phỏng vấn & Kiểm tra Tay nghề</h4>
            <span class="badge st-amber">Đang diễn ra</span>
          </div>
          <div class="stage-info-grid">
            <div class="stage-info-item">
              <span class="info-label">Thời gian phỏng vấn:</span>
              <strong class="info-val num">${esc(a.interviewDate || '30/10/2026 · 09:30')}</strong>
            </div>
            <div class="stage-info-item">
              <span class="info-label">Địa điểm:</span>
              <span class="info-val">${esc(a.interviewLocation || 'Phòng Kỹ thuật & Phân xưởng cơ điện')}</span>
            </div>
            <div class="stage-info-item">
              <span class="info-label">Hội đồng đánh giá:</span>
              <span class="info-val">${esc(a.interviewPanel || 'Trần Thị Mai Phương (HR), Nguyễn Minh Hoàng (Trưởng BP Sản xuất)')}</span>
            </div>
            <div class="stage-info-item">
              <span class="info-label">Hình thức:</span>
              <span class="info-val">${esc(a.interviewFormat || 'Phỏng vấn chuyên môn & Kiểm tra tay nghề vận hành tủ điện')}</span>
            </div>
          </div>
        </div>
      `;
    }
    if (statusId === 'probation') {
      return `
        <div class="stage-info-banner stage-banner-probation">
          <div class="stage-banner-header">
            <span class="stage-banner-icon">${icon('briefcase','sm')}</span>
            <h4>Thông tin Giai đoạn Thử việc</h4>
            <span class="badge st-amber">Đang thử việc</span>
          </div>
          <div class="stage-info-grid">
            <div class="stage-info-item">
              <span class="info-label">Thời hạn thử việc:</span>
              <strong class="info-val num">${esc(a.probationPeriod || '01/11/2026 – 31/12/2026 (60 ngày)')}</strong>
            </div>
            <div class="stage-info-item">
              <span class="info-label">Phân xưởng tiếp nhận:</span>
              <span class="info-val">${esc(a.probationDept || (S.jobs[a.job]?.department ? 'Phân xưởng ' + S.jobs[a.job]?.department : 'Khối Sản xuất'))}</span>
            </div>
            <div class="stage-info-item">
              <span class="info-label">Người hướng dẫn (Mentor):</span>
              <span class="info-val">${esc(a.probationMentor || 'Lê Thị Yến (HRM) & Giám sát phân xưởng')}</span>
            </div>
            <div class="stage-info-item">
              <span class="info-label">Mục tiêu đánh giá:</span>
              <span class="info-val">${esc(a.probationTarget || 'Vận hành độc lập theo quy trình an toàn HSE phân xưởng, tỷ lệ lỗi dưới 0.1%')}</span>
            </div>
          </div>
        </div>
      `;
    }
    if (statusId === 'waiting') {
      return `
        <div class="stage-info-banner stage-banner-waiting">
          <div class="stage-banner-header">
            <span class="stage-banner-icon">${icon('clock','sm')}</span>
            <h4>Hồ sơ Chờ bổ sung tài liệu</h4>
            <span class="badge st-amber">Cần hoàn thiện</span>
          </div>
          <p class="stage-waiting-note">
            ${esc(a.missingDocNote || (a.type === 'external' && !a.cv ? 'Hồ sơ giới thiệu ngoài chưa đính kèm tệp CV định dạng PDF. Vui lòng liên hệ người giới thiệu hoặc ứng viên để tải lên hồ sơ năng lực.' : 'Vui lòng bổ sung giấy tờ tùy thân, giấy khám sức khỏe hoặc chứng chỉ chuyên môn theo yêu cầu của phòng HR.'))}
          </p>
        </div>
      `;
    }
    return '';
  }

  function renderApplicationDetailPage(id) {
    const a = (visibleApplications() || []).find(app => app.id === id);
    const u = currentUser();
    if (!a) {
      toast(S.common.notFound, true);
      go('recruitment');
      return '';
    }
    const st = getRecruitStatus(a);
    const isRec = recruiter(u);
    const isTerminal = ['hired', 'rejected'].includes(st.id);
    const inlineMode = state.recruitInlineAction || null; // 'status' | 'info' | 'reject'

    // 1 Nút Chính (Primary CTA) cho bước chuyển tiếp hợp lý nhất
    let primaryCta = '';
    if (!isTerminal && isRec) {
      if (st.id === 'received') {
        primaryCta = `<button type="button" class="btn primary" data-action="quick-advance-status" data-id="${a.id}" data-target="screening">${icon('filter','sm')} Bắt đầu thẩm định</button>`;
      } else if (st.id === 'screening') {
        primaryCta = `<button type="button" class="btn primary" data-action="quick-advance-status" data-id="${a.id}" data-target="interview">${icon('users','sm')} Lên lịch phỏng vấn</button>`;
      } else if (st.id === 'waiting') {
        primaryCta = `<button type="button" class="btn primary" data-action="quick-advance-status" data-id="${a.id}" data-target="screening">${icon('checkCircle','sm')} Tiếp nhận bổ sung</button>`;
      } else if (st.id === 'interview') {
        primaryCta = `<button type="button" class="btn primary" data-action="quick-advance-status" data-id="${a.id}" data-target="probation">${icon('briefcase','sm')} Đạt phỏng vấn · Bắt đầu thử việc</button>`;
      } else if (st.id === 'probation') {
        primaryCta = `<button type="button" class="btn primary" data-action="confirm-trial" data-id="${a.id}">${icon('check','sm')} Xác nhận đạt thử việc</button>`;
      }
    }

    return `
      <div class="subpage-container">
        ${backRow(a.candidate + ' · ' + (S.jobs[a.job]?.title || 'Ứng viên'), 'recruitment')}
        <div class="panel panel-pad mb20">
          <div class="between wrap mb20">
            <div>
              <h2 style="margin:0 0 6px 0">${esc(a.candidate)}</h2>
              <p class="small muted">${esc(S.jobs[a.job]?.title || '')} · ${a.type==='internal'?S.recruitment.internal:S.recruitment.external}</p>
            </div>
            ${applicationStatusBadge(a)}
          </div>

          <dl class="detail-facts mb24">
            <dt>${S.recruitment.referrer}</dt><dd>${esc(personName(a.owner))}</dd>
            <dt>${S.common.date}</dt><dd class="num">${dateLabel(a.date)}</dd>
            ${a.type==='external'?`
              <dt>${S.recruitment.phone}</dt><dd class="num">${esc(a.phone)}</dd>
              <dt>${S.recruitment.cv}</dt><dd>${a.cv?btn(S.common.download,'download-cv','download','ghost',`data-id="${a.id}"`):'<span class="badge st-red">Chưa có CV</span>'}</dd>
            `:''}
            <dt>${S.recruitment.reward}</dt><dd>${rewardLabel(a)}</dd>
          </dl>

          ${renderStageInfoCard(a, st)}

          ${isRec ? `
            <div class="section-heading">
              <h4>Lịch sử trạng thái xử lý</h4>
            </div>
            <div class="recruit-timeline mb24">
              ${(a.history || []).map((h, i) => {
                const toSt = RECRUIT_STATUSES.find(s => s.id === (h.to || h.step)) || { label: h.to, cls: 'st-slate' };
                return `
                  <div class="timeline-item">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                      <div class="timeline-header">
                        <span class="timeline-actor"><strong>${esc(personName(h.by || 'Hệ thống'))}</strong></span>
                        <span class="timeline-action badge ${toSt.cls}">${esc(toSt.label)}</span>
                        <span class="timeline-date num">${dateLabel(h.at || h.date)}</span>
                      </div>
                      ${h.note ? `<div class="timeline-note">${esc(h.note)}</div>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${!isTerminal ? `
              <div class="row gap8 wrap mt20">
                ${primaryCta}
                <button type="button" class="btn ghost ${inlineMode==='info'?'active':''}" data-action="toggle-recruit-inline" data-mode="info">
                  ${icon('clock','sm')} Yêu cầu bổ sung
                </button>
                <button type="button" class="btn danger ghost ${inlineMode==='reject'?'active':''}" data-action="toggle-recruit-inline" data-mode="reject">
                  ${icon('close','sm')} Từ chối hồ sơ
                </button>
                <button type="button" class="btn ghost ${inlineMode==='status'?'active':''}" data-action="toggle-recruit-inline" data-mode="status">
                  ${icon('arrow','sm')} Chuyển trạng thái khác...
                </button>
              </div>

              ${inlineMode === 'status' ? `
                <div class="inline-panel mt16">
                  <h4>Chuyển trạng thái linh hoạt</h4>
                  <form id="recruit-change-status-form" data-id="${a.id}" class="mt12" novalidate>
                    <div class="field">
                      <label for="recruit-new-status">Chọn trạng thái tiếp theo</label>
                      <select name="status" id="recruit-new-status">
                        ${RECRUIT_STATUSES.filter(s => ['start','active','waiting'].includes(s.type)).map(s => `
                          <option value="${s.id}" ${s.id===st.id?'selected':''}>${s.label} (${s.type})</option>
                        `).join('')}
                      </select>
                    </div>
                    <div class="field mt12">
                      <label for="recruit-status-note">Ghi chú tiến trình</label>
                      <input name="note" id="recruit-status-note" placeholder="Nhập tóm tắt đánh giá hoặc lịch hẹn...">
                    </div>
                    <div class="row gap8 mt16" style="justify-content:flex-end">
                      <button type="button" class="btn ghost" data-action="toggle-recruit-inline" data-mode="">Hủy</button>
                      <button type="submit" class="btn primary">Lưu cập nhật</button>
                    </div>
                  </form>
                </div>
              ` : ''}

              ${inlineMode === 'info' ? `
                <div class="inline-panel mt16">
                  <h4>Yêu cầu ứng viên bổ sung thông tin</h4>
                  <form id="recruit-req-info-form" data-id="${a.id}" class="mt12" novalidate>
                    <div class="field">
                      <label for="recruit-info-note">Tài liệu hoặc thông tin cần bổ sung</label>
                      <textarea name="note" id="recruit-info-note" rows="3" placeholder="Ví dụ: Bổ sung CCCD công chứng, giấy khám sức khỏe đạt chuẩn..." required></textarea>
                    </div>
                    <div class="row gap8 mt16" style="justify-content:flex-end">
                      <button type="button" class="btn ghost" data-action="toggle-recruit-inline" data-mode="">Hủy</button>
                      <button type="submit" class="btn primary">Gửi yêu cầu & Chuyển Chờ bổ sung</button>
                    </div>
                  </form>
                </div>
              ` : ''}

              ${inlineMode === 'reject' ? `
                <div class="inline-panel mt16" style="border-color:var(--danger)">
                  <h4 style="color:var(--danger)">Từ chối hồ sơ ứng viên</h4>
                  <p class="small muted">Thao tác này sẽ đóng luồng tuyển dụng của ứng viên. Bắt buộc nhập lý do.</p>
                  <form id="recruit-reject-form" data-id="${a.id}" class="mt12" novalidate>
                    <div class="field">
                      <label for="recruit-reject-reason">Lý do từ chối (bắt buộc)</label>
                      <textarea name="reason" id="recruit-reject-reason" rows="3" placeholder="Ví dụ: Chưa phù hợp kinh nghiệm vận hành tủ điện phân xưởng..." required></textarea>
                    </div>
                    <div class="row gap8 mt16" style="justify-content:flex-end">
                      <button type="button" class="btn ghost" data-action="toggle-recruit-inline" data-mode="">Hủy</button>
                      <button type="submit" class="btn danger">Xác nhận Từ chối hồ sơ</button>
                    </div>
                  </form>
                </div>
              ` : ''}
            ` : `
              <div class="notice mt16">Hồ sơ đã kết thúc luồng xử lý và hoàn tất tuyển dụng.</div>
            `}
          ` : ''}
        </div>
      </div>
    `;
  }

  /* === NEWS DETAIL PAGE WITH INLINE REJECT FORM === */
