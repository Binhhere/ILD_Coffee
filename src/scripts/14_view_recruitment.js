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

  function getJobs() {
    if (db?.jobs && db.jobs.length) { S.jobs = db.jobs; return db.jobs; }
    return S.jobs || [];
  }

  function defaultBulkApprovedMsg(stageId, jobTitle) {
    const st = getRecruitStatus(stageId);
    return `Chúc mừng {Ứng viên}! Phòng Nhân sự iLD Coffee Việt Nam trân trọng thông báo hồ sơ ứng tuyển vị trí ${jobTitle} của bạn đã được lựa chọn chuyển sang bước: ${st.label}. Bộ phận Tuyển dụng sẽ phối hợp lịch cụ thể cùng bạn.`;
  }

  function defaultBulkRejectedMsg(jobTitle) {
    return `Cảm ơn {Ứng viên} đã quan tâm và ứng tuyển vị trí ${jobTitle} tại Công ty TNHH Cà phê iLD Việt Nam. Sau khi đánh giá tổng thể nhu cầu chuyên môn của đợt tuyển dụng này, Phòng Nhân sự rất tiếc chưa thể đồng hành cùng bạn ở vòng tiếp theo và xin phép lưu hồ sơ của bạn cho các cơ hội phù hợp sắp tới. Chúc bạn nhiều sức khỏe và thành công!`;
  }

  function renderRecruitment() {
    const u = currentUser();
    const canPostJob = u && recruiter(u);
    const isManager = u && (recruiter(u) || hrStaff(u) || ['HR_MANAGER','GENERAL_DIRECTOR'].includes(u.role));
    const jobs = getJobs();
    const allApps = visibleApplications();

    // 1. GÓC NHÌN NHÂN VIÊN (An): Danh sách Job mở để ứng tuyển/giới thiệu + Hồ sơ của tôi
    if (!isManager) {
      const myApps = u ? allApps.filter(a => a.owner === u.id) : [];
      const employeeTable = myApps.length ? `<div class="jb-table-wrap">
        <table class="jb-table">
          <thead>
            <tr>
              <th>Ứng viên</th>
              <th>${S.recruitment.position}</th>
              <th>${S.common.date}</th>
              <th>Giai đoạn</th>
              <th>Phản hồi từ HR</th>
            </tr>
          </thead>
          <tbody>
            ${myApps.map(a => {
              const lastNote = a.lastNotice || (a.history && a.history.length ? a.history[a.history.length - 1].note : '') || 'Đang theo dõi';
              const st = getRecruitStatus(a);
              return `
              <tr class="clickable" data-action="open-application" data-id="${a.id}" tabindex="0" aria-label="${esc(a.candidate)}">
                <td data-label="Ứng viên">
                  <div class="jb-cand-cell">
                    <span class="jb-mini-avatar">${esc(initials(a.candidate) || 'UV')}</span>
                    <div class="min-w-0">
                      <strong class="jb-cand-name">${esc(a.candidate)}</strong>
                      <div class="small muted">${a.type === 'internal' ? S.recruitment.internal : S.recruitment.external}${a.type === 'external' && !a.cv ? ` · <strong style="color:var(--st-red-fg)">${S.recruitment.missingDoc}</strong>` : ''}</div>
                    </div>
                  </div>
                </td>
                <td data-label="${S.recruitment.position}">${esc(jobs[a.job]?.title || '')}</td>
                <td data-label="${S.common.date}" class="num small muted">${shortDate(a.date)}</td>
                <td data-label="Giai đoạn"><span class="jb-stage-pill ${st.cls}">${esc(st.label)}</span></td>
                <td data-label="Phản hồi" class="small muted" style="max-width:300px;white-space:normal">${esc(lastNote)}</td>
              </tr>
            `;
            }).join('')}
          </tbody>
        </table>
      </div>` : empty('Bạn chưa nộp hoặc giới thiệu hồ sơ nào.');

      const openJobs = jobs.map((j, i) => ({ j, i })).filter(({ j }) => j.status !== 'closed');
      return heading(S.nav.recruitment, S.recruitment.description) + `
        <div class="between wrap gap12 mb16">
          <div class="section-heading" style="margin-bottom:0">
            <h1>${S.nav.recruitment}</h1>
            <span class="small muted">${openJobs.length} vị trí đang mở</span>
          </div>
        </div>
        <div class="job-list">${openJobs.map(({ j, i }) => `<article class="job"><div class="between"><span class="job-icon">${icon(['factory','tools','flask','coffee','clipboard'][i%5],'lg')}</span><span class="badge success">${icon('check','sm')}${j.openings ? j.openings + ' chỉ tiêu' : S.recruitment.openings}</span></div><span class="caption muted">${esc(j.department+S.common.dot+j.schedule)}</span><h3>${esc(j.title)}</h3><p>${esc(j.description)}</p>${j.deadline ? `<div class="caption muted mt8">${icon('clock','sm')} <span>Hạn nộp: <strong class="num">${esc(j.deadline)}</strong></span></div>` : ''}<div class="job-actions">${btn('Tự ứng tuyển','apply-job','user','primary',`data-index="${i}"`)}${btn('Giới thiệu đồng nghiệp','refer-job','users','btn-referral',`data-index="${i}"`)}</div></article>`).join('')}</div>
        <section class="mt48">
          <div class="section-heading"><h2>Hồ sơ đã nộp &amp; giới thiệu của tôi</h2><span class="caption muted">${myApps.length} hồ sơ</span></div>
          ${employeeTable}
        </section>`;
    }

    // 2. GÓC NHÌN HR / BAN GIÁM ĐỐC: Quản lý theo từng Job (Jobin-inspired)
    const openCount = jobs.filter(j => j.status !== 'closed').length;
    const totalOpenings = jobs.reduce((s, j) => s + (Number(j.openings) || 1), 0);
    const totalHired = allApps.filter(a => getRecruitStatus(a).id === 'hired' || a.trialConfirmed).length;
    const activeInPipeline = allApps.filter(a => ['interview', 'probation'].includes(getRecruitStatus(a).id)).length;
    const fillPct = totalOpenings > 0 ? Math.min(100, Math.round((totalHired / totalOpenings) * 100)) : 0;

    const jobFilter = state.jobStatusFilter || 'all';
    const q = normalize(state.recruitFilter?.search || '');
    const filteredJobs = jobs.map((j, i) => ({ j, i })).filter(({ j }) => {
      if (jobFilter === 'open' && j.status === 'closed') return false;
      if (jobFilter === 'closed' && j.status !== 'closed') return false;
      if (q && !normalize(j.title + ' ' + j.department).includes(q)) return false;
      return true;
    });

    const miniStages = [
      { id: 'received', label: 'Tiếp nhận', color: '#2563EB' },
      { id: 'screening', label: 'Thẩm định', color: '#7C3AED' },
      { id: 'waiting', label: 'Bổ sung', color: '#64748B' },
      { id: 'interview', label: 'Phỏng vấn', color: '#D97706' },
      { id: 'probation', label: 'Thử việc', color: '#0284C7' },
      { id: 'hired', label: 'Đã tuyển', color: '#16A34A' }
    ];

    return `
      <div class="tickets-page-container">
        <div class="tickets-page-header mb20">
          <div>
            <h1 class="page-title">${S.nav.recruitment} · Quản lý theo Vị trí</h1>
            <p class="small muted mt4">Chọn từng vị trí tuyển dụng để xem phễu ứng viên, duyệt chọn hàng loạt và gửi phản hồi tự động.</p>
          </div>
          <div class="row gap8 items-center">
            ${canPostJob ? btn('Đăng vị trí mới', 'open-new-job', 'plus', 'primary') : ''}
          </div>
        </div>

        <div class="jobin-kpi-grid mb20">
          <div class="jobin-kpi-card">
            <span class="jobin-kpi-label">Vị trí đang mở</span>
            <strong class="jobin-kpi-val num">${openCount}<span class="muted small"> / ${jobs.length}</span></strong>
            <small class="muted">Đang tiếp nhận hồ sơ nội bộ &amp; giới thiệu</small>
          </div>
          <div class="jobin-kpi-card">
            <span class="jobin-kpi-label">Tổng hồ sơ ứng viên</span>
            <strong class="jobin-kpi-val num">${allApps.length}</strong>
            <small class="muted">${allApps.filter(a => ['received','screening'].includes(getRecruitStatus(a).id)).length} hồ sơ chờ xử lý đầu vào</small>
          </div>
          <div class="jobin-kpi-card">
            <span class="jobin-kpi-label">Phỏng vấn &amp; Thử việc</span>
            <strong class="jobin-kpi-val num">${activeInPipeline}</strong>
            <small class="muted">Ứng viên đang đánh giá tay nghề tại xưởng</small>
          </div>
          <div class="jobin-kpi-card">
            <span class="jobin-kpi-label">Tỷ lệ lấp đầy chỉ tiêu</span>
            <strong class="jobin-kpi-val num" style="color:var(--success)">${fillPct}%</strong>
            <div class="jobin-kpi-bar"><span style="width:${fillPct}%"></span></div>
            <small class="muted">${totalHired}/${totalOpenings} chỉ tiêu đã tuyển</small>
          </div>
        </div>

        <div class="toolbar mb16">
          <div class="row gap8 wrap items-center">
            <button type="button" class="stage-filter-pill ${jobFilter==='all'?'active':''}" data-action="set-job-status-filter" data-status="all">
              <span>Tất cả vị trí</span><span class="stage-count num">${jobs.length}</span>
            </button>
            <button type="button" class="stage-filter-pill ${jobFilter==='open'?'active':''}" data-action="set-job-status-filter" data-status="open">
              <span class="stage-dot" style="background:#16A34A"></span><span>Đang tuyển</span><span class="stage-count num">${openCount}</span>
            </button>
            <button type="button" class="stage-filter-pill ${jobFilter==='closed'?'active':''}" data-action="set-job-status-filter" data-status="closed">
              <span class="stage-dot" style="background:#64748B"></span><span>Đã đóng</span><span class="stage-count num">${jobs.length - openCount}</span>
            </button>
          </div>
          <div class="recruit-search-wrap" style="min-width:260px">
            <span class="search-icon-prefix">${icon('search','sm')}</span>
            <input id="recruit-search" type="search" placeholder="Tìm theo tên vị trí hoặc phân xưởng..." value="${esc(state.recruitFilter?.search || '')}" aria-label="Tìm vị trí tuyển dụng">
          </div>
        </div>

        <div class="jobin-job-list">
          ${filteredJobs.length ? filteredJobs.map(({ j, i }) => {
            const jobApps = allApps.filter(a => a.job === i);
            const hiredInJob = jobApps.filter(a => getRecruitStatus(a).id === 'hired' || a.trialConfirmed).length;
            const maxStageCount = Math.max(1, ...miniStages.map(st => jobApps.filter(a => getRecruitStatus(a).id === st.id).length));
            const isClosed = j.status === 'closed';
            return `
              <article class="jobin-card clickable" data-action="open-job-detail" data-index="${i}" tabindex="0">
                <div class="jobin-card-left">
                  <div class="jobin-card-icon">${icon(['factory','tools','flask','coffee','clipboard'][i%5],'md')}</div>
                  <div class="jobin-card-info">
                    <div class="row gap8 items-center wrap">
                      <h3>${esc(j.title)}</h3>
                      <span class="badge ${isClosed ? 'st-slate' : 'st-green'}">${isClosed ? 'Đã đóng' : 'Đang tuyển'}</span>
                    </div>
                    <div class="small muted mt4">${esc(j.department)} · ${esc(j.schedule)}</div>
                    <div class="jobin-card-meta small muted mt6">
                      <span>${icon('clock','xs')} Hạn nộp: <strong class="num">${esc(j.deadline || '31/12/2026')}</strong></span>
                      <span>·</span>
                      <span>Chỉ tiêu: <strong class="num">${hiredInJob}/${j.openings || 1}</strong> đã tuyển</span>
                    </div>
                  </div>
                </div>
                <div class="jobin-mini-bars" aria-label="Biểu đồ ứng viên theo giai đoạn">
                  ${miniStages.map(st => {
                    const cnt = jobApps.filter(a => getRecruitStatus(a).id === st.id).length;
                    const barH = cnt > 0 ? Math.max(10, Math.round((cnt / maxStageCount) * 38)) : 4;
                    return `
                      <button type="button" class="jobin-bar-col ${cnt > 0 ? 'has-val' : ''}" data-action="open-job-stage" data-index="${i}" data-stage="${st.id}" title="Xem ${cnt} ứng viên ở bước ${st.label}">
                        <span class="jobin-bar-num num">${cnt}</span>
                        <span class="jobin-bar-track"><span class="jobin-bar-fill" style="height:${barH}px;background:${cnt > 0 ? st.color : 'var(--line)'}"></span></span>
                        <span class="jobin-bar-lbl">${st.label}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
                <div class="jobin-card-right">
                  <button type="button" class="btn ${jobApps.length ? 'primary' : 'ghost'}" data-action="open-job-detail" data-index="${i}">
                    <span>Quản lý ${jobApps.length} hồ sơ</span>${icon('right','sm')}
                  </button>
                </div>
              </article>
            `;
          }).join('') : empty('Không tìm thấy vị trí tuyển dụng phù hợp.')}
        </div>
      </div>
    `;
  }

  function renderJobDetailPage(jobIdxParam) {
    const u = currentUser();
    const jobs = getJobs();
    const isManager = u && (recruiter(u) || hrStaff(u) || ['HR_MANAGER','GENERAL_DIRECTOR'].includes(u.role));
    if (!isManager) {
      go('recruitment');
      return '';
    }
    let idx = Number(jobIdxParam);
    if (isNaN(idx) || idx < 0 || idx >= jobs.length) idx = state.selectedJob || 0;
    if (idx < 0 || idx >= jobs.length) idx = 0;
    state.selectedJob = idx;
    const job = jobs[idx];
    if (!job) return empty('Chưa có vị trí tuyển dụng.');

    const isRec = recruiter(u);
    const allApps = visibleApplications().filter(a => a.job === idx);
    const stageFilter = state.jobStageFilter || 'all';
    const typeFilter = state.recruitFilter?.type || 'all';
    const searchQ = normalize(state.recruitFilter?.search || '');
    const sortMode = state.recruitFilter?.sort || 'date-desc';
    const viewMode = state.recruitViewMode || 'list';
    const tab = state.jobDetailTab || 'pipeline';

    let apps = allApps.slice();
    if (stageFilter !== 'all') apps = apps.filter(a => getRecruitStatus(a).id === stageFilter);
    if (typeFilter !== 'all') apps = apps.filter(a => a.type === typeFilter);
    if (searchQ) {
      apps = apps.filter(a => normalize(
        a.candidate + ' ' + personName(a.owner) + ' ' + (a.specialty || '') + ' ' + (a.id || '')
      ).includes(searchQ));
    }
    if (sortMode === 'name-asc') {
      apps.sort((a, b) => String(a.candidate || '').localeCompare(String(b.candidate || ''), 'vi'));
    } else {
      apps.sort((a, b) => String(b.date || b.created || '').localeCompare(String(a.date || a.created || '')));
    }

    const activeUnfinished = allApps.filter(a => !['hired', 'rejected'].includes(getRecruitStatus(a).id));
    const validSelected = (state.selectedApps || []).filter(id => allApps.some(a => a.id === id));
    state.selectedApps = validSelected;
    const unselectedActive = activeUnfinished.filter(a => !validSelected.includes(a.id));
    const allVisibleSelected = apps.length > 0 && apps.every(a => validSelected.includes(a.id));

    const stageDotMap = { blue:'#2563EB', violet:'#7C3AED', slate:'#64748B', amber:'#D97706', green:'#16A34A', red:'#DC2626' };
    const stagePastelMap = {
      blue:   'jb-pill-blue',
      violet: 'jb-pill-violet',
      slate:  'jb-pill-slate',
      amber:  'jb-pill-amber',
      green:  'jb-pill-green',
      red:    'jb-pill-red'
    };

    const bulkMode = state.bulkActionMode || 'advance';
    const bulkTarget = state.bulkTargetStatus || 'interview';
    const bulkHtml = isRec && validSelected.length > 0 ? `
      <div class="bulk-recruit-panel mb16" id="bulk-recruit-panel">
        <div class="between wrap gap12 mb12">
          <div class="row gap10 items-center wrap">
            <span class="badge st-blue">Đã chọn <strong class="num">${validSelected.length}</strong> ứng viên</span>
            <button type="button" class="text-link" data-action="select-all-job-apps" data-index="${idx}">Chọn tất cả đang xử lý (${activeUnfinished.length})</button>
            <button type="button" class="text-link muted" data-action="clear-selected-apps">Bỏ chọn</button>
          </div>
          <div class="mode-segmented">
            <button type="button" class="mode-tab ${bulkMode==='advance'?'active':''}" data-action="set-bulk-mode" data-mode="advance">✓ Duyệt chọn &amp; Thông báo</button>
            <button type="button" class="mode-tab ${bulkMode==='reject'?'active':''}" data-action="set-bulk-mode" data-mode="reject">✕ Từ chối lịch sự</button>
          </div>
        </div>
        <form id="bulk-recruit-form" data-job="${idx}" novalidate>
          ${bulkMode === 'advance' ? `
            <div class="form-grid mb12">
              <div class="field">
                <label for="bulk-target-stage">Chuyển các hồ sơ đã chọn sang giai đoạn</label>
                <select id="bulk-target-stage" name="targetStage">
                  <option value="screening" ${bulkTarget==='screening'?'selected':''}>Thẩm định</option>
                  <option value="interview" ${bulkTarget==='interview'?'selected':''}>Hẹn phỏng vấn</option>
                  <option value="probation" ${bulkTarget==='probation'?'selected':''}>Thử việc</option>
                  <option value="hired" ${bulkTarget==='hired'?'selected':''}>Đã tuyển chính thức</option>
                </select>
              </div>
              <div class="field">
                <label>Biến cá nhân hóa hỗ trợ</label>
                <div class="small muted" style="padding-top:8px">Hệ thống tự thay <code>{Ứng viên}</code> bằng tên từng người khi gửi thông báo.</div>
              </div>
            </div>
            <div class="field mb12">
              <label for="bulk-approved-msg">Nội dung thông báo gửi tới ${validSelected.length} ứng viên được chọn</label>
              <textarea id="bulk-approved-msg" name="approvedMessage" rows="3">${esc(defaultBulkApprovedMsg(bulkTarget, job.title))}</textarea>
            </div>
            ${unselectedActive.length > 0 ? `
              <div class="bulk-unselected-box mb14">
                <label class="check">
                  <input type="checkbox" id="bulk-notify-unselected" name="notifyUnselected" ${state.bulkNotifyUnselected ? 'checked' : ''}>
                  <span><strong>Tự động gửi thư cảm ơn lịch sự</strong> tới <strong>${unselectedActive.length}</strong> hồ sơ còn lại chưa được chọn ở vị trí này</span>
                </label>
                <div id="bulk-unselected-msg-wrap" class="${state.bulkNotifyUnselected ? 'mt8' : 'hidden'}">
                  <textarea id="bulk-unselected-msg" name="rejectedMessage" rows="2">${esc(defaultBulkRejectedMsg(job.title))}</textarea>
                </div>
              </div>
            ` : ''}
            <div class="row gap8" style="justify-content:flex-end">
              <button type="submit" class="btn primary">${icon('send','sm')} Thực hiện duyệt &amp; Gửi thông báo</button>
            </div>
          ` : `
            <div class="field mb12">
              <label for="bulk-reject-msg">Lời nhắn từ chối lịch sự gửi tới ${validSelected.length} ứng viên đã chọn</label>
              <textarea id="bulk-reject-msg" name="rejectedMessage" rows="3">${esc(defaultBulkRejectedMsg(job.title))}</textarea>
            </div>
            <div class="row gap8" style="justify-content:flex-end">
              <button type="submit" class="btn danger">${icon('send','sm')} Xác nhận từ chối &amp; Gửi phản hồi</button>
            </div>
          `}
        </form>
      </div>
    ` : '';

    const listHtml = apps.length ? `<div class="jb-table-wrap">
      <table class="jb-table">
        <thead>
          <tr>
            ${isRec ? `<th class="jb-th-check"><input type="checkbox" data-action="toggle-select-all-visible" data-index="${idx}" ${allVisibleSelected?'checked':''} aria-label="Chọn tất cả hồ sơ đang hiển thị"></th>` : ''}
            <th>Ứng viên</th>
            <th>Chuyên môn</th>
            <th>Nguồn / Người giới thiệu</th>
            <th>Giai đoạn</th>
            <th>Hồ sơ CV</th>
            <th>Cập nhật</th>
            <th class="jb-th-arrow"><span class="sr-only">Chi tiết</span></th>
          </tr>
        </thead>
        <tbody>
          ${apps.map(a => {
            const isChecked = validSelected.includes(a.id);
            const st = getRecruitStatus(a);
            const dotColor = stageDotMap[st.hue] || '#64748B';
            const pastelCls = stagePastelMap[st.hue] || 'jb-pill-slate';
            const ownerPerson = person(a.owner);
            const ownerLabel = ownerPerson ? ownerPerson.name : personName(a.owner);
            const isActiveCand = !['hired', 'rejected'].includes(st.id);
            const cvPill = a.type === 'internal'
              ? '<span class="jb-doc-pill jb-doc-slate">Hồ sơ nội bộ</span>'
              : (a.cv ? '<span class="jb-doc-pill jb-doc-green">Đã nộp CV</span>' : '<span class="jb-doc-pill jb-doc-red">Thiếu CV</span>');
            const specLabel = a.specialty || job.department || job.title;
            return `
              <tr class="${isChecked ? 'jb-row-selected' : ''}">
                ${isRec ? `
                  <td class="jb-td-check">
                    <input type="checkbox" class="app-select-check" data-action="toggle-app-select" data-id="${a.id}" ${isChecked ? 'checked' : ''} aria-label="Chọn ${esc(a.candidate)}">
                  </td>
                ` : ''}
                <td class="clickable jb-td-name" data-action="open-application" data-id="${a.id}">
                  <div class="jb-user-cell">
                    <span class="jb-avatar">
                      ${esc(initials(a.candidate) || 'UV')}
                      ${isActiveCand ? '<span class="jb-online-dot" aria-hidden="true"></span>' : ''}
                    </span>
                    <div class="jb-user-meta">
                      <span class="jb-user-title">${esc(a.candidate)}</span>
                      <span class="jb-user-sub num">#${esc(a.id)}</span>
                    </div>
                  </div>
                </td>
                <td class="clickable jb-td-spec" data-action="open-application" data-id="${a.id}">
                  <span class="jb-cell-text">${esc(specLabel)}</span>
                </td>
                <td class="jb-td-source">
                  <div class="jb-source-cell">
                    <span class="jb-source-tag ${a.type==='internal'?'is-internal':'is-external'}">${a.type==='internal'?'Nội bộ':'Giới thiệu'}</span>
                    <span class="jb-source-owner">${esc(ownerLabel)}</span>
                  </div>
                </td>
                <td class="clickable" data-action="open-application" data-id="${a.id}">
                  <span class="jb-stage-pill ${pastelCls}">
                    <span class="jb-dot" style="background:${dotColor}"></span>
                    <span>${esc(st.label)}</span>
                  </span>
                </td>
                <td>${cvPill}</td>
                <td class="jb-td-date">
                  <div class="jb-date-cell">
                    <span class="num">${shortDate(a.date || a.created)}</span>
                    ${canConfirmTrial(a) ? `<button type="button" class="jb-trial-btn" data-action="confirm-trial" data-id="${a.id}">${icon('check','xs')} Qua thử việc</button>` : ''}
                  </div>
                </td>
                <td class="jb-td-arrow clickable" data-action="open-application" data-id="${a.id}">
                  <span class="jb-arrow-icon">${icon('right','sm')}</span>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>` : empty('Chưa có hồ sơ nào trong bộ lọc này.');

    const cardHtml = apps.length ? `<div class="jb-card-grid">
      ${apps.map(a => {
        const isChecked = validSelected.includes(a.id);
        const st = getRecruitStatus(a);
        const dotColor = stageDotMap[st.hue] || '#64748B';
        const pastelCls = stagePastelMap[st.hue] || 'jb-pill-slate';
        const ownerPerson = person(a.owner);
        const ownerLabel = ownerPerson ? ownerPerson.name : personName(a.owner);
        const isActiveCand = !['hired', 'rejected'].includes(st.id);
        const specLabel = a.specialty || job.department || job.title;
        const stepScore = st.id === 'hired' ? 4 : st.id === 'probation' ? 3 : st.id === 'interview' ? 2 : 1;
        const meterBars = [1, 2, 3, 4].map(n => `<span class="jb-fit-seg ${n <= stepScore ? 'is-on' : ''}" style="${n <= stepScore ? 'background:' + (st.id==='rejected'?'#DC2626':dotColor) : ''}"></span>`).join('');
        return `
          <article class="jb-cand-card ${isChecked ? 'is-selected' : ''}">
            <div class="jb-card-top">
              <div class="jb-card-person clickable" data-action="open-application" data-id="${a.id}">
                <span class="jb-avatar jb-avatar-lg">
                  ${esc(initials(a.candidate) || 'UV')}
                  ${isActiveCand ? '<span class="jb-online-dot" aria-hidden="true"></span>' : ''}
                </span>
                <div class="jb-card-idblock">
                  <h3 class="jb-card-name">${esc(a.candidate)}</h3>
                  <div class="jb-card-spec">${esc(specLabel)}</div>
                  <div class="jb-card-sub num">#${esc(a.id)} · ${shortDate(a.date || a.created)}</div>
                </div>
              </div>
              ${isRec ? `<input type="checkbox" class="app-select-check jb-card-check" data-action="toggle-app-select" data-id="${a.id}" ${isChecked ? 'checked' : ''} aria-label="Chọn ${esc(a.candidate)}">` : ''}
            </div>
            <div class="jb-card-mid clickable" data-action="open-application" data-id="${a.id}">
              <div class="jb-card-pills">
                <span class="jb-stage-pill ${pastelCls}">
                  <span class="jb-dot" style="background:${dotColor}"></span>
                  <span>${esc(st.label)}</span>
                </span>
                ${a.type === 'external' && !a.cv ? '<span class="jb-doc-pill jb-doc-red">Thiếu CV</span>' : ''}
              </div>
              <div class="jb-fit-meter" title="Tiến độ ${stepScore}/4 bước">${meterBars}</div>
            </div>
            <div class="jb-card-foot">
              <div class="jb-source-cell">
                <span class="jb-source-tag ${a.type==='internal'?'is-internal':'is-external'}">${a.type==='internal'?'Nội bộ':'Giới thiệu'}</span>
                <span class="jb-source-owner">${esc(ownerLabel)}</span>
              </div>
              ${canConfirmTrial(a)
                ? `<button type="button" class="jb-trial-btn" data-action="confirm-trial" data-id="${a.id}">${icon('check','xs')} Duyệt thử việc</button>`
                : `<button type="button" class="jb-card-open" data-action="open-application" data-id="${a.id}">Chi tiết ${icon('right','xs')}</button>`}
            </div>
          </article>
        `;
      }).join('')}
    </div>` : empty('Chưa có hồ sơ nào trong bộ lọc này.');

    const kanbanCols = [
      { id: 'received', label: 'Tiếp nhận', dot: '#2563EB' },
      { id: 'screening', label: 'Thẩm định', dot: '#7C3AED' },
      { id: 'interview', label: 'Hẹn phỏng vấn', dot: '#D97706' },
      { id: 'probation', label: 'Thử việc', dot: '#0284C7' },
      { id: 'hired', label: 'Đã tuyển', dot: '#16A34A' }
    ];
    const nextTargetMap = { received: 'screening', screening: 'interview', waiting: 'screening', interview: 'probation', probation: 'hired' };
    const nextShortLabel = { screening: 'Thẩm định', interview: 'Hẹn phỏng vấn', probation: 'Thử việc', hired: 'Đã tuyển' };
    const kanbanHtml = `
      <div class="jobin-kanban">
        ${kanbanCols.map(col => {
          const colApps = apps.filter(a => getRecruitStatus(a).id === col.id);
          return `
            <div class="jobin-kanban-col">
              <div class="jobin-kanban-head">
                <div class="row gap8 items-center">
                  <span class="stage-dot" style="background:${col.dot}"></span>
                  <strong>${col.label}</strong>
                </div>
                <span class="stage-count num">${colApps.length}</span>
              </div>
              <div class="jobin-kanban-cards">
                ${colApps.length ? colApps.map(a => {
                  const isChecked = validSelected.includes(a.id);
                  const nextSt = nextTargetMap[col.id];
                  return `
                    <div class="jobin-k-card ${isChecked ? 'is-selected' : ''}">
                      <div class="between items-center gap8 mb6">
                        ${isRec ? `<input type="checkbox" class="app-select-check" data-action="toggle-app-select" data-id="${a.id}" ${isChecked ? 'checked' : ''} aria-label="Chọn ${esc(a.candidate)}">` : '<span></span>'}
                        <span class="candidate-type-badge ${a.type==='internal'?'type-internal':'type-external'}">${a.type==='internal'?'Nội bộ':'Giới thiệu'}</span>
                      </div>
                      <button type="button" class="jobin-k-title" data-action="open-application" data-id="${a.id}">${esc(a.candidate)}</button>
                      <div class="small muted mt4">${esc(a.specialty || job.department)} · ${esc(personName(a.owner))}</div>
                      ${isRec && nextSt ? `
                        <div class="mt10">
                          <button type="button" class="btn ghost w100 jobin-k-next-btn" data-action="quick-advance-status" data-id="${a.id}" data-target="${nextSt}">
                            Chuyển → ${nextShortLabel[nextSt] || getRecruitStatus(nextSt).label}
                          </button>
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('') : `<p class="small muted text-center" style="padding:16px 0">Trống</p>`}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    const activeChips = [];
    if (stageFilter !== 'all') activeChips.push({ key: 'stage', label: 'Giai đoạn: ' + getRecruitStatus(stageFilter).label });
    if (typeFilter !== 'all') activeChips.push({ key: 'type', label: 'Nguồn: ' + (typeFilter === 'internal' ? 'Nội bộ' : 'Giới thiệu ngoài') });
    if (searchQ) activeChips.push({ key: 'search', label: 'Từ khóa: ' + (state.recruitFilter?.search || '') });
    if (sortMode !== 'date-desc') activeChips.push({ key: 'sort', label: 'Sắp xếp: Tên A–Z' });

    return `
      <div class="subpage-container jb-shell">
        <!-- Row 1: Job Header -->
        <div class="jb-row-header">
          <div class="jb-header-left">
            <button type="button" class="jb-icon-square" data-action="navigate" data-route="recruitment" title="Quay lại danh sách vị trí" aria-label="Quay lại danh sách vị trí">${icon('left','sm')}</button>
            <h1 class="jb-job-title">${esc(job.title)}</h1>
            <span class="jb-count-pill num">${allApps.length}</span>
            <span class="jb-status-tag ${job.status==='closed'?'is-closed':'is-open'}">${job.status==='closed'?'Đã đóng':'Đang tuyển'}</span>
          </div>
          <div class="jb-header-right">
            <button type="button" class="jb-icon-square ${tab==='info'?'is-active':''}" data-action="set-job-detail-tab" data-tab="${tab==='info'?'pipeline':'info'}" title="Thông tin chi tiết vị trí" aria-label="Thông tin chi tiết vị trí">${icon('info','sm')}</button>
            ${isRec ? `<button type="button" class="jb-outline-btn" data-action="toggle-job-status" data-index="${idx}">${icon(job.status==='closed'?'unlock':'lock','xs')} <span>${job.status==='closed'?'Mở lại vị trí':'Đóng vị trí'}</span></button>` : ''}
            ${isRec ? `<button type="button" class="jb-primary-btn" data-action="refer-job" data-index="${idx}">${icon('plus','xs')} <span>Thêm ứng viên</span></button>` : ''}
          </div>
        </div>

        ${tab === 'info' ? `
          <div class="panel panel-pad mt16">
            <div class="between wrap gap12 mb12">
              <h2>${esc(job.title)}</h2>
              <button type="button" class="btn ghost" data-action="set-job-detail-tab" data-tab="pipeline">${icon('left','xs')} Quay lại Pipeline ứng viên</button>
            </div>
            <p class="muted mt8">${esc(job.description)}</p>
            <dl class="detail-facts mt20">
              <dt>Phân xưởng / Bộ phận</dt><dd>${esc(job.department)}</dd>
              <dt>Thời gian làm việc</dt><dd>${esc(job.schedule)}</dd>
              <dt>Hạn nộp hồ sơ</dt><dd class="num">${esc(job.deadline || '31/12/2026')}</dd>
              <dt>Số lượng chỉ tiêu</dt><dd class="num">${job.openings || 1}</dd>
            </dl>
          </div>
        ` : `
          <!-- Row 2: Utility & View Switcher Toolbar -->
          <div class="jb-row-toolbar">
            <div class="jb-toolbar-left">
              <div class="jb-search">
                <span class="jb-search-ico">${icon('search','xs')}</span>
                <input id="recruit-search" type="search" placeholder="Tìm tên, mã hồ sơ, chuyên môn..." value="${esc(state.recruitFilter?.search || '')}">
              </div>
              <div class="jb-seg-group">
                <select id="recruit-filter-type" class="jb-seg-select" aria-label="Lọc theo nguồn ứng viên">
                  <option value="all">Nguồn: Tất cả</option>
                  <option value="internal" ${typeFilter==='internal'?'selected':''}>Nội bộ</option>
                  <option value="external" ${typeFilter==='external'?'selected':''}>Giới thiệu</option>
                </select>
                <button type="button" class="jb-seg-btn" data-action="reset-job-filters" title="Đặt lại bộ lọc" aria-label="Đặt lại bộ lọc">↻</button>
                <button type="button" class="jb-seg-btn ${sortMode!=='date-desc'?'is-active':''}" data-action="cycle-job-sort" title="Đổi thứ tự sắp xếp">
                  ${sortMode === 'name-asc' ? '↑ Tên A–Z' : '↓ Mới nhất'}
                </button>
              </div>
              <select id="job-detail-switcher" class="jb-job-select" aria-label="Chuyển nhanh vị trí tuyển dụng">
                ${jobs.map((j, i) => `<option value="${i}" ${i===idx?'selected':''}>${esc(j.title)} (${i===idx ? allApps.length : visibleApplications().filter(a=>a.job===i).length})</option>`).join('')}
              </select>
            </div>
            <div class="jb-toolbar-right">
              ${isRec ? `
                <div class="jb-seg-group">
                  <button type="button" class="jb-seg-btn ${allVisibleSelected?'is-active':''}" data-action="toggle-select-all-visible" data-index="${idx}" title="Chọn tất cả hồ sơ đang hiển thị">
                    ${icon('check','xs')} <span>${validSelected.length ? `Đã chọn (${validSelected.length})` : 'Chọn tất cả'}</span>
                  </button>
                  <button type="button" class="jb-seg-btn ${validSelected.length?'is-accent':''}" data-action="focus-bulk-panel" data-index="${idx}" title="Mở khung duyệt & gửi thông báo hàng loạt">
                    ${icon('send','xs')} <span>Phản hồi</span>
                  </button>
                </div>
              ` : ''}
              <div class="jb-view-switch" role="group" aria-label="Kiểu hiển thị hồ sơ">
                <button type="button" class="jb-view-btn ${viewMode==='list'?'is-active':''}" data-action="set-recruit-view" data-view="list">
                  <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
                  <span>Bảng</span>
                </button>
                <button type="button" class="jb-view-btn ${viewMode==='card'?'is-active':''}" data-action="set-recruit-view" data-view="card">
                  <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><rect x="2" y="2.5" width="5" height="4.5" rx="1" stroke="currentColor" stroke-width="1.4" fill="none"/><rect x="9" y="2.5" width="5" height="4.5" rx="1" stroke="currentColor" stroke-width="1.4" fill="none"/><rect x="2" y="9" width="5" height="4.5" rx="1" stroke="currentColor" stroke-width="1.4" fill="none"/><rect x="9" y="9" width="5" height="4.5" rx="1" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>
                  <span>Thẻ</span>
                </button>
                <button type="button" class="jb-view-btn ${viewMode==='kanban'?'is-active':''}" data-action="set-recruit-view" data-view="kanban">
                  <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><rect x="2" y="2.5" width="3.2" height="11" rx="0.8" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="6.4" y="2.5" width="3.2" height="8" rx="0.8" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="10.8" y="2.5" width="3.2" height="9.5" rx="0.8" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>
                  <span>Kanban</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Row 3: Job Meta & Removable Filter Chips -->
          <div class="jb-row-chips">
            <div class="jb-context-meta">
              <span>Phân xưởng: <strong>${esc(job.department)}</strong></span>
              <span class="jb-sep">·</span>
              <span>Chỉ tiêu: <strong class="num">${job.openings || 1}</strong></span>
              <span class="jb-sep">·</span>
              <span>Hạn nộp: <strong class="num">${esc(job.deadline || '31/12/2026')}</strong></span>
            </div>
            ${activeChips.length ? `
              <div class="jb-active-chips">
                ${activeChips.map(c => `
                  <span class="jb-chip">
                    <span>${esc(c.label)}</span>
                    <button type="button" class="jb-chip-x" data-action="clear-job-chip" data-chip="${c.key}" aria-label="Bỏ lọc ${esc(c.label)}">×</button>
                  </span>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <!-- Row 4: Underline Stage Tabs -->
          <div class="jb-stage-tabs" role="tablist">
            <button type="button" class="jb-stage-tab ${stageFilter==='all'?'is-active':''}" data-action="set-job-stage-filter" data-stage="all">
              <span>Tất cả</span>
              <span class="jb-tab-count num">${allApps.length}</span>
            </button>
            ${RECRUIT_STATUSES.map(st => {
              const cnt = allApps.filter(a => getRecruitStatus(a).id === st.id).length;
              return `
                <button type="button" class="jb-stage-tab ${stageFilter===st.id?'is-active':''}" data-action="set-job-stage-filter" data-stage="${st.id}">
                  <span class="jb-dot" style="background:${stageDotMap[st.hue]||'#64748B'}"></span>
                  <span>${esc(st.label)}</span>
                  <span class="jb-tab-count num">${cnt}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${bulkHtml}
          ${viewMode === 'kanban' ? kanbanHtml : (viewMode === 'card' ? cardHtml : listHtml)}
        `}
      </div>
    `;
  }

  function submitBulkRecruit(form) {
    const u = currentUser();
    const jobs = getJobs();
    const idx = Number(form.dataset.job);
    const job = jobs[idx];
    if (!u || !recruiter(u) || !job) return toast(S.common.denied, true);

    const fd = new FormData(form);
    const mode = state.bulkActionMode || 'advance';
    const jobApps = (db.applications || []).filter(a => a.job === idx);
    const selectedApps = jobApps.filter(a => (state.selectedApps || []).includes(a.id));
    if (!selectedApps.length) return toast('Vui lòng tích chọn ít nhất 1 ứng viên.', true);

    const fillVars = (tpl, cand, stageLbl) => String(tpl || '')
      .replace(/\{Ứng viên\}/g, cand)
      .replace(/\{Vị trí\}/g, job.title)
      .replace(/\{Giai đoạn\}/g, stageLbl || '');

    if (mode === 'advance') {
      const targetStage = String(fd.get('targetStage') || 'interview');
      const targetSt = getRecruitStatus(targetStage);
      const posTpl = String(fd.get('approvedMessage') || defaultBulkApprovedMsg(targetStage, job.title));
      const statusToStep = { received: 0, screening: 1, waiting: 1, interview: 2, probation: 3, hired: 4, rejected: 1 };

      selectedApps.forEach(a => {
        const from = a.status || getRecruitStatus(a).id;
        const msg = fillVars(posTpl, a.candidate, targetSt.label);
        a.status = targetStage;
        if (statusToStep[targetStage] !== undefined) a.step = statusToStep[targetStage];
        if (targetStage === 'hired') {
          a.trialConfirmed = true;
          a.trialConfirmedBy = u.id;
          a.trialConfirmedOn = ENV.businessDate;
        }
        a.lastNotice = msg;
        a.history = a.history || [];
        a.history.push({ at: ENV.businessDate, by: u.id, action: 'change_status', from, to: targetStage, note: msg });
        notify(a.owner, msg, 'recruitment', a.id, 'application');
      });

      let rejectedCount = 0;
      if (fd.has('notifyUnselected')) {
        const rejTpl = String(fd.get('rejectedMessage') || defaultBulkRejectedMsg(job.title));
        const unselected = jobApps.filter(a => !selectedApps.some(s => s.id === a.id) && !['hired', 'rejected'].includes(getRecruitStatus(a).id));
        unselected.forEach(a => {
          const from = a.status || getRecruitStatus(a).id;
          const msg = fillVars(rejTpl, a.candidate, 'Từ chối');
          a.status = 'rejected';
          a.rejected = true;
          a.rejectionReason = msg;
          a.lastNotice = msg;
          a.history = a.history || [];
          a.history.push({ at: ENV.businessDate, by: u.id, action: 'reject', from, to: 'rejected', note: msg });
          notify(a.owner, msg, 'recruitment', a.id, 'application');
          rejectedCount++;
        });
      }
      state.selectedApps = [];
      persist();
      renderPage(true);
      toast(`Đã duyệt ${selectedApps.length} hồ sơ sang "${targetSt.label}"${rejectedCount ? ` & gửi thư cảm ơn tới ${rejectedCount} hồ sơ còn lại` : ''}.`);
      playSound();
    } else {
      const rejTpl = String(fd.get('rejectedMessage') || defaultBulkRejectedMsg(job.title));
      selectedApps.forEach(a => {
        const from = a.status || getRecruitStatus(a).id;
        const msg = fillVars(rejTpl, a.candidate, 'Từ chối');
        a.status = 'rejected';
        a.rejected = true;
        a.rejectionReason = msg;
        a.lastNotice = msg;
        a.history = a.history || [];
        a.history.push({ at: ENV.businessDate, by: u.id, action: 'reject', from, to: 'rejected', note: msg });
        notify(a.owner, msg, 'recruitment', a.id, 'application');
      });
      state.selectedApps = [];
      persist();
      renderPage(true);
      toast(`Đã gửi phản hồi từ chối lịch sự tới ${selectedApps.length} ứng viên.`);
      playSound();
    }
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
      id: uid('J'),
      status: 'open',
      created: ENV.businessDate,
      title,
      department: department || 'Sấy lạnh',
      schedule: schedule || 'Tổ chuyền công nghệ',
      deadline: deadline || '31/12/2026',
      openings: isNaN(openings) || openings < 1 ? 1 : openings,
      description
    };
    if (!db.jobs) db.jobs = clone(S.jobs);
    db.jobs.unshift(newJob);
    (db.applications || []).forEach(a => { a.job = Number(a.job) + 1; });
    S.jobs = db.jobs;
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
      </dl>
      ${timelineMarkup}
      <div class="qr-wrap mt16">${qrSvg('APP:'+a.id,110)}<span class="caption muted">Mã QR hồ sơ (APP:${esc(a.id)})</span></div>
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
        ${backRow(a.candidate + ' · ' + (S.jobs[a.job]?.title || 'Ứng viên'), (isRec || hrStaff(u)) ? ('job-detail/' + a.job) : 'recruitment')}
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
