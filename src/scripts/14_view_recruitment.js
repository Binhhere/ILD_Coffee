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
    const name = tx(a.candidate || 'Ứng viên');
    const inits = initials(name) || 'UV';
    const isInternal = a.type === 'internal';
    const ownerName = personName(a.owner);

    return `
      <div class="candidate-profile-cell">
        <span class="candidate-avatar" aria-hidden="true">${esc(inits)}</span>
        <div class="candidate-info">
          <h3 class="candidate-name">${esc(name)}</h3>
          <div class="candidate-meta small muted">
            <span class="candidate-type-badge ${isInternal ? 'type-internal' : 'type-external'}">
              ${isInternal ? S.recruitment.internal : S.recruitment.external}
            </span>
            ${!isInternal && ownerName ? `<span class="candidate-referrer"> · ${tr('Người GT:', 'Ref:')} <strong>${esc(ownerName)}</strong></span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  const PIPELINE_STEPS = [
    { id: 'received',  get label() { return tr('Tiếp nhận', 'Received'); },  icon: 'inbox' },
    { id: 'screening', get label() { return tr('Thẩm định', 'Screening'); }, icon: 'filter' },
    { id: 'interview', get label() { return tr('Phỏng vấn', 'Interview'); }, icon: 'users' },
    { id: 'probation', get label() { return tr('Thử việc', 'Probation'); },  icon: 'briefcase' },
    { id: 'hired',     get label() { return tr('Đã tuyển', 'Hired'); },      icon: 'check' }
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
      let iconContent = icon(step.icon, 'xs');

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

      const tipStatus = stateCls === 'done'
        ? tr('Đã hoàn tất', 'Completed')
        : stateCls === 'active'
          ? tr('Hiện tại', 'Current')
          : stateCls === 'warning'
            ? tr('Chờ bổ sung', 'Awaiting docs')
            : stateCls === 'rejected'
              ? tr('Dừng / Từ chối', 'Stopped / Rejected')
              : tr('Chưa đến', 'Pending');
      return `
        <div class="pipeline-step-node ${stateCls}" title="${esc(step.label)}: ${esc(tipStatus)}">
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
          ${a.type==='external' && !a.cv ? `<span class="flat-status-pill st-red" style="font-size:10.5px">${icon('alert','xs')}${tr('Thiếu CV', 'Missing CV')}</span>` : ''}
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
    return `<span class="scorecard-empty-label muted small" title="${esc(tr('Scorecard sẽ hiển thị sau khi hội đồng đánh giá phỏng vấn', 'Scorecard appears after interview panel evaluation'))}">${tr('— Chưa chấm điểm', '— Not scored')}</span>`;
  }

  function getJobs() {
    if (db?.jobs && db.jobs.length) { S.jobs = db.jobs; return db.jobs; }
    return S.jobs || [];
  }

  function getRecruitmentDepts(jobs = getJobs()) {
    const base = ['Sấy lạnh', 'Kỹ thuật', 'QA lab', 'Đóng gói', 'Trích ly', 'Kho vận', 'Nhân sự'];
    const set = new Set([...jobs.map(j => j.department).filter(Boolean), ...base]);
    return Array.from(set);
  }

  function renderDeptFilterSelect(jobs, currentDept) {
    const depts = Array.from(new Set(jobs.map(j => j.department).filter(Boolean)));
    return `<select id="recruit-dept-filter" class="jb-filter-select" aria-label="${esc(tr('Lọc theo phòng ban', 'Filter by department'))}">
      <option value="all" ${currentDept === 'all' ? 'selected' : ''}>${esc(S.recruitment.deptFilterAll)}</option>
      ${depts.map(d => `<option value="${esc(d)}" ${currentDept === d ? 'selected' : ''}>${esc(tx(d))}</option>`).join('')}
    </select>`;
  }

  function renderJobCriteriaMeta(job) {
    const parts = [job?.field, job?.workLocation, job?.educationReq].filter(Boolean);
    if (!parts.length) return '';
    return `<div class="job-criteria-chips">
      ${job.field ? `<span class="job-criteria-chip">${icon('briefcase', 'xs')}<span>${esc(tx(job.field))}</span></span>` : ''}
      ${job.workLocation ? `<span class="job-criteria-chip">${icon('pin', 'xs')}<span>${esc(tx(job.workLocation))}</span></span>` : ''}
      ${job.educationReq ? `<span class="job-criteria-chip">${icon('book', 'xs')}<span>${esc(tx(job.educationReq))}</span></span>` : ''}
    </div>`;
  }

  function talentPoolQuotaStatus(userId, data = db) {
    const own = (data?.talentPool || []).filter(tp => tp.owner === userId);
    const selfCount = own.filter(tp => tp.kind === 'self').length;
    const refCount = own.filter(tp => tp.kind === 'referral').length;
    return { selfCount, refCount, canSelf: selfCount < 1, canRef: refCount < 3 };
  }

  function canDeleteTalentPool(tp, u = currentUser()) {
    return !!(u && tp && (tp.owner === u.id || hrStaff(u)));
  }

  function downloadTalentPoolCv(id) {
    const u = currentUser();
    const tp = (db?.talentPool || []).find(x => x.id === id);
    if (!tp || !u || (!hrStaff(u) && tp.owner !== u.id)) return toast(S.common.denied, true);
    if (tp.cv?.data) return downloadDataFile(tp.cv);
    const name = tp.cv?.name || fmt(S.files.cvName, { name: normalize(tp.candidate).replace(/ /g, '-') });
    downloadBlob(makeTextPdf([{ title: S.recruitment.talentPool, lines: [tp.candidate, tp.phone, tp.desiredDept || '', tp.specialty || '', tp.note || ''] }]), name);
  }

  function deleteTalentPoolEntry(id) {
    const u = currentUser();
    const tp = (db?.talentPool || []).find(x => x.id === id);
    if (!canDeleteTalentPool(tp, u)) return toast(S.common.denied, true);
    confirmDialog({
      title: tr('Xóa hồ sơ', 'Delete Candidate'),
      message: `${S.recruitment.talentPoolDeleteConfirm} (${tx(tp.candidate)} · ${tp.phone})`,
      confirmLabel: tr('Xóa hồ sơ', 'Delete'),
      danger: true,
      onConfirm: () => {
        db.talentPool = (db.talentPool || []).filter(x => x.id !== id);
        persist();
        renderPage(true);
        toast(S.recruitment.talentPoolDeleted);
      }
    });
  }

  function openTalentPoolForm(editId = null) {
    const u = currentUser();
    if (!u) return;
    if (!editId) {
      const q = talentPoolQuotaStatus(u.id);
      if (!q.canSelf && !q.canRef) {
        return toast(S.recruitment.talentPoolQuota, true);
      }
    }
    go('talent-pool-new', editId || null);
  }

  function exportRecruitmentCsv() {
    const u = currentUser();
    if (!u || !hrStaff(u)) return toast(S.common.denied, true);
    const jobs = getJobs();
    const apps = visibleApplications();
    const pool = db?.talentPool || [];
    const rows = [
      [
        tr('NHÓM', 'GROUP'),
        tr('MÃ', 'ID'),
        tr('VỊ TRÍ / PHÒNG BAN', 'POSITION / DEPARTMENT'),
        tr('NGÀNH NGHỀ', 'FIELD'),
        tr('ĐỊA ĐIỂM', 'LOCATION'),
        tr('BẰNG CẤP', 'EDUCATION'),
        tr('ỨNG VIÊN / CHỈ TIÊU', 'CANDIDATE / HEADCOUNT'),
        tr('SĐT', 'PHONE'),
        tr('LOẠI / NGƯỜI GỬI', 'SOURCE / SUBMITTER'),
        tr('TRẠNG THÁI / HẠN NỘP', 'STATUS / DEADLINE'),
        tr('ĐIỂM PHÙ HỢP (TB)', 'FIT SCORE (AVG)'),
        tr('NGÀY', 'DATE')
      ]
    ];
    jobs.forEach((j, idx) => {
      const exp = isJobExpired(j);
      rows.push([
        tr('TIN TUYỂN DỤNG', 'JOB OPENING'),
        j.id || `J${idx + 1}`,
        `${tx(j.title)} (${tx(j.department)})`,
        tx(j.field || ''),
        tx(j.workLocation || ''),
        tx(j.educationReq || ''),
        `${tr('Chỉ tiêu:', 'Headcount:')} ${j.openings || 1}`,
        '',
        tx(j.schedule || ''),
        `${j.status === 'closed' ? tr('Đã đóng', 'Closed') : (exp ? S.recruitment.expired : tr('Đang mở', 'Open'))} · ${tr('Hạn', 'Due')} ${j.deadline || ''}`,
        '',
        j.created || ''
      ]);
    });
    apps.forEach(a => {
      const job = jobs[a.job] || {};
      const avg = calcFitAverage(a.fitScore);
      rows.push([
        tr('HỒ SƠ ỨNG TUYỂN', 'APPLICATION'),
        a.id,
        `${tx(job.title || '')} (${tx(job.department || '')})`,
        tx(job.field || ''),
        tx(job.workLocation || ''),
        tx(job.educationReq || ''),
        tx(a.candidate),
        a.phone || '',
        `${a.type === 'internal' ? tr('Nội bộ', 'Internal') : tr('Giới thiệu ngoài', 'External Referral')} · ${personName(a.owner)}`,
        getRecruitStatus(a).label,
        avg ? `${avg}/5` : '',
        a.date || ''
      ]);
    });
    pool.forEach(tp => {
      rows.push([
        tr('KHO HỒ SƠ', 'TALENT POOL'),
        tp.id,
        tx(tp.desiredDept || tr('Tất cả', 'All')),
        tx(tp.specialty || ''),
        '',
        '',
        tx(tp.candidate),
        tp.phone || '',
        `${tp.kind === 'self' ? S.recruitment.talentPoolSelf : S.recruitment.talentPoolReferral} · ${personName(tp.owner)}`,
        tp.cv?.name || tr('CV đính kèm', 'Attached CV'),
        '',
        tp.updatedAt || tp.createdAt || ''
      ]);
    });
    downloadCsvRows(S.recruitment.csvFile, rows);
    toast(S.recruitment.exported);
  }

  function renderTalentPoolSection(u, isMobile, deptFilter = 'all') {
    const allPool = db?.talentPool || [];
    const isHr = hrStaff(u);
    const jobs = getJobs();
    let items = isHr ? allPool.slice() : allPool.filter(tp => tp.owner === u?.id);
    if (isHr && deptFilter !== 'all') {
      items = items.filter(tp => !tp.desiredDept || tp.desiredDept === deptFilter);
    }

    if (isMobile) {
      return `
        ${isHr ? `
          <div class="m-pad" style="background:var(--surface);border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <strong style="font-size:13px">${tr(`${items.length} hồ sơ`, `${items.length} profiles`)}</strong>
            ${renderDeptFilterSelect(jobs, deptFilter)}
          </div>
        ` : ''}
        <div class="m-pad stack gap10">
          ${items.length ? items.map(tp => `
            <article class="panel panel-pad stack gap8">
              <div class="between items-center gap8">
                <strong style="font-size:15px">${esc(tx(tp.candidate))}</strong>
                <span class="badge ${tp.kind === 'self' ? 'st-blue' : 'st-violet'} nowrap">${tp.kind === 'self' ? esc(S.recruitment.talentPoolSelf) : esc(S.recruitment.talentPoolReferral)}</span>
              </div>
              <div class="small muted">${esc(tx(tp.specialty || ''))}${tp.desiredDept ? ` · ${esc(tx(tp.desiredDept))}` : ''}</div>
              <div class="caption muted num">${tr('SĐT:', 'Tel:')} ${esc(tp.phone)} · ${esc(personName(tp.owner))} · ${dateLabel(tp.updatedAt || tp.createdAt)}</div>
              ${tp.note ? `<div class="caption muted">${esc(tx(tp.note))}</div>` : ''}
              <div class="row gap8 wrap mt4">
                <button type="button" class="btn ghost sm" data-action="download-talent-pool-cv" data-id="${esc(tp.id)}">${icon('download', 'xs')} ${tr('Tải CV', 'CV')}</button>
                <button type="button" class="btn ghost sm" data-action="copy-text" data-text="${esc(tp.phone)}">${icon('copy', 'xs')} ${tr('Chép SĐT', 'Copy Tel')}</button>
                ${!isHr && tp.owner === u?.id ? `<button type="button" class="btn ghost sm" data-action="edit-talent-pool" data-id="${esc(tp.id)}">${icon('edit', 'xs')} ${tr('Sửa', 'Edit')}</button>` : ''}
                ${canDeleteTalentPool(tp, u) ? `<button type="button" class="btn danger ghost sm" data-action="delete-talent-pool" data-id="${esc(tp.id)}">${icon('close', 'xs')} ${S.common.delete}</button>` : ''}
              </div>
            </article>
          `).join('') : mEmptyState({ iconName: 'inbox', title: S.recruitment.talentPoolEmpty })}
        </div>
      `;
    }

    return `
      <section class="talent-pool-section" id="talent-pool-section">
        ${items.length ? `
          <div class="jb-table-wrap">
            <table class="jb-table">
              <thead>
                <tr>
                  <th>${tr('Ứng viên', 'Candidate')}</th>
                  <th>${S.recruitment.phone}</th>
                  <th>${tr('Bộ phận / Chuyên môn', 'Dept / Specialty')}</th>
                  <th>${tr('Loại / Người gửi', 'Type / Submitter')}</th>
                  <th>${tr('Cập nhật', 'Updated')}</th>
                  <th>${tr('Thao tác', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                ${items.map(tp => `
                  <tr>
                    <td data-label="${tr('Ứng viên', 'Candidate')}"><strong>${esc(tx(tp.candidate))}</strong>${tp.note ? `<div class="caption muted">${esc(tx(tp.note))}</div>` : ''}</td>
                    <td data-label="${tr('SĐT', 'Phone')}" class="num">${esc(tp.phone)}</td>
                    <td data-label="${tr('Chuyên môn', 'Specialty')}"><div>${esc(tx(tp.desiredDept || tr('Tất cả', 'All')))}</div><div class="caption muted">${esc(tx(tp.specialty || ''))}</div></td>
                    <td data-label="${tr('Loại', 'Type')}"><span class="badge ${tp.kind === 'self' ? 'st-blue' : 'st-violet'}">${tp.kind === 'self' ? esc(S.recruitment.talentPoolSelf) : esc(S.recruitment.talentPoolReferral)}</span><div class="caption muted mt4">${esc(personName(tp.owner))}</div></td>
                    <td data-label="${tr('Cập nhật', 'Updated')}" class="num small muted">${shortDate(tp.updatedAt || tp.createdAt)}</td>
                    <td data-label="${tr('Thao tác', 'Actions')}">
                      <div class="row gap8" style="flex-wrap:nowrap;white-space:nowrap">
                        <button type="button" class="btn ghost sm" data-action="download-talent-pool-cv" data-id="${esc(tp.id)}">${icon('download', 'xs')} CV</button>
                        <button type="button" class="btn ghost sm" data-action="copy-text" data-text="${esc(tp.phone)}">${icon('copy', 'xs')} ${tr('SĐT', 'Tel')}</button>
                        ${!isHr && tp.owner === u?.id ? `<button type="button" class="btn ghost sm" data-action="edit-talent-pool" data-id="${esc(tp.id)}">${icon('edit', 'xs')} ${tr('Sửa', 'Edit')}</button>` : ''}
                        ${canDeleteTalentPool(tp, u) ? `<button type="button" class="btn danger ghost sm" data-action="delete-talent-pool" data-id="${esc(tp.id)}">${icon('close', 'xs')} ${S.common.delete}</button>` : ''}
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : empty(S.recruitment.talentPoolEmpty)}
      </section>
    `;
  }

  const RECRUIT_NEXT_STAGE = { received: 'screening', waiting: 'screening', screening: 'interview', interview: 'probation', probation: 'hired', rejected: 'screening' };

  function getNextRecruitStageId(app) {
    const curId = getRecruitStatus(app).id;
    if (curId === 'hired') return 'hired';
    return RECRUIT_NEXT_STAGE[curId] || 'screening';
  }

  function defaultBulkApprovedMsg(stageId, jobTitle) {
    const stageText = stageId === 'next' ? tr('{Giai đoạn}', '{Stage}') : getRecruitStatus(stageId).label;
    const dispJob = tx(jobTitle);
    return tr(
      `Chúc mừng {Ứng viên}! Phòng Nhân sự iLD Coffee Việt Nam trân trọng thông báo hồ sơ ứng tuyển vị trí ${dispJob} của bạn đã được lựa chọn chuyển sang giai đoạn: ${stageText}. Bộ phận Tuyển dụng sẽ phối hợp lịch cụ thể cùng bạn.`,
      `Congratulations {Candidate}! iLD Coffee Vietnam HR is pleased to inform you that your application for ${dispJob} has advanced to: ${stageText}. Our Recruitment Team will coordinate the schedule with you.`
    );
  }

  function defaultBulkRejectedMsg(jobTitle) {
    const dispJob = tx(jobTitle);
    return tr(
      `Cảm ơn {Ứng viên} đã quan tâm và ứng tuyển vị trí ${dispJob} tại Công ty TNHH Cà phê iLD Việt Nam. Sau khi đánh giá tổng thể nhu cầu chuyên môn của đợt tuyển dụng này, Phòng Nhân sự rất tiếc chưa thể đồng hành cùng bạn ở vòng tiếp theo và xin phép lưu hồ sơ của bạn cho các cơ hội phù hợp sắp tới. Chúc bạn nhiều sức khỏe và thành công!`,
      `Thank you {Candidate} for applying for ${dispJob} at iLD Coffee Vietnam. After reviewing overall requirements for this hiring cycle, we regret we cannot move forward at this time and will keep your profile on file for future openings. Wishing you every success!`
    );
  }

  function renderRecruitSubnav(u, isManager, activeTab, isMobile, opts = {}) {
    const tabs = [
      { key: 'jobs', label: S.recruitment.talentPoolTabJobs, mobileLabel: S.recruitment.talentPoolTabJobs, icon: 'briefcase' },
      { key: 'pool', label: S.recruitment.talentPool, mobileLabel: S.recruitment.talentPool, icon: 'inbox' },
      ...(isManager ? [{ key: 'manage', label: S.recruitment.talentPoolTabManage, mobileLabel: tr('Quản lý', 'Manage'), icon: 'chart' }] : [])
    ];
    if (isMobile) {
      return `
        <div class="m-seg-wrap" role="tablist" aria-label="${esc(tr('Phân mục Tuyển dụng', 'Recruitment Sections'))}">
          ${tabs.map(t => `<button type="button" class="m-seg-btn ${activeTab === t.key ? 'is-active' : ''}" data-action="set-recruit-subtab" data-tab="${t.key}" role="tab" aria-selected="${activeTab === t.key ? 'true' : 'false'}">${esc(t.mobileLabel)}</button>`).join('')}
        </div>
      `;
    }
    const canPostJob = u && recruiter(u);
    const jobs = opts.jobs || [];
    const deptFilter = opts.deptFilter || 'all';
    let rightActions = '';
    if (activeTab === 'jobs') {
      const countText = typeof opts.jobsCount === 'number' ? `<span class="small muted num">${tr(`${opts.jobsCount} vị trí đang mở`, `${opts.jobsCount} open positions`)}</span>` : '';
      rightActions = `${countText}${renderDeptFilterSelect(jobs, deptFilter)}`;
    } else if (activeTab === 'pool') {
      const isHr = hrStaff(u);
      const countText = isHr && typeof opts.poolCount === 'number' ? `<span class="small muted num">${tr(`${opts.poolCount} hồ sơ`, `${opts.poolCount} profiles`)}</span>` : '';
      const deptSel = isHr ? renderDeptFilterSelect(jobs, deptFilter) : '';
      rightActions = `${countText}${deptSel}${btn(S.recruitment.talentPoolNew, 'open-talent-pool-new', 'plus', 'primary')}`;
    } else if (activeTab === 'manage') {
      rightActions = `${hrStaff(u) ? btn(S.recruitment.exportAll, 'export-recruitment-csv', 'download', 'ghost') : ''}${canPostJob ? btn(tr('Đăng vị trí mới', 'Post Opening'), 'open-new-job', 'plus', 'primary') : ''}`;
    }
    return `
      <div class="tickets-page-header mb20">
        <nav class="subpage-nav-pills tickets-subnav" aria-label="${esc(tr('Phân mục Tuyển dụng', 'Recruitment Sections'))}">
          ${tabs.map(t => `<button type="button" class="subpage-pill${activeTab === t.key ? ' active' : ''}" data-action="set-recruit-subtab" data-tab="${t.key}"${activeTab === t.key ? ' aria-current="page"' : ''}>${icon(t.icon, 'sm')}${esc(t.label)}</button>`).join('')}
        </nav>
        ${rightActions ? `<div class="tickets-header-actions row gap8 items-center wrap">${rightActions}</div>` : ''}
      </div>
    `;
  }

  function renderRecruitment() {
    const u = currentUser();
    const canPostJob = u && recruiter(u);
    const isManager = u && (recruiter(u) || hrStaff(u) || ['HR_MANAGER','GENERAL_DIRECTOR'].includes(u.role));
    const validTabs = isManager ? ['jobs', 'pool', 'manage'] : ['jobs', 'pool'];
    const defaultTab = isManager ? 'manage' : 'jobs';
    const activeTab = validTabs.includes(state.recruitSubTab) ? state.recruitSubTab : defaultTab;
    const jobs = getJobs();
    const allApps = visibleApplications();
    const deptFilter = state.recruitDeptFilter || 'all';
    const isMob = typeof isMobileShell === 'function' && isMobileShell();

    // 1. TAB KHO HỒ SƠ (Chung cho tất cả: nhân viên xem hồ sơ của mình, HR xem kho chung & xóa)
    if (activeTab === 'pool') {
      if (isMob) {
        return `
          <div class="m-page m-has-fab">
            ${mTopbar({
              title: S.nav.recruitment,
              actionsHtml: `<button type="button" class="m-icon-btn" data-action="open-talent-pool-new" aria-label="${esc(S.recruitment.talentPoolNew)}">${icon('plus', 'sm')}</button>`,
              subRowHtml: renderRecruitSubnav(u, isManager, activeTab, true)
            })}
            ${renderTalentPoolSection(u, true, deptFilter)}
            ${mFab({ label: S.recruitment.talentPoolNew, iconName: 'plus', action: 'open-talent-pool-new' })}
          </div>
        `;
      }
      const allPool = db?.talentPool || [];
      const isHr = hrStaff(u);
      const poolCount = isHr
        ? allPool.filter(tp => deptFilter === 'all' || !tp.desiredDept || tp.desiredDept === deptFilter).length
        : allPool.filter(tp => tp.owner === u?.id).length;
      return `
        <div class="tickets-page-container">
          ${renderRecruitSubnav(u, isManager, activeTab, false, { jobs, deptFilter, poolCount })}
          ${renderTalentPoolSection(u, false, deptFilter)}
        </div>
      `;
    }

    // 2. TAB TUYỂN DỤNG (POV áp dụng cho TẤT CẢ role, kể cả A-B-C-D: xem vị trí mở, tự ứng tuyển / giới thiệu & hồ sơ của tôi)
    if (activeTab === 'jobs' || !isManager) {
      const myApps = u ? allApps.filter(a => a.owner === u.id) : [];
      const employeeTable = myApps.length ? `<div class="jb-table-wrap employee-applications">
        <table class="jb-table">
          <thead>
            <tr>
              <th>${tr('Ứng viên', 'Candidate')}</th>
              <th>${S.recruitment.position}</th>
              <th>${S.common.date}</th>
              <th>${tr('Giai đoạn', 'Stage')}</th>
              <th>${tr('Phản hồi từ HR', 'HR Update')}</th>
            </tr>
          </thead>
          <tbody>
            ${myApps.map(a => {
              const lastNote = tx(a.lastNotice || (a.history && a.history.length ? a.history[a.history.length - 1].note : '') || tr('Đang theo dõi', 'Tracking'));
              const st = getRecruitStatus(a);
              const candName = tx(a.candidate);
              return `
              <tr class="clickable" data-action="open-application" data-id="${a.id}" tabindex="0" aria-label="${esc(candName)}">
                <td data-label="${tr('Ứng viên', 'Candidate')}" class="employee-applicant">
                  <div class="jb-cand-cell">
                    <span class="jb-mini-avatar">${esc(initials(candName) || 'UV')}</span>
                    <div class="min-w-0">
                      <strong class="jb-cand-name">${esc(candName)}</strong>
                      <div class="small muted">${a.type === 'internal' ? S.recruitment.internal : S.recruitment.external}${a.type === 'external' && !a.cv ? ` · <strong style="color:var(--st-red-fg)">${S.recruitment.missingDoc}</strong>` : ''}</div>
                    </div>
                  </div>
                </td>
                <td data-label="${S.recruitment.position}">${esc(tx(jobs[a.job]?.title || ''))}</td>
                <td data-label="${S.common.date}" class="num small muted">${shortDate(a.date)}</td>
                <td data-label="${tr('Giai đoạn', 'Stage')}"><span class="jb-stage-pill ${st.cls}">${icon(st.icon, 'xs employee-application-stage-icon')}${esc(st.label)}</span></td>
                <td data-label="${tr('Phản hồi từ HR', 'HR Update')}" class="small muted employee-application-note">${esc(lastNote)}</td>
              </tr>
            `;
            }).join('')}
          </tbody>
        </table>
      </div>` : empty(tr('Bạn chưa nộp hoặc giới thiệu hồ sơ nào.', 'You have not submitted or referred any applications yet.'));

      const openJobs = jobs.map((j, i) => ({ j, i })).filter(({ j }) => !isJobExpired(j) && (deptFilter === 'all' || j.department === deptFilter));
      if (isMob) {
        return `
          <div class="m-page">
            ${mTopbar({
              title: S.nav.recruitment,
              subRowHtml: renderRecruitSubnav(u, isManager, activeTab, true)
            })}
            <div class="m-pad" style="background:var(--surface);border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <strong style="font-size:13px">${tr(`${openJobs.length} vị trí đang tuyển`, `${openJobs.length} open positions`)}</strong>
              ${renderDeptFilterSelect(jobs, deptFilter)}
            </div>
            <div class="m-pad stack gap10">
              ${openJobs.length ? openJobs.map(({ j, i }) => `
                <article class="panel panel-pad stack gap8">
                  <div class="between items-center gap8">
                    <span class="caption muted">${esc(tx(j.department))}</span>
                    <span class="badge st-green nowrap">${j.openings ? tr(j.openings + ' chỉ tiêu', j.openings + (j.openings > 1 ? ' openings' : ' opening')) : S.recruitment.openings}</span>
                  </div>
                  <strong style="font-size:16px">${esc(tx(j.title))}</strong>
                  <p class="small muted m0">${esc(tx(j.description))}</p>
                  ${renderJobCriteriaMeta(j)}
                  ${j.deadline ? `<span class="caption muted num">${tr('Hạn nộp:', 'Deadline:')} ${esc(j.deadline)}</span>` : ''}
                  <div class="row gap8 mt4">
                    <button type="button" class="btn primary grow" data-action="apply-job" data-index="${i}">${tr('Tự ứng tuyển', 'Self-Apply')}</button>
                    <button type="button" class="btn ghost grow" data-action="refer-job" data-index="${i}">${tr('Giới thiệu', 'Refer')}</button>
                  </div>
                </article>
              `).join('') : mEmptyState({ iconName: 'briefcase', title: tr('Chưa có vị trí đang mở', 'No open positions') })}
            </div>
            <div class="m-section-gap"></div>
            <div class="m-section-head"><h3>${tr(`Hồ sơ của tôi (${myApps.length})`, `My Submissions (${myApps.length})`)}</h3></div>
            <div class="m-flat-list">
              ${myApps.length ? myApps.map(a => {
                const st = getRecruitStatus(a);
                return mFlatRow({
                  code: `#${a.id} · ${a.type === 'internal' ? tr('Nội bộ', 'Internal') : tr('Giới thiệu', 'Referral')}`,
                  title: `${tx(a.candidate)} · ${tx(jobs[a.job]?.title || '')}`,
                  badgeHtml: `<span class="badge ${esc(st.cls)} nowrap">${esc(st.label)}</span>`,
                  metaLeft: tx(a.lastNotice || tr('Đang theo dõi', 'Tracking')),
                  metaRight: shortDate(a.date),
                  action: 'open-application',
                  id: a.id
                });
              }).join('') : mEmptyState({ iconName: 'inbox', title: tr('Bạn chưa nộp hoặc giới thiệu hồ sơ nào', 'No applications or referrals yet') })}
            </div>
          </div>
        `;
      }
      return `
        <div class="tickets-page-container">
          ${renderRecruitSubnav(u, isManager, activeTab, false, { jobs, deptFilter, jobsCount: openJobs.length })}
          ${openJobs.length ? `<div class="job-list">${openJobs.map(({ j, i }) => `<article class="job"><div class="between"><span class="job-icon">${icon(['factory','tools','flask','coffee','clipboard'][i%5],'lg')}</span><span class="badge success">${icon('check','sm')}${j.openings ? tr(j.openings + ' chỉ tiêu', j.openings + (j.openings > 1 ? ' openings' : ' opening')) : S.recruitment.openings}</span></div><span class="caption muted">${esc(tx(j.department)+S.common.dot+tx(j.schedule))}</span><h3>${esc(tx(j.title))}</h3><p>${esc(tx(j.description))}</p>${renderJobCriteriaMeta(j)}${j.deadline ? `<div class="caption muted mt8 inline-icon-text">${icon('clock','xs')}<span>${tr('Hạn nộp:', 'Deadline:')} <strong class="num">${esc(j.deadline)}</strong></span></div>` : ''}<div class="job-actions">${btn(tr('Tự ứng tuyển', 'Self-Apply'),'apply-job','user','primary',`data-index="${i}"`)}${btn(tr('Giới thiệu đồng nghiệp', 'Refer a Peer'),'refer-job','users','btn-referral',`data-index="${i}"`)}</div></article>`).join('')}</div>` : empty(tr('Không có vị trí đang mở thuộc phòng ban đã chọn.', 'No open positions in the selected department.'))}
          <section class="mt48">
            <div class="section-heading"><h2>${tr('Hồ sơ đã nộp &amp; giới thiệu của tôi', 'My Applications &amp; Referrals')}</h2><span class="caption muted">${tr(`${myApps.length} hồ sơ`, `${myApps.length} records`)}</span></div>
            ${employeeTable}
          </section>
        </div>
      `;
    }

    // 3. TAB QUẢN LÝ TUYỂN DỤNG (Góc nhìn HR / Ban Giám đốc — ảnh 8)
    const openCount = jobs.filter(j => !isJobExpired(j)).length;
    const totalOpenings = jobs.reduce((s, j) => s + (Number(j.openings) || 1), 0);
    const totalHired = allApps.filter(a => getRecruitStatus(a).id === 'hired' || a.trialConfirmed).length;
    const activeInPipeline = allApps.filter(a => ['interview', 'probation'].includes(getRecruitStatus(a).id)).length;
    const fillPct = totalOpenings > 0 ? Math.min(100, Math.round((totalHired / totalOpenings) * 100)) : 0;

    const jobFilter = state.jobStatusFilter || 'all';
    const q = normalize(state.recruitFilter?.search || '');
    const filteredJobs = jobs.map((j, i) => ({ j, i })).filter(({ j }) => {
      const exp = isJobExpired(j);
      if (jobFilter === 'open' && exp) return false;
      if (jobFilter === 'closed' && !exp) return false;
      if (deptFilter !== 'all' && j.department !== deptFilter) return false;
      if (q && !normalize([j.title, tx(j.title), j.department, tx(j.department), j.field || '', tx(j.field || ''), j.workLocation || ''].join(' ')).includes(q)) return false;
      return true;
    });
    if (isMob) {
      const probationApps = allApps.filter(a => canConfirmTrial(a));
      const filterChips = [
        { key: 'all', label: S.common.all, count: jobs.length },
        { key: 'open', label: tr('Đang mở', 'Open'), count: openCount },
        { key: 'closed', label: tr('Đã đóng / Hết hạn', 'Closed / Expired'), count: jobs.length - openCount }
      ];
      return `
        <div class="m-page ${canPostJob ? 'm-has-fab' : ''}">
          ${mTopbar({
            title: S.nav.recruitment,
            actionsHtml: `${hrStaff(u) ? `<button type="button" class="m-icon-btn" data-action="export-recruitment-csv" aria-label="${esc(S.recruitment.exportAll)}">${icon('download', 'sm')}</button>` : ''}${canPostJob ? `<button type="button" class="m-icon-btn" data-action="open-new-job" aria-label="${esc(tr('Đăng tin tuyển dụng', 'Post Opening'))}">${icon('plus', 'sm')}</button>` : ''}`,
            subRowHtml: renderRecruitSubnav(u, isManager, activeTab, true)
          })}
          <div class="m-kpi-strip">
            <div class="m-kpi-cell"><span class="m-kpi-val num is-success">${openCount}</span><span class="m-kpi-lbl">${tr('Vị trí mở', 'Openings')}</span></div>
            <div class="m-kpi-cell"><span class="m-kpi-val num">${allApps.length}</span><span class="m-kpi-lbl">${tr('Tổng hồ sơ', 'Applicants')}</span></div>
            <div class="m-kpi-cell"><span class="m-kpi-val num">${totalHired}/${totalOpenings}</span><span class="m-kpi-lbl">${tr('Chỉ tiêu', 'Fill')} (${fillPct}%)</span></div>
          </div>
          ${mChipStrip(filterChips, jobFilter, 'set-job-status-filter', 'data-status')}
          <div class="m-pad" style="background:var(--surface);border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:8px">
            <div class="m-search-box" style="margin-bottom:0">
              <span class="m-search-ico">${icon('search', 'sm')}</span>
              <input id="recruit-search" type="search" inputmode="search" placeholder="${esc(tr('Tìm vị trí hoặc phân xưởng...', 'Search position or department...'))}" value="${esc(state.recruitFilter?.search || '')}" aria-label="${esc(tr('Tìm vị trí tuyển dụng', 'Search job openings'))}">
            </div>
            <div class="row between items-center gap8 wrap">
              <span class="caption muted">${tr('Phòng ban:', 'Department:')}</span>
              ${renderDeptFilterSelect(jobs, deptFilter)}
            </div>
          </div>
          ${probationApps.length ? `
            <div class="m-section-head"><h3>${tr(`Chờ duyệt thử việc (${probationApps.length})`, `Probation Sign-off (${probationApps.length})`)}</h3></div>
            <div class="m-flat-list">
              ${probationApps.slice(0, 3).map(a => mFlatRow({
                code: `#${a.id} · ${tr('Thử việc', 'Probation')}`,
                title: `${tx(a.candidate)} · ${tx(jobs[a.job]?.title || '')}`,
                badgeHtml: `<span class="badge st-amber nowrap">${tr('Chờ xác nhận', 'Pending')}</span>`,
                metaLeft: `${tr('GT:', 'Ref:')} ${personName(a.owner)}`,
                action: 'open-application',
                id: a.id
              })).join('')}
            </div>
            <div class="m-section-gap"></div>
          ` : ''}
          <div class="m-section-head"><h3>${tr(`Danh sách vị trí (${filteredJobs.length})`, `Positions (${filteredJobs.length})`)}</h3></div>
          <div class="m-flat-list">
            ${filteredJobs.length ? filteredJobs.map(({ j, i }) => {
              const jApps = allApps.filter(a => a.job === i);
              const jHired = jApps.filter(a => getRecruitStatus(a).id === 'hired' || a.trialConfirmed).length;
              const isClosed = isJobExpired(j);
              const closedLbl = j.status === 'closed' ? tr('Đã đóng', 'Closed') : S.recruitment.expired;
              return mFlatRow({
                code: tx(j.department),
                title: tx(j.title),
                badgeHtml: `<span class="badge ${isClosed ? 'st-slate' : 'st-green'} nowrap">${isClosed ? closedLbl : tr('Đang mở', 'Open')}</span>`,
                metaLeft: `${tr('Tuyển', 'Hired')} ${jHired}/${j.openings || 1} · ${tr('Hạn', 'Due')} ${j.deadline || '31/12/2026'}`,
                metaRight: `${jApps.length} ${tr('hồ sơ', 'apps')}`,
                action: 'open-job-detail',
                extraAttr: `data-index="${i}"`
              });
            }).join('') : mEmptyState({ iconName: 'briefcase', title: tr('Không tìm thấy vị trí phù hợp', 'No matching positions found') })}
          </div>
          ${canPostJob ? mFab({ label: tr('Đăng tin', 'Post Job'), iconName: 'plus', action: 'open-new-job' }) : ''}
        </div>
      `;
    }

    const miniStages = [
      { id: 'received', label: tr('Tiếp nhận', 'Received'), color: '#2563EB' },
      { id: 'screening', label: tr('Thẩm định', 'Screening'), color: '#7C3AED' },
      { id: 'waiting', label: tr('Bổ sung', 'Awaiting'), color: '#64748B' },
      { id: 'interview', label: tr('Phỏng vấn', 'Interview'), color: '#D97706' },
      { id: 'probation', label: tr('Thử việc', 'Probation'), color: '#0284C7' },
      { id: 'hired', label: tr('Đã tuyển', 'Hired'), color: '#16A34A' }
    ];

    return `
      <div class="tickets-page-container">
        ${renderRecruitSubnav(u, isManager, activeTab, false)}

        <div class="jobin-kpi-grid mb20">
          <div class="jobin-kpi-card">
            <span class="jobin-kpi-label">${tr('Vị trí đang mở', 'Open Positions')}</span>
            <strong class="jobin-kpi-val num">${openCount}<span class="muted small"> / ${jobs.length}</span></strong>
            <small class="muted">${tr('Đang tiếp nhận hồ sơ nội bộ &amp; giới thiệu', 'Accepting internal &amp; referred applicants')}</small>
          </div>
          <div class="jobin-kpi-card">
            <span class="jobin-kpi-label">${tr('Tổng hồ sơ ứng viên', 'Total Applications')}</span>
            <strong class="jobin-kpi-val num">${allApps.length}</strong>
            <small class="muted">${tr(`${allApps.filter(a => ['received','screening'].includes(getRecruitStatus(a).id)).length} hồ sơ chờ xử lý đầu vào`, `${allApps.filter(a => ['received','screening'].includes(getRecruitStatus(a).id)).length} awaiting intake screening`)}</small>
          </div>
          <div class="jobin-kpi-card">
            <span class="jobin-kpi-label">${tr('Phỏng vấn &amp; Thử việc', 'Interview &amp; Probation')}</span>
            <strong class="jobin-kpi-val num">${activeInPipeline}</strong>
            <small class="muted">${tr('Ứng viên đang đánh giá tay nghề tại xưởng', 'Candidates under on-site evaluation')}</small>
          </div>
          <div class="jobin-kpi-card">
            <span class="jobin-kpi-label">${tr('Tỷ lệ lấp đầy chỉ tiêu', 'Quota Fill Rate')}</span>
            <strong class="jobin-kpi-val num" style="color:var(--success)">${fillPct}%</strong>
            <div class="jobin-kpi-bar"><span style="width:${fillPct}%"></span></div>
            <small class="muted">${tr(`${totalHired}/${totalOpenings} chỉ tiêu đã tuyển`, `${totalHired}/${totalOpenings} positions filled`)}</small>
          </div>
        </div>

        <div class="toolbar mb16">
          <div class="row gap8 wrap items-center">
            <button type="button" class="stage-filter-pill ${jobFilter==='all'?'active':''}" data-action="set-job-status-filter" data-status="all">
              <span>${tr('Tất cả vị trí', 'All positions')}</span><span class="stage-count num">${jobs.length}</span>
            </button>
            <button type="button" class="stage-filter-pill ${jobFilter==='open'?'active':''}" data-action="set-job-status-filter" data-status="open">
              <span class="stage-dot" style="background:#16A34A"></span><span>${tr('Đang tuyển', 'Hiring')}</span><span class="stage-count num">${openCount}</span>
            </button>
            <button type="button" class="stage-filter-pill ${jobFilter==='closed'?'active':''}" data-action="set-job-status-filter" data-status="closed">
              <span class="stage-dot" style="background:#64748B"></span><span>${tr('Đã đóng / Hết hạn', 'Closed / Expired')}</span><span class="stage-count num">${jobs.length - openCount}</span>
            </button>
            ${renderDeptFilterSelect(jobs, deptFilter)}
          </div>
          <div class="recruit-search-wrap">
            <span class="search-icon-prefix">${icon('search','sm')}</span>
            <input id="recruit-search" type="search" placeholder="${esc(tr('Tìm theo tên vị trí hoặc phân xưởng...', 'Search by job title or department...'))}" value="${esc(state.recruitFilter?.search || '')}" aria-label="${esc(tr('Tìm vị trí tuyển dụng', 'Search job openings'))}">
          </div>
        </div>

        <div class="jobin-job-list">
          ${filteredJobs.length ? filteredJobs.map(({ j, i }) => {
            const jobApps = allApps.filter(a => a.job === i);
            const hiredInJob = jobApps.filter(a => getRecruitStatus(a).id === 'hired' || a.trialConfirmed).length;
            const maxStageCount = Math.max(1, ...miniStages.map(st => jobApps.filter(a => getRecruitStatus(a).id === st.id).length));
            const isClosed = isJobExpired(j);
            const closedLbl = j.status === 'closed' ? tr('Đã đóng', 'Closed') : S.recruitment.expired;
            const dispTitle = tx(j.title);
            const dispDept = tx(j.department);
            const dispSched = tx(j.schedule);
            return `
              <article class="jobin-card clickable" data-action="open-job-detail" data-index="${i}" tabindex="0">
                <div class="jobin-card-left">
                  <div class="jobin-card-icon">${icon(['factory','tools','flask','coffee','clipboard'][i%5],'md')}</div>
                  <div class="jobin-card-info">
                    <div class="jobin-title-row">
                      <h3 class="jobin-title" title="${esc(dispTitle)}">${esc(dispTitle)}</h3>
                      <span class="badge ${isClosed ? 'st-slate' : 'st-green'} jobin-state-pill">${isClosed ? closedLbl : tr('Đang tuyển', 'Hiring')}</span>
                    </div>
                    <div class="jobin-dept-line" title="${esc(dispDept)} · ${esc(dispSched)}">${esc(dispDept)} · ${esc(dispSched)}</div>
                    ${renderJobCriteriaMeta(j)}
                    <div class="jobin-meta-bar">
                      <span class="jobin-meta-chip">${icon('clock','xs')}<span>${tr('Hạn:', 'Due:')} <strong class="num">${esc(j.deadline || '31/12/2026')}</strong></span></span>
                      <span class="jobin-meta-sep" aria-hidden="true">·</span>
                      <span class="jobin-meta-chip">${icon('users','xs')}<span>${tr('Chỉ tiêu:', 'Filled:')} <strong class="num">${hiredInJob}/${j.openings || 1}</strong></span></span>
                    </div>
                  </div>
                </div>
                <div class="jobin-mini-bars" aria-label="${esc(tr('Biểu đồ ứng viên theo giai đoạn', 'Candidates by stage'))}">
                  ${miniStages.map(st => {
                    const cnt = jobApps.filter(a => getRecruitStatus(a).id === st.id).length;
                    const barH = cnt > 0 ? Math.max(10, Math.round((cnt / maxStageCount) * 34)) : 4;
                    return `
                      <button type="button" class="jobin-bar-col ${cnt > 0 ? 'has-val' : ''}" data-action="open-job-stage" data-index="${i}" data-stage="${st.id}" title="${esc(tr(`Xem ${cnt} ứng viên ở giai đoạn ${st.label}`, `View ${cnt} candidates in ${st.label}`))}">
                        <span class="jobin-bar-num num">${cnt}</span>
                        <span class="jobin-bar-track"><span class="jobin-bar-fill" style="height:${barH}px;background:${cnt > 0 ? st.color : 'var(--line)'}"></span></span>
                        <span class="jobin-bar-lbl">${st.label}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
                <div class="jobin-card-right">
                  <button type="button" class="btn ${jobApps.length ? 'primary' : 'ghost'}" data-action="open-job-detail" data-index="${i}">
                    <span>${tr(`Quản lý ${jobApps.length} hồ sơ`, `Manage ${jobApps.length} apps`)}</span>
                  </button>
                </div>
              </article>
            `;
          }).join('') : empty(tr('Không tìm thấy vị trí tuyển dụng phù hợp.', 'No matching job openings found.'))}
        </div>
      </div>
    `;
  }

  function openRecruitFilterSheet() {
    const typeFilter = state.recruitFilter?.type || 'all';
    const sortMode = state.recruitFilter?.sort || 'date-desc';
    openBottomSheet({
      id: 'recruit-filter',
      title: tr('Lọc & Sắp xếp hồ sơ', 'Filter & Sort Applications'),
      bodyHtml: `
        <div class="stack gap14">
          <div class="field">
            <label>${tr('Nguồn hồ sơ', 'Source')}</label>
            <div class="m-option-list">
              <button type="button" class="m-option-btn ${typeFilter === 'all' ? 'is-active' : ''}" data-action="m-set-recruit-type" data-value="all"><span>${tr('Tất cả nguồn', 'All sources')}</span>${typeFilter === 'all' ? icon('check', 'sm') : ''}</button>
              <button type="button" class="m-option-btn ${typeFilter === 'internal' ? 'is-active' : ''}" data-action="m-set-recruit-type" data-value="internal"><span>${tr('Ứng tuyển nội bộ', 'Internal Apply')}</span>${typeFilter === 'internal' ? icon('check', 'sm') : ''}</button>
              <button type="button" class="m-option-btn ${typeFilter === 'external' ? 'is-active' : ''}" data-action="m-set-recruit-type" data-value="external"><span>${tr('Giới thiệu ngoài', 'External Referral')}</span>${typeFilter === 'external' ? icon('check', 'sm') : ''}</button>
            </div>
          </div>
          <div class="field">
            <label>${tr('Sắp xếp', 'Sort by')}</label>
            <div class="m-option-list">
              <button type="button" class="m-option-btn ${sortMode === 'date-desc' ? 'is-active' : ''}" data-action="m-set-recruit-sort" data-value="date-desc"><span>${tr('Mới nhất trước', 'Newest first')}</span>${sortMode === 'date-desc' ? icon('check', 'sm') : ''}</button>
              <button type="button" class="m-option-btn ${sortMode === 'name-asc' ? 'is-active' : ''}" data-action="m-set-recruit-sort" data-value="name-asc"><span>${tr('Tên ứng viên A–Z', 'Candidate Name A–Z')}</span>${sortMode === 'name-asc' ? icon('check', 'sm') : ''}</button>
            </div>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn ghost grow" data-action="reset-job-filters">${tr('Đặt lại', 'Reset')}</button>
        <button type="button" class="btn primary grow" data-action="close-bottom-sheet">${tr('Xong', 'Done')}</button>
      `
    });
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
    if (!job) return empty(tr('Chưa có vị trí tuyển dụng.', 'No job opening found.'));

    const isRec = recruiter(u);
    const allApps = visibleApplications().filter(a => a.job === idx);
    const stageFilter = state.jobStageFilter || 'all';
    const typeFilter = state.recruitFilter?.type || 'all';
    const rawSearch = state.recruitFilter?.search || '';
    const searchQ = normalize(rawSearch);
    const sortMode = state.recruitFilter?.sort || 'date-desc';
    const viewMode = state.recruitViewMode || 'list';
    const tab = state.jobDetailTab || 'pipeline';

    let apps = allApps.slice();
    if (stageFilter !== 'all') apps = apps.filter(a => getRecruitStatus(a).id === stageFilter);
    if (typeFilter !== 'all') apps = apps.filter(a => a.type === typeFilter);
    if (searchQ) {
      apps = apps.filter(a => normalize(
        [a.candidate, tx(a.candidate), personName(a.owner), a.specialty || '', tx(a.specialty || ''), a.id || ''].join(' ')
      ).includes(searchQ));
    }
    if (sortMode === 'name-asc') {
      apps.sort((a, b) => String(a.candidate || '').localeCompare(String(b.candidate || ''), 'vi'));
    } else {
      apps.sort((a, b) => String(b.date || b.created || '').localeCompare(String(a.date || a.created || '')));
    }

    const allPortalApps = visibleApplications();
    const rawDecisions = state.appDecisions && typeof state.appDecisions === 'object' ? state.appDecisions : {};
    const cleanDecisions = {};
    Object.keys(rawDecisions).forEach(appId => {
      const act = rawDecisions[appId];
      if ((act === 'advance' || act === 'reject') && allPortalApps.some(a => a.id === appId)) {
        cleanDecisions[appId] = act;
      }
    });
    state.appDecisions = cleanDecisions;
    state.selectedApps = Object.keys(cleanDecisions);
    const getDecision = appId => cleanDecisions[appId] || '';

    const activeUnfinished = allApps.filter(a => !['hired', 'rejected'].includes(getRecruitStatus(a).id));
    const unselectedActive = activeUnfinished.filter(a => !getDecision(a.id));
    const allVisibleSelected = apps.length > 0 && apps.every(a => getDecision(a.id) === 'advance');

    const queuedEntries = Object.entries(cleanDecisions)
      .map(([appId, dec]) => ({ app: allPortalApps.find(a => a.id === appId), dec }))
      .filter(x => !!x.app);
    const advanceItems = queuedEntries.filter(x => x.dec === 'advance');
    const rejectItems = queuedEntries.filter(x => x.dec === 'reject');
    const queuedJobIds = [...new Set(queuedEntries.map(x => x.app.job))];

    const renderTriCheck = (appId, candName, dec, extraCls = '', isMaster = false) => {
      if (isMaster) {
        const cls = allVisibleSelected ? 'is-advance' : '';
        const lbl = allVisibleSelected ? tr('Bỏ chọn trang hiện tại', 'Deselect current page') : tr(`Chọn duyệt đi tiếp tất cả (${apps.length})`, `Select all to advance (${apps.length})`);
        return `<button type="button" class="jb-tri-check ${cls} ${extraCls}" data-action="toggle-select-all-visible" data-index="${idx}" title="${esc(lbl)}" aria-label="${esc(lbl)}" aria-pressed="${allVisibleSelected ? 'true' : 'false'}">${allVisibleSelected ? '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>' : ''}</button>`;
      }
      const dispCand = tx(candName);
      const cls = dec === 'advance' ? 'is-advance' : (dec === 'reject' ? 'is-reject' : '');
      const tip = dec === 'advance'
        ? tr(`${dispCand}: Duyệt đi tiếp (nhấn lần nữa để chuyển sang Từ chối)`, `${dispCand}: Selected to advance (click again to Reject)`)
        : (dec === 'reject'
          ? tr(`${dispCand}: Từ chối lịch sự (nhấn lần nữa để bỏ chọn)`, `${dispCand}: Selected to reject (click again to clear)`)
          : tr(`${dispCand}: Nhấn 1 lần để duyệt đi tiếp, nhấn 2 lần để từ chối`, `${dispCand}: Click once to advance, twice to reject`));
      const glyph = dec === 'advance'
        ? '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>'
        : (dec === 'reject'
          ? '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6"/></svg>'
          : '');
      return `<button type="button" class="jb-tri-check app-select-check ${cls} ${extraCls}" data-action="toggle-app-select" data-id="${appId}" title="${esc(tip)}" aria-label="${esc(tip)}" aria-pressed="${dec ? 'true' : 'false'}">${glyph}</button>`;
    };

    const hiredCount = allApps.filter(a => getRecruitStatus(a).id === 'hired' || a.trialConfirmed).length;
    const openings = Math.max(1, Number(job.openings) || 1);
    const quotaPct = Math.min(100, Math.round((hiredCount / openings) * 100));

    let deadlineDaysLeft = null;
    const dlRaw = String(job.deadline || '31/12/2026').trim();
    const dmy = dlRaw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    const dlIso = dmy ? `${dmy[3]}-${dmy[2].padStart(2,'0')}-${dmy[1].padStart(2,'0')}` : (/^\d{4}-\d{2}-\d{2}$/.test(dlRaw) ? dlRaw : null);
    if (dlIso) {
      deadlineDaysLeft = Math.floor((dateObj(dlIso) - dateObj(ENV.businessDate)) / DAY);
    }
    const isDeadlineUrgent = deadlineDaysLeft !== null && deadlineDaysLeft <= 7;
    const deadlineHint = deadlineDaysLeft !== null
      ? (deadlineDaysLeft < 0 ? tr('Đã quá hạn nộp hồ sơ', 'Application deadline passed') : tr(`Còn ${deadlineDaysLeft} ngày so với ngày hệ thống (${dateLabel(ENV.businessDate)})`, `${deadlineDaysLeft} days remaining (${dateLabel(ENV.businessDate)})`))
      : tr('Hạn nộp hồ sơ', 'Application deadline');

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      const mFilterCount = typeFilter !== 'all' ? 1 : 0;
      const stageItems = [
        { key: 'all', label: S.common.all, count: allApps.length },
        ...RECRUIT_STATUSES.map(st => ({ key: st.id, label: st.label, count: allApps.filter(a => getRecruitStatus(a).id === st.id).length }))
      ];
      return `
        <div class="m-page">
          ${mSubpageHeader({
            title: tx(job.title),
            fallback: 'recruitment',
            rightHtml: (recruiter(u) && !isJobExpired(job)) ? `<button type="button" class="m-icon-btn" data-action="refer-job" data-index="${idx}" aria-label="${esc(tr('Thêm ứng viên', 'Add applicant'))}">${icon('plus', 'sm')}</button>` : ''
          })}
          <div class="m-seg-wrap" role="tablist">
            <button type="button" class="m-seg-btn ${tab === 'pipeline' ? 'is-active' : ''}" data-action="set-job-detail-tab" data-tab="pipeline">${tr('Hồ sơ', 'Pipeline')} (${allApps.length})</button>
            <button type="button" class="m-seg-btn ${tab === 'info' ? 'is-active' : ''}" data-action="set-job-detail-tab" data-tab="info">${tr('Chi tiết vị trí', 'Job Info')}</button>
          </div>
          ${tab === 'info' ? `
            <div class="m-sub-body">
              <div class="m-detail-meta">
                <h2 style="font-size:17px;margin:0 0 6px">${esc(tx(job.title))}</h2>
                <p class="small muted m0">${esc(tx(job.description))}</p>
              </div>
              <dl class="m-kv-list" style="border-radius:12px;border:1px solid var(--line)">
                <div class="m-kv-row"><dt>${tr('Phân xưởng', 'Department')}</dt><dd>${esc(tx(job.department))}</dd></div>
                <div class="m-kv-row"><dt>${tr('Thời gian', 'Schedule')}</dt><dd>${esc(tx(job.schedule))}</dd></div>
                <div class="m-kv-row"><dt>${esc(S.recruitment.field)}</dt><dd>${esc(tx(job.field || tr('Vận hành & Kỹ thuật nhà máy', 'Plant Operations & Engineering')))}</dd></div>
                <div class="m-kv-row"><dt>${esc(S.recruitment.workLocation)}</dt><dd>${esc(tx(job.workLocation || 'KCN Protrade, Bến Cát'))}</dd></div>
                <div class="m-kv-row"><dt>${esc(S.recruitment.educationReq)}</dt><dd>${esc(tx(job.educationReq || tr('Trung cấp / Cao đẳng trở lên', 'Vocational / College degree or higher')))}</dd></div>
                <div class="m-kv-row"><dt>${tr('Hạn nộp', 'Deadline')}</dt><dd class="num">${esc(job.deadline || '31/12/2026')}</dd></div>
                <div class="m-kv-row"><dt>${tr('Chỉ tiêu', 'Headcount')}</dt><dd class="num">${tr(`Đã tuyển ${hiredCount}/${openings}`, `Hired ${hiredCount}/${openings}`)}</dd></div>
              </dl>
            </div>
          ` : `
            ${mChipStrip(stageItems, stageFilter, 'set-job-stage-filter', 'data-stage')}
            <div class="m-filter-bar">
              <div class="m-filter-left">
                <button type="button" class="m-filter-pill ${mFilterCount ? 'is-on' : ''}" data-action="open-recruit-filter-sheet">
                  ${icon('filter', 'xs')} <span>${tr('Lọc', 'Filter')}</span>
                  ${mFilterCount ? `<span class="m-filter-count num">${mFilterCount}</span>` : ''}
                </button>
                <span class="caption muted num">${apps.length}/${allApps.length} ${tr('hồ sơ', 'apps')}</span>
              </div>
              <button type="button" class="m-filter-pill" data-action="cycle-job-sort">
                <span>${sortMode === 'name-asc' ? tr('Tên A–Z', 'Name A–Z') : tr('Mới nhất', 'Newest')}</span>
              </button>
            </div>
            <div class="m-flat-list">
              ${apps.length ? apps.map(a => {
                const st = getRecruitStatus(a);
                const ownerName = personName(a.owner);
                const lastDate = (a.history && a.history.length ? a.history[a.history.length - 1].at : null) || a.date || a.created;
                return mFlatRow({
                  code: `#${a.id} · ${a.type === 'internal' ? tr('Nội bộ', 'Internal') : tr('Giới thiệu', 'Referral')}`,
                  title: tx(a.candidate),
                  badgeHtml: `<span class="badge ${esc(st.cls)} nowrap">${esc(st.label)}</span>`,
                  metaLeft: `${tr('GT:', 'Ref:')} ${ownerName}`,
                  metaRight: shortDate(lastDate),
                  action: 'open-application',
                  id: a.id
                });
              }).join('') : mEmptyState({
                iconName: 'users',
                title: tr('Không có hồ sơ phù hợp', 'No matching applications'),
                actionLabel: allApps.length ? tr('Xóa bộ lọc', 'Clear filters') : '',
                action: allApps.length ? 'reset-job-filters' : ''
              })}
            </div>
          `}
        </div>
      `;
    }

    const stageClass = stId => 'jb-st-' + (stId || 'received');
    const getLastDate = a => (a.history && a.history.length ? a.history[a.history.length - 1].at : null) || a.date || a.created;
    const getLastActionInfo = a => {
      const lastHist = a.history && a.history.length ? a.history[a.history.length - 1] : null;
      const actLabel = lastHist ? actionLabel(lastHist.action) : tr('Nộp hồ sơ', 'Submitted');
      const noteText = tx(a.lastNotice || (lastHist && lastHist.note) || '');
      return { actLabel, noteText };
    };

    const bulkTarget = state.bulkTargetStatus || 'next';
    const advJobIds = [...new Set(advanceItems.map(x => x.app.job))];
    const rejJobIds = [...new Set(rejectItems.map(x => x.app.job))];
    const advJobTitle = advJobIds.length === 1 && jobs[advJobIds[0]] ? tx(jobs[advJobIds[0]].title) : tr('{Vị trí}', '{Position}');
    const rejJobTitle = rejJobIds.length === 1 && jobs[rejJobIds[0]] ? tx(jobs[rejJobIds[0]].title) : tr('{Vị trí}', '{Position}');

    const bulkHtml = isRec && queuedEntries.length > 0 ? `
      <div class="bulk-recruit-panel mb16" id="bulk-recruit-panel">
        <div class="jb-bulk-head">
          <div class="row gap8 items-center wrap">
            ${advanceItems.length > 0 ? `<span class="jb-bulk-stat is-advance">✓ ${tr('Duyệt đi tiếp:', 'Advance:')} <strong class="num">${advanceItems.length}</strong></span>` : ''}
            ${rejectItems.length > 0 ? `<span class="jb-bulk-stat is-reject">✕ ${tr('Từ chối:', 'Reject:')} <strong class="num">${rejectItems.length}</strong></span>` : ''}
            ${queuedJobIds.length > 1 ? `<span class="jb-bulk-stat is-jobs">${tr('Trên', 'Across')} <strong class="num">${queuedJobIds.length}</strong> ${tr('vị trí', 'positions')}</span>` : ''}
          </div>
          <div class="row gap10 items-center wrap">
            <button type="button" class="text-link" data-action="toggle-select-all-visible" data-index="${idx}">${allVisibleSelected ? tr('Bỏ chọn trang này', 'Deselect visible') : tr(`Duyệt tất cả đang hiển thị (${apps.length})`, `Select all visible (${apps.length})`)}</button>
            <button type="button" class="text-link" data-action="select-all-job-apps" data-index="${idx}">${tr(`Duyệt đang xử lý (${activeUnfinished.length})`, `Select active (${activeUnfinished.length})`)}</button>
            <button type="button" class="text-link muted" data-action="clear-selected-apps">${tr('Bỏ chọn tất cả', 'Clear all')}</button>
          </div>
        </div>
        <div class="jb-queue-chips" aria-label="${esc(tr('Danh sách ứng viên đang lưu xử lý', 'Selected candidate queue'))}">
          ${queuedEntries.map(x => {
            const jObj = jobs[x.app.job];
            const jTitle = jObj ? tx(jObj.title) : '';
            const candDisp = tx(x.app.candidate);
            const isCurJob = x.app.job === idx;
            const curSt = getRecruitStatus(x.app);
            let stepTag = '';
            if (x.dec === 'advance') {
              if (bulkTarget === 'next') {
                if (curSt.id === 'hired') {
                  stepTag = `<span class="jb-chip-step is-done">${tr('Đã tuyển · Giữ nguyên', 'Hired · Unchanged')}</span>`;
                } else {
                  const nextSt = getRecruitStatus(getNextRecruitStageId(x.app));
                  stepTag = `<span class="jb-chip-step">${esc(curSt.label)} → ${esc(nextSt.label)}</span>`;
                }
              } else {
                const fixedSt = getRecruitStatus(bulkTarget);
                stepTag = `<span class="jb-chip-step">${esc(curSt.label)} → ${esc(fixedSt.label)}</span>`;
              }
            }
            return `
              <div class="jb-decision-chip ${x.dec==='advance'?'is-advance':'is-reject'} ${isCurJob?'is-current-job':''}">
                <span class="jb-chip-mark" aria-hidden="true">${x.dec==='advance'?'✓':'✕'}</span>
                <button type="button" class="jb-chip-jump" data-action="open-job-detail" data-index="${x.app.job}" title="${esc(tr(`Mở vị trí ${jTitle}`, `Open ${jTitle}`))}">
                  <strong>${esc(candDisp)}</strong>
                  ${jTitle ? `<span class="jb-chip-job">· ${esc(jTitle)}</span>` : ''}
                  ${stepTag}
                </button>
                <button type="button" class="jb-chip-del" data-action="remove-app-decision" data-id="${x.app.id}" aria-label="${esc(tr(`Gỡ ${candDisp} khỏi danh sách xử lý`, `Remove ${candDisp} from queue`))}" title="${esc(tr('Gỡ khỏi danh sách', 'Remove from queue'))}">×</button>
              </div>
            `;
          }).join('')}
        </div>
        <form id="bulk-recruit-form" data-job="${idx}" novalidate>
          ${advanceItems.length > 0 ? `
            <div class="jb-bulk-section is-advance">
              <div class="jb-bulk-section-head">
                <span class="jb-bulk-sec-title">✓ ${tr(`Duyệt &amp; Chuyển giai đoạn (${advanceItems.length} hồ sơ)`, `Approve &amp; Move Stage (${advanceItems.length})`)}</span>
              </div>
              <div class="field mb12">
                <label for="bulk-target-stage">${tr('Cách chuyển giai đoạn cho các hồ sơ đã duyệt', 'Target stage transition')}</label>
                <select id="bulk-target-stage" name="targetStage">
                  <option value="next" ${bulkTarget==='next'?'selected':''}>${tr('Tiến +1 bước kế tiếp theo lộ trình từng hồ sơ (Mặc định)', 'Advance +1 step per application (Default)')}</option>
                  <option value="screening" ${bulkTarget==='screening'?'selected':''}>${tr('Đưa tất cả về mốc: Thẩm định', 'Move all to: Screening')}</option>
                  <option value="interview" ${bulkTarget==='interview'?'selected':''}>${tr('Đưa tất cả về mốc: Hẹn phỏng vấn', 'Move all to: Interview')}</option>
                  <option value="probation" ${bulkTarget==='probation'?'selected':''}>${tr('Đưa tất cả về mốc: Thử việc', 'Move all to: Probation')}</option>
                  <option value="hired" ${bulkTarget==='hired'?'selected':''}>${tr('Đưa tất cả về mốc: Đã tuyển chính thức', 'Move all to: Hired')}</option>
                </select>
              </div>
              <div class="field mb12">
                <label for="bulk-approved-msg">${tr(`Nội dung thông báo gửi tới ${advanceItems.length} ứng viên được duyệt`, `Notification message for ${advanceItems.length} approved candidates`)}</label>
                <textarea id="bulk-approved-msg" name="approvedMessage" rows="3">${esc(defaultBulkApprovedMsg(bulkTarget, advJobTitle))}</textarea>
              </div>
              ${unselectedActive.length > 0 ? `
                <div class="bulk-unselected-box">
                  <label class="check">
                    <input type="checkbox" id="bulk-notify-unselected" name="notifyUnselected" ${state.bulkNotifyUnselected ? 'checked' : ''}>
                    <span>${tr(`<strong>Tự động gửi thư cảm ơn lịch sự</strong> tới <strong>${unselectedActive.length}</strong> hồ sơ còn lại chưa chọn ở vị trí hiện tại`, `<strong>Auto-send polite thank-you note</strong> to the remaining <strong>${unselectedActive.length}</strong> unselected active candidates`)}</span>
                  </label>
                  <div id="bulk-unselected-msg-wrap" class="${state.bulkNotifyUnselected ? 'mt8' : 'hidden'}">
                    <textarea id="bulk-unselected-msg" name="unselectedMessage" rows="2">${esc(defaultBulkRejectedMsg(tx(job.title)))}</textarea>
                  </div>
                </div>
              ` : ''}
            </div>
          ` : ''}
          ${rejectItems.length > 0 ? `
            <div class="jb-bulk-section is-reject">
              <div class="jb-bulk-section-head">
                <span class="jb-bulk-sec-title">✕ ${tr(`Từ chối lịch sự (${rejectItems.length} hồ sơ)`, `Polite Rejection (${rejectItems.length})`)}</span>
              </div>
              <div class="field">
                <label for="bulk-reject-msg">${tr(`Lời nhắn từ chối lịch sự gửi tới ${rejectItems.length} ứng viên bị từ chối`, `Rejection message for ${rejectItems.length} candidates`)}</label>
                <textarea id="bulk-reject-msg" name="rejectedMessage" rows="3">${esc(defaultBulkRejectedMsg(rejJobTitle))}</textarea>
              </div>
            </div>
          ` : ''}
          <div class="row gap8 mt12" style="justify-content:flex-end">
            <button type="submit" class="btn ${advanceItems.length === 0 ? 'danger' : 'primary'}">
              ${icon('send','sm')}
              ${advanceItems.length > 0 && rejectItems.length > 0
                ? tr(`Thực hiện xử lý (${advanceItems.length} duyệt · ${rejectItems.length} từ chối)`, `Apply Actions (${advanceItems.length} advance · ${rejectItems.length} reject)`)
                : (advanceItems.length > 0
                  ? tr(`Thực hiện duyệt &amp; Gửi thông báo (${advanceItems.length})`, `Approve &amp; Notify (${advanceItems.length})`)
                  : tr(`Xác nhận từ chối &amp; Gửi phản hồi (${rejectItems.length})`, `Confirm Rejection &amp; Notify (${rejectItems.length})`))}
            </button>
          </div>
        </form>
      </div>
    ` : '';

    const filteredEmptyHtml = allApps.length > 0
      ? `<div class="jb-empty-state" role="status">
           <div class="jb-empty-ico">${icon('search','md')}</div>
           <h3>${tr('Không tìm thấy ứng viên phù hợp', 'No matching candidates found')}</h3>
           <p>${tr('Chưa có hồ sơ nào khớp với từ khóa hoặc bộ lọc giai đoạn đang chọn.', 'No applications match your current search or stage filter.')}</p>
           <button type="button" class="jb-outline-btn" data-action="reset-job-filters">${tr('Xóa bộ lọc', 'Clear filters')}</button>
         </div>`
      : empty(tr('Chưa có hồ sơ nào cho vị trí này.', 'No applications for this position yet.'));

    const renderCvBadge = a => {
      if (a.type === 'internal') {
        return `<span class="jb-doc-pill jb-doc-internal" title="${esc(tr('Ứng viên nội bộ sử dụng hồ sơ nhân sự sẵn có', 'Internal candidate uses existing HR record'))}">${icon('user','xs')}<span>${tr('Hồ sơ nội bộ', 'Internal Profile')}</span></span>`;
      }
      if (a.cv) {
        return `<span class="jb-doc-pill jb-doc-submitted" title="${esc(tr('Đã đính kèm tệp CV PDF', 'CV file attached'))}">${icon('checkCircle','xs')}<span>${tr('Đã nộp CV', 'CV Attached')}</span></span>`;
      }
      return `<span class="jb-doc-pill jb-doc-missing" title="${esc(tr('Ứng viên chưa nộp tệp CV', 'Missing CV attachment'))}">${icon('alert','xs')}<span>${tr('Thiếu CV', 'Missing CV')}</span></span>`;
    };

    const listHtml = apps.length ? `<div class="jb-table-wrap">
      <table class="jb-table">
        <thead>
          <tr>
            ${isRec ? `<th class="jb-th-check"><div class="jb-check-hit">${renderTriCheck('', '', '', '', true)}</div></th>` : ''}
            <th aria-sort="${sortMode==='name-asc'?'ascending':'none'}">
              <button type="button" class="jb-th-sort ${sortMode==='name-asc'?'is-sorted':''}" data-action="set-job-sort" data-sort="name-asc" title="${esc(tr('Sắp xếp theo tên ứng viên A–Z', 'Sort by candidate name A–Z'))}">
                <span>${tr('Ứng viên', 'Candidate')}</span>
                <span class="jb-th-sort-ind" aria-hidden="true">${sortMode==='name-asc'?'↑':'↕'}</span>
              </button>
            </th>
            <th>${tr('Giới thiệu bởi', 'Submitted by')}</th>
            <th>${tr('Giai đoạn', 'Stage')}</th>
            <th>${tr('Hồ sơ CV', 'CV File')}</th>
            <th aria-sort="${sortMode==='date-desc'?'descending':'none'}">
              <button type="button" class="jb-th-sort ${sortMode==='date-desc'?'is-sorted':''}" data-action="set-job-sort" data-sort="date-desc" title="${esc(tr('Sắp xếp theo ngày cập nhật mới nhất', 'Sort by newest update'))}">
                <span>${tr('Cập nhật', 'Updated')}</span>
                <span class="jb-th-sort-ind" aria-hidden="true">${sortMode==='date-desc'?'↓':'↕'}</span>
              </button>
            </th>
            <th class="jb-th-arrow"><span class="sr-only">${tr('Chi tiết', 'Details')}</span></th>
          </tr>
        </thead>
        <tbody>
          ${apps.map(a => {
            const dec = getDecision(a.id);
            const rowDecCls = dec === 'advance' ? 'jb-row-selected' : (dec === 'reject' ? 'jb-row-reject' : '');
            const st = getRecruitStatus(a);
            const stCls = stageClass(st.id);
            const ownerLabel = personName(a.owner);
            const candDisp = tx(a.candidate);
            const isActiveCand = !['hired', 'rejected'].includes(st.id);
            const lastDate = getLastDate(a);
            const { actLabel, noteText } = getLastActionInfo(a);
            const dateTip = `${actLabel} (${dateLabel(lastDate)})${noteText ? ' — ' + noteText : ''}`;
            return `
              <tr class="jb-row ${rowDecCls}" data-action="open-application" data-id="${a.id}" tabindex="0" aria-label="${esc(tr(`Mở hồ sơ ứng viên ${candDisp}`, `Open application for ${candDisp}`))}">
                ${isRec ? `
                  <td class="jb-td-check" data-label="${tr('Chọn', 'Select')}">
                    <div class="jb-check-hit">
                      ${renderTriCheck(a.id, a.candidate, dec)}
                    </div>
                  </td>
                ` : ''}
                <td class="jb-td-name" data-label="${tr('Ứng viên', 'Candidate')}">
                  <div class="jb-user-cell">
                    <span class="jb-avatar">
                      ${esc(initials(candDisp) || 'UV')}
                      ${isActiveCand ? `<span class="jb-online-dot" title="${esc(tr('Đang trong quy trình tuyển dụng', 'Active in pipeline'))}" aria-label="${esc(tr('Đang trong quy trình tuyển dụng', 'Active in pipeline'))}"></span>` : ''}
                    </span>
                    <div class="jb-user-meta">
                      <span class="jb-user-title">${esc(candDisp)}</span>
                      <span class="jb-user-sub num">#${esc(a.id)}</span>
                    </div>
                  </div>
                </td>
                <td class="jb-td-source" data-label="${tr('Giới thiệu bởi', 'Submitted by')}">
                  <span class="jb-source-owner">${esc(ownerLabel)}</span>
                </td>
                <td data-label="${tr('Giai đoạn', 'Stage')}">
                  <span class="jb-stage-pill ${stCls}">
                    <span class="jb-dot" aria-hidden="true"></span>
                    <span>${esc(st.label)}</span>
                  </span>
                </td>
                <td data-label="${tr('Hồ sơ CV', 'CV File')}">${renderCvBadge(a)}</td>
                <td class="jb-td-date" data-label="${tr('Cập nhật', 'Updated')}">
                  <div class="jb-date-cell">
                    <time class="jb-date-val num" datetime="${esc(lastDate || '')}" title="${esc(dateTip)}">${esc(dateLabel(lastDate))}</time>
                    ${canConfirmTrial(a) ? `<button type="button" class="jb-trial-btn" data-action="confirm-trial" data-id="${a.id}">${icon('check','xs')} ${tr('Qua thử việc', 'Pass Probation')}</button>` : ''}
                  </div>
                </td>
                <td class="jb-td-arrow" aria-hidden="true"></td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>` : filteredEmptyHtml;

    const hasAnyVisibleSelection = apps.some(a => !!getDecision(a.id));
    const cardHtml = apps.length ? `<div class="jb-card-grid ${hasAnyVisibleSelection ? 'has-selection' : ''}">
      ${apps.map(a => {
        const dec = getDecision(a.id);
        const cardDecCls = dec === 'advance' ? 'is-selected' : (dec === 'reject' ? 'is-selected-reject' : '');
        const st = getRecruitStatus(a);
        const stCls = stageClass(st.id);
        const ownerLabel = personName(a.owner);
        const candDisp = tx(a.candidate);
        const isActiveCand = !['hired', 'rejected'].includes(st.id);
        const specLabel = tx(a.specialty || job.department || job.title);
        const lastDate = getLastDate(a);
        const { actLabel, noteText } = getLastActionInfo(a);
        const fullActionNote = noteText ? `${actLabel}: ${noteText}` : actLabel;
        return `
          <article class="jb-cand-card ${cardDecCls}" data-action="open-application" data-id="${a.id}" tabindex="0" aria-label="${esc(tr(`Mở hồ sơ ứng viên ${candDisp}`, `Open application for ${candDisp}`))}">
            <div class="jb-card-top">
              <div class="jb-card-person">
                <span class="jb-avatar jb-avatar-lg">
                  ${esc(initials(candDisp) || 'UV')}
                  ${isActiveCand ? `<span class="jb-online-dot" title="${esc(tr('Đang trong quy trình tuyển dụng', 'Active in pipeline'))}" aria-label="${esc(tr('Đang trong quy trình tuyển dụng', 'Active in pipeline'))}"></span>` : ''}
                </span>
                <div class="jb-card-idblock">
                  <h3 class="jb-card-name">${esc(candDisp)}</h3>
                  <div class="jb-card-spec" title="${esc(specLabel)}">${esc(specLabel)}</div>
                  <div class="jb-card-sub num" title="${esc(tr('Cập nhật:', 'Updated:'))} ${esc(dateLabel(lastDate))}">#${esc(a.id)} · ${esc(dateLabel(lastDate))}</div>
                </div>
              </div>
              ${isRec ? `
                <div class="jb-card-check-wrap">
                  ${renderTriCheck(a.id, a.candidate, dec, 'jb-card-check')}
                </div>
              ` : ''}
            </div>
            <div class="jb-card-badges">
              <span class="jb-stage-pill ${stCls}">
                <span class="jb-dot" aria-hidden="true"></span>
                <span>${esc(st.label)}</span>
              </span>
              ${renderCvBadge(a)}
            </div>
            <div class="jb-card-source-row">
              <div class="jb-card-source">
                <span class="jb-source-by">${tr('Giới thiệu bởi:', 'Submitted by:')} <strong>${esc(ownerLabel)}</strong></span>
              </div>
              ${canConfirmTrial(a) ? `<button type="button" class="jb-trial-btn" data-action="confirm-trial" data-id="${a.id}">${icon('check','xs')} ${tr('Duyệt thử việc', 'Approve Probation')}</button>` : ''}
            </div>
            <div class="jb-card-note" title="${esc(fullActionNote)}">
              <span class="jb-note-act">${esc(actLabel)}:</span>
              <span class="jb-note-txt">${esc(noteText || tr('Đã tiếp nhận thông tin hồ sơ.', 'Application profile received.'))}</span>
            </div>
          </article>
        `;
      }).join('')}
    </div>` : filteredEmptyHtml;

    const allKanbanCols = RECRUIT_STATUSES.map(st => ({ id: st.id, label: st.label }));
    const auxColIds = new Set(['waiting', 'rejected']);
    const emptyAuxCols = allKanbanCols.filter(col => auxColIds.has(col.id) && !apps.some(a => getRecruitStatus(a).id === col.id));
    const visibleKanbanCols = state.kanbanHideEmptyAux
      ? allKanbanCols.filter(col => !(auxColIds.has(col.id) && !apps.some(a => getRecruitStatus(a).id === col.id)))
      : allKanbanCols;
    const nextTargetMap = { received: 'screening', screening: 'interview', waiting: 'screening', interview: 'probation', probation: 'hired' };
    const nextShortLabel = {
      screening: tr('Thẩm định', 'Screening'),
      interview: tr('Hẹn phỏng vấn', 'Interview'),
      probation: tr('Thử việc', 'Probation'),
      hired: tr('Đã tuyển', 'Hired')
    };

    const kanbanHtml = apps.length || stageFilter === 'all' ? `
      <div class="jb-kanban-wrap">
        ${emptyAuxCols.length > 0 ? `
          <div class="jb-kanban-bar">
            <span class="jb-kanban-summary">${tr(`Đang hiển thị <strong>${visibleKanbanCols.length}/${allKanbanCols.length}</strong> cột giai đoạn`, `Showing <strong>${visibleKanbanCols.length}/${allKanbanCols.length}</strong> stage columns`)}</span>
            <button type="button" class="jb-ctrl-btn" data-action="toggle-kanban-aux-cols">
              ${state.kanbanHideEmptyAux
                ? tr(`Hiện cột đã ẩn (${emptyAuxCols.length}: ${emptyAuxCols.map(c => c.label).join(', ')})`, `Show hidden (${emptyAuxCols.length}: ${emptyAuxCols.map(c => c.label).join(', ')})`)
                : tr(`Ẩn cột phụ trống (${emptyAuxCols.length})`, `Hide empty columns (${emptyAuxCols.length})`)}
            </button>
          </div>
        ` : ''}
        <div class="jobin-kanban" style="--jb-kanban-cols:${visibleKanbanCols.length}">
          ${visibleKanbanCols.map(col => {
            const colApps = apps.filter(a => getRecruitStatus(a).id === col.id);
            const colCls = stageClass(col.id);
            return `
              <section class="jobin-kanban-col ${colCls}" aria-label="${esc(tr(`Cột ${col.label} (${colApps.length} ứng viên)`, `Column ${col.label} (${colApps.length})` ))}">
                <header class="jobin-kanban-head">
                  <div class="row gap8 items-center minw0">
                    <span class="jb-dot" aria-hidden="true"></span>
                    <strong class="jobin-kanban-title">${esc(col.label)}</strong>
                  </div>
                  <span class="jb-tab-count num">${colApps.length}</span>
                </header>
                <div class="jobin-kanban-cards">
                  ${colApps.length ? colApps.map(a => {
                    const dec = getDecision(a.id);
                    const kDecCls = dec === 'advance' ? 'is-selected' : (dec === 'reject' ? 'is-selected-reject' : '');
                    const nextSt = nextTargetMap[col.id];
                    const nextLabel = nextSt ? (nextShortLabel[nextSt] || getRecruitStatus(nextSt).label) : '';
                    const isLoading = state.advancingAppId === a.id;
                    const ownerLabel = personName(a.owner);
                    const candDisp = tx(a.candidate);
                    const specLabel = tx(a.specialty || job.department || job.title);
                    const { actLabel, noteText } = getLastActionInfo(a);
                    const fullActionNote = noteText ? `${actLabel}: ${noteText}` : actLabel;
                    return `
                      <div class="jobin-k-card ${kDecCls}" data-action="open-application" data-id="${a.id}" tabindex="0" title="${esc(fullActionNote)}" aria-label="${esc(tr(`Mở hồ sơ ${candDisp}`, `Open application ${candDisp}`))}">
                        <div class="jobin-k-top">
                          <span class="jobin-k-source">${esc(ownerLabel)}</span>
                          ${isRec ? `
                            <div class="jb-k-check-wrap">
                              ${renderTriCheck(a.id, a.candidate, dec)}
                            </div>
                          ` : ''}
                        </div>
                        <div class="jobin-k-name">${esc(candDisp)}</div>
                        <div class="jobin-k-dept" title="${esc(specLabel)}">${esc(specLabel)}</div>
                        <div class="jobin-k-source" title="${a.type==='internal' ? tr('Ứng tuyển nội bộ', 'Internal Apply') : tr('Giới thiệu bởi: ', 'Referred by: ') + esc(ownerLabel)}">
                          ${a.type==='internal' ? tr('Ứng tuyển nội bộ', 'Internal Apply') : `${tr('Giới thiệu bởi:', 'Referred by:')} <strong>${esc(ownerLabel)}</strong>`}
                        </div>
                        ${isRec && nextSt ? `
                          <div class="jobin-k-actions">
                            <button type="button" class="jb-k-advance-btn ${isLoading?'is-loading':''}" data-action="quick-advance-status" data-id="${a.id}" data-target="${nextSt}" ${isLoading?'disabled':''} title="${esc(tr(`Chuyển sang giai đoạn: ${nextLabel}`, `Move to: ${nextLabel}`))}" aria-label="${esc(tr(`Chuyển ${candDisp} sang giai đoạn ${nextLabel}`, `Move ${candDisp} to ${nextLabel}`))}">
                              ${isLoading
                                ? `<span class="jb-spinner" aria-hidden="true"></span><span>${tr('Đang chuyển…', 'Moving…')}</span>`
                                : `<span>${tr('Chuyển', 'Move')}</span><span aria-hidden="true">→</span><strong>${esc(nextLabel)}</strong>`}
                            </button>
                          </div>
                        ` : ''}
                      </div>
                    `;
                  }).join('') : `
                    <div class="jb-k-empty">
                      ${icon('inbox','sm')}
                      <span>${tr('Chưa có ứng viên', 'No candidates')}</span>
                    </div>
                  `}
                </div>
              </section>
            `;
          }).join('')}
        </div>
      </div>
    ` : filteredEmptyHtml;

    const activeChips = [];
    if (stageFilter !== 'all') activeChips.push({ key: 'stage', label: tr('Giai đoạn: ', 'Stage: ') + getRecruitStatus(stageFilter).label });
    if (typeFilter !== 'all') activeChips.push({ key: 'type', label: tr('Nguồn: ', 'Source: ') + (typeFilter === 'internal' ? tr('Nội bộ', 'Internal') : tr('Giới thiệu ngoài', 'External Referral')) });
    if (searchQ) activeChips.push({ key: 'search', label: tr('Từ khóa: ', 'Keyword: ') + rawSearch });
    if (sortMode !== 'date-desc') activeChips.push({ key: 'sort', label: tr('Sắp xếp: Tên A–Z', 'Sort: Name A–Z') });
    const hasAnyFilter = activeChips.length > 0;

    return `
      <div class="subpage-container jb-shell">
        <!-- Header Row -->
        <header class="jb-row-header">
          <div class="jb-header-left">
            <button type="button" class="jb-icon-btn" data-action="navigate" data-route="recruitment" title="${esc(tr('Quay lại danh sách vị trí', 'Back to openings'))}" aria-label="${esc(tr('Quay lại danh sách vị trí', 'Back to openings'))}">${icon('left','sm')}</button>
            <div class="jb-title-switch-wrap">
              <h1 class="jb-job-title">
                <button type="button" class="jb-title-trigger" data-action="toggle-job-switcher" aria-haspopup="listbox" aria-expanded="${state.jobSwitcherOpen?'true':'false'}" title="${esc(tr('Bấm để chuyển nhanh vị trí tuyển dụng', 'Click to switch job opening'))}">
                  <span>${esc(tx(job.title))}</span>
                  <span class="jb-title-caret" aria-hidden="true">${icon('chevron','xs')}</span>
                </button>
              </h1>
              ${state.jobSwitcherOpen ? `
                <div class="jb-title-menu" role="listbox" aria-label="${esc(tr('Chọn vị trí tuyển dụng', 'Choose job opening'))}">
                  ${jobs.map((j, i) => {
                    const cnt = i === idx ? allApps.length : visibleApplications().filter(a => a.job === i).length;
                    const isCur = i === idx;
                    return `
                      <button type="button" class="jb-title-option ${isCur?'is-active':''}" role="option" aria-selected="${isCur?'true':'false'}" data-action="pick-job-switcher" data-index="${i}">
                        <span class="jb-title-opt-main">
                          <strong>${esc(tx(j.title))}</strong>
                          <small>${esc(tx(j.department))} · ${j.status==='closed'?tr('Đã đóng','Closed'):tr('Đang tuyển','Hiring')}</small>
                        </span>
                        <span class="jb-tab-count num">${cnt} ${tr('ứng viên', 'apps')}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              ` : ''}
            </div>
            <span class="jb-count-pill num" title="${esc(tr(`Tổng cộng ${allApps.length} hồ sơ ứng tuyển vào vị trí ${tx(job.title)}`, `${allApps.length} applications for ${tx(job.title)}`))}">${allApps.length} ${tr('ứng viên', 'apps')}</span>
            <span class="jb-status-tag ${job.status==='closed'?'is-closed':'is-open'}">
              <span class="jb-status-dot" aria-hidden="true"></span>
              <span>${job.status==='closed'?tr('Đã đóng','Closed'):(isJobExpired(job)?S.recruitment.expired:tr('Đang tuyển','Hiring'))}</span>
            </span>
          </div>
          <div class="jb-header-right">
            <button type="button" class="jb-icon-btn ${tab==='info'?'is-active':''}" data-action="set-job-detail-tab" data-tab="${tab==='info'?'pipeline':'info'}" title="${esc(tr('Thông tin chi tiết vị trí', 'Job Details'))}" aria-label="${esc(tr('Thông tin chi tiết vị trí', 'Job Details'))}" aria-pressed="${tab==='info'?'true':'false'}">${icon('info','sm')}</button>
            ${isRec ? `<button type="button" class="jb-btn-secondary-quiet" data-action="toggle-job-status" data-index="${idx}" title="${esc(job.status==='closed'?tr('Mở nhận hồ sơ trở lại','Reopen applications'):tr('Tạm đóng nhận hồ sơ mới','Pause applications'))}">${job.status==='closed'?tr('Mở lại vị trí','Reopen Position'):tr('Đóng vị trí','Close Position')}</button>` : ''}
            ${(isRec && !isJobExpired(job)) ? `<button type="button" class="jb-primary-btn" data-action="refer-job" data-index="${idx}">${icon('plus','xs')} <span>${tr('Thêm ứng viên', 'Add Applicant')}</span></button>` : ''}
          </div>
        </header>

        ${tab === 'info' ? `
          <div class="panel panel-pad mt16">
            <div class="between wrap gap12 mb12">
              <h2>${esc(tx(job.title))}</h2>
              <button type="button" class="btn ghost" data-action="set-job-detail-tab" data-tab="pipeline">${icon('left','xs')} ${tr('Quay lại Pipeline ứng viên', 'Back to Candidate Pipeline')}</button>
            </div>
            <p class="muted mt8">${esc(tx(job.description))}</p>
            <dl class="detail-facts mt20">
              <dt>${tr('Phân xưởng / Bộ phận', 'Department')}</dt><dd>${esc(tx(job.department))}</dd>
              <dt>${tr('Thời gian làm việc', 'Work Schedule')}</dt><dd>${esc(tx(job.schedule))}</dd>
              <dt>${esc(S.recruitment.field)}</dt><dd>${esc(tx(job.field || tr('Vận hành & Kỹ thuật nhà máy', 'Plant Operations & Engineering')))}</dd>
              <dt>${esc(S.recruitment.workLocation)}</dt><dd>${esc(tx(job.workLocation || 'KCN Protrade, Bến Cát'))}</dd>
              <dt>${esc(S.recruitment.educationReq)}</dt><dd>${esc(tx(job.educationReq || tr('Trung cấp / Cao đẳng trở lên', 'Vocational / College degree or higher')))}</dd>
              <dt>${tr('Hạn nộp hồ sơ', 'Application Deadline')}</dt><dd class="num">${esc(job.deadline || '31/12/2026')}</dd>
              <dt>${tr('Số lượng chỉ tiêu', 'Target Headcount')}</dt><dd class="num">${tr(`Đã tuyển ${hiredCount}/${openings}`, `Hired ${hiredCount}/${openings}`)}</dd>
            </dl>
          </div>
        ` : `
          <!-- Meta Info Bar -->
          <div class="jb-meta-bar">
            <div class="jb-meta-group">
              <span class="jb-meta-item">
                <span class="jb-meta-lbl">${tr('Phân xưởng', 'Department')}</span>
                <strong class="jb-meta-val">${esc(tx(job.department))}</strong>
              </span>
              <span class="jb-meta-item" title="${esc(tr(`Tiến độ tuyển dụng: đã tuyển ${hiredCount} trên ${openings} chỉ tiêu`, `Hiring progress: ${hiredCount} of ${openings} filled`))}">
                <span class="jb-meta-lbl">${tr('Chỉ tiêu', 'Headcount')}</span>
                <strong class="jb-meta-val num">${tr(`Đã tuyển ${hiredCount}/${openings}`, `Hired ${hiredCount}/${openings}`)}</strong>
                <span class="jb-quota-bar" role="progressbar" aria-valuenow="${hiredCount}" aria-valuemin="0" aria-valuemax="${openings}" aria-label="${esc(tr(`Đã tuyển ${hiredCount} trên ${openings} chỉ tiêu`, `Hired ${hiredCount} of ${openings}`))}">
                  <span class="jb-quota-fill" style="width:${quotaPct}%"></span>
                </span>
              </span>
              <span class="jb-meta-item ${isDeadlineUrgent?'is-urgent':''}" title="${esc(deadlineHint)}">
                ${isDeadlineUrgent ? icon('alert','xs') : ''}
                <span class="jb-meta-lbl">${tr('Hạn nộp', 'Deadline')}</span>
                <strong class="jb-meta-val num">${esc(job.deadline || '31/12/2026')}${isDeadlineUrgent ? (deadlineDaysLeft < 0 ? tr(' (Quá hạn)', ' (Overdue)') : tr(` (Còn ${deadlineDaysLeft} ngày)`, ` (${deadlineDaysLeft}d left)`)) : ''}</strong>
              </span>
            </div>
            ${hasAnyFilter ? `
              <div class="jb-active-chips" aria-label="${esc(tr('Bộ lọc đang áp dụng', 'Active filters'))}">
                ${activeChips.map(c => `
                  <span class="jb-chip">
                    <span>${esc(c.label)}</span>
                    <button type="button" class="jb-chip-x" data-action="clear-job-chip" data-chip="${c.key}" aria-label="${esc(tr(`Bỏ lọc ${c.label}`, `Remove ${c.label}`))}" title="${esc(tr('Bỏ lọc', 'Remove filter'))}">×</button>
                  </span>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <!-- Single-Row Toolbar -->
          <div class="jb-row-toolbar">
            <div class="jb-toolbar-left">
              <div class="jb-search">
                <span class="jb-search-ico" aria-hidden="true">${icon('search','xs')}</span>
                <input id="recruit-search" type="search" placeholder="${esc(tr('Tìm ứng viên…', 'Search applicants…'))}" value="${esc(rawSearch)}" aria-label="${esc(tr('Tìm ứng viên theo tên, mã hồ sơ hoặc chuyên môn', 'Search applicants by name, ID, or specialty'))}">
                ${rawSearch ? `<button type="button" class="jb-search-clear" data-action="clear-recruit-search" aria-label="${esc(tr('Xóa nội dung tìm kiếm', 'Clear search'))}" title="${esc(tr('Xóa tìm kiếm', 'Clear search'))}">×</button>` : ''}
              </div>
              <select id="recruit-filter-type" class="jb-filter-select" aria-label="${esc(tr('Lọc theo nguồn ứng viên', 'Filter by source'))}">
                <option value="all">${tr('Nguồn: Tất cả', 'Source: All')}</option>
                <option value="internal" ${typeFilter==='internal'?'selected':''}>${tr('Ứng tuyển nội bộ', 'Internal Apply')}</option>
                <option value="external" ${typeFilter==='external'?'selected':''}>${tr('Giới thiệu ngoài', 'External Referral')}</option>
              </select>
              <button type="button" class="jb-ctrl-btn ${sortMode!=='date-desc'?'is-active':''}" data-action="cycle-job-sort" title="${esc(tr('Đổi thứ tự sắp xếp danh sách', 'Toggle sort order'))}" aria-label="${esc(tr('Đang sắp xếp:', 'Sorted by:'))} ${sortMode==='name-asc'?tr('Tên A đến Z','Name A to Z'):tr('Mới nhất','Newest')}">
                <span>${sortMode === 'name-asc' ? tr('↑ Tên A–Z', '↑ Name A–Z') : tr('↓ Mới nhất', '↓ Newest')}</span>
              </button>
              <button type="button" class="jb-icon-btn ${hasAnyFilter?'is-active':''}" data-action="reset-job-filters" title="${esc(tr('Đặt lại bộ lọc và sắp xếp', 'Reset filters & sort'))}" aria-label="${esc(tr('Đặt lại bộ lọc và sắp xếp', 'Reset filters & sort'))}">
                <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8a5.5 5.5 0 1 0 1.4-3.7L2.5 5.5"/><path d="M2.5 2.5v3h3"/></svg>
              </button>
            </div>
            <div class="jb-toolbar-right">
              <div class="jb-view-switch" role="group" aria-label="${esc(tr('Chế độ hiển thị hồ sơ', 'Application view mode'))}">
                <button type="button" class="jb-view-btn ${viewMode==='list'?'is-active':''}" data-action="set-recruit-view" data-view="list" aria-pressed="${viewMode==='list'?'true':'false'}">
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
                  <span>${tr('Bảng', 'Table')}</span>
                </button>
                <button type="button" class="jb-view-btn ${viewMode==='card'?'is-active':''}" data-action="set-recruit-view" data-view="card" aria-pressed="${viewMode==='card'?'true':'false'}">
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2" y="2.5" width="5" height="4.5" rx="1" stroke="currentColor" stroke-width="1.4" fill="none"/><rect x="9" y="2.5" width="5" height="4.5" rx="1" stroke="currentColor" stroke-width="1.4" fill="none"/><rect x="2" y="9" width="5" height="4.5" rx="1" stroke="currentColor" stroke-width="1.4" fill="none"/><rect x="9" y="9" width="5" height="4.5" rx="1" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>
                  <span>${tr('Thẻ', 'Cards')}</span>
                </button>
                <button type="button" class="jb-view-btn ${viewMode==='kanban'?'is-active':''}" data-action="set-recruit-view" data-view="kanban" aria-pressed="${viewMode==='kanban'?'true':'false'}">
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2" y="2.5" width="3.2" height="11" rx="0.8" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="6.4" y="2.5" width="3.2" height="8" rx="0.8" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="10.8" y="2.5" width="3.2" height="9.5" rx="0.8" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>
                  <span>Kanban</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Sticky Underline Stage Tabs -->
          <div class="jb-stage-tabs-sticky">
            <div class="jb-stage-tabs-fade-wrap">
              <div class="jb-stage-tabs" role="tablist" aria-label="${esc(tr('Lọc theo giai đoạn tuyển dụng', 'Filter by stage'))}">
                <button type="button" class="jb-stage-tab ${stageFilter==='all'?'is-active':''}" role="tab" aria-selected="${stageFilter==='all'?'true':'false'}" data-action="set-job-stage-filter" data-stage="all">
                  <span>${S.common.all}</span>
                  <span class="jb-tab-count num">${allApps.length}</span>
                </button>
                ${RECRUIT_STATUSES.map(st => {
                  const cnt = allApps.filter(a => getRecruitStatus(a).id === st.id).length;
                  const isAct = stageFilter === st.id;
                  return `
                    <button type="button" class="jb-stage-tab ${stageClass(st.id)} ${isAct?'is-active':''} ${cnt===0 && !isAct?'is-zero':''}" role="tab" aria-selected="${isAct?'true':'false'}" data-action="set-job-stage-filter" data-stage="${st.id}">
                      <span class="jb-dot" aria-hidden="true"></span>
                      <span>${esc(st.label)}</span>
                      <span class="jb-tab-count num">${cnt}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          ${viewMode === 'kanban' ? kanbanHtml : (viewMode === 'card' ? cardHtml : listHtml)}
          ${bulkHtml}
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
    const decisions = state.appDecisions && typeof state.appDecisions === 'object' ? state.appDecisions : {};
    const allAppsList = db.applications || [];
    const advanceApps = allAppsList.filter(a => decisions[a.id] === 'advance');
    const rejectApps = allAppsList.filter(a => decisions[a.id] === 'reject');
    if (!advanceApps.length && !rejectApps.length) return toast(tr('Vui lòng tích chọn ít nhất 1 ứng viên.', 'Please select at least 1 candidate.'), true);

    const fillVars = (tpl, cand, stageLbl, jobTitleText) => String(tpl || '')
      .replace(/\{Ứng viên\}|\{Candidate\}/g, tx(cand))
      .replace(/\{Vị trí\}|\{Position\}/g, tx(jobTitleText || job.title))
      .replace(/\{Giai đoạn\}|\{Stage\}/g, stageLbl || '');

    const targetStage = String(fd.get('targetStage') || state.bulkTargetStatus || 'next');
    const statusToStep = { received: 0, screening: 1, waiting: 1, interview: 2, probation: 3, hired: 4, rejected: 1 };

    let advancedCount = 0;
    let skippedHiredCount = 0;
    if (advanceApps.length > 0) {
      const advJobIds = [...new Set(advanceApps.map(a => a.job))];
      const fallbackAdvJobTitle = advJobIds.length === 1 && jobs[advJobIds[0]] ? jobs[advJobIds[0]].title : tr('{Vị trí}', '{Position}');
      const posTpl = String(fd.get('approvedMessage') || defaultBulkApprovedMsg(targetStage, fallbackAdvJobTitle));
      advanceApps.forEach(a => {
        const candJobTitle = jobs[a.job] ? jobs[a.job].title : job.title;
        const from = a.status || getRecruitStatus(a).id;
        if (targetStage === 'next' && from === 'hired') {
          skippedHiredCount++;
          return;
        }
        const resolvedStage = targetStage === 'next' ? getNextRecruitStageId(a) : targetStage;
        const resolvedSt = getRecruitStatus(resolvedStage);
        const msg = fillVars(posTpl, a.candidate, resolvedSt.label, candJobTitle);
        a.status = resolvedStage;
        if (statusToStep[resolvedStage] !== undefined) a.step = statusToStep[resolvedStage];
        if (resolvedStage === 'hired') {
          a.trialConfirmed = true;
          a.trialConfirmedBy = u.id;
          a.trialConfirmedOn = ENV.businessDate;
        }
        a.lastNotice = msg;
        a.history = a.history || [];
        a.history.push({ at: ENV.businessDate, by: u.id, action: 'change_status', from, to: resolvedStage, note: msg });
        notify(a.owner, msg, 'recruitment', a.id, 'application');
        advancedCount++;
      });
    }

    if (rejectApps.length > 0) {
      const rejJobIds = [...new Set(rejectApps.map(a => a.job))];
      const fallbackRejJobTitle = rejJobIds.length === 1 && jobs[rejJobIds[0]] ? jobs[rejJobIds[0]].title : tr('{Vị trí}', '{Position}');
      const rejTpl = String(fd.get('rejectedMessage') || defaultBulkRejectedMsg(fallbackRejJobTitle));
      rejectApps.forEach(a => {
        const candJobTitle = jobs[a.job] ? jobs[a.job].title : job.title;
        const from = a.status || getRecruitStatus(a).id;
        const msg = fillVars(rejTpl, a.candidate, getRecruitStatus('rejected').label, candJobTitle);
        a.status = 'rejected';
        a.rejected = true;
        a.rejectionReason = msg;
        a.lastNotice = msg;
        a.history = a.history || [];
        a.history.push({ at: ENV.businessDate, by: u.id, action: 'reject', from, to: 'rejected', note: msg });
        notify(a.owner, msg, 'recruitment', a.id, 'application');
      });
    }

    let unselectedRejectedCount = 0;
    if (advanceApps.length > 0 && fd.has('notifyUnselected')) {
      const currentJobApps = allAppsList.filter(a => a.job === idx);
      const unselTpl = String(fd.get('unselectedMessage') || defaultBulkRejectedMsg(job.title));
      const unselected = currentJobApps.filter(a => !decisions[a.id] && !['hired', 'rejected'].includes(getRecruitStatus(a).id));
      unselected.forEach(a => {
        const from = a.status || getRecruitStatus(a).id;
        const msg = fillVars(unselTpl, a.candidate, getRecruitStatus('rejected').label, job.title);
        a.status = 'rejected';
        a.rejected = true;
        a.rejectionReason = msg;
        a.lastNotice = msg;
        a.history = a.history || [];
        a.history.push({ at: ENV.businessDate, by: u.id, action: 'reject', from, to: 'rejected', note: msg });
        notify(a.owner, msg, 'recruitment', a.id, 'application');
        unselectedRejectedCount++;
      });
    }

    state.appDecisions = {};
    state.selectedApps = [];
    persist();
    renderPage(true);

    const parts = [];
    if (advancedCount > 0) {
      parts.push(targetStage === 'next'
        ? tr(`tiến +1 bước cho ${advancedCount} hồ sơ theo lộ trình`, `advanced ${advancedCount} applications by +1 stage`)
        : tr(`duyệt ${advancedCount} hồ sơ sang "${getRecruitStatus(targetStage).label}"`, `moved ${advancedCount} applications to "${getRecruitStatus(targetStage).label}"`));
    }
    const totalRej = rejectApps.length + unselectedRejectedCount;
    if (totalRej) parts.push(tr(`gửi từ chối lịch sự tới ${totalRej} hồ sơ`, `sent polite rejection to ${totalRej} applications`));
    if (parts.length) {
      toast(tr(`Đã ${parts.join(' và ')}${skippedHiredCount ? ` (${skippedHiredCount} hồ sơ Đã tuyển giữ nguyên)` : ''}.`, `Completed: ${parts.join(' & ')}${skippedHiredCount ? ` (${skippedHiredCount} already hired kept unchanged)` : ''}.`));
    } else if (skippedHiredCount > 0) {
      toast(tr(`${skippedHiredCount} hồ sơ đã ở mốc Đã tuyển nên được giữ nguyên.`, `${skippedHiredCount} already hired and kept unchanged.`));
    }
    playSound();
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
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({ title: tr('Đăng tuyển dụng', 'Post Opening'), fallback: 'recruitment' })}
          <div class="m-sub-body">
            <form id="new-job-form" class="stack gap14" novalidate>
              <div class="field">
                <label for="new-job-title">${tr('Tiêu đề vị trí *', 'Position Title *')}</label>
                <input name="title" id="new-job-title" placeholder="${esc(tr('VD: Kỹ sư vận hành máy sấy thăng hoa', 'e.g. Freeze-Drying Systems Engineer'))}" maxlength="120" required>
              </div>
              <div class="field">
                <label for="new-job-dept">${tr('Phân xưởng / Bộ phận', 'Department')}</label>
                <select name="department" id="new-job-dept">
                  <option value="Sấy lạnh">${esc(tx('Sấy lạnh'))}</option>
                  <option value="Đóng gói">${esc(tx('Đóng gói'))}</option>
                  <option value="Trích ly">${esc(tx('Trích ly'))}</option>
                  <option value="Kỹ thuật">${esc(tr('Kỹ thuật & Bảo trì', 'Engineering & Maintenance'))}</option>
                  <option value="QA lab">QA Lab</option>
                  <option value="Kho vận">${esc(tr('Kho & Logistics', 'Warehouse & Logistics'))}</option>
                  <option value="Nhân sự">${esc(tr('Nhân sự & HC', 'HR & Admin'))}</option>
                </select>
              </div>
              <div class="field">
                <label for="new-job-sched">${tr('Thời gian làm việc', 'Work Schedule')}</label>
                <select name="schedule" id="new-job-sched">
                  <option value="Toàn thời gian · Khối Sản xuất">${esc(tr('Toàn thời gian · Khối Sản xuất', 'Full-time · Production'))}</option>
                  <option value="Theo kế hoạch vận hành phân xưởng">${esc(tr('Theo kế hoạch vận hành phân xưởng', 'Per plant operations schedule'))}</option>
                  <option value="Giờ hành chính (HC)">${esc(tr('Giờ hành chính (HC)', 'Standard Office Hours'))}</option>
                  <option value="Kế hoạch luân phiên xưởng">${esc(tr('Kế hoạch luân phiên xưởng', 'Plant rotation plan'))}</option>
                </select>
              </div>
              <div class="field">
                <label for="new-job-deadline">${tr('Hạn nộp hồ sơ', 'Application Deadline')}</label>
                <input name="deadline" id="new-job-deadline" type="text" placeholder="31/12/2026" value="31/12/2026">
              </div>
              <div class="field">
                <label for="new-job-openings">${tr('Số lượng chỉ tiêu', 'Openings')}</label>
                <input name="openings" id="new-job-openings" type="number" inputmode="numeric" min="1" max="50" value="1">
              </div>
              <div class="field">
                <label for="new-job-field">${esc(S.recruitment.field)}</label>
                <input name="field" id="new-job-field" placeholder="${esc(tr('VD: Kỹ thuật sấy & Vận hành tự động', 'e.g. Drying & Automation Engineering'))}" maxlength="120" value="${esc(tr('Vận hành & Kỹ thuật nhà máy', 'Plant Operations & Engineering'))}">
              </div>
              <div class="field">
                <label for="new-job-location">${esc(S.recruitment.workLocation)}</label>
                <input name="workLocation" id="new-job-location" placeholder="KCN Protrade, Bến Cát" maxlength="120" value="KCN Protrade, Bến Cát">
              </div>
              <div class="field">
                <label for="new-job-edu">${esc(S.recruitment.educationReq)}</label>
                <input name="educationReq" id="new-job-edu" placeholder="${esc(tr('VD: Trung cấp / Cao đẳng Kỹ thuật', 'e.g. Technical Diploma / Associate Degree'))}" maxlength="120" value="${esc(tr('Trung cấp / Cao đẳng trở lên', 'Vocational / College degree or higher'))}">
              </div>
              <div class="field">
                <label for="new-job-desc">${tr('Mô tả công việc *', 'Job Description *')}</label>
                <textarea name="description" id="new-job-desc" rows="4" placeholder="${esc(tr('Trách nhiệm, an toàn, yêu cầu kinh nghiệm...', 'Responsibilities, safety requirements, experience...'))}" maxlength="1000" required></textarea>
              </div>
            </form>
          </div>
          ${mStickyFooter(`
            <button type="button" class="btn ghost" data-action="back-to-recruitment">${esc(S.common.cancel)}</button>
            <button type="submit" form="new-job-form" class="btn primary grow">${icon('plus', 'sm')} ${tr('Đăng thông báo', 'Publish Opening')}</button>
          `)}
        </div>
      `;
    }
    return `<div class="form-page-wrap">
      <div class="nav-back-row">
        <div>
          <h1>${tr('Đăng thông báo tuyển dụng', 'Post Job Opening')}</h1>
        </div>
        ${btn(S.common.back,'back-to-recruitment','left')}
      </div>
      <div class="form-page-panel">
        <form id="new-job-form" novalidate>
          <div class="stack">
            <div class="field">
              <label for="new-job-title">${tr('Tiêu đề vị trí tuyển dụng', 'Job Position Title')} <strong style="color:var(--st-red-fg)">*</strong></label>
              <input name="title" id="new-job-title" placeholder="${esc(tr('VD: Kỹ sư vận hành máy sấy thăng hoa', 'e.g. Freeze-Drying Systems Engineer'))}" maxlength="120" required>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="new-job-dept">${tr('Phân xưởng / Bộ phận', 'Department')}</label>
                <select name="department" id="new-job-dept">
                  <option value="Sấy lạnh">${esc(tx('Sấy lạnh'))}</option>
                  <option value="Đóng gói">${esc(tx('Đóng gói'))}</option>
                  <option value="Trích ly">${esc(tx('Trích ly'))}</option>
                  <option value="Kỹ thuật">${esc(tr('Kỹ thuật & Bảo trì', 'Engineering & Maintenance'))}</option>
                  <option value="QA lab">QA Lab</option>
                  <option value="Kho vận">${esc(tr('Kho & Logistics', 'Warehouse & Logistics'))}</option>
                  <option value="Nhân sự">${esc(tr('Nhân sự & HC', 'HR & Admin'))}</option>
                </select>
              </div>
              <div class="field">
                <label for="new-job-sched">${tr('Thời gian làm việc', 'Work Schedule')}</label>
                <select name="schedule" id="new-job-sched">
                  <option value="Toàn thời gian · Khối Sản xuất">${esc(tr('Toàn thời gian · Khối Sản xuất', 'Full-time · Production'))}</option>
                  <option value="Theo kế hoạch vận hành phân xưởng">${esc(tr('Theo kế hoạch vận hành phân xưởng', 'Per plant operations schedule'))}</option>
                  <option value="Giờ hành chính (HC)">${esc(tr('Giờ hành chính (HC)', 'Standard Office Hours'))}</option>
                  <option value="Kế hoạch luân phiên xưởng">${esc(tr('Kế hoạch luân phiên xưởng', 'Plant rotation plan'))}</option>
                </select>
              </div>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="new-job-deadline">${tr('Hạn nộp hồ sơ', 'Application Deadline')}</label>
                <input name="deadline" id="new-job-deadline" type="text" placeholder="31/12/2026" value="31/12/2026">
              </div>
              <div class="field">
                <label for="new-job-openings">${tr('Số lượng chỉ tiêu', 'Headcount Target')}</label>
                <input name="openings" id="new-job-openings" type="number" min="1" max="50" value="1">
              </div>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="new-job-field">${esc(S.recruitment.field)}</label>
                <input name="field" id="new-job-field" placeholder="${esc(tr('VD: Kỹ thuật sản xuất & Sấy công nghiệp', 'e.g. Industrial Drying Engineering'))}" maxlength="120" value="${esc(tr('Vận hành & Kỹ thuật nhà máy', 'Plant Operations & Engineering'))}">
              </div>
              <div class="field">
                <label for="new-job-location">${esc(S.recruitment.workLocation)}</label>
                <input name="workLocation" id="new-job-location" placeholder="KCN Protrade, Bến Cát" maxlength="120" value="KCN Protrade, Bến Cát">
              </div>
            </div>
            <div class="field">
              <label for="new-job-edu">${esc(S.recruitment.educationReq)}</label>
              <input name="educationReq" id="new-job-edu" placeholder="${esc(tr('VD: Trung cấp / Cao đẳng Kỹ thuật', 'e.g. Technical Diploma / Associate Degree'))}" maxlength="120" value="${esc(tr('Trung cấp / Cao đẳng trở lên', 'Vocational / College degree or higher'))}">
            </div>
            <div class="field">
              <label for="new-job-desc">${tr('Mô tả công việc & Yêu cầu cơ bản', 'Job Description & Requirements')} <strong style="color:var(--st-red-fg)">*</strong></label>
              <textarea name="description" id="new-job-desc" rows="4" placeholder="${esc(tr('Nêu trách nhiệm chính, kiểm soát an toàn, yêu cầu kinh nghiệm...', 'Outline key duties, safety compliance, and experience...'))}" maxlength="1000" required></textarea>
            </div>
          </div>
          <div class="row gap12 mt24" style="justify-content:flex-end">
            ${btn(S.common.cancel,'back-to-recruitment')}
            <button type="submit" class="btn primary">${icon('plus')} ${tr('Đăng thông báo', 'Publish Opening')}</button>
          </div>
        </form>
      </div>
    </div>`;
  }

  function submitNewJob(form) {
    const u = currentUser();
    // Phân quyền: CHỈ CÓ HR RECRUITER (Chị B & Chị C) được đăng tin tuyển dụng. Giám đốc KHÔNG có quyền đăng.
    if (!u || !recruiter(u)) {
      return toast(S.common.denied, true);
    }
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    const department = String(fd.get('department') || '').trim();
    const schedule = String(fd.get('schedule') || '').trim();
    const deadline = String(fd.get('deadline') || '').trim();
    const openings = parseInt(fd.get('openings') || '1', 10);
    const field = String(fd.get('field') || '').trim();
    const workLocation = String(fd.get('workLocation') || '').trim();
    const educationReq = String(fd.get('educationReq') || '').trim();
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
      field: field || 'Vận hành & Kỹ thuật nhà máy',
      workLocation: workLocation || 'KCN Protrade, Bến Cát',
      educationReq: educationReq || 'Trung cấp / Cao đẳng trở lên',
      description
    };
    if (!db.jobs) db.jobs = clone(S.jobs);
    db.jobs.unshift(newJob);
    (db.applications || []).forEach(a => { a.job = Number(a.job) + 1; });
    S.jobs = db.jobs;
    persist();
    toast(tr('Đã đăng thông báo tuyển dụng thành công!', 'Job opening published!'));
    go('recruitment');
  }

function renderApplicationFormPage() {
    const u=currentUser(),ctx=state.formContext||{jobIndex:0,type:'internal'},job=S.jobs[ctx.jobIndex];
    if(!u||!job)return empty();
    if(isJobExpired(job)) {
      if (typeof isMobileShell === 'function' && isMobileShell()) {
        return `<div class="m-page">${mSubpageHeader({ title: S.recruitment.expired, fallback: 'recruitment' })}<div class="m-sub-body">${mEmptyState({ iconName: 'clock', title: S.recruitment.expiredBlocked })}</div></div>`;
      }
      return `<div class="form-page-wrap"><div class="nav-back-row"><div><h1>${esc(tx(job.title))}</h1></div>${btn(S.common.back,'back-to-recruitment','left')}</div>${empty(S.recruitment.expiredBlocked,btn(S.common.back,'back-to-recruitment','left','primary'))}</div>`;
    }
    const type=ctx.type;
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({ title: type==='internal'?S.recruitment.apply:S.recruitment.refer, fallback: 'recruitment' })}
          <div class="m-sub-body">
            <div class="m-detail-meta">
              <strong style="display:block;font-size:15px">${esc(tx(job.title))}</strong>
              <span class="small muted">${esc(tx(job.department))} · ${esc(S.recruitment.factory)}</span>
            </div>
            <form id="application-form" data-job="${ctx.jobIndex}" data-type="${type}" class="stack gap14" novalidate>
              <div class="field"><label for="candidate-name">${S.recruitment.name}</label><input name="name" id="candidate-name" maxlength="100" value="${type==='internal'?esc(tx(u.name)):''}" ${type==='internal'?'readonly':''}></div>
              ${type==='external'?`
                <div class="field"><label for="candidate-phone">${S.recruitment.phone}</label><input name="phone" id="candidate-phone" type="tel" inputmode="tel" placeholder="${S.recruitment.phonePlaceholder}" maxlength="12"></div>
                <div class="field"><label for="application-cv">${S.recruitment.cv}</label><input id="application-cv" name="cv" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" class="sr-only"><button class="file-zone" type="button" data-action="choose-cv">${icon('upload')}<span><span id="application-cv-name">${S.recruitment.cv}</span><small class="muted" style="display:block">${S.recruitment.cvHelp}</small></span></button></div>
                <label class="check"><input name="consent" type="checkbox"><span>${S.recruitment.consent}</span></label>
              `:`
                <div class="field"><label for="candidate-code">${S.login.employeeCode}</label><input id="candidate-code" value="${esc(u.id)}" readonly></div>
                <p class="notice m0">${S.recruitment.autofill}</p>
              `}
            </form>
          </div>
          ${mStickyFooter(`
            <button type="button" class="btn ghost" data-action="back-to-recruitment">${esc(S.common.cancel)}</button>
            <button type="submit" form="application-form" class="btn primary grow">${icon('send', 'sm')} ${esc(S.recruitment.send)}</button>
          `)}
        </div>
      `;
    }
    return `<div class="form-page-wrap">
      <div class="nav-back-row">
        <div><h1>${type==='internal'?S.recruitment.apply:S.recruitment.refer}</h1><p class="small muted mt8">${esc(tx(job.title))} · ${esc(tx(job.department))} · ${S.recruitment.factory}</p></div>
        ${btn(S.common.back,'back-to-recruitment','left')}
      </div>
      <div class="form-page-panel">
        <form id="application-form" data-job="${ctx.jobIndex}" data-type="${type}" novalidate>
          <div class="stack">
            <div class="field"><label for="candidate-name">${S.recruitment.name}</label><input name="name" id="candidate-name" maxlength="100" value="${type==='internal'?esc(tx(u.name)):''}" ${type==='internal'?'readonly':''}></div>
            ${type==='external'?`
              <div class="field"><label for="candidate-phone">${S.recruitment.phone}</label><input name="phone" id="candidate-phone" type="tel" inputmode="tel" placeholder="${S.recruitment.phonePlaceholder}" maxlength="12"></div>
              <div class="field"><label for="application-cv">${S.recruitment.cv}</label><input id="application-cv" name="cv" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" class="sr-only"><button class="file-zone" type="button" data-action="choose-cv">${icon('upload')}<span><span id="application-cv-name">${S.recruitment.cv}</span><small class="muted" style="display:block">${S.recruitment.cvHelp}</small></span></button></div>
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
    if(isJobExpired(S.jobs[job]))return formError(form,S.recruitment.expiredBlocked);
    const name=type==='internal'?u.name:String(fd.get('name')||'').trim(),phone=String(fd.get('phone')||'').trim(),file=$('#application-cv')?.files[0];if(!validText(name,2,100))return formError(form,S.common.required);
    if(type==='external'&&!normalizePhoneKey(phone))return formError(form,S.recruitment.phoneInvalid);
    const validFile = file && (file.type==='application/pdf' || /^image\/(jpeg|png|webp)$/.test(file.type)) && file.size<=1.5*1024*1024;
    if(type==='external'&&(!fd.has('consent')||!validFile))return formError(form,S.recruitment.consentRequired);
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
    notify(a.owner, tr(`Hồ sơ ${a.candidate} đã chuyển sang: ${targetSt.label}`, `Application ${tx(a.candidate)} moved to: ${targetSt.label}`), 'recruitment', a.id, 'application');
    persist(); renderPage(true); openApplication(id); toast(tr(`Đã chuyển trạng thái: ${targetSt.label}`, `Status updated: ${targetSt.label}`)); playSound();
  }

  function openRecruitRequestInfoModal(id) {
    const a=db.applications.find(x=>x.id===id);if(!a||!recruiter(currentUser()))return toast(S.common.denied,true);
    setModal(tr('Yêu cầu bổ sung hồ sơ', 'Request Additional Info'), `
      <form id="recruit-req-info-form" data-id="${id}" novalidate>
        <p class="small muted mb16">${tr(`Hồ sơ: <strong>${esc(a.candidate)}</strong> sẽ được chuyển sang trạng thái <strong>Chờ bổ sung</strong>.`, `Application: <strong>${esc(tx(a.candidate))}</strong> will move to <strong>Awaiting CV / Info</strong>.`)}</p>
        <div class="field">
          <label for="req-info-note">${tr('Nội dung cần bổ sung', 'Required details')} <span class="danger">*</span></label>
          <textarea id="req-info-note" name="note" rows="3" placeholder="${esc(tr('Ví dụ: Vui lòng bổ sung CV định dạng PDF hoặc giấy khám sức khỏe...', 'e.g. Please upload PDF CV or health certificate...'))}" required></textarea>
        </div>
        <div class="modal-actions mt24">
          ${btn(S.common.cancel, 'close-submodal')}
          <button class="btn primary" type="submit">${icon('send')} ${tr('Gửi yêu cầu', 'Send Request')}</button>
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
    notify(a.owner, tr(`Hồ sơ ${a.candidate} cần bổ sung: ${note}`, `Application ${tx(a.candidate)} requires info: ${note}`), 'recruitment', a.id, 'application');
    persist(); renderPage(true); openApplication(id); toast(tr('Đã gửi yêu cầu bổ sung hồ sơ', 'Requested additional info')); playSound();
  }

  function openRecruitRejectModal(id) {
    const a=db.applications.find(x=>x.id===id);if(!a||!recruiter(currentUser()))return toast(S.common.denied,true);
    setModal(tr('Từ chối hồ sơ ứng tuyển', 'Reject Application'), `
      <form id="recruit-reject-form" data-id="${id}" novalidate>
        <p class="small muted mb16">${tr(`Hồ sơ: <strong>${esc(a.candidate)}</strong> sẽ kết thúc và bị khóa.`, `Application: <strong>${esc(tx(a.candidate))}</strong> will be closed and locked.`)}</p>
        <div class="field">
          <label for="reject-reason">${tr('Lý do từ chối (bắt buộc)', 'Rejection reason (required)')} <span class="danger">*</span></label>
          <textarea id="reject-reason" name="reason" rows="3" placeholder="${esc(tr('Nhập lý do từ chối hồ sơ này...', 'Enter reason for rejecting this application...'))}" required></textarea>
        </div>
        <div class="modal-actions mt24">
          ${btn(S.common.cancel, 'close-submodal')}
          <button class="btn danger" type="submit">${icon('close')} ${tr('Xác nhận từ chối', 'Confirm Rejection')}</button>
        </div>
      </form>
    `, { type:'recruit-reject', id, wide:false });
  }

  function submitRecruitReject(form) {
    const id=form.dataset.id, a=db.applications.find(x=>x.id===id);
    if(!a||!recruiter(currentUser()))return toast(S.common.denied,true);
    const reason=String(new FormData(form).get('reason')||'').trim();
    if(!reason) return formError(form, tr('Vui lòng nhập lý do từ chối', 'Please enter a rejection reason'));
    const from=a.status||getRecruitStatus(a).id;
    a.status='rejected'; a.rejected=true; a.rejectionReason=reason;
    a.history=a.history||[];
    a.history.push({at:ENV.businessDate, by:state.userId, action:'reject', from, to:'rejected', note:reason});
    notify(a.owner, tr(`Hồ sơ ${a.candidate} đã bị từ chối: ${reason}`, `Application ${tx(a.candidate)} rejected: ${reason}`), 'recruitment', a.id, 'application');
    persist(); renderPage(true); openApplication(id); toast(tr('Đã từ chối hồ sơ tuyển dụng', 'Application rejected')); playSound();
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
        a.interviewPanel = 'Chị B (HR), Nguyễn Minh Hoàng (Trưởng BP Sản xuất)';
        a.interviewFormat = 'Phỏng vấn chuyên môn & Kiểm tra tay nghề vận hành tủ điện';
      }
    } else if (nextStatus === 'probation') {
      note = 'Ứng viên đạt kết quả tốt trong buổi phỏng vấn & kiểm tra tay nghề. Bắt đầu giai đoạn thử việc.';
      if (!a.probationPeriod) {
        a.probationPeriod = '01/11/2026 – 31/12/2026 (60 ngày)';
        a.probationDept = S.jobs[a.job]?.department ? 'Phân xưởng ' + S.jobs[a.job]?.department : 'Khối Sản xuất';
        a.probationMentor = 'Chị C (HRM) & Giám sát phân xưởng';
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

    notify(a.owner, tr(`Hồ sơ ${a.candidate} đã chuyển sang: ${targetSt.label}`, `Application ${tx(a.candidate)} moved to: ${targetSt.label}`), 'recruitment', a.id, 'application');
    persist();
    renderPage(true);
    toast(tr(`Đã chuyển trạng thái: ${targetSt.label}`, `Status updated: ${targetSt.label}`));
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
            <h4>${tr('Kế hoạch Phỏng vấn & Kiểm tra Tay nghề', 'Interview & Practical Skills Plan')}</h4>
            <span class="badge st-amber">${tr('Đang diễn ra', 'In Progress')}</span>
          </div>
          <div class="stage-info-grid">
            <div class="stage-info-item">
              <span class="info-label">${tr('Thời gian phỏng vấn:', 'Interview time:')}</span>
              <strong class="info-val num">${esc(a.interviewDate || '30/10/2026 · 09:30')}</strong>
            </div>
            <div class="stage-info-item">
              <span class="info-label">${tr('Địa điểm:', 'Location:')}</span>
              <span class="info-val">${esc(tx(a.interviewLocation || 'Phòng Kỹ thuật & Phân xưởng cơ điện'))}</span>
            </div>
            <div class="stage-info-item">
              <span class="info-label">${tr('Hội đồng đánh giá:', 'Interview panel:')}</span>
              <span class="info-val">${esc(tx(a.interviewPanel || 'Chị B (HR), Nguyễn Minh Hoàng (Trưởng BP Sản xuất)'))}</span>
            </div>
            <div class="stage-info-item">
              <span class="info-label">${tr('Hình thức:', 'Format:')}</span>
              <span class="info-val">${esc(tx(a.interviewFormat || 'Phỏng vấn chuyên môn & Kiểm tra tay nghề vận hành tủ điện'))}</span>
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
            <h4>${tr('Thông tin Giai đoạn Thử việc', 'Probation Details')}</h4>
            <span class="badge st-amber">${tr('Đang thử việc', 'On Probation')}</span>
          </div>
          <div class="stage-info-grid">
            <div class="stage-info-item">
              <span class="info-label">${tr('Thời hạn thử việc:', 'Probation period:')}</span>
              <strong class="info-val num">${esc(tx(a.probationPeriod || '01/11/2026 – 31/12/2026 (60 ngày)'))}</strong>
            </div>
            <div class="stage-info-item">
              <span class="info-label">${tr('Phân xưởng tiếp nhận:', 'Assigned unit:')}</span>
              <span class="info-val">${esc(tx(a.probationDept || (S.jobs[a.job]?.department ? 'Phân xưởng ' + S.jobs[a.job]?.department : 'Khối Sản xuất')))}</span>
            </div>
            <div class="stage-info-item">
              <span class="info-label">${tr('Người hướng dẫn (Mentor):', 'Mentor:')}</span>
              <span class="info-val">${esc(tx(a.probationMentor || 'Chị C (HRM) & Giám sát phân xưởng'))}</span>
            </div>
            <div class="stage-info-item">
              <span class="info-label">${tr('Mục tiêu đánh giá:', 'Evaluation target:')}</span>
              <span class="info-val">${esc(tx(a.probationTarget || 'Vận hành độc lập theo quy trình an toàn HSE phân xưởng, tỷ lệ lỗi dưới 0.1%'))}</span>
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
            <h4>${tr('Hồ sơ Chờ bổ sung tài liệu', 'Awaiting Additional Documents')}</h4>
            <span class="badge st-amber">${tr('Cần hoàn thiện', 'Action needed')}</span>
          </div>
          <p class="stage-waiting-note">
            ${esc(tx(a.missingDocNote || (a.type === 'external' && !a.cv ? 'Chưa có CV định dạng PDF.' : 'Hồ sơ cần bổ sung tài liệu.')))}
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
        primaryCta = `<button type="button" class="btn primary" data-action="quick-advance-status" data-id="${a.id}" data-target="screening">${icon('filter','sm')} ${tr('Bắt đầu thẩm định', 'Start Screening')}</button>`;
      } else if (st.id === 'screening') {
        primaryCta = `<button type="button" class="btn primary" data-action="quick-advance-status" data-id="${a.id}" data-target="interview">${icon('users','sm')} ${tr('Lên lịch phỏng vấn', 'Schedule Interview')}</button>`;
      } else if (st.id === 'waiting') {
        primaryCta = `<button type="button" class="btn primary" data-action="quick-advance-status" data-id="${a.id}" data-target="screening">${icon('checkCircle','sm')} ${tr('Tiếp nhận bổ sung', 'Accept Updated Docs')}</button>`;
      } else if (st.id === 'interview') {
        primaryCta = `<button type="button" class="btn primary" data-action="quick-advance-status" data-id="${a.id}" data-target="probation">${icon('briefcase','sm')} ${tr('Đạt phỏng vấn · Bắt đầu thử việc', 'Pass Interview · Start Probation')}</button>`;
      } else if (st.id === 'probation') {
        primaryCta = `<button type="button" class="btn primary" data-action="confirm-trial" data-id="${a.id}">${icon('check','sm')} ${tr('Xác nhận đạt thử việc', 'Confirm Passed Probation')}</button>`;
      }
    }

    const candDisp = tx(a.candidate);
    const jobTitleDisp = tx(S.jobs[a.job]?.title || '');

    if (typeof isMobileShell === 'function' && isMobileShell()) {
      const fb = (isRec || hrStaff(u)) ? ('job-detail/' + a.job) : 'recruitment';
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({ title: candDisp, fallback: fb })}
          <div class="m-sub-body">
            <div class="m-detail-meta">
              <div class="between items-center gap8 mb8">
                ${applicationStatusBadge(a)}
                <span class="caption muted num">#${esc(a.id)}</span>
              </div>
              <h2 style="font-size:18px;margin:0 0 4px">${esc(candDisp)}</h2>
              <p class="small muted m0">${esc(jobTitleDisp)} · ${a.type==='internal'?S.recruitment.internal:S.recruitment.external}</p>
            </div>
            <dl class="m-kv-list mb14" style="border-radius:12px;border:1px solid var(--line)">
              <div class="m-kv-row"><dt>${S.recruitment.referrer}</dt><dd>${esc(personName(a.owner))}</dd></div>
              <div class="m-kv-row"><dt>${S.common.date}</dt><dd class="num">${dateLabel(a.date)}</dd></div>
              ${a.type==='external' ? `<div class="m-kv-row"><dt>${S.recruitment.phone}</dt><dd class="num">${esc(a.phone)}</dd></div>` : ''}
              ${a.type==='external' ? `<div class="m-kv-row"><dt>CV PDF</dt><dd>${a.cv?`<button type="button" class="btn ghost sm" data-action="download-cv" data-id="${a.id}">${icon('download','xs')} ${tr('Tải CV', 'Download CV')}</button>`:`<span class="badge st-red">${tr('Chưa có', 'Missing')}</span>`}</dd></div>` : ''}
            </dl>
            ${renderStageInfoCard(a, st)}
            ${renderFitScoreSection(a, getJobs()[a.job], hrStaff(u))}
            ${isRec ? `
              <div class="m-section-head" style="padding:12px 0 6px;background:transparent"><h3>${tr('Lịch sử xử lý', 'Processing History')}</h3></div>
              <div class="m-flat-list" style="border-radius:12px;border:1px solid var(--line);overflow:hidden">
                ${(a.history || []).map(h => {
                  const toSt = RECRUIT_STATUSES.find(s => s.id === (h.to || h.step)) || { label: h.to, cls: 'st-slate' };
                  return `
                    <div class="m-flat-row" style="cursor:default">
                      <div class="m-flat-body">
                        <span class="m-flat-top"><span class="badge ${toSt.cls}">${esc(toSt.label)}</span><span class="caption muted num">${dateLabel(h.at || h.date)}</span></span>
                        <strong class="m-flat-title">${esc(tx(h.note) || personName(h.by || tr('Hệ thống', 'System')))}</strong>
                        <span class="caption muted">${esc(personName(h.by || tr('Hệ thống', 'System')))}</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              ${!isTerminal ? `
                <div class="row gap8 wrap mt14">
                  <button type="button" class="btn ghost ${inlineMode==='info'?'active':''}" data-action="toggle-recruit-inline" data-mode="info">${icon('clock','xs')} ${tr('Bổ sung', 'Request Info')}</button>
                  <button type="button" class="btn ghost ${inlineMode==='status'?'active':''}" data-action="toggle-recruit-inline" data-mode="status">${icon('arrow','xs')} ${tr('Chuyển bước', 'Change Stage')}</button>
                  <button type="button" class="btn danger ghost ${inlineMode==='reject'?'active':''}" data-action="toggle-recruit-inline" data-mode="reject">${icon('close','xs')} ${tr('Từ chối', 'Reject')}</button>
                </div>
                ${inlineMode === 'status' ? `
                  <form id="recruit-change-status-form" data-id="${a.id}" class="panel panel-pad stack gap10 mt12" novalidate>
                    <div class="field"><label for="recruit-new-status">${tr('Trạng thái mới', 'New status')}</label><select name="status" id="recruit-new-status">${RECRUIT_STATUSES.filter(s => ['start','active','waiting'].includes(s.type)).map(s => `<option value="${s.id}" ${s.id===st.id?'selected':''}>${s.label}</option>`).join('')}</select></div>
                    <div class="field"><label for="recruit-status-note">${tr('Ghi chú', 'Note')}</label><input name="note" id="recruit-status-note" placeholder="${esc(tr('Lịch hẹn / đánh giá...', 'Schedule / evaluation...'))}"></div>
                    <button type="submit" class="btn primary">${tr('Lưu cập nhật', 'Save Update')}</button>
                  </form>
                ` : ''}
                ${inlineMode === 'info' ? `
                  <form id="recruit-req-info-form" data-id="${a.id}" class="panel panel-pad stack gap10 mt12" novalidate>
                    <div class="field"><label for="recruit-info-note">${tr('Thông tin cần bổ sung', 'Information needed')}</label><textarea name="note" id="recruit-info-note" rows="3" required></textarea></div>
                    <button type="submit" class="btn primary">${tr('Gửi yêu cầu', 'Send Request')}</button>
                  </form>
                ` : ''}
                ${inlineMode === 'reject' ? `
                  <form id="recruit-reject-form" data-id="${a.id}" class="panel panel-pad stack gap10 mt12" novalidate>
                    <div class="field"><label for="recruit-reject-reason">${tr('Lý do từ chối *', 'Rejection reason *')}</label><textarea name="reason" id="recruit-reject-reason" rows="3" required></textarea></div>
                    <button type="submit" class="btn danger">${tr('Xác nhận Từ chối', 'Confirm Rejection')}</button>
                  </form>
                ` : ''}
              ` : ''}
            ` : ''}
          </div>
          ${primaryCta ? mStickyFooter(primaryCta.replace('class="btn primary"', 'class="btn primary grow"')) : ''}
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow(candDisp + ' · ' + (jobTitleDisp || tr('Ứng viên', 'Candidate')), (isRec || hrStaff(u)) ? ('job-detail/' + a.job) : 'recruitment')}
        <div class="panel panel-pad mb20">
          <div class="between wrap mb20">
            <div>
              <h2 style="margin:0 0 6px 0">${esc(candDisp)}</h2>
              <p class="small muted">${esc(jobTitleDisp)} · ${a.type==='internal'?S.recruitment.internal:S.recruitment.external}</p>
            </div>
            ${applicationStatusBadge(a)}
          </div>

          <dl class="detail-facts mb24">
            <dt>${S.recruitment.referrer}</dt><dd>${esc(personName(a.owner))}</dd>
            <dt>${S.common.date}</dt><dd class="num">${dateLabel(a.date)}</dd>
            ${a.type==='external'?`
              <dt>${S.recruitment.phone}</dt><dd class="num">${esc(a.phone)}</dd>
              <dt>${S.recruitment.cv}</dt><dd>${a.cv?btn(S.common.download,'download-cv','download','ghost',`data-id="${a.id}"`):`<span class="badge st-red">${tr('Chưa có CV', 'Missing CV')}</span>`}</dd>
            `:''}
          </dl>

          ${renderStageInfoCard(a, st)}
          ${renderFitScoreSection(a, getJobs()[a.job], hrStaff(u))}

          ${isRec ? `
            <div class="section-heading">
              <h4>${tr('Lịch sử trạng thái xử lý', 'Processing History')}</h4>
            </div>
            <div class="recruit-timeline mb24">
              ${(a.history || []).map((h, i) => {
                const toSt = RECRUIT_STATUSES.find(s => s.id === (h.to || h.step)) || { label: h.to, cls: 'st-slate' };
                return `
                  <div class="timeline-item">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                      <div class="timeline-header">
                        <span class="timeline-actor"><strong>${esc(personName(h.by || tr('Hệ thống', 'System')))}</strong></span>
                        <span class="timeline-action badge ${toSt.cls}">${esc(toSt.label)}</span>
                        <span class="timeline-date num">${dateLabel(h.at || h.date)}</span>
                      </div>
                      ${h.note ? `<div class="timeline-note">${esc(tx(h.note))}</div>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${!isTerminal ? `
              <div class="row gap8 wrap mt20">
                ${primaryCta}
                <button type="button" class="btn ghost ${inlineMode==='info'?'active':''}" data-action="toggle-recruit-inline" data-mode="info">
                  ${icon('clock','sm')} ${tr('Yêu cầu bổ sung', 'Request Info')}
                </button>
                <button type="button" class="btn danger ghost ${inlineMode==='reject'?'active':''}" data-action="toggle-recruit-inline" data-mode="reject">
                  ${icon('close','sm')} ${tr('Từ chối hồ sơ', 'Reject Application')}
                </button>
                <button type="button" class="btn ghost ${inlineMode==='status'?'active':''}" data-action="toggle-recruit-inline" data-mode="status">
                  ${icon('arrow','sm')} ${tr('Chuyển trạng thái khác...', 'Change Status...')}
                </button>
              </div>

              ${inlineMode === 'status' ? `
                <div class="inline-panel mt16">
                  <h4>${tr('Chuyển trạng thái linh hoạt', 'Flexible Stage Transition')}</h4>
                  <form id="recruit-change-status-form" data-id="${a.id}" class="mt12" novalidate>
                    <div class="field">
                      <label for="recruit-new-status">${tr('Chọn trạng thái tiếp theo', 'Choose next status')}</label>
                      <select name="status" id="recruit-new-status">
                        ${RECRUIT_STATUSES.filter(s => ['start','active','waiting'].includes(s.type)).map(s => `
                          <option value="${s.id}" ${s.id===st.id?'selected':''}>${s.label} (${s.type})</option>
                        `).join('')}
                      </select>
                    </div>
                    <div class="field mt12">
                      <label for="recruit-status-note">${tr('Ghi chú tiến trình', 'Progress note')}</label>
                      <input name="note" id="recruit-status-note" placeholder="${esc(tr('Nhập tóm tắt đánh giá hoặc lịch hẹn...', 'Enter summary or schedule...'))}">
                    </div>
                    <div class="row gap8 mt16" style="justify-content:flex-end">
                      <button type="button" class="btn ghost" data-action="toggle-recruit-inline" data-mode="">${S.common.cancel}</button>
                      <button type="submit" class="btn primary">${tr('Lưu cập nhật', 'Save Update')}</button>
                    </div>
                  </form>
                </div>
              ` : ''}

              ${inlineMode === 'info' ? `
                <div class="inline-panel mt16">
                  <h4>${tr('Yêu cầu ứng viên bổ sung thông tin', 'Request Additional Information')}</h4>
                  <form id="recruit-req-info-form" data-id="${a.id}" class="mt12" novalidate>
                    <div class="field">
                      <label for="recruit-info-note">${tr('Tài liệu hoặc thông tin cần bổ sung', 'Required documents or details')}</label>
                      <textarea name="note" id="recruit-info-note" rows="3" placeholder="${esc(tr('Ví dụ: Bổ sung CCCD công chứng, giấy khám sức khỏe đạt chuẩn...', 'e.g. Certified ID copy or health certificate...'))}" required></textarea>
                    </div>
                    <div class="row gap8 mt16" style="justify-content:flex-end">
                      <button type="button" class="btn ghost" data-action="toggle-recruit-inline" data-mode="">${S.common.cancel}</button>
                      <button type="submit" class="btn primary">${tr('Gửi yêu cầu & Chuyển Chờ bổ sung', 'Send Request & Mark Awaiting')}</button>
                    </div>
                  </form>
                </div>
              ` : ''}

              ${inlineMode === 'reject' ? `
                <div class="inline-panel mt16" style="border-color:var(--danger)">
                  <h4 style="color:var(--danger)">${tr('Từ chối hồ sơ ứng viên', 'Reject Application')}</h4>
                  <form id="recruit-reject-form" data-id="${a.id}" class="mt12" novalidate>
                    <div class="field">
                      <label for="recruit-reject-reason">${tr('Lý do từ chối (bắt buộc)', 'Rejection reason (required)')}</label>
                      <textarea name="reason" id="recruit-reject-reason" rows="3" placeholder="${esc(tr('Ví dụ: Chưa phù hợp kinh nghiệm vận hành tủ điện phân xưởng...', 'e.g. Experience does not match plant electrical cabinet operations...'))}" required></textarea>
                    </div>
                    <div class="row gap8 mt16" style="justify-content:flex-end">
                      <button type="button" class="btn ghost" data-action="toggle-recruit-inline" data-mode="">${S.common.cancel}</button>
                      <button type="submit" class="btn danger">${tr('Xác nhận Từ chối hồ sơ', 'Confirm Rejection')}</button>
                    </div>
                  </form>
                </div>
              ` : ''}
            ` : `
              <div class="notice mt16">${tr('Hồ sơ đã kết thúc luồng xử lý và hoàn tất tuyển dụng.', 'Application workflow has been completed and locked.')}</div>
            `}
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderFitScoreSection(a, job, canRate) {
    const fit = a?.fitScore || {};
    const avg = calcFitAverage(fit);
    const scoreOpts = (sel) => [1, 2, 3, 4, 5].map(n => `<option value="${n}" ${Number(sel) === n ? 'selected' : ''}>${n} ${tr('điểm', 'pts')}</option>`).join('');
    if (!canRate && !avg) return '';
    return `
      <section class="panel panel-pad mb16 fit-score-card">
        <div class="between wrap gap8 items-center mb12">
          <div>
            <strong style="font-size:14px">${esc(S.recruitment.fitScoreTitle)}</strong>
            ${job ? `<div class="caption muted mt4">${esc([tx(job.field), tx(job.workLocation), tx(job.educationReq)].filter(Boolean).join(' · '))}</div>` : ''}
          </div>
          ${avg ? `<span class="badge st-green num">${esc(S.recruitment.fitAvg)}: ${avg}/5</span>` : `<span class="badge st-slate">${tr('Chưa chấm', 'Unscored')}</span>`}
        </div>
        ${canRate ? `
          <form id="app-fit-score-form" data-id="${esc(a.id)}" class="fit-score-grid" novalidate>
            <div class="field">
              <label for="fit-field">${esc(S.recruitment.fitField)}</label>
              <select name="fitField" id="fit-field" class="jb-filter-select">${scoreOpts(fit.field || 4)}</select>
            </div>
            <div class="field">
              <label for="fit-location">${esc(S.recruitment.fitLocation)}</label>
              <select name="fitLocation" id="fit-location" class="jb-filter-select">${scoreOpts(fit.location || 4)}</select>
            </div>
            <div class="field">
              <label for="fit-edu">${esc(S.recruitment.fitEducation)}</label>
              <select name="fitEducation" id="fit-edu" class="jb-filter-select">${scoreOpts(fit.education || 4)}</select>
            </div>
            <div class="fit-score-submit">
              <button type="submit" class="btn primary sm">${icon('check', 'xs')} ${tr('Lưu điểm', 'Save Score')}</button>
            </div>
          </form>
        ` : `
          <div class="row gap12 wrap small">
            <span>${esc(S.recruitment.fitField)}: <strong class="num">${fit.field || '—'}/5</strong></span>
            <span>${esc(S.recruitment.fitLocation)}: <strong class="num">${fit.location || '—'}/5</strong></span>
            <span>${esc(S.recruitment.fitEducation)}: <strong class="num">${fit.education || '—'}/5</strong></span>
          </div>
        `}
      </section>
    `;
  }

  function submitFitScore(form) {
    const u = currentUser();
    if (!u || !hrStaff(u)) return toast(S.common.denied, true);
    const id = form.dataset.id;
    const a = (db?.applications || []).find(x => x.id === id);
    if (!a) return toast(S.common.notFound, true);
    const fd = new FormData(form);
    const f = Math.min(5, Math.max(1, Number(fd.get('fitField') || 4)));
    const l = Math.min(5, Math.max(1, Number(fd.get('fitLocation') || 4)));
    const e = Math.min(5, Math.max(1, Number(fd.get('fitEducation') || 4)));
    a.fitScore = { field: f, location: l, education: e, ratedBy: u.id, ratedAt: ENV.businessDate };
    persist();
    renderPage(true);
    toast(S.recruitment.fitSaved);
  }

  function renderTalentPoolFormPage(editId) {
    const u = currentUser();
    if (!u) return empty();
    const pool = db?.talentPool || [];
    const existing = editId ? pool.find(x => x.id === editId) : null;
    if (editId && (!existing || existing.owner !== u.id)) {
      return empty(S.common.denied, btn(S.common.back, 'back-to-recruitment', 'left'));
    }
    const quota = talentPoolQuotaStatus(u.id);
    const defaultKind = existing ? existing.kind : (quota.canSelf ? 'self' : 'referral');
    const depts = getRecruitmentDepts();
    const isMob = typeof isMobileShell === 'function' && isMobileShell();
    const fieldsHtml = `
      <form id="talent-pool-form" data-id="${esc(existing?.id || '')}" class="stack gap14" novalidate>
        ${!existing ? `
          <div class="field">
            <label for="tp-kind">${tr('Loại hồ sơ', 'Profile Type')}</label>
            <select name="kind" id="tp-kind">
              <option value="self" ${defaultKind==='self'?'selected':''}>${esc(S.recruitment.talentPoolSelf)}</option>
              <option value="referral" ${defaultKind==='referral'?'selected':''}>${esc(S.recruitment.talentPoolReferral)}</option>
            </select>
          </div>
        ` : `<input type="hidden" name="kind" value="${esc(existing.kind)}">`}
        <div class="field">
          <label for="tp-name">${esc(S.recruitment.name)} *</label>
          <input name="candidate" id="tp-name" maxlength="100" value="${esc(existing ? tx(existing.candidate) : (defaultKind === 'self' ? tx(u.name) : ''))}" placeholder="${esc(tr('Nhập họ tên ứng viên', 'Enter candidate full name'))}" required>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="tp-phone">${esc(S.recruitment.phone)} *</label>
            <input name="phone" id="tp-phone" type="tel" inputmode="tel" maxlength="14" value="${esc(existing?.phone || '')}" placeholder="${esc(S.recruitment.phonePlaceholder)}" required>
          </div>
          <div class="field">
            <label for="tp-dept">${tr('Bộ phận quan tâm', 'Preferred Department')}</label>
            <select name="desiredDept" id="tp-dept">
              ${depts.map(d => `<option value="${esc(d)}" ${existing?.desiredDept===d?'selected':''}>${esc(tx(d))}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label for="tp-specialty">${tr('Chuyên môn / Kinh nghiệm chính *', 'Specialty / Core Experience *')}</label>
          <input name="specialty" id="tp-specialty" maxlength="140" value="${esc(tx(existing?.specialty || ''))}" placeholder="${esc(tr('VD: 3 năm vận hành sấy công nghiệp / bảo trì PLC', 'e.g. 3 yrs industrial drying / PLC maintenance'))}" required>
        </div>
        <div class="field">
          <label for="tp-note">${tr('Ghi chú thêm', 'Additional Notes')}</label>
          <textarea name="note" id="tp-note" rows="3" maxlength="400" placeholder="${esc(tr('Thời gian có thể nhận việc hoặc thông tin bổ sung...', 'Availability or extra notes...'))}">${esc(tx(existing?.note || ''))}</textarea>
        </div>
        <div class="field">
          <label for="talent-pool-cv">${esc(S.recruitment.cv)} ${existing ? tr('(để trống nếu giữ nguyên tệp cũ)', '(leave blank to keep existing file)') : '*'}</label>
          <input id="talent-pool-cv" name="cv" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" class="sr-only">
          <button class="file-zone" type="button" data-action="choose-talent-cv">${icon('upload')}<span><span id="talent-pool-cv-name">${esc(existing?.cv?.name || S.recruitment.cv)}</span><small class="muted" style="display:block">${esc(S.recruitment.cvHelp)}</small></span></button>
        </div>
        <label class="check"><input name="consent" type="checkbox" ${existing || defaultKind === 'self' ? 'checked' : ''}><span>${esc(S.recruitment.consent)}</span></label>
      </form>
    `;
    if (isMob) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({ title: existing ? tr('Cập nhật hồ sơ', 'Update Profile') : S.recruitment.talentPoolNew, fallback: 'recruitment' })}
          <div class="m-sub-body">
            ${fieldsHtml}
          </div>
          ${mStickyFooter(`
            <button type="button" class="btn ghost" data-action="back-to-recruitment">${esc(S.common.cancel)}</button>
            <button type="submit" form="talent-pool-form" class="btn primary grow">${icon('check', 'sm')} ${existing ? esc(S.common.save) : esc(S.recruitment.send)}</button>
          `)}
        </div>
      `;
    }
    return `
      <div class="form-page-wrap">
        <div class="nav-back-row">
          <div>
            <h1>${esc(existing ? tr('Cập nhật hồ sơ', 'Update Profile') : S.recruitment.talentPoolNew)}</h1>
          </div>
          ${btn(S.common.back, 'back-to-recruitment', 'left')}
        </div>
        <div class="form-page-panel">
          ${fieldsHtml}
          <div class="row gap12 mt24" style="justify-content:flex-end">
            ${btn(S.common.cancel, 'back-to-recruitment')}
            <button type="submit" form="talent-pool-form" class="btn primary">${icon('check', 'sm')} ${existing ? esc(S.common.save) : esc(S.recruitment.send)}</button>
          </div>
        </div>
      </div>
    `;
  }

  async function submitTalentPool(form) {
    const u = currentUser();
    if (!u) return toast(S.common.denied, true);
    clearError(form);
    const editId = form.dataset.id || '';
    const pool = db.talentPool = db.talentPool || [];
    const existing = editId ? pool.find(x => x.id === editId) : null;
    if (editId && (!existing || existing.owner !== u.id)) return toast(S.common.denied, true);

    const fd = new FormData(form);
    const kind = String(fd.get('kind') || existing?.kind || 'referral') === 'self' ? 'self' : 'referral';
    const candidate = String(fd.get('candidate') || '').trim();
    const phoneRaw = String(fd.get('phone') || '').trim();
    const phoneKey = normalizePhoneKey(phoneRaw);
    const desiredDept = String(fd.get('desiredDept') || '').trim();
    const specialty = String(fd.get('specialty') || '').trim();
    const note = String(fd.get('note') || '').trim();
    const file = $('#talent-pool-cv')?.files[0];

    if (!validText(candidate, 2, 100) || !validText(specialty, 2, 140)) return formError(form, S.common.required);
    if (!phoneKey) return formError(form, S.recruitment.phoneInvalid);
    if (pool.some(x => x.phoneKey === phoneKey && x.id !== editId)) return formError(form, S.recruitment.talentPoolPhoneDup);

    if (!existing) {
      const q = talentPoolQuotaStatus(u.id);
      if (kind === 'self' && !q.canSelf) return formError(form, S.recruitment.talentPoolQuota);
      if (kind === 'referral' && !q.canRef) return formError(form, S.recruitment.talentPoolQuota);
    }

    if (kind === 'referral' && !fd.has('consent')) return formError(form, S.recruitment.consentRequired);
    if (file) {
      const okType = file.type === 'application/pdf' || /^image\/(jpeg|png|webp)$/.test(file.type);
      if (!okType || file.size > 1.5 * 1024 * 1024) return formError(form, S.recruitment.cvHelp);
    } else if (!existing?.cv) {
      return formError(form, S.recruitment.consentRequired);
    }

    const guard = epoch;
    const submit = $('[type="submit"][form="talent-pool-form"]') || $('[type="submit"]', form);
    if (submit) submit.disabled = true;
    try {
      const cv = file ? await readFile(file) : existing.cv;
      if (guard !== epoch) return;
      const now = ENV.businessDate;
      if (existing) {
        existing.candidate = candidate;
        existing.phone = phoneKey;
        existing.phoneKey = phoneKey;
        existing.desiredDept = desiredDept;
        existing.specialty = specialty;
        existing.note = note;
        existing.cv = cv;
        existing.consent = true;
        existing.updatedAt = now;
        if (!persist()) return formError(form, S.common.notStored);
        toast(S.recruitment.talentPoolUpdated);
      } else {
        pool.unshift({
          id: uid('TP'),
          kind,
          owner: u.id,
          candidate,
          phone: phoneKey,
          phoneKey,
          desiredDept,
          specialty,
          note,
          consent: true,
          cv,
          createdAt: now,
          updatedAt: now
        });
        if (!persist()) {
          pool.shift();
          return formError(form, S.common.notStored);
        }
        toast(S.recruitment.talentPoolCreated);
      }
      go('recruitment');
    } catch {
      formError(form, S.common.fileError);
    } finally {
      if (submit) submit.disabled = false;
    }
  }

  /* === NEWS DETAIL PAGE WITH INLINE REJECT FORM === */
