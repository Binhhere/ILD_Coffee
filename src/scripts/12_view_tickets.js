function ticketStepperMarkup(t) {
    const cw = ticketClosureWindow(t);
    const steps = [
      { label: S.tickets.stepper[0], sub: dateLabel(t.created) },
      { label: S.tickets.stepper[1], sub: t.received ? (t.receivedAt ? dateLabel(t.receivedAt) : S.tickets.received) : S.tickets.waitingReceive },
      { label: S.tickets.stepper[2], sub: t.status === 'waiting' ? tr('Tạm dừng SLA', 'SLA Paused') : (['progress','waiting','done'].includes(t.status) || t.pendingClosure ? tr('Đang giải quyết', 'In progress') : tr('Chưa xử lý', 'Pending')) },
      { label: S.tickets.stepper[3], sub: t.pendingClosure && cw ? (cw.remaining <= 0 ? tr('Tự đóng hôm nay', 'Auto-closes today') : tr(`Còn ${cw.remaining}/${cw.limit} ngày`, `${cw.remaining}/${cw.limit}d left`)) : (t.status === 'done' ? (t.autoClosed ? tr('Tự đóng (3 ngày)', 'Auto-closed (3d)') : tr('Đã nghiệm thu', 'Confirmed')) : tr('Chưa đến', 'Pending')) },
      { label: S.tickets.stepper[4], sub: t.status === 'done' ? (t.lockedAt ? dateLabel(t.lockedAt) : tr('Hoàn tất', 'Completed')) : tr('Đang mở', 'Open') }
    ];
    let activeIdx = 0;
    if (t.status === 'new') activeIdx = t.received ? 1 : 0;
    else if (t.status === 'assigned') activeIdx = 1;
    else if (t.status === 'progress' || t.status === 'waiting') activeIdx = 2;
    if (t.pendingClosure) activeIdx = 3;
    if (t.status === 'done') activeIdx = 4;

    return `
      <div class="ticket-stepper-wrap mb20">
        <div class="ticket-stepper">
          ${steps.map((st, i) => {
            const isDone = i < activeIdx || (i === activeIdx && t.status === 'done');
            const isCurrent = i === activeIdx && t.status !== 'done';
            const isPaused = isCurrent && t.status === 'waiting';
            return `
              <div class="step-item ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''} ${isPaused ? 'paused' : ''}">
                <div class="step-circle">${isDone ? icon('checkCircle','sm') : (i + 1)}</div>
                <div class="step-content">
                  <span class="step-label">${esc(st.label)}</span>
                  <span class="step-sub">${esc(st.sub)}</span>
                </div>
                ${i < steps.length - 1 ? '<div class="step-connector"></div>' : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }
// === TICKET MODULE: LISTS, DETAILS, WORKFLOW & SLA ===
function statusBadge(t) {
    const cfg = {
      new:      { cls:'st-blue',   ico:'plus' },
      assigned: { cls:'st-violet', ico:'user' },
      progress: { cls:'st-amber',  ico:'clock' },
      waiting:  { cls:'st-slate',  ico:'snow' },
      done:     { cls:'st-green',  ico:'checkCircle' }
    };
    const c = cfg[t.status] || { cls:'st-slate', ico:'help' };
    return `<span class="badge ${c.cls} status-${t.status}">${icon(c.ico,'sm')}${S.tickets.states[t.status]}</span>`;
  }
  function priorityBadge(t, u = currentUser()) {
    if (!canViewPriority(u) || (t?.ticketType || 'request') !== 'request' || !t?.priority) return '';
    const p = t.priority === 'high' ? 'high' : 'normal';
    const cls = p === 'high' ? 'st-red' : 'st-slate';
    return `<span class="badge ${cls} prio-badge">${esc(S.tickets.priorities[p])}</span>`;
  }
  function ticketTypeBadge(t) {
    const tt = ['request', 'complaint', 'report'].includes(t?.ticketType) ? t.ticketType : (t?.category === 'complaint' ? 'complaint' : 'request');
    const cls = tt === 'report' ? 'st-red' : tt === 'complaint' ? 'st-amber' : 'st-blue';
    return `<span class="badge ${cls}">${esc(S.tickets.ticketTypes[tt] || tt)}</span>`;
  }
  function serviceTypeLabel(t) {
    return S.tickets.serviceTypes?.[t?.serviceType] || S.tickets.categories?.[t?.category] || tr('Yêu cầu HR', 'HR Request');
  }
  function ticketEscalationInfo(t, asOf = ENV.businessDate) {
    if (!t || t.status === 'done') return null;
    const s = ticketSla(t, asOf);
    if (s.hard < 0) {
      return {
        level: 3,
        cls: 'st-red',
        shortLabel: tr('Cấp 3 · Báo cáo TGĐ', 'Tier 3 · Exec Report'),
        label: tr('Cấp 3 · Vượt trần 15 ngày · Báo cáo Tổng Giám đốc', 'Tier 3 · Over 15-day cap · Escalated to General Director'),
        detail: tr('Phiếu đã vượt trần cứng 15 ngày dương lịch — hệ thống tự động chuyển cấp Tổng Giám đốc giám sát.', 'Ticket exceeded the 15-calendar-day hard cap and has been escalated to the General Director.')
      };
    }
    if (s.remaining < 0) {
      return {
        level: 2,
        cls: 'st-red',
        shortLabel: tr('Chuyển cấp HRM', 'HRM Escalation'),
        label: tr('Cấp 2 · Quá hạn 7 ngày làm việc · Chuyển cấp Trưởng phòng HR', 'Tier 2 · Over 7 working days · Escalated to HR Manager'),
        detail: tr('Phiếu đã vượt SLA chuẩn 7 ngày làm việc — tự động chuyển cấp Trưởng phòng Nhân sự đôn đốc.', 'Ticket exceeded the 7-working-day SLA and has been escalated to the HR Manager.')
      };
    }
    if (s.soon) {
      return {
        level: 1,
        cls: 'st-amber',
        shortLabel: tr('Cảnh báo sớm SLA', 'Early SLA Warning'),
        label: tr('Cấp 1 · Cảnh báo sớm (≤ 1 ngày làm việc)', 'Tier 1 · Early warning (≤ 1 working day)'),
        detail: tr('Sắp chạm hạn cam kết — nhắc nhở người thụ lý ưu tiên phản hồi.', 'Approaching SLA deadline — handler reminded to prioritize response.')
      };
    }
    return null;
  }
  function slaMarkup(t) {
    const s = ticketSla(t);
    if (t.status === 'done') {
      return `<div class="sla sla-completed row gap8 items-center" style="color:var(--success)"><span class="sla-done-icon">${icon('lock','sm')}</span><span class="sla-label font-medium">${S.tickets.completed}</span></div>`;
    }
    const remaining = Math.min(s.remaining, s.hard);
    const label = s.overdue 
      ? fmt(S.tickets.late, { n: Math.abs(remaining) }) 
      : remaining === 0 
        ? S.tickets.dueToday 
        : fmt(S.tickets.remaining, { n: remaining });
    const pct = Math.max(4, Math.min(100, Math.round(s.used / 7 * 100)));
    const progressDesc = tr(`Đã sử dụng ${pct}% thời hạn SLA (còn ${remaining > 0 ? remaining : 0} ngày)`, `${pct}% of SLA elapsed (${remaining > 0 ? remaining : 0}d left)`);
    
    let stateCls = 'normal';
    if (s.overdue) stateCls = 'overdue';
    else if (s.frozen) stateCls = 'frozen';
    else if (s.soon) stateCls = 'soon';

    return `
      <div class="sla ${stateCls}" title="${esc(progressDesc)}" aria-label="${esc(progressDesc)}">
        <div class="sla-head row gap8 items-center">
          ${s.frozen ? `<span class="sla-state-icon text-muted">${icon('snow','sm')}</span>` : s.overdue ? `<span class="sla-state-icon text-danger">${icon('alert','sm')}</span>` : ''}
          <span class="sla-label num">${label}</span>
        </div>
        <div class="sla-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(progressDesc)}">
          <span class="sla-fill" style="width:${pct}%"></span>
        </div>
      </div>
    `;
  }
  function ticketStats(list) {
    const overdueCount = list.filter(t => ticketSla(t).overdue).length;
    const soonCount = list.filter(t => ticketSla(t).soon).length;
    const waitingCount = list.filter(t => t.status === 'waiting').length;
    const openCount = list.filter(t => t.status !== 'done').length;

    const stats = [
      {
        label: S.tickets.overdue,
        n: overdueCount,
        cls: overdueCount > 0 ? 'danger' : 'neutral',
        ico: overdueCount > 0 ? 'alert' : 'checkCircle'
      },
      {
        label: S.tickets.soon,
        n: soonCount,
        cls: soonCount > 0 ? 'warning' : 'neutral',
        ico: 'clock'
      },
      {
        label: S.tickets.waiting,
        n: waitingCount,
        cls: 'neutral',
        ico: 'snow'
      },
      {
        label: S.tickets.open,
        n: openCount,
        cls: 'neutral',
        ico: 'ticket'
      }
    ];

    return `
      <div class="stats ticket-kpi-grid mb20">
        ${stats.map(s => `
          <div class="stat ticket-kpi-card ${s.cls}">
            <div class="kpi-info">
              <span class="kpi-label">${s.label}</span>
              <span class="kpi-value num">${s.n}</span>
            </div>
            <div class="kpi-icon-wrap ${s.cls}" aria-hidden="true">
              ${icon(s.ico, 'md')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }
  function slaInlineMarkup(t, s = ticketSla(t)) {
    if (t.status === 'done') {
      return `<span class="sla-inline is-done num">${icon('checkCircle', 'xs')}<span>${S.tickets.completed}</span></span>`;
    }
    const remaining = Math.min(s.remaining, s.hard);
    const label = s.overdue
      ? fmt(S.tickets.late, { n: Math.abs(remaining) })
      : remaining === 0
        ? S.tickets.dueToday
        : fmt(S.tickets.remaining, { n: remaining });
    const cls = s.overdue ? 'is-overdue' : (s.frozen ? 'is-frozen' : (s.soon ? 'is-soon' : 'is-normal'));
    const ico = s.overdue ? icon('alert', 'xs') : s.frozen ? icon('snow', 'xs') : s.soon ? icon('clock', 'xs') : '';
    const progressDesc = tr(`Đã sử dụng ${Math.max(4, Math.min(100, Math.round(s.used / 7 * 100)))}% thời hạn SLA`, `${Math.max(4, Math.min(100, Math.round(s.used / 7 * 100)))}% of SLA elapsed`);
    return `<span class="sla-inline ${cls} num" title="${esc(progressDesc)}">${ico}<span>${s.frozen && !s.overdue ? tr('Tạm dừng', 'Paused') : esc(label)}</span></span>`;
  }
  function priorityCellMarkup(t, u = currentUser()) {
    if (!canViewPriority(u) || (t?.ticketType || 'request') !== 'request' || !t?.priority) {
      return `<span class="prio-inline is-muted">—</span>`;
    }
    const isHigh = t.priority === 'high';
    return `<span class="prio-inline ${isHigh ? 'is-high' : 'is-normal'}"><span class="prio-arrow" aria-hidden="true">${isHigh ? '↑' : '→'}</span><span>${esc(S.tickets.priorities[isHigh ? 'high' : 'normal'])}</span></span>`;
  }
  function ticketStatusCellBadge(t) {
    if (t.pendingClosure && t.status !== 'done') {
      return `<span class="badge st-violet status-closing">${icon('clock', 'xs')}<span>${S.tickets.waitingRating}</span></span>`;
    }
    return statusBadge(t);
  }
  function ticketTable(list, u) {
    const showPrio = canViewPriority(u);
    const curSort = state.ticketSort || 'sla';
    const isSlaSort = curSort === 'sla' || curSort === 'sla-desc';
    const isDateSort = curSort === 'date-desc' || curSort === 'date-asc';
    const isPrioSort = showPrio && (curSort === 'priority-asc' || curSort === 'priority-desc');
    const sortHeaderBtn = (col, label, active, arrow, numAlign = false) => `
      <button type="button" class="th-sort-btn ${active ? 'is-sorted' : ''} ${numAlign ? 'is-num' : ''}" data-action="sort-tickets-col" data-col="${col}" title="${esc(tr(`Sắp xếp theo ${label}`, `Sort by ${label}`))}">
        ${active && numAlign ? `<span class="th-sort-arrow" aria-hidden="true">${arrow}</span>` : ''}
        <span>${esc(label)}</span>
        ${active && !numAlign ? `<span class="th-sort-arrow" aria-hidden="true">${arrow}</span>` : ''}
      </button>
    `;
    if (!list.length) return empty(tr('Không có phiếu phù hợp với bộ lọc.', 'No tickets match your current filters.'));
    return `
      <div class="table-wrap ticket-table-wrap">
        <table class="ticket-table senior-table ${showPrio ? 'has-prio' : 'no-prio'}">
          <thead>
            <tr>
              <th class="col-code">${S.tickets.code}</th>
              <th class="col-title">${S.common.content}</th>
              <th class="col-cat">${tr('Phân loại', 'Category')}</th>
              <th class="col-status">${S.common.status}</th>
              ${showPrio ? `<th class="col-prio" aria-sort="${isPrioSort ? (curSort === 'priority-asc' ? 'ascending' : 'descending') : 'none'}">${sortHeaderBtn('priority', S.tickets.priority, isPrioSort, curSort === 'priority-asc' ? '↑' : '↓', false)}</th>` : ''}
              <th class="col-date is-num" aria-sort="${isDateSort ? (curSort === 'date-asc' ? 'ascending' : 'descending') : 'none'}">${sortHeaderBtn('date', S.tickets.created, isDateSort, curSort === 'date-asc' ? '↑' : '↓', true)}</th>
              <th class="col-sla is-num" aria-sort="${isSlaSort ? (curSort === 'sla-desc' ? 'descending' : 'ascending') : 'none'}">${sortHeaderBtn('sla', tr('Hạn SLA', 'SLA Due'), isSlaSort, curSort === 'sla-desc' ? '↑' : '↓', true)}</th>
            </tr>
          </thead>
          <tbody>
            ${sortTickets(list).map(t => {
              const sla = ticketSla(t);
              const isUrgent = sla.overdue || (showPrio && t.status !== 'done' && (t.ticketType || 'request') === 'request' && t.priority === 'high');
              const attention = [
                t.anonymous ? { key: 'secure', icon: 'lock', text: S.tickets.secure } : null,
                isUrgent ? { key: 'urgent', icon: 'alert', text: sla.overdue ? S.tickets.overdue : tr('Ưu tiên cao', 'High priority') } : null
              ].filter(Boolean);
              const catLabel = serviceTypeLabel(t);
              const dispTitle = tx(t.title);
              return `
              <tr class="clickable${t.anonymous ? ' ticket-row-secure' : ''}${isUrgent ? ' ticket-row-urgent' : ''}" data-action="open-ticket" data-id="${t.id}" tabindex="0" aria-label="${esc([t.code, dispTitle, ...attention.map(flag => flag.text)].join(S.common.dot))}">
                <td class="col-code" data-label="${S.tickets.code}">
                  <span class="ticket-code num">${esc(t.code)}</span>
                </td>
                <td class="col-title" data-label="${S.common.content}">
                  <div class="ticket-cell-title" title="${esc(dispTitle)}">${esc(dispTitle)}</div>
                </td>
                <td class="col-cat" data-label="${tr('Phân loại', 'Category')}">
                  <div class="ticket-cell-classification">
                    <span class="ticket-cell-cat" title="${esc(catLabel)}">${esc(catLabel)}</span>
                    ${attention.map(flag => `<span class="ticket-attention is-${flag.key}">${icon(flag.icon, 'xs')}${esc(flag.text)}</span>`).join('')}
                  </div>
                </td>
                <td class="col-status" data-label="${S.common.status}">
                  ${ticketStatusCellBadge(t)}
                </td>
                ${showPrio ? `<td class="col-prio" data-label="${S.tickets.priority}">${priorityCellMarkup(t, u)}</td>` : ''}
                <td class="col-date is-num" data-label="${S.tickets.created}">
                  <span class="num" title="${dateLabel(t.created)}">${shortDate(t.created)}</span>
                </td>
                <td class="col-sla is-num" data-label="${S.tickets.sla}">
                  ${slaInlineMarkup(t, sla)}
                </td>
              </tr>
            `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
  function usesTicketQueue(u) {
    return hrStaff(u) || hasRole(u, 'DEPT_MANAGER');
  }
  function ticketHeader(u, activeRoute) {
    const routes = [
      { key: 'tickets', label: usesTicketQueue(u) ? tr('Danh sách phiếu', 'Ticket Queue') : S.tickets.my, icon: 'ticket' },
      { key: 'hr', label: tr('Dịch vụ Nhân sự', 'HR Services'), icon: 'briefcase' }
    ];
    return `
      <div class="tickets-page-header mb20">
        <nav class="subpage-nav-pills tickets-subnav" aria-label="${esc(tr('Phiếu và dịch vụ Nhân sự', 'Tickets & HR Services'))}">
          ${routes.map(route => `<button type="button" class="subpage-pill${activeRoute === route.key ? ' active' : ''}" data-action="navigate" data-route="${route.key}"${activeRoute === route.key ? ' aria-current="page"' : ''}>${icon(route.icon, 'sm')}${esc(route.label)}</button>`).join('')}
        </nav>
        <div class="tickets-header-actions row gap8 items-center">
          ${confidential(u) ? btn(S.tickets.report, 'sla-report', 'chart') : ''}
          ${hrStaff(u) ? btn(S.tickets.exportAll, 'export-all-tickets', 'download', 'ghost') : ''}
          ${btn(tr('Tra cứu', 'Lookup'), 'lookup-ticket', 'search')}
          ${btn(S.tickets.create, 'new-ticket', 'plus', 'primary')}
        </div>
      </div>
    `;
  }
  function ticketStageFilters(stages, active, source) {
    return `
      <div class="ticket-stage-pills mb16" role="group" aria-label="${esc(tr('Lọc theo trạng thái', 'Filter by status'))}">
        ${stages.map(stage => `
          <button type="button" class="stage-filter-pill${active === stage.key ? ' active' : ''}" data-action="set-ticket-stage" data-stage="${stage.key}" aria-pressed="${active === stage.key}">
            ${icon(stage.icon, 'sm')}
            <span>${esc(stage.label)}</span>
            <span class="stage-count num">${source.filter(stage.matches).length}</span>
          </button>
        `).join('')}
      </div>
    `;
  }
  function renderPersonalTickets(source) {
    const stages = [
      { key: 'all', label: S.common.all, icon: 'ticket', matches: () => true },
      { key: 'open', label: S.tickets.open, icon: 'clock', matches: t => t.status !== 'done' && !t.pendingClosure },
      { key: 'waiting', label: S.tickets.states.waiting, icon: 'snow', matches: t => t.status === 'waiting' && !t.pendingClosure },
      { key: 'closing', label: S.tickets.waitingRating, icon: 'star', matches: t => t.pendingClosure && t.status !== 'done' },
      { key: 'done', label: S.tickets.states.done, icon: 'checkCircle', matches: t => t.status === 'done' }
    ];
    const active = stages.find(stage => stage.key === state.ticketFilter) || stages[0];
    const list = sortTickets(source.filter(active.matches), 'date-desc');
    if (active.key === 'all' || active.key === 'open') {
      const needsAction = t => t.status !== 'done' && (t.pendingClosure || t.status === 'waiting');
      list.sort((a, b) => Number(needsAction(b)) - Number(needsAction(a)));
    }
    return `
      ${source.length ? ticketStageFilters(stages, active.key, source) : ''}
      ${list.length ? `<ul class="personal-ticket-list">
        ${list.map(t => `<li>
          <button type="button" class="personal-ticket-row" data-action="open-ticket" data-id="${esc(t.id)}">
            <span class="personal-ticket-details">
              <span class="personal-ticket-meta"><span class="ticket-code num">${esc(t.code)}</span><span>${esc(serviceTypeLabel(t))}</span></span>
              <strong>${esc(tx(t.title))}</strong>
            </span>
            <span class="personal-ticket-progress">
              ${ticketStatusCellBadge(t)}
              <time class="num" datetime="${esc(t.created)}">${dateLabel(t.created)}</time>
            </span>
          </button>
        </li>`).join('')}
      </ul>` : empty(source.length ? tr('Không có phiếu ở trạng thái này.', 'No tickets in this status.') : tr('Bạn chưa gửi phiếu nào.', 'You have not submitted any tickets yet.'))}
    `;
  }
  function renderTicketQueue(baseVisible, u) {
    const showPrio = canViewPriority(u);
    const stages = [
      { key: 'all', label: S.common.all, icon: 'ticket', matches: () => true },
      { key: 'triage', label: S.tickets.states.new, icon: 'plus', matches: t => !t.pendingClosure && (t.status === 'new' || (!t.received && ['assigned', 'progress'].includes(t.status))) },
      { key: 'active', label: S.tickets.states.progress, icon: 'clock', matches: t => ['assigned', 'progress'].includes(t.status) && t.received && !t.pendingClosure },
      { key: 'waiting', label: S.tickets.states.waiting, icon: 'snow', matches: t => t.status === 'waiting' && !t.pendingClosure },
      { key: 'closing', label: S.tickets.waitingRating, icon: 'star', matches: t => t.pendingClosure && t.status !== 'done' },
      { key: 'done', label: S.tickets.states.done, icon: 'checkCircle', matches: t => t.status === 'done' }
    ];
    const active = stages.find(stage => stage.key === state.ticketFilter) || stages[0];
    const stageSource = state.ticketMine ? baseVisible.filter(t => t.creator === u.id) : baseVisible;
    let list = stageSource.filter(active.matches);
    if (state.ticketTypeFilter && state.ticketTypeFilter !== 'all') list = list.filter(t => (t.ticketType || 'request') === state.ticketTypeFilter);
    if (showPrio && state.ticketPriorityFilter && state.ticketPriorityFilter !== 'all') list = list.filter(t => (t.ticketType || 'request') === 'request' && (t.priority === 'high' ? 'high' : 'normal') === state.ticketPriorityFilter);
    return `
        ${ticketStats(baseVisible)}
        ${ticketStageFilters(stages, active.key, stageSource)}
        <div class="toolbar tickets-toolbar mb16">
          <div class="toolbar-left row gap12 items-center wrap">
            <div class="filter-select-wrap">
              <select id="ticket-type-filter" class="ticket-filter-select" aria-label="${S.tickets.ticketType}">
                <option value="all">${S.tickets.ticketTypeFilterAll}</option>
                ${Object.entries(S.tickets.ticketTypes).map(([k,v]) => `<option value="${k}" ${state.ticketTypeFilter === k ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
            ${showPrio ? `
              <div class="filter-select-wrap">
                <select id="ticket-priority-filter" class="ticket-filter-select" aria-label="${S.tickets.priority}">
                  <option value="all">${S.tickets.priorityFilterAll}</option>
                  ${Object.entries(S.tickets.priorities).map(([k,v]) => `<option value="${k}" ${state.ticketPriorityFilter === k ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
              </div>
            ` : ''}
            <label class="check ticket-mine-check" for="ticket-mine">
              <input id="ticket-mine" type="checkbox" ${state.ticketMine ? 'checked' : ''}>
              <span>${S.tickets.my}</span>
            </label>
          </div>
          <div class="toolbar-right row gap12 items-center wrap">
            <div class="filter-select-wrap">
              <select id="ticket-sort" class="ticket-filter-select" aria-label="${esc(tr('Sắp xếp phiếu', 'Sort tickets'))}">
                ${Object.entries(S.tickets.sortOptions)
                  .filter(([k]) => showPrio || !k.startsWith('priority-'))
                  .map(([k, v]) => `<option value="${k}" ${(state.ticketSort || 'sla') === k ? 'selected' : ''}>${esc(v)}</option>`)
                  .join('')}
              </select>
            </div>
          </div>
        </div>
        ${ticketTable(list, u)}
    `;
  }
  function openTicketFilterSheet() {
    const u = currentUser();
    const showPrio = canViewPriority(u);
    openBottomSheet({
      id: 'ticket-filter',
      title: tr('Bộ lọc phiếu', 'Ticket Filters'),
      bodyHtml: `
        <div class="stack gap16">
          <div>
            <div class="caption muted mb8">${tr('Phạm vi', 'Scope')}</div>
            <button type="button" class="m-option-btn ${state.ticketMine ? 'is-active' : ''}" data-action="m-toggle-ticket-mine">
              <span>${esc(S.tickets.my)}</span>
              <span>${state.ticketMine ? icon('check', 'sm') : ''}</span>
            </button>
          </div>
          <div>
            <div class="caption muted mb8">${esc(S.tickets.ticketType)}</div>
            <div class="m-option-list">
              <button type="button" class="m-option-btn ${(state.ticketTypeFilter || 'all') === 'all' ? 'is-active' : ''}" data-action="m-set-ticket-type" data-value="all">
                <span>${esc(S.tickets.ticketTypeFilterAll)}</span>
                <span>${(state.ticketTypeFilter || 'all') === 'all' ? icon('check', 'sm') : ''}</span>
              </button>
              ${Object.entries(S.tickets.ticketTypes).map(([k, v]) => `
                <button type="button" class="m-option-btn ${state.ticketTypeFilter === k ? 'is-active' : ''}" data-action="m-set-ticket-type" data-value="${esc(k)}">
                  <span>${esc(v)}</span>
                  <span>${state.ticketTypeFilter === k ? icon('check', 'sm') : ''}</span>
                </button>
              `).join('')}
            </div>
          </div>
          ${showPrio ? `
            <div>
              <div class="caption muted mb8">${esc(S.tickets.priority)}</div>
              <div class="m-option-list">
                <button type="button" class="m-option-btn ${(state.ticketPriorityFilter || 'all') === 'all' ? 'is-active' : ''}" data-action="m-set-ticket-prio" data-value="all">
                  <span>${esc(S.tickets.priorityFilterAll)}</span>
                  <span>${(state.ticketPriorityFilter || 'all') === 'all' ? icon('check', 'sm') : ''}</span>
                </button>
                ${Object.entries(S.tickets.priorities).map(([k, v]) => `
                  <button type="button" class="m-option-btn ${state.ticketPriorityFilter === k ? 'is-active' : ''}" data-action="m-set-ticket-prio" data-value="${esc(k)}">
                    <span>${esc(v)}</span>
                    <span>${state.ticketPriorityFilter === k ? icon('check', 'sm') : ''}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn ghost grow" data-action="reset-ticket-filters">${tr('Đặt lại', 'Reset')}</button>
        <button type="button" class="btn primary grow" data-action="close-bottom-sheet">${tr('Xong', 'Done')}</button>
      `
    });
  }

  function openTicketSortSheet() {
    const u = currentUser();
    const showPrio = canViewPriority(u);
    const cur = state.ticketSort || 'sla';
    openBottomSheet({
      id: 'ticket-sort',
      title: tr('Sắp xếp danh sách', 'Sort Tickets'),
      bodyHtml: `
        <div class="m-option-list">
          ${Object.entries(S.tickets.sortOptions)
            .filter(([k]) => showPrio || !k.startsWith('priority-'))
            .map(([k, v]) => `
              <button type="button" class="m-option-btn ${cur === k ? 'is-active' : ''}" data-action="m-set-ticket-sort" data-value="${esc(k)}">
                <span>${esc(v)}</span>
                <span>${cur === k ? icon('check', 'sm') : ''}</span>
              </button>
            `).join('')}
        </div>
      `
    });
  }

  function renderTicketsMobile(baseVisible, u) {
    const isQueue = usesTicketQueue(u);
    const showPrio = canViewPriority(u);
    const stages = isQueue ? [
      { key: 'all', label: S.common.all, matches: () => true },
      { key: 'overdue', label: S.tickets.overdue, tone: 'danger', matches: t => ticketSla(t).overdue },
      { key: 'triage', label: S.tickets.states.new, matches: t => !t.pendingClosure && (t.status === 'new' || (!t.received && ['assigned', 'progress'].includes(t.status))) },
      { key: 'active', label: S.tickets.states.progress, matches: t => ['assigned', 'progress'].includes(t.status) && t.received && !t.pendingClosure },
      { key: 'waiting', label: S.tickets.states.waiting, matches: t => t.status === 'waiting' && !t.pendingClosure },
      { key: 'closing', label: S.tickets.waitingRating, matches: t => t.pendingClosure && t.status !== 'done' },
      { key: 'done', label: S.tickets.states.done, matches: t => t.status === 'done' }
    ] : [
      { key: 'all', label: S.common.all, matches: () => true },
      { key: 'open', label: S.tickets.open, matches: t => t.status !== 'done' && !t.pendingClosure },
      { key: 'waiting', label: S.tickets.states.waiting, matches: t => t.status === 'waiting' && !t.pendingClosure },
      { key: 'closing', label: S.tickets.waitingRating, matches: t => t.pendingClosure && t.status !== 'done' },
      { key: 'done', label: S.tickets.states.done, matches: t => t.status === 'done' }
    ];
    const active = stages.find(s => s.key === state.ticketFilter) || stages[0];
    const stageSource = (isQueue && state.ticketMine) ? baseVisible.filter(t => t.creator === u.id) : baseVisible;
    let list = stageSource.filter(active.matches);
    if (isQueue) {
      if (state.ticketTypeFilter && state.ticketTypeFilter !== 'all') list = list.filter(t => (t.ticketType || 'request') === state.ticketTypeFilter);
      if (showPrio && state.ticketPriorityFilter && state.ticketPriorityFilter !== 'all') list = list.filter(t => (t.ticketType || 'request') === 'request' && (t.priority === 'high' ? 'high' : 'normal') === state.ticketPriorityFilter);
      list = sortTickets(list);
    } else {
      list = sortTickets(list, 'date-desc');
      if (active.key === 'all' || active.key === 'open') {
        const needsAction = t => t.status !== 'done' && (t.pendingClosure || t.status === 'waiting');
        list.sort((a, b) => Number(needsAction(b)) - Number(needsAction(a)));
      }
    }
    const chipItems = stages.map(s => ({
      key: s.key, label: s.label, tone: s.tone, count: stageSource.filter(s.matches).length
    }));
    const activeFilters = (state.ticketTypeFilter && state.ticketTypeFilter !== 'all' ? 1 : 0)
      + (showPrio && state.ticketPriorityFilter && state.ticketPriorityFilter !== 'all' ? 1 : 0)
      + (state.ticketMine ? 1 : 0);
    const hasFilter = activeFilters > 0 || active.key !== 'all';
    const curSortLabel = S.tickets.sortOptions[state.ticketSort || 'sla'] || tr('SLA gần nhất', 'Closest SLA');
    const segHtml = `
      <div class="m-seg-wrap" role="tablist" aria-label="${esc(tr('Phiếu và dịch vụ Nhân sự', 'Tickets & HR Services'))}">
        <button type="button" class="m-seg-btn is-active" data-action="navigate" data-route="tickets" aria-current="page">${esc(isQueue ? tr('Danh sách phiếu', 'Ticket Queue') : S.tickets.my)}</button>
        <button type="button" class="m-seg-btn" data-action="navigate" data-route="hr">${tr('Dịch vụ Nhân sự', 'HR Services')}</button>
      </div>
    `;
    const topActions = `
      ${hrStaff(u) ? `<button type="button" class="m-icon-btn" data-action="export-all-tickets" aria-label="${esc(S.tickets.exportAll)}">${icon('download', 'sm')}</button>` : ''}
      ${confidential(u) ? `<button type="button" class="m-icon-btn" data-action="sla-report" aria-label="${esc(S.tickets.report)}">${icon('chart', 'sm')}</button>` : ''}
      <button type="button" class="m-icon-btn" data-action="lookup-ticket" aria-label="${esc(tr('Tra cứu mã phiếu', 'Lookup ticket code'))}">${icon('qr', 'sm')}</button>
    `;
    const rowsHtml = list.length ? `
      <div class="m-flat-list">
        ${list.map(t => {
          const sla = ticketSla(t);
          const isUrgent = sla.overdue || (showPrio && t.status !== 'done' && (t.ticketType || 'request') === 'request' && t.priority === 'high');
          const catStr = `${serviceTypeLabel(t)}${t.anonymous ? tr(' · Ẩn danh', ' · Anonymous') : ''}`;
          const rightStr = t.status === 'done'
            ? dateLabel(t.lockedAt || t.created)
            : (t.status === 'waiting' && !sla.overdue ? dateLabel(t.created) : (sla.overdue ? tr(`Trễ ${Math.abs(Math.min(sla.remaining, sla.hard))}d`, `${Math.abs(Math.min(sla.remaining, sla.hard))}d late`) : (Math.min(sla.remaining, sla.hard) === 0 ? tr('Hạn hôm nay', 'Due today') : tr(`Còn ${Math.min(sla.remaining, sla.hard)}d`, `${Math.min(sla.remaining, sla.hard)}d left`))));
          return mFlatRow({
            code: t.code,
            title: tx(t.title),
            badgeHtml: ticketStatusCellBadge(t),
            metaLeft: catStr,
            metaRight: `<span style="color:${sla.overdue ? 'var(--danger)' : (sla.soon ? '#B45309' : 'inherit')}">${esc(rightStr)}</span>`,
            urgent: isUrgent,
            secure: !!t.anonymous,
            action: 'open-ticket',
            id: t.id
          });
        }).join('')}
      </div>
    ` : mEmptyState({
      iconName: 'ticket',
      title: stageSource.length || baseVisible.length ? tr('Không có phiếu phù hợp', 'No matching tickets') : tr('Chưa có phiếu nào', 'No tickets yet'),
      subtitle: hasFilter ? tr('Thử đặt lại bộ lọc để xem toàn bộ phiếu hiện có.', 'Try resetting your filters to see all available tickets.') : tr('Nhấn "Gửi phiếu" ở góc dưới khi cần hỗ trợ HR.', 'Tap "Submit Ticket" below when you need HR support.'),
      actionLabel: hasFilter ? tr('Xóa bộ lọc', 'Clear filters') : tr('Gửi phiếu mới', 'New ticket'),
      action: hasFilter ? 'reset-ticket-filters' : 'new-ticket'
    });
    return `
      <div class="m-has-fab">
        ${mTopbar({ title: tr('Phiếu liên hệ', 'Tickets'), actionsHtml: topActions, subRowHtml: segHtml })}
        ${mChipStrip(chipItems, active.key, 'set-ticket-stage', 'data-stage')}
        ${isQueue ? `
          <div class="m-filter-bar">
            <div class="m-filter-left">
              <button type="button" class="m-filter-pill ${activeFilters ? 'is-on' : ''}" data-action="open-ticket-filter-sheet">
                ${icon('filter', 'xs')}
                <span>${tr('Lọc', 'Filter')}</span>
                ${activeFilters ? `<span class="m-filter-count num">${activeFilters}</span>` : ''}
              </button>
              <button type="button" class="m-filter-pill ${state.ticketMine ? 'is-on' : ''}" data-action="m-toggle-ticket-mine">
                <span>${tr('Của tôi', 'Mine')}</span>
              </button>
            </div>
            <button type="button" class="m-filter-pill" data-action="open-ticket-sort-sheet">
              <span>${esc(curSortLabel)}</span>
              ${icon('chevron', 'xs')}
            </button>
          </div>
        ` : ''}
        ${rowsHtml}
        ${mFab({ label: S.tickets.create, iconName: 'plus', action: 'new-ticket' })}
      </div>
    `;
  }

  function renderTickets() {
    const u = currentUser();
    const source = visibleTickets(u);
    const isQueue = usesTicketQueue(u);
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return renderTicketsMobile(source, u);
    }
    return `<div class="tickets-page-container ${isQueue ? 'staff-ticket-page' : 'personal-ticket-page'}">
      ${ticketHeader(u, 'tickets')}
      ${isQueue ? renderTicketQueue(source, u) : renderPersonalTickets(source)}
    </div>`;
  }
  function mapMarkup(selected) {const rooms=[{x:12,y:12,w:124,h:100},{x:148,y:12,w:260,h:100},{x:12,y:128,w:244,h:140},{x:272,y:128,w:136,h:64},{x:272,y:204,w:136,h:64}];return `<svg class="map" viewBox="0 0 420 280" role="group" aria-label="${S.tickets.location}">${rooms.map((r,i)=>`<g tabindex="0" role="button" data-action="map-room" data-index="${i}" aria-label="${esc(S.tickets.locations[i])}" aria-pressed="${i===selected}"><rect class="map-room ${i===selected?'selected':''}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="4"/><text x="${r.x+r.w/2}" y="${r.y+r.h/2+6}" text-anchor="middle" style="font-size:16px">${esc(S.tickets.locations[i])}</text></g>`).join('')}<path class="map-line" d="M12 120h396M264 128v140"/></svg>`;}
  function getDraft() {if(state.draft?.userId===state.userId)return state.draft;if(state.kiosk)return null;const drafts=readStored(STORAGE.draft,{});return drafts[state.userId]||null;}
  function openTicketForm(anonymous=null, serviceType=null, ticketType=null) {
    if(!currentUser())return;
    state.formContext={anonymous, serviceType, ticketType};
    go('ticket-new');
  }
  
  /* === SETTINGS PAGE (10 GROUPS) === */

  function renderServiceMetaBox(t) {
    const m = t?.serviceMeta;
    const rows = [];
    if (t?.topic) {
      rows.push([t.ticketType === 'report' ? tr('Nhóm báo cáo', 'Report Category') : tr('Chủ đề khiếu nại', 'Complaint Topic'), tx(t.topic)]);
    }
    if (t?.serviceType === 'insurance' && m?.insuranceType) {
      rows.push([tr('Nghiệp vụ bảo hiểm', 'Insurance Matter'), tx(m.insuranceType)]);
    }
    if (t?.serviceType === 'interdept' && m?.suggestedDept) {
      rows.push([tr('Đơn vị đề xuất phối hợp', 'Suggested Dept'), S.tickets.depts[m.suggestedDept] || m.suggestedDept]);
    }
    if (t?.serviceType === 'document' && m) {
      if (m.docType) rows.push([tr('Loại giấy tờ', 'Document Type'), tx(m.docType)]);
      if (m.purpose) rows.push([tr('Mục đích sử dụng', 'Purpose'), tx(m.purpose)]);
      if (m.language) rows.push([tr('Ngôn ngữ', 'Language'), S.tickets.documentLanguages[m.language] || m.language]);
      if (m.delivery) rows.push([tr('Hình thức nhận', 'Delivery'), S.tickets.documentDeliveries[m.delivery] || m.delivery]);
    }
    if (!rows.length) return '';
    return `
      <div class="service-meta-box mb20">
        ${rows.map(([k, v]) => `
          <div class="service-meta-item">
            <span class="caption muted">${esc(k)}</span>
            <strong>${esc(v)}</strong>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderAssignDeptInline(t) {
    const depts = [
      { key: 'HR', label: S.tickets.depts.HR },
      { key: 'ADMIN', label: S.tickets.depts.ADMIN },
      { key: 'FINANCE', label: S.tickets.depts.FINANCE },
      { key: 'TECHNICAL', label: S.tickets.depts.TECHNICAL },
      { key: 'HSE', label: S.tickets.depts.HSE },
      { key: 'PRODUCTION', label: S.tickets.depts.PRODUCTION }
    ];
    const primary = t.primaryDept || 'HR';
    const supporting = t.supportingDepts || [];
    return `
      <form id="assign-dept-form" data-id="${t.id}" class="inline-coord-form mt12" novalidate>
        <div class="field mb12">
          <label for="primary-dept"><strong>${S.tickets.primaryDept}</strong></label>
          <select id="primary-dept" name="primaryDept" required>
            ${depts.map(d => `<option value="${d.key}" ${primary === d.key ? 'selected' : ''}>${esc(d.label)}</option>`).join('')}
          </select>
        </div>
        <div class="field mb12">
          <label><strong>${S.tickets.supportingDepts}</strong></label>
          <div class="coord-dept-checks mt4">
            ${depts.map(d => `
              <label class="check">
                <input type="checkbox" name="supportingDepts" value="${d.key}" ${supporting.includes(d.key) ? 'checked' : ''}>
                <span>${esc(d.label)}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <div class="field mb12">
          <label for="dept-note">${tr('Ghi chú điều phối nội bộ (chỉ HR thấy)', 'Internal coordination note (HR only)')}</label>
          <textarea id="dept-note" name="deptNote" rows="2" placeholder="${esc(tr('Ghi chú phân công cho các đơn vị...', 'Assignment notes for supporting departments...'))}"></textarea>
        </div>
        <div class="row gap8" style="justify-content:flex-end">
          <button type="button" class="btn ghost" data-action="cancel-assign-dept">${S.common.cancel}</button>
          <button type="submit" class="btn primary">${icon('checkCircle','sm')}${tr('Lưu điều phối', 'Save Routing')}</button>
        </div>
      </form>
    `;
  }

function openTicketTimelineSheet(id) {
    const t = db?.tickets.find(x => x.id === id);
    const u = currentUser();
    if (!t) return;
    const visibleHistory = (t.history || []).filter(h => canViewPriority(u) || h.event !== 'eventPriority');
    openBottomSheet({
      id: 'ticket-timeline',
      title: tr(`Tiến trình ${t.code}`, `Timeline ${t.code}`),
      bodyHtml: `
        <div class="mb16">${ticketStepperMarkup(t)}</div>
        <div class="m-flat-list">
          ${visibleHistory.length ? visibleHistory.map(h => `
            <div class="m-flat-row" style="cursor:default">
              <span class="m-flat-ico">${icon('clock', 'sm')}</span>
              <span class="m-flat-body">
                <span class="m-flat-top"><span class="m-flat-code num">${dateLabel(h.date)}</span></span>
                <strong class="m-flat-title">${esc(tx(h.note) || S.tickets[h.event] || h.event)}</strong>
                <span class="m-flat-meta"><span>${h.actor ? esc(personName(h.actor)) : tr('Hệ thống', 'System')}</span></span>
              </span>
            </div>
          `).join('') : `<p class="small muted">${tr('Chưa có lịch sử cập nhật.', 'No history updates yet.')}</p>`}
        </div>
      `
    });
  }

  function renderTicketDetailMobile(t, u, token) {
    const canSeeInternal = canViewInternalNotes(t, u);
    const canAddInternal = canAddInternalNote(t, u);
    if (!canSeeInternal) state.ticketDetailTab = 'public';
    const activeTab = canSeeInternal && state.ticketDetailTab === 'internal' ? 'internal' : 'public';
    const internalList = visibleInternalNotes(t, u);
    const s = ticketSla(t), sender = isTicketSender(t, u, token), handler = canProcessTicket(t, u), canReply = canMutateTicket(t, u, 'reply', token);
    const pDept = S.tickets.depts[t.primaryDept] || S.tickets.depts.HR;
    const isReq = (t.ticketType || 'request') === 'request';
    const showPrio = isReq && canViewPriority(u);
    const showDeptReceive = canDeptReceiveTicket(t, u);
    const cw = ticketClosureWindow(t);
    const escInfo = ticketEscalationInfo(t);
    const stepIdx = t.status === 'done' ? 4 : (t.pendingClosure || t.status === 'waiting' ? 3 : (t.received ? 2 : 1));
    const stepLabel = S.tickets.states[t.status] || t.status;
    const rightHtml = `
      <button type="button" class="m-icon-btn" data-action="copy-code" data-code="${esc(t.code)}" aria-label="${esc(tr(`Sao chép mã ${t.code}`, `Copy code ${t.code}`))}">${icon('copy', 'sm')}</button>
    `;

    return `
      <div class="m-detail-page">
        ${mSubpageHeader({ title: t.code, fallback: 'tickets', rightHtml })}
        ${state.justCreatedTicket === t.id ? `
          <div class="m-pad" style="background:var(--st-green-bg);color:var(--st-green-fg);border-bottom:1px solid var(--st-green-bd)">
            <strong>${esc(fmt(S.tickets.sent, { code: t.code }))}</strong>
            ${t.anonymous ? `<div class="small mt4">${esc(S.tickets.keepCode)}</div>` : ''}
          </div>
        ` : ''}
        <div class="m-pad" style="background:var(--surface);border-bottom:1px solid var(--line)">
          <div class="row gap8 wrap items-center mb8">
            ${ticketStatusCellBadge(t)}
            ${ticketTypeBadge(t)}
            ${t.anonymous ? `<span class="badge st-violet">${icon('lock', 'xs')}${esc(S.tickets.anonymous)}</span>` : ''}
          </div>
          <h2 style="margin:0 0 8px;font-size:17px;line-height:1.35">${esc(tx(t.title))}</h2>
          <p style="margin:0;font-size:14.5px;line-height:1.55;color:var(--ink);white-space:pre-line">${esc(tx(t.body))}</p>
          ${renderServiceMetaBox(t)}
          ${t.attachments?.length ? `
            <div class="file-list mt12">
              ${t.attachments.map((f, i) => `
                <button type="button" class="file-item" data-action="ticket-attachment" data-id="${t.id}" data-index="${i}">
                  ${icon('file', 'sm')}<span class="grow">${esc(f.name)}</span>${icon('download', 'sm')}
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <button type="button" class="m-flat-row" data-action="m-open-ticket-timeline" data-id="${esc(t.id)}">
          <span class="m-flat-ico">${icon('clock', 'sm')}</span>
          <span class="m-flat-body">
            <strong class="m-flat-title">${tr(`Tiến trình: Bước ${stepIdx}/4 · ${stepLabel}`, `Progress: Step ${stepIdx}/4 · ${stepLabel}`)}</strong>
            <span class="m-flat-meta"><span>${esc(slaInlineMarkup(t, s).replace(/<[^>]+>/g, ''))}</span><span>${tr('Xem lịch sử', 'View history')}</span></span>
          </span>
        </button>

        ${escInfo && escInfo.level >= 2 ? `<div class="m-pad" style="background:var(--st-red-bg);color:var(--st-red-fg);border-bottom:1px solid var(--st-red-bd)"><strong>${esc(escInfo.label)}:</strong> ${esc(escInfo.detail)}</div>` : ''}
        ${s.frozen ? `<div class="m-pad" style="background:var(--soft);border-bottom:1px solid var(--line)">${icon('snow', 'xs')} <span>${esc(S.tickets.frozen)}</span></div>` : ''}

        <div class="m-section-gap"></div>
        <div class="m-section-head"><h3>${tr('Thông tin xử lý', 'Processing Details')}</h3></div>
        <div class="m-flat-list">
          <div class="m-flat-row" style="min-height:46px;cursor:default">
            <span class="m-flat-body"><span class="m-flat-meta"><span>${tr('Người gửi', 'Requester')}</span><strong style="color:var(--ink)">${esc(t.anonymous ? S.tickets.anonymousSender : personName(t.creator))}</strong></span></span>
          </div>
          <div class="m-flat-row" style="min-height:46px;cursor:default">
            <span class="m-flat-body"><span class="m-flat-meta"><span>${tr('Phân loại · Chủ trì', 'Category · Lead Dept')}</span><strong style="color:var(--ink)">${esc(serviceTypeLabel(t))} · ${esc(pDept)}</strong></span></span>
          </div>
          <div class="m-flat-row" style="min-height:46px;cursor:default">
            <span class="m-flat-body"><span class="m-flat-meta"><span>${tr('Phụ trách', 'Assignee')}</span><strong style="color:var(--ink)">${esc(t.assignee ? personName(t.assignee) : tr('Chờ phân công', 'Unassigned'))}</strong></span></span>
          </div>
          ${showPrio ? `
            <div class="m-flat-row" style="min-height:46px;cursor:default">
              <span class="m-flat-body"><span class="m-flat-meta"><span>${tr('Mức ưu tiên', 'Priority')}</span><strong style="color:var(--ink)">${esc(S.tickets.priorities[t.priority === 'high' ? 'high' : 'normal'])}</strong></span></span>
            </div>
          ` : ''}
        </div>

        ${(handler && t.status !== 'done') || showDeptReceive ? `
          <div class="m-section-gap"></div>
          <div class="m-section-head"><h3>${tr('Thao tác &amp; Điều phối', 'Actions &amp; Routing')}</h3></div>
          <div class="m-pad stack gap10" style="background:var(--surface)">
            ${showDeptReceive ? `<button type="button" class="btn primary w100" data-action="dept-receive-ticket" data-id="${t.id}">${icon('checkCircle', 'sm')}<span>${esc(S.tickets.deptReceiveBtn)}</span></button>` : ''}
            ${handler && t.status !== 'done' ? `
              ${(!t.received || t.status === 'new') ? `
                <div class="triage-box">
                  <div class="field mb10"><label for="triage-primary-dept">${S.tickets.primaryDept}</label><select id="triage-primary-dept" ${t.anonymous ? 'disabled' : ''}>${Object.entries(S.tickets.depts).map(([k, lbl]) => `<option value="${k}" ${(t.primaryDept || 'HR') === k ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select></div>
                  <div class="field mb12"><label for="triage-assignee">${S.tickets.handler}</label><select id="triage-assignee">${db.people.filter(p => canAssignTicket(t, p.id)).map(p => `<option value="${p.id}" ${(t.assignee || u.id) === p.id ? 'selected' : ''}>${esc(tx(p.name))} (${esc(generalRoleTitle(p))})</option>`).join('')}</select></div>
                  <button type="button" class="btn primary w100" data-action="complete-triage" data-id="${t.id}">${icon('checkCircle', 'sm')}<span>${tr('Tiếp nhận &amp; Phân loại', 'Intake &amp; Triage')}</span></button>
                </div>
              ` : ''}
              ${canAssignTicket(t, u.id) && t.assignee !== u.id ? btn(tr('⚡ Nhận thụ lý phiếu', '⚡ Claim ticket'), 'claim-ticket', 'bolt', 'ghost w100', `data-id="${t.id}"`) : ''}
              ${showPrio ? `
                <div class="priority-toggle-group" role="group" aria-label="${S.tickets.priority}">
                  ${['normal', 'high'].map(k => {
                    const active = (t.priority === 'high' ? 'high' : 'normal') === k;
                    return `<button type="button" class="priority-toggle-opt ${active ? `active is-${k}` : ''}" data-action="set-ticket-priority" data-id="${t.id}" data-priority="${k}" aria-pressed="${active}"><span>${esc(S.tickets.priorities[k])}</span></button>`;
                  }).join('')}
                </div>
              ` : ''}
              <div class="row gap8">
                <select id="assign-person" class="grow">${db.people.filter(p => canAssignTicket(t, p.id)).map(p => `<option value="${p.id}" ${p.id === t.assignee ? 'selected' : ''}>${esc(tx(p.name))}</option>`).join('')}</select>
                ${btn(tr('Giao', 'Assign'), 'assign-ticket', 'user', '', `data-id="${t.id}"`)}
              </div>
              <button type="button" class="btn ghost w100" data-action="toggle-assign-dept" data-id="${t.id}">${icon('user', 'sm')}<span>${state.deptCoordOpen ? tr('Thu gọn điều phối', 'Hide routing') : S.tickets.assignDeptBtn}</span></button>
              ${state.deptCoordOpen ? renderAssignDeptInline(t) : ''}
              <div class="stack-sm">
                ${['new', 'assigned'].includes(t.status) ? btn(tr('Bắt đầu xử lý', 'Start processing'), 'ticket-state', 'clock', 'primary w100', `data-id="${t.id}" data-status="progress"`) : ''}
                ${t.status === 'progress' ? btn(S.tickets.pauseSlaBtn, 'pause-sla', 'snow', 'ghost w100', `data-id="${t.id}"`) : ''}
                ${t.status === 'waiting' ? btn(S.tickets.resumeSlaBtn, 'resume-sla', 'play', 'ghost w100', `data-id="${t.id}"`) : ''}
                ${t.status !== 'waiting' && !t.pendingClosure ? btn(S.tickets.completeBtn, 'request-close-ticket', 'checkCircle', 'primary w100', `data-id="${t.id}"`) : ''}
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${t.status === 'done' || t.pendingClosure ? `
          <div class="m-section-gap"></div>
          <div class="m-section-head"><h3>${tr('Đánh giá dịch vụ (CSAT)', 'Service Rating (CSAT)')}</h3></div>
          <div class="m-pad" style="background:var(--surface)">
            ${t.status === 'done' ? `
              ${t.autoClosed && !t.csat ? `<div class="notice">${icon('clock', 'sm')}<span>${esc(S.tickets.closureAutoDoneNotice)}</span></div>` : `
                <div class="row gap8 items-center">${[1, 2, 3, 4, 5].map(n => `<span class="${n <= (t.csat || 0) ? 'csat-star-filled' : 'csat-star-empty'}">${icon('star', 'md')}</span>`).join('')}<strong>${t.csat ? fmt(S.tickets.star, { n: t.csat }) : S.common.none}</strong></div>
                ${t.csatComment ? `<p class="small muted mt8">${esc(t.csatComment)}</p>` : ''}
              `}
            ` : `
              <div class="notice warning mb12">${cw ? esc(fmt(S.tickets.closureAutoNote, { from: dateLabel(cw.requestedAt), deadline: dateLabel(cw.deadline) })) : esc(S.tickets.pendingClose)}</div>
              ${sender ? `
                <form id="rating-form" data-id="${t.id}" novalidate>
                  <input name="rating" type="hidden" value="0">
                  <div class="stars mb12">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="star" data-action="select-rating" data-rating="${n}" aria-label="${fmt(S.tickets.star, { n })}" aria-pressed="false">${icon('star', 'lg')}</button>`).join('')}</div>
                  <div class="field mb12"><textarea id="csat-comment" name="comment" rows="2" maxlength="500" placeholder="${esc(tr('Nhận xét về hỗ trợ...', 'Feedback on support...'))}"></textarea></div>
                  <button type="submit" class="btn primary w100">${icon('checkCircle', 'sm')}${esc(S.tickets.rate)}</button>
                </form>
              ` : ''}
            `}
          </div>
        ` : ''}

        <div class="m-section-gap"></div>
        <div class="m-section-head"><h3>${tr(`Trao đổi (${(t.messages || []).length})`, `Discussion (${(t.messages || []).length})`)}</h3></div>
        ${canSeeInternal ? `
          <div class="m-pad" style="background:var(--surface);padding-bottom:6px">
            <div class="m-seg-wrap" role="tablist">
              <button type="button" role="tab" aria-selected="${activeTab === 'public'}" class="m-seg-btn ${activeTab === 'public' ? 'is-active' : ''}" data-action="ticket-detail-tab" data-tab="public">${esc(S.tickets.publicRepliesTab)} (${(t.messages || []).length})</button>
              <button type="button" role="tab" aria-selected="${activeTab === 'internal'}" class="m-seg-btn ${activeTab === 'internal' ? 'is-active' : ''}" data-action="ticket-detail-tab" data-tab="internal">${esc(S.tickets.internalNotesTab)} (${internalList.length})</button>
            </div>
          </div>
        ` : ''}
        <div class="m-pad stack gap10" style="background:var(--surface)">
          ${activeTab === 'internal' && canSeeInternal ? `
            ${internalList.length ? internalList.map(n => `<div class="message internal-note"><div class="message-head"><strong>${esc(personName(n.author))} · ${tr('Nội bộ', 'Internal')}</strong><span class="muted num">${dateLabel(n.date)}</span></div><p>${esc(tx(n.text))}</p></div>`).join('') : `<p class="small muted text-center">${esc(S.tickets.internalNotesEmpty)}</p>`}
            ${canAddInternal ? `<form id="internal-note-form" data-id="${t.id}" class="stack gap8" novalidate><textarea id="internal-note-input" name="note" rows="2" maxlength="4000" placeholder="${esc(S.tickets.internalNotePlaceholder)}"></textarea><button type="submit" class="btn primary w100">${icon('lock', 'sm')}${esc(S.tickets.internalNoteAdd)}</button></form>` : ''}
          ` : `
            ${(t.messages || []).length ? t.messages.map(m => ticketMessageMarkup(m, t)).join('') : `<p class="small muted text-center">${tr('Chưa có phản hồi trao đổi nào.', 'No replies yet.')}</p>`}
            ${canReply && !t.pendingClosure && t.status !== 'done' ? `
              <form id="ticket-reply-form" data-id="${t.id}" class="stack gap8 mt8" novalidate>
                <textarea id="ticket-reply" name="message" rows="2" maxlength="4000" enterkeyhint="send" placeholder="${esc(S.tickets.replyPlaceholder)}"></textarea>
                <button type="submit" class="btn primary w100">${icon('send', 'sm')}${esc(S.tickets.reply)}</button>
              </form>
            ` : ''}
          `}
        </div>
      </div>
    `;
  }

function renderTicketDetailPage(id) {    const t = db?.tickets.find(x => x.id === id);
    const u = currentUser();
    const token = state.ticketToken;
    if (!t) {
      toast(S.common.notFound, true);
      go('tickets');
      return '';
    }
    if (!canReadTicket(t, u, token)) {
      toast(S.common.denied, true);
      go('tickets');
      return '';
    }
    if (state.currentTicket !== id) {
      state.deptCoordOpen = false;
      state.ticketDetailTab = 'public';
      if (state.justCreatedTicket !== id) state.justCreatedTicket = null;
    }
    state.currentTicket = id;
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return renderTicketDetailMobile(t, u, token);
    }
    const canSeeInternal = canViewInternalNotes(t, u);
    const canAddInternal = canAddInternalNote(t, u);
    if (!canSeeInternal) state.ticketDetailTab = 'public';
    const activeTab = canSeeInternal && state.ticketDetailTab === 'internal' ? 'internal' : 'public';
    const internalList = visibleInternalNotes(t, u);
    const s = ticketSla(t), sender = isTicketSender(t, u, token), handler = canProcessTicket(t, u), canReply = canMutateTicket(t, u, 'reply', token);
    const pDept = S.tickets.depts[t.primaryDept] || S.tickets.depts.HR;
    const suppDepts = (t.supportingDepts || []).map(d => S.tickets.depts[d] || d);
    const tType = ['request', 'complaint', 'report'].includes(t.ticketType) ? t.ticketType : 'request';
    const isReq = tType === 'request';
    const showPrio = isReq && canViewPriority(u);
    const showDeptReceive = canDeptReceiveTicket(t, u);
    const visibleHistory = (t.history || []).filter(h => canViewPriority(u) || h.event !== 'eventPriority');
    const cw = ticketClosureWindow(t);
    const escInfo = ticketEscalationInfo(t);

    return `
      <div class="subpage-container">
        ${backRow(tr(`Chi tiết ${t.code}`, `Ticket ${t.code}`), 'tickets')}

        <!-- Compact Header & Lifecycle Stepper -->
        <div class="panel panel-pad mb20">
          ${state.justCreatedTicket === t.id ? `
            <div class="notice success between wrap gap12 mb16" role="status">
              <div class="stack-sm">
                <strong>${esc(fmt(S.tickets.sent, { code: t.code }))}</strong>
                ${t.anonymous ? `<span class="small">${esc(S.tickets.keepCode)}</span>` : ''}
              </div>
              ${btn(S.common.copy, 'copy-code', 'copy', 'ghost', `data-code="${t.code}"`)}
            </div>
          ` : ''}
          <div class="ticket-header-strip mb12">
            <div class="between wrap gap12 items-center mb10">
              <div class="row gap8 items-center wrap">
                ${statusBadge(t)}
                ${ticketTypeBadge(t)}
                ${priorityBadge(t, u)}
                <strong class="ticket-code num">${esc(t.code)}</strong>
                <span class="badge st-slate">${esc(serviceTypeLabel(t))}</span>
                ${t.anonymous ? `<span class="badge st-slate">${icon('lock','sm')}${S.tickets.anonymous} (${t.anonymousRecipient==='HR_MANAGER'?tr('Trưởng phòng HR','HR Manager'):'HR Pool'})</span>` : ''}
              </div>
              ${t.csat ? `<span class="small muted">${S.tickets.csatLabel}: <strong>${fmt(S.tickets.star, { n: t.csat })}</strong></span>` : ''}
            </div>
            <h2 class="ticket-detail-title">${esc(tx(t.title))}</h2>
          </div>
          ${ticketStepperMarkup(t)}
        </div>

        <!-- 2-Column Layout: Dossier Left (65%) + Feedback & HR Actions Right (35%) -->
        <div class="detail-layout">
          <div class="detail-main">
            <!-- Dossier Card 1: Metadata + Body + Service Meta + Attachments -->
            <div class="dossier-card">
              <div class="dossier-card-head">
                <span>${tr('Nội dung phiếu', 'Ticket Details')}</span>
                <span class="ticket-code num">${esc(t.code)}</span>
              </div>
              <div class="dossier-meta-grid">
                <div class="dossier-meta-row">
                  <span class="dossier-meta-label">${tr('Người gửi:', 'Requester:')}</span>
                  <span class="dossier-meta-value">${esc(t.anonymous ? S.tickets.anonymousSender : personName(t.creator))}</span>
                </div>
                <div class="dossier-meta-row">
                  <span class="dossier-meta-label">${S.tickets.primaryDept}:</span>
                  <span class="dossier-meta-value"><strong>${esc(pDept)}</strong></span>
                </div>
                <div class="dossier-meta-row">
                  <span class="dossier-meta-label">${S.tickets.created}:</span>
                  <span class="dossier-meta-value num">${dateLabel(t.created)}</span>
                </div>
                <div class="dossier-meta-row">
                  <span class="dossier-meta-label">${S.tickets.sla}:</span>
                  <span class="dossier-meta-value">${slaMarkup(t)}</span>
                </div>
                ${showPrio ? `
                  <div class="dossier-meta-row">
                    <span class="dossier-meta-label">${S.tickets.priority}:</span>
                    <span class="dossier-meta-value"><strong>${esc(S.tickets.priorities[t.priority === 'high' ? 'high' : 'normal'])}</strong></span>
                  </div>
                ` : ''}
                ${t.pendingClosure && cw ? `
                  <div class="dossier-meta-row">
                    <span class="dossier-meta-label">${S.tickets.closureLimitLabel}:</span>
                    <span class="dossier-meta-value"><span class="num">${dateLabel(cw.deadline)}</span> <span class="badge ${cw.remaining <= 1 ? 'st-red' : 'st-amber'}">${cw.remaining <= 0 ? tr('Hôm nay', 'Today') : tr(`Còn ${cw.remaining}/${cw.limit} ngày`, `${cw.remaining}/${cw.limit}d left`)}</span></span>
                  </div>
                ` : ''}
                ${t.status === 'done' && t.autoClosed ? `
                  <div class="dossier-meta-row">
                    <span class="dossier-meta-label">${tr('Đóng phiếu:', 'Closure:')}</span>
                    <span class="dossier-meta-value"><span class="badge st-slate">${S.tickets.closureAutoBadge}</span></span>
                  </div>
                ` : ''}
                ${t.lockedAt ? `
                  <div class="dossier-meta-row">
                    <span class="dossier-meta-label">${tr('Hoàn thành:', 'Completed:')}</span>
                    <span class="dossier-meta-value num">${dateLabel(t.lockedAt)}</span>
                  </div>
                ` : ''}
              </div>
              ${escInfo && escInfo.level >= 2 ? `<div class="notice warning mb12" style="background:var(--st-red-bg);border-color:var(--st-red-bd);color:var(--st-red-fg)"><strong>${esc(escInfo.label)}:</strong> ${esc(escInfo.detail)}</div>` : ''}
              ${s.frozen ? `<div class="freeze-note mb12">${icon('snow')}<span>${S.tickets.frozen}</span></div>` : ''}
              ${s.soon && s.remaining > 0 ? `<div class="notice mb12">${esc(fmt(S.tickets.soonMessage, { n: s.remaining }))}</div>` : ''}
              ${s.soon && s.remaining === 0 ? `<div class="notice warning mb12">${S.tickets.dueToday}</div>` : ''}

              <div class="dossier-body">
                <p class="dossier-body-text">${esc(tx(t.body))}</p>
              </div>

              ${renderServiceMetaBox(t)}

              ${t.attachments?.length ? `
                <div class="file-list mt16">
                  ${t.attachments.map((f, i) => `
                    <button type="button" class="file-item" data-action="ticket-attachment" data-id="${t.id}" data-index="${i}">
                      ${icon('file', 'sm')}<span class="grow">${esc(f.name)}</span>${icon('download', 'sm')}
                    </button>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <!-- Dossier Card 2: Processing & Dept Coordination -->
            <div class="dossier-card">
              <div class="dossier-card-head">
                <span>${S.tickets.routingTitle}</span>
                <span class="badge ${t.received ? 'st-green' : 'st-amber'}">${t.received ? S.tickets.received : S.tickets.waitingReceive}</span>
              </div>
              <div class="dossier-meta-grid">
                <div class="dossier-meta-row">
                  <span class="dossier-meta-label">${tr('Người xử lý:', 'Handler:')}</span>
                  <span class="dossier-meta-value"><strong>${esc(t.assignee ? personName(t.assignee) : tr('Đang chờ phân công', 'Unassigned'))}</strong></span>
                </div>
                <div class="dossier-meta-row">
                  <span class="dossier-meta-label">${S.tickets.supportingDepts}:</span>
                  <span class="dossier-meta-value">${suppDepts.length ? suppDepts.map(d => `<span class="badge st-slate mr4">${esc(d)}</span>`).join('') : `<span class="muted">${tr('Không có', 'None')}</span>`}</span>
                </div>
                ${t.receivedAt ? `
                  <div class="dossier-meta-row">
                    <span class="dossier-meta-label">${tr('HR tiếp nhận:', 'HR Received:')}</span>
                    <span class="dossier-meta-value num">${dateLabel(t.receivedAt)} (${esc(personName(t.receivedBy))})</span>
                  </div>
                ` : ''}
                ${t.primaryDept !== 'HR' ? `
                  <div class="dossier-meta-row">
                    <span class="dossier-meta-label">${tr('Tiếp nhận đơn vị:', 'Dept Intake:')}</span>
                    <span class="dossier-meta-value">${t.deptReceived ? `<span class="badge st-green">${S.tickets.deptReceived}</span>` : `<span class="badge st-amber">${S.tickets.deptWaitingReceive}</span>`}</span>
                  </div>
                ` : ''}
                <div class="dossier-meta-row">
                  <span class="dossier-meta-label">${tr('Cam kết SLA:', 'SLA Commitment:')}</span>
                  <span class="dossier-meta-value small" style="color:var(--${s.hard < 0 ? 'danger' : 'muted'})">${s.hard < 0 ? S.tickets.hardLate : fmt(S.tickets.hardCap, { n: s.hard })}</span>
                </div>
              </div>
              ${visibleHistory.length ? `
                <div class="audit-history mt12">
                  ${visibleHistory.map(h => `
                    <div class="audit-item row gap8 items-center small muted mb6">
                      ${icon('clock', 'xs')}
                      <span class="num">${dateLabel(h.date)}</span>
                      <span>—</span>
                      <strong>${h.actor ? esc(personName(h.actor)) : tr('Hệ thống', 'System')}:</strong>
                      <span>${esc(tx(h.note) || S.tickets[h.event] || h.event)}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <!-- Dossier Card 3: CSAT Rating Form or Read-Only Result -->
            ${t.status === 'done' || t.pendingClosure ? `
              <div class="dossier-card">
                <div class="dossier-card-head">
                  <span>${tr('Đánh giá dịch vụ (CSAT)', 'Service Rating (CSAT)')}</span>
                  ${t.status === 'done'
                    ? `<span class="badge ${t.autoClosed ? 'st-slate' : 'st-green'}">${t.autoClosed ? S.tickets.closureAutoBadge : tr('Đã đóng', 'Closed')}</span>`
                    : `<span class="badge ${cw && cw.remaining <= 1 ? 'st-red' : 'st-amber'}">${cw ? (cw.remaining <= 0 ? tr('Hạn hôm nay', 'Due today') : tr(`Còn ${cw.remaining}/${cw.limit} ngày · ${dateLabel(cw.deadline)}`, `${cw.remaining}/${cw.limit}d left · ${dateLabel(cw.deadline)}`)) : tr('Chờ đánh giá', 'Pending rating')}</span>`
                  }
                </div>
                ${t.status === 'done' ? `
                  ${t.autoClosed && !t.csat ? `
                    <div class="notice">${icon('clock', 'sm')}<span>${S.tickets.closureAutoDoneNotice}</span></div>
                  ` : `
                    <div class="row gap12 items-center wrap">
                      <div class="csat-display-stars" aria-label="${t.csat ? fmt(S.tickets.star, { n: t.csat }) : S.common.none}">
                        ${[1, 2, 3, 4, 5].map(n => `<span class="${n <= (t.csat || 0) ? 'csat-star-filled' : 'csat-star-empty'}">${icon('star', 'md')}</span>`).join('')}
                      </div>
                      <strong>${t.csat ? fmt(S.tickets.star, { n: t.csat }) : S.common.none}</strong>
                      <span class="caption muted">${S.tickets.locked}</span>
                    </div>
                    ${t.csatComment ? `<div class="csat-comment-box">${esc(t.csatComment)}</div>` : ''}
                  `}
                ` : `
                  <div class="notice warning mb12">${cw ? esc(fmt(S.tickets.closureAutoNote, { from: dateLabel(cw.requestedAt), deadline: dateLabel(cw.deadline) })) : S.tickets.pendingClose}</div>
                  ${sender ? `
                    <form id="rating-form" data-id="${t.id}" novalidate>
                      <p class="small muted">${S.tickets.rateHelp}</p>
                      <input name="rating" type="hidden" value="0">
                      <div class="stars mt10 mb12">
                        ${[1, 2, 3, 4, 5].map(n => `
                          <button type="button" class="star" data-action="select-rating" data-rating="${n}" aria-label="${fmt(S.tickets.star, { n })}" aria-pressed="false">${icon('star', 'lg')}</button>
                        `).join('')}
                      </div>
                      <div class="field mb12">
                        <label for="csat-comment">${tr('Nhận xét (tùy chọn)', 'Comment (optional)')}</label>
                        <textarea id="csat-comment" name="comment" rows="2" maxlength="500" placeholder="${esc(tr('Nhận xét về hỗ trợ...', 'Feedback on support...'))}"></textarea>
                      </div>
                      <button type="submit" class="btn primary">${icon('checkCircle', 'sm')}${S.tickets.rate}</button>
                    </form>
                  ` : ''}
                `}
              </div>
            ` : ''}
          </div>

          <!-- Right Column: Feedback & HR Actions -->
          <aside class="detail-aside">
            <!-- Card 1: Phản hồi & Trao đổi -->
            <div class="context-card">
              <div class="context-card-title">
                <span>${tr('Trao đổi', 'Discussion')}</span>
                <span class="badge st-slate">${(t.messages||[]).length}</span>
              </div>
              ${canSeeInternal ? `
                <div class="detail-stream-tabs mb12" role="tablist">
                  <button type="button" role="tab" aria-selected="${activeTab === 'public'}" class="detail-stream-tab ${activeTab === 'public' ? 'active' : ''}" data-action="ticket-detail-tab" data-tab="public">
                    ${icon('send', 'sm')}<span>${S.tickets.publicRepliesTab}</span><span class="badge st-slate">${(t.messages||[]).length}</span>
                  </button>
                  <button type="button" role="tab" aria-selected="${activeTab === 'internal'}" class="detail-stream-tab ${activeTab === 'internal' ? 'active' : ''}" data-action="ticket-detail-tab" data-tab="internal">
                    ${icon('lock', 'sm')}<span>${S.tickets.internalNotesTab}</span><span class="badge st-amber">${internalList.length}</span>
                  </button>
                </div>
              ` : ''}

              ${activeTab === 'internal' && canSeeInternal ? `
                <div class="internal-banner mb12">
                  ${icon('lock', 'sm')}
                  <span>${esc(S.tickets.internalNotesBadge)}</span>
                </div>
                ${canAddInternal ? `
                  <form id="internal-note-form" data-id="${t.id}" class="aside-compose-box" novalidate>
                    <div class="field">
                      <textarea id="internal-note-input" name="note" rows="3" maxlength="4000" placeholder="${S.tickets.internalNotePlaceholder}"></textarea>
                      <div class="char-counter" id="internal-note-count">(0 / 4000 ${tr('ký tự', 'chars')})</div>
                    </div>
                    <div class="row gap8 mt8" style="justify-content:flex-end">
                      <button type="submit" class="btn primary">${icon('lock', 'sm')}${S.tickets.internalNoteAdd}</button>
                    </div>
                  </form>
                ` : ''}
                <div class="aside-stream-list">
                  ${internalList.length ? internalList.map(n => `
                    <div class="message internal-note">
                      <div class="message-head">
                        <strong>${esc(personName(n.author))} · ${tr('Nội bộ HR', 'HR Internal')}</strong>
                        <span class="muted num">${dateLabel(n.date)}</span>
                      </div>
                      <p>${esc(tx(n.text))}</p>
                    </div>
                  `).join('') : `<p class="small muted text-center" style="padding:12px 0">${esc(S.tickets.internalNotesEmpty)}</p>`}
                </div>
              ` : `
                ${canReply && !t.pendingClosure && t.status !== 'done' ? `
                  <form id="ticket-reply-form" data-id="${t.id}" class="aside-compose-box" novalidate>
                    <div class="field">
                      <textarea id="ticket-reply" name="message" rows="3" maxlength="4000" placeholder="${S.tickets.replyPlaceholder}"></textarea>
                      <div class="char-counter" id="ticket-reply-count">(0 / 4000 ${tr('ký tự', 'chars')})</div>
                    </div>
                    <div class="row gap8 mt8" style="justify-content:flex-end">
                      <button type="submit" class="btn primary">${icon('send', 'sm')}${S.tickets.reply}</button>
                    </div>
                  </form>
                ` : ''}
                <div class="aside-stream-list">
                  ${(t.messages || []).length ? t.messages.map(m => ticketMessageMarkup(m, t)).join('') : `<p class="small muted text-center" style="padding:16px 0">${tr('Chưa có phản hồi trao đổi nào.', 'No replies yet.')}</p>`}
                </div>
              `}
            </div>

            <!-- Card 2: Thao tác & Điều phối HR / Phòng ban -->
            ${(handler && t.status !== 'done') || showDeptReceive ? `
              <div class="context-card">
                <div class="context-card-title">
                  <span>${tr('Thao tác &amp; Điều phối', 'Actions &amp; Routing')}</span>
                </div>
                ${showDeptReceive ? `
                  <div class="mb12">
                    <button type="button" class="btn primary w100" data-action="dept-receive-ticket" data-id="${t.id}">
                      ${icon('checkCircle','sm')}<span>${S.tickets.deptReceiveBtn}</span>
                    </button>
                  </div>
                ` : ''}
                ${handler && t.status !== 'done' ? `
                  ${(!t.received || t.status === 'new') ? `
                    <div class="triage-box mb16">
                      <div class="triage-box-head mb12">
                        <span class="badge st-blue">${icon('filter','xs')} ${tr('Chờ tiếp nhận &amp; phân loại', 'Awaiting intake &amp; triage')}</span>
                      </div>
                      <div class="field mb10">
                        <label for="triage-primary-dept">${S.tickets.primaryDept}</label>
                        <select id="triage-primary-dept" ${t.anonymous ? 'disabled' : ''}>
                          ${Object.entries(S.tickets.depts).map(([k, lbl]) => `<option value="${k}" ${(t.primaryDept || 'HR') === k ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}
                        </select>
                      </div>
                      <div class="field mb12">
                        <label for="triage-assignee">${S.tickets.handler}</label>
                        <select id="triage-assignee">
                          ${db.people.filter(p => canAssignTicket(t, p.id)).map(p => `<option value="${p.id}" ${(t.assignee || u.id) === p.id ? 'selected' : ''}>${esc(tx(p.name))} (${esc(generalRoleTitle(p))})</option>`).join('')}
                        </select>
                      </div>
                      <button type="button" class="btn primary w100" data-action="complete-triage" data-id="${t.id}">
                        ${icon('checkCircle','sm')}<span>${tr('Tiếp nhận &amp; Hoàn tất phân loại', 'Receive &amp; Complete Triage')}</span>
                      </button>
                    </div>
                  ` : ''}
                  ${canAssignTicket(t, u.id) && t.assignee !== u.id ? `
                    <div class="mb12">${btn(tr('⚡ Nhận thụ lý phiếu này', '⚡ Claim this ticket'), 'claim-ticket', 'bolt', 'ghost w100', `data-id="${t.id}"`)}</div>
                  ` : ''}
                  ${showPrio ? `
                    <div class="field mt8">
                      <label>${S.tickets.priority}</label>
                      <div class="priority-toggle-group" role="group" aria-label="${S.tickets.priority}">
                        ${['normal', 'high'].map(k => {
                          const active = (t.priority === 'high' ? 'high' : 'normal') === k;
                          return `
                            <button type="button" class="priority-toggle-opt ${active ? `active is-${k}` : ''}" data-action="set-ticket-priority" data-id="${t.id}" data-priority="${k}" aria-pressed="${active}">
                              <span class="prio-tick">${active ? icon('check', 'xs') : ''}</span>
                              <span>${esc(S.tickets.priorities[k])}</span>
                            </button>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  ` : ''}
                  <div class="field ${showPrio ? 'mt12' : 'mt8'}">
                    <label for="assign-person">${S.tickets.handler}</label>
                    <select id="assign-person">
                      ${db.people.filter(p => canAssignTicket(t, p.id)).map(p => `
                        <option value="${p.id}" ${p.id === t.assignee ? 'selected' : ''}>${esc(tx(p.name))} (${esc(generalRoleTitle(p))})</option>
                      `).join('')}
                    </select>
                  </div>
                  <div class="mt8">${btn(S.tickets.assign, 'assign-ticket', 'user', 'w100', `data-id="${t.id}"`)}</div>
                  <div class="mt12">
                    <button type="button" class="btn ghost w100" data-action="toggle-assign-dept" data-id="${t.id}">
                      ${icon('user','sm')}<span>${state.deptCoordOpen ? tr('Thu gọn điều phối', 'Hide routing') : S.tickets.assignDeptBtn}</span>
                    </button>
                  </div>
                  ${state.deptCoordOpen ? renderAssignDeptInline(t) : ''}
                  ${t.pendingClosure && cw ? `
                    <div class="closure-timer-box ${cw.remaining <= 1 ? 'is-urgent' : ''} mt14">
                      <div class="closure-timer-head">
                        <span>${tr('Thời hạn đóng phiếu (3 ngày)', 'Auto-closure window (3d)')}</span>
                        <span class="badge ${cw.remaining <= 1 ? 'st-red' : 'st-amber'}">${cw.remaining <= 0 ? tr('Hôm nay', 'Today') : tr(`Còn ${Math.max(0, cw.remaining)}/${cw.limit} ngày`, `${Math.max(0, cw.remaining)}/${cw.limit}d left`)}</span>
                      </div>
                      <div class="closure-timer-bar">
                        <span class="closure-timer-fill" style="width:${Math.max(10, Math.min(100, Math.round(cw.elapsed / cw.limit * 100)))}%"></span>
                      </div>
                      <p class="caption muted">${tr(`Đề nghị: ${dateLabel(cw.requestedAt)} · Tự động đóng: ${dateLabel(cw.deadline)}`, `Requested: ${dateLabel(cw.requestedAt)} · Auto-closes: ${dateLabel(cw.deadline)}`)}</p>
                    </div>
                  ` : ''}
                  <div class="stack-sm mt14">
                    ${['new', 'assigned'].includes(t.status) ? btn(tr('Bắt đầu xử lý', 'Start processing'), 'ticket-state', 'clock', 'primary', `data-id="${t.id}" data-status="progress"`) : ''}
                    ${t.status === 'progress' ? btn(S.tickets.pauseSlaBtn, 'pause-sla', 'snow', 'ghost', `data-id="${t.id}"`) : ''}
                    ${t.status === 'waiting' ? btn(S.tickets.resumeSlaBtn, 'resume-sla', 'play', 'ghost', `data-id="${t.id}"`) : ''}
                    ${t.status !== 'waiting' && !t.pendingClosure ? btn(S.tickets.completeBtn, 'request-close-ticket', 'checkCircle', 'primary', `data-id="${t.id}"`) : ''}
                  </div>
                ` : ''}
              </div>
            ` : ''}

            <!-- Card 3: Mã tra cứu & QR BYOD -->
            <div class="context-card">
              <div class="context-card-title">
                <span>${S.tickets.lookup}</span>
                <strong class="ticket-code num">${esc(t.code)}</strong>
              </div>
              <div class="qr-wrap mt8 text-center">
                ${qrSvg(t.code, 88)}
              </div>
              <div class="mt12">
                ${btn(S.common.copy, 'copy-code', 'copy', 'w100 ghost', `data-code="${t.code}"`)}
              </div>
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  /* === TICKET LOOKUP PAGE

  /* === TICKET LOOKUP & SCANNER PAGE (UNIFIED ON MOBILE) === */
  function renderTicketLookupPage() {
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return `
        <div>
          ${mSubpageHeader({ title: S.tickets.lookup, fallback: 'tickets' })}
          <div class="m-pad">
            <form id="lookup-form" class="stack gap14" novalidate>
              <div class="field">
                <label for="lookup-code">${S.tickets.code}</label>
                <input name="code" id="lookup-code" autocomplete="off" autocapitalize="characters" enterkeyhint="search" placeholder="${S.tickets.codePlaceholder}" autofocus required>
              </div>
              <button type="submit" class="btn primary w100">${icon('search', 'sm')}<span>${S.qr.lookup}</span></button>
            </form>
            <div class="notice mt16">${icon('qr', 'sm')}<span>${tr('Dùng mã tra cứu in trên phiếu xác nhận (ví dụ: HR-0412) để theo dõi ẩn danh.', 'Use the reference code on your receipt (e.g. HR-0412) for anonymous tracking.')}</span></div>
          </div>
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow(S.tickets.lookup, 'tickets')}
        <div class="panel panel-pad ticket-lookup-panel">
          <form id="lookup-form" novalidate>
            <div class="field">
              <label for="lookup-code">${S.tickets.code}</label>
              <input name="code" id="lookup-code" autocomplete="off" autocapitalize="characters" placeholder="${S.tickets.codePlaceholder}" autofocus required>
            </div>
            <div class="row gap12 mt20" style="justify-content:flex-end">
              <button type="submit" class="btn primary">${icon('search','sm')}${S.qr.lookup}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  /* === SCANNER / QUICK CODE LOOKUP PAGE === */
  function renderScannerPage() {
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return renderTicketLookupPage();
    }
    return `
      <div class="subpage-container">
        ${backRow(S.tickets.lookup, 'tickets')}
        <div class="panel panel-pad ticket-lookup-panel">
          <form id="qr-form" data-scope="ticket" novalidate>
            <div class="field">
              <label for="qr-code">${tr('Nhập mã phiếu', 'Enter ticket code')}</label>
              <input id="qr-code" name="code" placeholder="${esc(tr('Ví dụ: HR-0401', 'e.g. HR-0401'))}" autocomplete="off">
            </div>
            <div class="row gap12 mt16" style="justify-content:flex-end">
              <button type="submit" class="btn primary">${icon('search','sm')} ${tr('Tra cứu mã', 'Lookup Code')}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  /* === SLA REPORT PAGE === */
  function renderSlaReportPage() {
    const u = currentUser();
    if (!confidential(u)) {
      toast(S.common.denied, true);
      go('tickets');
      return '';
    }
    const list = visibleTickets(u);
    const escalated = sortTickets(list).filter(t => {
      const e = ticketEscalationInfo(t);
      return e && e.level >= 2;
    });
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      const openList = list.filter(t => t.status !== 'done');
      const onTime = openList.filter(t => !ticketSla(t).overdue).length;
      const pct = openList.length ? Math.round((onTime / openList.length) * 100) : 100;
      const rated = list.filter(t => t.csat);
      const avgCsat = rated.length ? (rated.reduce((a, t) => a + t.csat, 0) / rated.length).toFixed(1) : '—';
      const waitingCsat = list.filter(t => t.pendingClosure && t.status !== 'done').length;
      return `
        <div>
          ${mSubpageHeader({ title: tr('Báo cáo SLA & CSAT', 'SLA & CSAT Report'), fallback: 'tickets', rightHtml: `<button type="button" class="m-icon-btn" data-action="export-sla" aria-label="${esc(tr('Xuất CSV', 'Export CSV'))}">${icon('download', 'sm')}</button>` })}
          <div class="m-kpi-strip">
            <div class="m-kpi-cell"><span class="m-kpi-val num is-success">${pct}%</span><span class="m-kpi-lbl">${tr('Đúng SLA', 'On-time SLA')}</span></div>
            <div class="m-kpi-cell"><span class="m-kpi-val num">${avgCsat}/5</span><span class="m-kpi-lbl">CSAT (${rated.length})</span></div>
            <div class="m-kpi-cell"><span class="m-kpi-val num ${escalated.length ? 'is-danger' : ''}">${escalated.length}</span><span class="m-kpi-lbl">${tr('Chuyển cấp', 'Escalated')}</span></div>
            <div class="m-kpi-cell"><span class="m-kpi-val num">${waitingCsat}</span><span class="m-kpi-lbl">${tr('Chờ CSAT', 'Pending CSAT')}</span></div>
          </div>
          ${escalated.length ? `
            <div class="m-section-gap"></div>
            <div class="m-section-head"><h3>${tr(`Phiếu đang chuyển cấp (${escalated.length})`, `Escalated Tickets (${escalated.length})`)}</h3></div>
            <div class="m-flat-list">
              ${escalated.map(t => {
                const escInfo = ticketEscalationInfo(t);
                const shortEsc = escInfo.level === 3 ? tr('Cấp 3 · Quá 15d', 'Tier 3 · >15d') : (escInfo.level ? tr(`Cấp ${escInfo.level} · Chuyển cấp`, `Tier ${escInfo.level} · Escalated`) : escInfo.label);
                return mFlatRow({
                  code: t.code,
                  title: tx(t.title),
                  badgeHtml: `<span class="badge st-red nowrap">${esc(shortEsc)}</span>`,
                  metaLeft: serviceTypeLabel(t),
                  urgent: true,
                  action: 'open-ticket',
                  id: t.id
                });
              }).join('')}
            </div>
          ` : ''}
          <div class="m-section-gap"></div>
          <div class="m-section-head"><h3>${tr('Danh sách theo hạn SLA', 'Tickets by SLA Deadline')}</h3></div>
          <div class="m-flat-list">
            ${sortTickets(list).slice(0, 12).map(t => {
              const sla = ticketSla(t);
              return mFlatRow({
                code: t.code,
                title: tx(t.title),
                badgeHtml: ticketStatusCellBadge(t),
                metaLeft: serviceTypeLabel(t),
                metaRight: esc(slaInlineMarkup(t, sla).replace(/<[^>]+>/g, '')),
                urgent: sla.overdue,
                action: 'open-ticket',
                id: t.id
              });
            }).join('')}
          </div>
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow(tr('Báo cáo SLA, CSAT & Chuyển cấp Quá hạn', 'SLA, CSAT & Overdue Escalation Report'), 'tickets', btn(tr('Xuất CSV', 'Export CSV'), 'export-sla', 'download', 'primary'))}

        <div class="panel panel-pad mb20">
          ${reportMarkup()}
        </div>

        <div class="panel panel-pad mb20">
          <div class="between wrap gap8 items-center mb16">
            <h3>${tr('Quy tắc chuyển cấp (Escalation 3 tầng)', '3-Tier Escalation Rules')}</h3>
            <span class="badge ${escalated.length ? 'st-red' : 'st-green'}">${escalated.length ? tr(`${escalated.length} phiếu đang chuyển cấp`, `${escalated.length} escalated tickets`) : tr('Không có phiếu quá hạn', 'No overdue tickets')}</span>
          </div>
          <div class="escalation-tiers-grid mb16">
            <div class="escalation-tier-card is-tier1">
              <span class="badge st-amber">${tr('Cấp 1 · Cảnh báo sớm', 'Tier 1 · Early Warning')}</span>
              <strong>${tr('Còn ≤ 1 ngày làm việc', '≤ 1 working day remaining')}</strong>
              <p class="small muted">${tr('Nhắc nhở chuyên viên thụ lý ưu tiên phản hồi đúng cam kết SLA.', 'Reminds assignee to prioritize response within SLA.')}</p>
            </div>
            <div class="escalation-tier-card is-tier2">
              <span class="badge st-red">${tr('Cấp 2 · Chuyển cấp HRM', 'Tier 2 · HRM Escalation')}</span>
              <strong>${tr('Vượt 7 ngày làm việc chuẩn', 'Over 7 standard working days')}</strong>
              <p class="small muted">${tr('Cảnh báo đỏ & tự động chuyển cấp Trưởng phòng HR đôn đốc xử lý.', 'Red alert and automatic escalation to HR Manager.')}</p>
            </div>
            <div class="escalation-tier-card is-tier3">
              <span class="badge st-red">${tr('Cấp 3 · Báo cáo TGĐ', 'Tier 3 · Exec Report')}</span>
              <strong>${tr('Chạm/vượt trần 15 ngày dương lịch', 'Reached/exceeded 15 calendar days')}</strong>
              <p class="small muted">${tr('Bắt buộc báo cáo Tổng Giám đốc giám sát trực tiếp kể cả khi đóng băng.', 'Mandatory escalation to General Director even when paused.')}</p>
            </div>
          </div>
          ${escalated.length ? `
            <div class="stack gap8">
              ${escalated.map(t => {
                const escInfo = ticketEscalationInfo(t);
                return `
                  <div class="between wrap gap12 items-center p-2 ticket-row-hover" style="border:1px solid var(--st-red-bd);background:var(--st-red-bg);border-radius:8px;cursor:pointer;padding:10px 14px" data-action="open-ticket" data-id="${t.id}">
                    <div class="row gap8 items-center wrap">
                      <span class="ticket-code num">${esc(t.code)}</span>
                      <strong style="color:var(--ink)">${esc(tx(t.title))}</strong>
                    </div>
                    <span class="badge ${escInfo.cls}">${esc(escInfo.label)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          ` : ''}
        </div>

        <div class="panel panel-pad">
          <div class="between wrap gap8 items-center mb16">
            <h3>${S.tickets.reportTitle}</h3>
            <span class="caption muted">${S.tickets.standard}</span>
          </div>
          <div class="table-wrap">
            <table class="data-table senior-table">
              <thead><tr><th class="col-code">${S.tickets.code}</th><th>${S.tickets.title}</th><th class="col-status">${S.common.status}</th><th class="is-num">${tr('Hạn SLA', 'SLA Due')}</th></tr></thead>
              <tbody>
                ${sortTickets(list).slice(0, 10).map(t => {
                  const dispTitle = tx(t.title);
                  return `
                  <tr class="clickable" data-action="open-ticket" data-id="${t.id}">
                    <td data-label="${S.tickets.code}" class="num"><span class="ticket-code">${t.code}</span></td>
                    <td data-label="${S.tickets.title}"><div class="ticket-cell-title" title="${esc(dispTitle)}">${esc(dispTitle)}</div></td>
                    <td data-label="${S.common.status}">${ticketStatusCellBadge(t)}</td>
                    <td data-label="${tr('Hạn SLA', 'SLA Due')}" class="is-num">${slaInlineMarkup(t)}</td>
                  </tr>
                `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }


  /* === LIBRARY PAGE === */

function renderServiceExtraFields(serviceType, meta = {}) {
    if (serviceType === 'insurance') {
      const val = meta?.insuranceType || S.tickets.insuranceTypes[0];
      return `
        <div class="service-extra-panel">
          <div class="field">
            <label for="ticket-insurance-type">${tr('Nghiệp vụ bảo hiểm', 'Insurance Matter')}</label>
            <select id="ticket-insurance-type" name="insuranceType">
              ${S.tickets.insuranceTypes.map(item => `<option value="${esc(item)}" ${val === item ? 'selected' : ''}>${esc(item)}</option>`).join('')}
            </select>
          </div>
        </div>
      `;
    }
    if (serviceType === 'document') {
      const docType = meta?.docType || S.tickets.documentTypes[0];
      const purpose = meta?.purpose || '';
      const lang = meta?.language || 'VI';
      const delivery = meta?.delivery || 'DIGITAL';
      return `
        <div class="service-extra-panel">
          <div class="form-grid">
            <div class="field">
              <label for="ticket-doc-type">${tr('Loại giấy tờ', 'Document Type')}</label>
              <select id="ticket-doc-type" name="docType">
                ${S.tickets.documentTypes.map(item => `<option value="${esc(item)}" ${docType === item ? 'selected' : ''}>${esc(item)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="ticket-doc-purpose">${tr('Mục đích', 'Purpose')}</label>
              <input id="ticket-doc-purpose" name="docPurpose" maxlength="160" placeholder="${esc(tr('Ví dụ: Hồ sơ ngân hàng...', 'e.g. Bank loan verification...'))}" value="${esc(purpose)}">
            </div>
            <div class="field">
              <label for="ticket-doc-lang">${tr('Ngôn ngữ', 'Language')}</label>
              <select id="ticket-doc-lang" name="docLang">
                ${Object.entries(S.tickets.documentLanguages).map(([k, v]) => `<option value="${k}" ${lang === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="ticket-doc-delivery">${tr('Hình thức nhận', 'Delivery')}</label>
              <select id="ticket-doc-delivery" name="docDelivery">
                ${Object.entries(S.tickets.documentDeliveries).map(([k, v]) => `<option value="${k}" ${delivery === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
      `;
    }
    if (serviceType === 'interdept') {
      const sug = meta?.suggestedDept || '';
      return `
        <div class="service-extra-panel">
          <div class="field">
            <label for="ticket-suggested-dept">${S.tickets.suggestedDept}</label>
            <select id="ticket-suggested-dept" name="suggestedDept">
              <option value="">${S.tickets.suggestedDeptDefault}</option>
              ${Object.entries(S.tickets.depts).filter(([k]) => k !== 'HR').map(([k, v]) => `<option value="${k}" ${sug === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}
            </select>
          </div>
        </div>
      `;
    }
    return '';
  }

  function renderTicketFormDynamicSection(d) {
    const tType = d.ticketType || 'request';
    if (tType === 'request') {
      const reqServices = ['payroll', 'insurance', 'document', 'interdept'];
      const svc = reqServices.includes(d.serviceType) ? d.serviceType : 'payroll';
      return `
        <div class="form-grid">
          <div class="field">
            <label for="ticket-service">${S.tickets.serviceType}</label>
            <select id="ticket-service" name="serviceType">
              ${reqServices.map(k => `<option value="${k}" ${svc === k ? 'selected' : ''}>${esc(S.tickets.serviceTypes[k])}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>${S.tickets.priority}</label>
            <div class="priority-toggle-group" role="radiogroup" aria-label="${S.tickets.priority}">
              ${['normal', 'high'].map(k => {
                const cur = d.priority === 'high' ? 'high' : 'normal';
                return `
                  <label class="priority-toggle-opt is-${k}">
                    <input type="radio" name="priority" value="${k}" ${cur === k ? 'checked' : ''}>
                    <span class="prio-tick">${icon('check', 'xs')}</span>
                    <span>${esc(S.tickets.priorities[k])}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
          <div id="service-extra-fields" class="full">${renderServiceExtraFields(svc, d.serviceMeta)}</div>
        </div>
      `;
    }
    const topics = tType === 'report' ? S.tickets.reportTopics : S.tickets.complaintTopics;
    const topicVal = topics.includes(d.topic) ? d.topic : topics[0];
    const isAnon = d.anonymous ?? tType === 'report';
    return `
      <div class="form-grid">
        <div class="field full">
          <label for="ticket-topic">${tType === 'report' ? tr('Nhóm báo cáo', 'Report Category') : tr('Chủ đề khiếu nại', 'Complaint Topic')}</label>
          <select id="ticket-topic" name="topic">
            ${topics.map(item => `<option value="${esc(item)}" ${topicVal === item ? 'selected' : ''}>${esc(item)}</option>`).join('')}
          </select>
        </div>
        <div class="field full">
          <input type="hidden" name="anonymous" value="${isAnon}">
          <span class="ticket-field-label">${tr('Danh tính người gửi', 'Sender Identity')}</span>
          <button type="button" class="ticket-privacy-switch${isAnon ? ' active' : ''}" data-action="toggle-anonymous" role="switch" aria-label="${S.tickets.anonymous}" aria-checked="${isAnon}">
            <span class="ticket-privacy-option is-named" aria-hidden="true">${icon('user', 'sm')}${tr('Có tên', 'Named')}</span>
            <span class="ticket-privacy-option is-anonymous" aria-hidden="true">${icon('lock', 'sm')}${S.common.anonymous}</span>
          </button>
        </div>
        <fieldset id="anonymous-recipient-block" class="field full ticket-recipient${isAnon ? '' : ' hidden'}">
          <legend>${S.tickets.anonymousRecipientLabel}</legend>
          <div class="anon-recipient-row">
            <label class="anon-recipient-opt">
              <input type="radio" name="anonymousRecipient" value="HR_POOL" ${(!d.anonymousRecipient || d.anonymousRecipient === 'HR_POOL') ? 'checked' : ''}>
              <span>${S.tickets.anonymousPool}</span>
            </label>
            <label class="anon-recipient-opt">
              <input type="radio" name="anonymousRecipient" value="HR_MANAGER" ${d.anonymousRecipient === 'HR_MANAGER' ? 'checked' : ''}>
              <span>${S.tickets.anonymousHead}</span>
            </label>
          </div>
        </fieldset>
      </div>
    `;
  }

function renderTicketFormPage() {
    const u=currentUser();
    if(!u)return empty();
    const draft = getDraft();
    const d = { title: '', body: '', priority: 'normal', serviceType: 'payroll', ...draft?.fields };
    const context = state.formContext;
    const types = ['request', 'complaint', 'report'];
    if (types.includes(context?.ticketType)) d.ticketType = context.ticketType;
    else if (context?.anonymous === true) d.ticketType = 'report';
    else if (!types.includes(d.ticketType)) d.ticketType = d.anonymous || d.category === 'complaint' ? 'complaint' : 'request';
    d.anonymous = d.ticketType !== 'request' && (context?.anonymous ?? d.anonymous ?? d.ticketType === 'report');
    if (context?.serviceType) d.serviceType = context.serviceType;
    const isAnon = d.anonymous;
    state.ticketFiles=clone(draft?.files||[]);
    const submitText = d.ticketType === 'report' ? tr('Gửi báo cáo', 'Submit Report') : d.ticketType === 'complaint' ? tr('Gửi khiếu nại', 'Submit Complaint') : tr('Gửi yêu cầu', 'Submit Request');
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return `
        <div class="ticket-compose-page">
          ${mSubpageHeader({ title: S.tickets.create, fallback: 'tickets' })}
          <form id="ticket-form" novalidate>
            <div class="hp-trap" aria-hidden="true" style="opacity:0;position:absolute;top:0;left:0;height:0;width:0;z-index:-1;overflow:hidden;pointer-events:none">
              <label for="company_fax">Leave this empty</label>
              <input type="text" id="company_fax" name="company_fax" tabindex="-1" autocomplete="off" value="">
            </div>
            <input type="hidden" name="ticketType" value="${esc(d.ticketType)}">
            <div class="m-pad stack gap14" style="background:var(--surface)">
              <div class="row between items-center" style="padding:8px 12px;border-radius:10px;background:var(--soft);font-size:13px">
                <span class="muted">${tr('Người gửi:', 'Requester:')}</span>
                <strong id="req-info-name">${esc(isAnon ? S.tickets.anonymousSender : `${tx(u.name)} · ${u.id}`)}</strong>
                <span id="req-info-code" class="sr-only">${esc(isAnon ? tr('Đã ẩn', 'Hidden') : u.id)}</span>
                <span id="req-info-dept" class="sr-only">${esc(isAnon ? tr('Bảo mật', 'Confidential') : tx(u.department || 'iLD Coffee'))}</span>
              </div>
              <div class="field">
                <span class="ticket-field-label" id="ticket-type-label">${S.tickets.ticketType}</span>
                <div class="ticket-type-selector" role="group" aria-labelledby="ticket-type-label">
                  ${S.tickets.ticketTypeCards.map(card => `
                    <button type="button" class="ticket-type-card ${d.ticketType === card.key ? 'active' : ''}" data-action="select-ticket-type" data-type="${card.key}" aria-pressed="${d.ticketType === card.key}">
                      <span class="ticket-mode-icon">${icon(card.icon, 'md')}</span>
                      <span>${esc(card.title)}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
              <div id="ticket-form-dynamic">${renderTicketFormDynamicSection(d)}</div>
              <div class="field">
                <label for="ticket-title">${S.tickets.title}</label>
                <input name="title" id="ticket-title" enterkeyhint="next" placeholder="${S.tickets.titlePlaceholder}" maxlength="160" value="${esc(d.title)}">
              </div>
              <div class="field">
                <label for="ticket-body">${S.tickets.body}</label>
                <textarea name="body" id="ticket-body" placeholder="${S.tickets.bodyPlaceholder}" maxlength="4000" rows="4">${esc(d.body)}</textarea>
                <div class="char-counter" id="ticket-body-count">(${(d.body||'').length} / 4000 ${tr('ký tự', 'chars')})</div>
              </div>
              <div class="field">
                <label for="ticket-files">${S.tickets.files}</label>
                <input id="ticket-files" type="file" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" multiple class="sr-only">
                <button type="button" class="file-zone" data-action="choose-ticket-files">${icon('upload')}<span class="stack-sm"><span class="small ink">${S.tickets.fileChoose}</span><span class="caption muted">${S.tickets.fileHelp}</span></span></button>
                <div id="ticket-file-list" class="file-list"></div>
              </div>
            </div>
            ${mStickyFooter(`
              <button type="button" class="btn ghost" data-action="back-to-tickets">${esc(S.common.cancel)}</button>
              <button type="submit" class="btn primary grow" ${state.sendingTicket ? 'disabled' : ''}>${icon('send', 'sm')}<span id="ticket-submit-label">${submitText}</span></button>
            `)}
          </form>
        </div>
      `;
    }
    return `<div class="form-page-wrap ticket-compose-page">
      <div class="nav-back-row">
        <h1>${S.tickets.create}</h1>
        ${btn(S.common.back,'back-to-tickets','left')}
      </div>
      <div class="form-page-panel">
        <form id="ticket-form" novalidate>
          <!-- Honeypot Bot Trap (Anti-spam / Bot defense) -->
          <div class="hp-trap" aria-hidden="true" style="opacity:0;position:absolute;top:0;left:0;height:0;width:0;z-index:-1;overflow:hidden;pointer-events:none">
            <label for="company_fax">Leave this empty</label>
            <input type="text" id="company_fax" name="company_fax" tabindex="-1" autocomplete="off" value="">
          </div>
          <input type="hidden" name="ticketType" value="${esc(d.ticketType)}">

          <div class="form-section ticket-compose-main">
            <div class="field ticket-compose-mode">
              <span class="ticket-field-label" id="ticket-type-label">${S.tickets.ticketType}</span>
              <div class="ticket-type-selector" role="group" aria-labelledby="ticket-type-label">
                ${S.tickets.ticketTypeCards.map(card => `
                  <button type="button" class="ticket-type-card ${d.ticketType === card.key ? 'active' : ''}" data-action="select-ticket-type" data-type="${card.key}" aria-pressed="${d.ticketType === card.key}">
                    <span class="ticket-mode-icon">${icon(card.icon, 'md')}</span>
                    <span>${esc(card.title)}</span>
                    <span class="ticket-mode-check">${icon('check', 'xs')}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div id="ticket-form-dynamic" class="ticket-compose-options">${renderTicketFormDynamicSection(d)}</div>

            <div class="requester-strip" aria-label="${esc(tr('Người gửi', 'Requester'))}">
              <div class="requester-field">
                <span class="requester-label">${tr('Họ và tên', 'Full name')}</span>
                <div class="requester-value" id="req-info-name">${esc(isAnon ? S.tickets.anonymousSender : tx(u.name))}</div>
              </div>
              <div class="requester-field">
                <span class="requester-label">${tr('Mã nhân viên', 'Employee ID')}</span>
                <div class="requester-value num" id="req-info-code">${esc(isAnon ? tr('Đã ẩn', 'Hidden') : u.id)}</div>
              </div>
              <div class="requester-field">
                <span class="requester-label">${tr('Bộ phận', 'Department')}</span>
                <div class="requester-value" id="req-info-dept">${esc(isAnon ? tr('Bảo mật danh tính', 'Identity protected') : tx(u.department || 'iLD Coffee'))}</div>
              </div>
            </div>
            <div class="ticket-anonymous-note" role="status">
              ${icon('shield', 'sm')}<span>${S.tickets.anonHelp}</span>
            </div>

            <div class="form-grid ticket-compose-content">
              <div class="field full"><label for="ticket-title">${S.tickets.title}</label><input name="title" id="ticket-title" placeholder="${S.tickets.titlePlaceholder}" maxlength="160" value="${esc(d.title)}"></div>
              <div class="field full">
                <label for="ticket-body">${S.tickets.body}</label>
                <textarea name="body" id="ticket-body" placeholder="${S.tickets.bodyPlaceholder}" maxlength="4000" rows="4">${esc(d.body)}</textarea>
                <div class="char-counter" id="ticket-body-count">(${(d.body||'').length} / 4000 ${tr('ký tự', 'chars')})</div>
              </div>
              <div class="field full"><label for="ticket-files">${S.tickets.files}</label><input id="ticket-files" type="file" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" multiple class="sr-only"><button type="button" class="file-zone" data-action="choose-ticket-files">${icon('upload')}<span class="stack-sm"><span class="small ink">${S.tickets.fileChoose}</span><span class="caption muted">${S.tickets.fileHelp}</span></span></button><div id="ticket-file-list" class="file-list"></div></div>
            </div>
          </div>

          <div class="form-footer-bar">
            <p class="caption muted" id="draft-status">${state.kiosk?S.tickets.kioskDraft:S.tickets.draft}</p>
            <div class="row gap12 wrap">
              ${btn(S.common.cancel,'back-to-tickets')}
              <button type="submit" class="btn primary" ${state.sendingTicket?'disabled':''}>${icon('send')}<span id="ticket-submit-label">${submitText}</span></button>
            </div>
          </div>
        </form>
      </div>
    </div>`;
  }
  function collectTicketForm(form) {
    const f=new FormData(form);
    const ticketTypeRaw=String(f.get('ticketType')||'request');
    const ticketType=['request','complaint','report'].includes(ticketTypeRaw)?ticketTypeRaw:'request';
    const serviceType=ticketType==='request'?String(f.get('serviceType')||'payroll'):ticketType;
    const priority=ticketType==='request'?String(f.get('priority')||'normal'):null;
    const topic=ticketType==='request'?null:String(f.get('topic')||'');
    let serviceMeta=null;
    if(serviceType==='insurance'){
      serviceMeta={insuranceType:String(f.get('insuranceType')||S.tickets.insuranceTypes[0])};
    } else if(serviceType==='document'){
      serviceMeta={docType:String(f.get('docType')||S.tickets.documentTypes[0]),purpose:String(f.get('docPurpose')||'').trim(),language:String(f.get('docLang')||'VI'),delivery:String(f.get('docDelivery')||'DIGITAL')};
    } else if(serviceType==='interdept'){
      const sd=String(f.get('suggestedDept')||'').trim();
      serviceMeta=sd?{suggestedDept:sd}:null;
    }
    return {
      title:String(f.get('title')||''),
      body:String(f.get('body')||''),
      ticketType,
      category:ticketType==='request'?'question':'complaint',
      serviceType:['payroll','insurance','document','interdept','complaint','report'].includes(serviceType)?serviceType:'payroll',
      priority:ticketType==='request'?(priority==='high'?'high':'normal'):null,
      topic:topic||null,
      serviceMeta,
      anonymous:ticketType==='request'?false:f.get('anonymous')==='true',
      anonymousRecipient:f.get('anonymousRecipient')||'HR_POOL',
      isBot:Boolean(f.get('company_fax'))
    };
  }
  function saveTicketDraft() {
    const form = $('#ticket-form');
    if (!form || !currentUser()) return;
    state.draft = { userId: state.userId, fields: collectTicketForm(form), files: clone(state.ticketFiles) };
    state.formContext = null;
    if (!state.kiosk) {
      const drafts = readStored(STORAGE.draft, {});
      drafts[state.userId] = state.draft;
      writeStored(STORAGE.draft, drafts);
    }
  }
  function clearTicketDraft() {state.draft=null;state.ticketFiles=[];if(!state.kiosk){const drafts=readStored(STORAGE.draft,{});delete drafts[state.userId];if(Object.keys(drafts).length)writeStored(STORAGE.draft,drafts);else try{localStorage.removeItem(STORAGE.draft);}catch{}}}
  function renderTicketFiles() {const root=$('#ticket-file-list');if(root)root.innerHTML=state.ticketFiles.map((f,i)=>`<div class="file-item"><span>${icon('file','sm')}</span><span class="grow">${esc(f.name)}<span class="muted num">${S.common.dot}${fmt(S.files.size,{n:(f.size/1024/1024).toFixed(2)})}</span></span>${ibtn(S.common.delete,'remove-ticket-file','close','',`data-index="${i}"`)}</div>`).join('');}
  const allowedFileType = type => ['image/jpeg','image/png','image/webp','image/gif','application/pdf'].includes(type);
  async function addTicketFiles(input) {const files=[...input.files],all=[...state.ticketFiles,...files],guard=epoch;input.value='';if(all.length>3||all.some(f=>!allowedFileType(f.type)||f.size>1.5*1024*1024))return toast(S.tickets.fileLimit,true);try{const read=await Promise.all(files.map(readFile));if(epoch!==guard||(state.route!=='ticket-new'&&state.modal?.type!=='ticket-form'))return;state.ticketFiles.push(...read);renderTicketFiles();saveTicketDraft();}catch{toast(S.common.fileError,true);}}
  function submitTicket(form) {
    if(!currentUser()||state.sendingTicket)return;
    clearError(form);
    const fields=collectTicketForm(form);
    if(fields.isBot) {
      toast(fmt(S.tickets.sent,{code:'HR-0499'}));
      go('tickets');
      return;
    }if(!validText(fields.title,3,160)||!validText(fields.body,8,4000))return formError(form,S.common.required);
    if(state.ticketFiles.length>3||state.ticketFiles.some(f=>!allowedFileType(f.type)||f.size>1.5*1024*1024))return formError(form,S.tickets.fileLimit);
    const sender=state.userId,guard=epoch,files=clone(state.ticketFiles);state.sendingTicket=true;showLoadLine(1000);
    later(()=>{if(guard!==epoch||!currentUser())return;state.sendingTicket=false;
      const isAnon=fields.anonymous;
      const anonRec=isAnon?(fields.anonymousRecipient==='HR_MANAGER'?'HR_MANAGER':'HR_POOL'):null;
      const initialAssignee = isAnon ? 'ILD-003' : null;
      const t={...fields,id:uid('T'),code:ticketCode(),title:fields.title.trim(),body:fields.body.trim(),creator:isAnon?null:sender,anonymous:isAnon,anonymousRecipient:anonRec,primaryDept:'HR',supportingDepts:[],received:false,receivedAt:null,receivedBy:null,deptReceived:false,deptReceivedAt:null,deptReceivedBy:null,created:ENV.businessDate,status:'new',assignee:initialAssignee,pauses:[],csat:null,csatComment:'',lockedAt:null,pendingClosure:false,closureRequestedAt:null,autoClosed:false,attachments:files,messages:[],internalNotes:[],history:[{date:ENV.businessDate,event:'eventCreated',actor:isAnon?null:sender}]};
      db.tickets.push(t);
      if (isAnon) notify('ILD-003', fmt(S.notifications.ticket, { code: t.code }), 'tickets', t.id, 'ticket');
      else ['ILD-002', 'ILD-003'].forEach(hid => notify(hid, fmt(S.notifications.ticket, { code: t.code }), 'tickets', t.id, 'ticket'));
      clearTicketDraft();persist();renderSidebar();
      state.justCreatedTicket=t.id;
      state.ticketToken=isAnon?t.code:null;
      state.ticketDetailTab='public';
      state.deptCoordOpen=false;
      playSound();
      toast(fmt(S.tickets.sent,{code:t.code}));
      go('ticket', t.id);
    },1000);
  }
  function openLookup() { go('ticket-lookup'); }
  function lookupTicket(code,form=null) {const normalized=String(code).trim().toUpperCase();const t=/^HR-\d{4}$/.test(normalized)?db?.tickets.find(t=>t.code===normalized):null;if(!t||!canReadTicket(t,currentUser(),normalized)){if(form)formError(form,S.tickets.invalidCode);else toast(S.tickets.invalidCode,true);return false;}openTicket(t.id,normalized);return true;}
  function ticketMessageMarkup(m,t) {const own=(m.sender===state.userId)||(m.sender===null&&isTicketSender(t));return `<div class="message ${own?'own':''}"><div class="message-head"><strong>${esc(m.sender?personName(m.sender):S.tickets.anonymousSender)}</strong><span class="muted">${dateLabel(m.date)}</span></div><p>${esc(tx(m.text))}</p></div>`;}
  function openTicket(id,token=null) { if(token) state.ticketToken=token; go("ticket", id); }
  function refreshTicket(t,message='') {const token=state.ticketToken;persist();renderSidebar();renderPage(true);openTicket(t.id,token);if(message)toast(message);}
  function transitionTicket(id,status) {const t=db.tickets.find(t=>t.id===id),u=currentUser();const transitions={new:['progress','assigned'],assigned:['progress'],progress:['waiting'],waiting:['progress']};if(!canMutateTicket(t,u,'status')||!transitions[t.status]?.includes(status)||t.pendingClosure)return toast(S.common.denied,true);let event='eventStarted';if(status==='waiting'){t.pauses.push({from:ENV.businessDate,to:null});event='eventPaused';}else if(t.status==='waiting'){t.pauses.filter(p=>!p.to).forEach(p=>p.to=ENV.businessDate);event='eventResumed';}t.status=status;t.history.push({date:ENV.businessDate,event,actor:u.id});refreshTicket(t,S.tickets.changed);}
  function assignTicket(id) {const t=db.tickets.find(t=>t.id===id),assignee=$('#assign-person')?.value;if(!canMutateTicket(t,currentUser(),'assign')||!canAssignTicket(t,assignee))return toast(S.common.denied,true);t.assignee=assignee;if(t.status==='new')t.status='assigned';t.history.push({date:ENV.businessDate,event:'eventAssigned',actor:state.userId});refreshTicket(t,S.tickets.reassigned);}
  function updateTicketPriority(id, priority) {
    const t = db?.tickets.find(x => x.id === id);
    const u = currentUser();
    if (!t || (t.ticketType || 'request') !== 'request' || !canMutateTicket(t, u, 'priority') || !['normal', 'high'].includes(priority)) return toast(S.common.denied, true);
    if (t.priority === priority) return;
    t.priority = priority;
    t.history = t.history || [];
    t.history.push({ date: ENV.businessDate, event: 'eventPriority', actor: u.id, note: `Cập nhật mức ưu tiên: ${S.tickets.priorities[priority]}` });
    refreshTicket(t, S.tickets.priorityChanged);
  }
  function submitInternalNote(form) {
    const t = db?.tickets.find(x => x.id === form.dataset.id);
    const u = currentUser();
    const text = String(new FormData(form).get('note') || '').trim();
    if (!canAddInternalNote(t, u)) return toast(S.common.denied, true);
    if (!validText(text, 1, 4000)) return formError(form, S.common.required);
    t.internalNotes = t.internalNotes || [];
    t.internalNotes.push({ id: uid('IN'), author: u.id, text, date: ENV.businessDate });
    state.ticketDetailTab = 'internal';
    persist();
    renderPage(true);
    toast(S.tickets.internalNoteAdded);
  }
  function submitReply(form) {const t=db.tickets.find(t=>t.id===form.dataset.id),u=currentUser(),text=String(new FormData(form).get('message')||'').trim();if(!canMutateTicket(t,u,'reply',state.ticketToken))return toast(S.common.denied,true);if(!validText(text,1,4000))return formError(form,S.common.required);const sender=isTicketSender(t,u,state.ticketToken);t.messages.push({id:uid('M'),sender:t.anonymous&&sender?null:u.id,text,date:ENV.businessDate});notify(sender?t.assignee:t.creator,fmt(S.notifications.reply,{code:t.code}),'tickets',t.id,'ticket');refreshTicket(t,S.tickets.replied);playSound();}
  function requestClose(id) {const t=db.tickets.find(t=>t.id===id);if(!canMutateTicket(t,currentUser(),'close')||t.pendingClosure)return toast(S.common.denied,true);if(t.status==='waiting')t.pauses.filter(p=>!p.to).forEach(p=>p.to=ENV.businessDate);t.status='progress';t.pendingClosure=true;t.closureRequestedAt=ENV.businessDate;t.autoClosed=false;const cw=ticketClosureWindow(t);t.history.push({date:ENV.businessDate,event:'eventClosure',actor:state.userId});notify(t.creator,fmt(S.notifications.closure,{code:t.code})+(cw?` (${tr('Hạn', 'Due')}: ${dateLabel(cw.deadline)})`:''),'tickets',t.id,'closure');refreshTicket(t,S.tickets.closureRequested);}
  function completeWithRating(t,u,rating,token=null,comment='') {if(!Number.isInteger(rating)||rating<1||rating>5||!canMutateTicket(t,u,'rate',token))return false;t.csat=rating;t.csatComment=String(comment||'').trim().slice(0,500);t.status='done';t.pendingClosure=false;t.autoClosed=false;t.lockedAt=ENV.businessDate;t.pauses.filter(p=>!p.to).forEach(p=>p.to=ENV.businessDate);t.history.push({date:ENV.businessDate,event:'eventClosed',actor:t.anonymous?null:u.id});return true;}
  function submitRating(form) {const fd=new FormData(form),t=db.tickets.find(t=>t.id===form.dataset.id),rating=Number(fd.get('rating')),comment=String(fd.get('comment')||'').trim();if(!completeWithRating(t,currentUser(),rating,state.ticketToken,comment))return formError(form,S.tickets.selectStar);refreshTicket(t,S.tickets.rated);playSound('ting');}
  function downloadTicketAttachment(id,index) {const t=db.tickets.find(t=>t.id===id);if(!canReadTicket(t,currentUser(),state.ticketToken))return toast(S.common.denied,true);const f=t.attachments[Number(index)];if(!f||!allowedFileType(f.type)||!f.data?.startsWith('data:'))return toast(S.common.unavailable,true);downloadDataFile(f);}
  function downloadDataFile(f) {try{const raw=atob(f.data.split(',')[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));downloadBlob(new Blob([bytes],{type:f.type}),f.name);}catch{toast(S.common.fileError,true);}}
  function reportMetrics(data=db,u=currentUser()) {const ts=visibleTickets(u,data),closed=ts.filter(t=>t.status==='done'),rated=closed.filter(t=>t.csat),ontime=closed.filter(t=>{const s=ticketSla(t);return s.remaining>=0&&s.hard>=0;}).length;return {tickets:ts,closed,percent:closed.length?Math.round(ontime/closed.length*100):null,average:rated.length?(rated.reduce((n,t)=>n+t.csat,0)/rated.length).toFixed(1):null,responses:rated.length,pending:ts.filter(t=>t.pendingClosure).length};}
  function reportMarkup() {
    const m=reportMetrics();
    return `<div class="stats sla-report-stats"><div class="stat"><div class="value num">${m.percent===null?S.common.none:m.percent+'%'}</div><small>${S.tickets.inTime}</small></div>
      <div class="stat"><div class="value num">${m.average||S.common.none}${m.average?`<span class="small muted">${fmt(S.files.score,{n:''})}</span>`:''}</div><small>${S.tickets.csat}</small><p class="caption muted">${fmt(S.tickets.responses,{n:m.responses})}</p></div>
      <div class="stat"><div class="value num">${m.pending}</div><small>${S.tickets.waitingRating}</small></div></div>
      <p class="caption muted mb12">${tr('Hạn đóng phiếu tự động: 3 ngày kể từ khi HR đề nghị đánh giá CSAT.', 'Auto-closure deadline: 3 days after HR requests CSAT rating.')}</p>
      <div class="table-wrap"><table class="senior-table"><thead><tr><th>${S.common.status}</th><th class="is-num">${S.tickets.normal}</th><th class="is-num">${S.tickets.secure}</th><th class="is-num">${S.tickets.total}</th></tr></thead><tbody>${Object.entries(S.tickets.states).map(([key])=>{const list=m.tickets.filter(t=>t.status===key);return `<tr><td data-label="${S.common.status}">${statusBadge({status:key})}</td><td data-label="${S.tickets.normal}" class="is-num num">${list.filter(t=>!t.anonymous).length}</td><td data-label="${S.tickets.secure}" class="is-num num">${list.filter(t=>t.anonymous).length}</td><td data-label="${S.tickets.total}" class="is-num num font-semibold">${list.length}</td></tr>`;}).join('')}</tbody></table></div>`;
  }
  function openReport() {
    if (!confidential(currentUser())) return toast(S.common.denied, true);
    go('sla-report');
  }
  function exportSla() {
    if(!confidential(currentUser()))return toast(S.common.denied,true);const m=reportMetrics(),rows=[[tr('# iLD Coffee Vietnam - Bao cao SLA & CSAT', '# iLD Coffee Vietnam - SLA & CSAT Report')],[S.tickets.reportTitle,dateLabel(ENV.businessDate)],[S.tickets.inTime,m.percent===null?S.common.none:m.percent+'%'],[S.tickets.csat,m.average||S.common.none],[S.tickets.csatLabel,m.responses],[S.tickets.waitingRating,m.pending],[],[S.tickets.code,S.tickets.title,S.tickets.ticketType,S.tickets.serviceType,S.tickets.priority,S.tickets.creator,S.tickets.handler,S.common.status,S.tickets.secure,S.tickets.sla,S.tickets.csatLabel]];
    sortTickets(m.tickets).forEach(t=>rows.push([t.code,tx(t.title),S.tickets.ticketTypes[t.ticketType||'request'],serviceTypeLabel(t),(t.ticketType||'request')==='request'?S.tickets.priorities[t.priority||'normal']:tr('Không áp dụng', 'N/A'),t.anonymous?S.common.anonymous:personName(t.creator),personName(t.assignee),S.tickets.states[t.status],t.anonymous?S.common.yes:S.common.no,ticketSla(t).remaining,t.csat||(t.autoClosed?S.tickets.closureAutoBadge:'')]));
    rows.push([],[S.common.status,S.tickets.normal,S.tickets.secure,S.tickets.total]);Object.entries(S.tickets.states).forEach(([k,v])=>{const list=m.tickets.filter(t=>t.status===k);rows.push([v,list.filter(t=>!t.anonymous).length,list.filter(t=>t.anonymous).length,list.length]);});
    downloadCsvRows(S.tickets.csvFile, rows);
    toast(S.tickets.exported);
  }
  function exportAllTickets() {
    const u = currentUser();
    if (!u || !hrStaff(u)) return toast(S.common.denied, true);
    const list = sortTickets(visibleTickets(u, db), state.ticketSort || 'sla', u);
    const showPrio = canViewPriority(u);
    const rows = [
      [S.tickets.code, S.tickets.title, S.tickets.ticketType, S.tickets.serviceType, tr('Đơn vị chủ trì', 'Lead Dept'), tr('Phối hợp', 'Supporting'), ...(showPrio ? [S.tickets.priority] : []), S.tickets.creator, S.tickets.handler, S.common.status, S.tickets.secure, S.tickets.sla, S.tickets.created, S.tickets.csatLabel]
    ];
    list.forEach(t => {
      const sla = ticketSla(t);
      const prio = (t.ticketType || 'request') === 'request' ? (S.tickets.priorities[t.priority || 'normal'] || tr('Thường', 'Normal')) : tr('Không áp dụng', 'N/A');
      const sup = (t.supportingDepts || []).map(d => S.tickets.depts[d] || d).join('; ');
      rows.push([
        t.code,
        tx(t.title),
        S.tickets.ticketTypes[t.ticketType || 'request'] || '',
        serviceTypeLabel(t),
        S.tickets.depts[t.primaryDept || 'HR'] || t.primaryDept || 'HR',
        sup,
        ...(showPrio ? [prio] : []),
        t.anonymous ? S.common.anonymous : personName(t.creator),
        personName(t.assignee),
        S.tickets.states[t.status] || t.status,
        t.anonymous ? S.common.yes : S.common.no,
        t.status === 'done' ? S.tickets.completed : (sla.overdue ? tr(`Quá ${Math.abs(sla.remaining)} ngày`, `${Math.abs(sla.remaining)}d overdue`) : tr(`Còn ${sla.remaining} ngày`, `${sla.remaining}d left`)),
        t.created || '',
        t.csat || (t.autoClosed ? S.tickets.closureAutoBadge : '')
      ]);
    });
    downloadCsvRows(S.tickets.allCsvFile, rows);
    toast(S.tickets.allExported);
  }
  function renderHR() {
    const u = currentUser();
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      const segHtml = `
        <div class="m-seg-wrap" role="tablist" aria-label="${esc(tr('Phiếu và dịch vụ Nhân sự', 'Tickets & HR Services'))}">
          <button type="button" class="m-seg-btn" data-action="navigate" data-route="tickets">${esc(usesTicketQueue(u) ? tr('Danh sách phiếu', 'Ticket Queue') : S.tickets.my)}</button>
          <button type="button" class="m-seg-btn is-active" data-action="navigate" data-route="hr" aria-current="page">${tr('Dịch vụ Nhân sự', 'HR Services')}</button>
        </div>
      `;
      const topActions = `
        ${confidential(u) ? `<button type="button" class="m-icon-btn" data-action="sla-report" aria-label="${esc(S.tickets.report)}">${icon('chart', 'sm')}</button>` : ''}
        <button type="button" class="m-icon-btn" data-action="lookup-ticket" aria-label="${esc(tr('Tra cứu mã phiếu', 'Lookup ticket code'))}">${icon('qr', 'sm')}</button>
      `;
      const renderServiceRows = (items) => items.map(s => mFlatRow({
        iconLeft: s.icon,
        title: s.title,
        badgeHtml: s.anonymous ? `<span class="badge st-violet">${icon('lock', 'xs')}${esc(S.common.anonymous)}</span>` : '',
        action: 'new-service-ticket',
        extraAttr: `data-ticket-type="${esc(s.ticketType || 'request')}" data-service="${esc(s.key)}" data-anonymous="${s.anonymous ? 'true' : 'false'}"`
      })).join('');
      return `
        <div class="m-has-fab">
          ${mTopbar({ title: tr('Nhân sự', 'HR'), actionsHtml: topActions, subRowHtml: segHtml })}
          <div class="m-section-head"><h3>${tr('Yêu cầu hỗ trợ', 'Support Requests')}</h3></div>
          <div class="m-flat-list">${renderServiceRows(S.hr.services || [])}</div>
          <div class="m-section-gap"></div>
          <div class="m-section-head"><h3>${tr('Khiếu nại &amp; Báo cáo', 'Complaints &amp; Reports')}</h3></div>
          <div class="m-flat-list">${renderServiceRows(S.hr.channels || [])}</div>
          <div class="m-pad"><div class="notice row gap12">${icon('alert', 'sm')}<span>${tr('Khẩn cấp tại xưởng báo ngay quản lý hoặc HSE.', 'For urgent plant incidents, notify your manager or HSE immediately.')}</span></div></div>
          ${mFab({ label: S.tickets.create, iconName: 'plus', action: 'new-ticket' })}
        </div>
      `;
    }
    const renderCards = (items) => items.map(s => `
      <button type="button" class="hr-service-card ${s.sensitive ? 'is-sensitive' : ''}" data-action="new-service-ticket" data-ticket-type="${s.ticketType || 'request'}" data-service="${s.key}" data-anonymous="${s.anonymous ? 'true' : 'false'}">
        <div class="hr-service-top">
          <span class="hr-service-icon">${icon(s.icon, 'lg')}</span>
          ${s.anonymous ? `<span class="badge st-violet">${icon('lock', 'xs')}${S.common.anonymous}</span>` : ''}
        </div>
        <h3>${esc(s.title)}</h3>
      </button>
    `).join('');
    return `
      <div class="tickets-page-container ticket-services-page">
        ${ticketHeader(u, 'hr')}
        <div class="hr-section-label">${tr('Yêu cầu hỗ trợ', 'Support Requests')}</div>
        <div class="hr-service-grid">${renderCards(S.hr.services || [])}</div>
        <div class="hr-section-label mt24">${tr('Khiếu nại &amp; Báo cáo', 'Complaints &amp; Reports')}</div>
        <div class="hr-service-grid">${renderCards(S.hr.channels || [])}</div>
        <div class="notice mt20 row gap12">${icon('alert')}<span>${tr('Khẩn cấp tại xưởng báo ngay quản lý hoặc HSE.', 'For urgent plant incidents, notify your manager or HSE immediately.')}</span></div>
      </div>
    `;
  }

function claimTicket(id) {
    const t = db?.tickets.find(x => x.id === id);
    const u = currentUser();
    if (!t || !u || !canAssignTicket(t, u.id)) return toast(S.common.denied, true);
    t.assignee = u.id;
    if (t.status === 'new') t.status = 'assigned';
    t.history = t.history || [];
    t.history.push({ date: ENV.businessDate, event: 'eventAssigned', actor: u.id, note: `${u.name} tự nhận thụ lý phiếu.` });
    persist();
    renderPage(true);
    toast(tr(`Đã nhận xử lý phiếu ${t.code}`, `Claimed ticket ${t.code}`));
  }

  function openApplicationForm(jobIndex,type) {
    const u=currentUser(),job=S.jobs[jobIndex];
    if(!u||!job||!['internal','external'].includes(type))return;
    if(isJobExpired(job))return toast(S.recruitment.expiredBlocked,true);
    state.formContext={jobIndex,type};
    go('application-new');
  }

  function openAssignDept(ticketId) {
    const t = db?.tickets.find(x => x.id === ticketId);
    const u = currentUser();
    if (!t || !canProcessTicket(t, u)) return toast(S.common.denied, true);
    state.deptCoordOpen = true;
    renderPage(true);
  }

  function submitAssignDept(form, ticketId) {
    const t = db?.tickets.find(x => x.id === ticketId);
    const u = currentUser();
    if (!t || !canProcessTicket(t, u)) return toast(S.common.denied, true);
    const fd = new FormData(form);
    const primaryDept = fd.get('primaryDept') || 'HR';
    const supportingDepts = fd.getAll('supportingDepts').filter(d => d !== primaryDept);
    const note = String(fd.get('deptNote') || '').trim();

    const prevPrimary = t.primaryDept || 'HR';
    t.primaryDept = primaryDept;
    t.supportingDepts = supportingDepts;
    if (primaryDept === 'HR') {
      t.deptReceived = !!t.received;
      t.deptReceivedAt = t.received ? t.receivedAt : null;
      t.deptReceivedBy = t.received ? t.receivedBy : null;
    } else if (prevPrimary !== primaryDept) {
      t.deptReceived = false;
      t.deptReceivedAt = null;
      t.deptReceivedBy = null;
    }
    if (t.status === 'new') t.status = 'assigned';
    t.history = t.history || [];
    t.history.push({
      date: ENV.businessDate,
      event: 'eventDeptAssigned',
      actor: u.id,
      note: `Điều phối: Chủ trì [${S.tickets.depts[primaryDept]}], Phối hợp [${supportingDepts.map(d => S.tickets.depts[d] || d).join(', ') || 'Không'}]`
    });
    if (note) {
      t.internalNotes = t.internalNotes || [];
      t.internalNotes.push({
        id: uid('IN'),
        author: u.id,
        text: `[Điều phối: ${S.tickets.depts[primaryDept]}] ${note}`,
        date: ENV.businessDate
      });
    }
    state.deptCoordOpen = false;
    persist();
    toast(S.tickets.deptCoordSaved);
    renderPage(true);
  }
