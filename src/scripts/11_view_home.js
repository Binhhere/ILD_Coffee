function recruitmentDistributionMarkup(applications) {
  const counts = RECRUIT_STATUSES.map(status => ({
    ...status,
    count: applications.filter(application => getRecruitStatus(application).id === status.id).length
  }));
  const total = applications.length;
  let angle = 0;
  const slices = counts.filter(status => status.count > 0).map(status => {
    const start = angle;
    const sweep = status.count / total * 360;
    angle += sweep;
    const end = angle;
    const title = `${esc(status.label)} · ${status.count} ${tr('hồ sơ', 'apps')}`;
    const color = `var(--chart-rec-${status.id}, var(--st-${status.hue}-fg, var(--primary)))`;
    if (sweep >= 359.999) return `<circle class="recruitment-pie-slice" cx="100" cy="100" r="98" fill="${color}" tabindex="0" role="img" aria-label="${title}" data-status="${esc(status.label)}" data-tooltip="${title}"><title>${title}</title></circle>`;
    const toPoint = degrees => {
      const radians = (degrees - 90) * Math.PI / 180;
      return [100 + 98 * Math.cos(radians), 100 + 98 * Math.sin(radians)];
    };
    const [x1, y1] = toPoint(start);
    const [x2, y2] = toPoint(end);
    const largeArc = sweep > 180 ? 1 : 0;
    const path = `M 100 100 L ${x1.toFixed(3)} ${y1.toFixed(3)} A 98 98 0 ${largeArc} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z`;
    return `<path class="recruitment-pie-slice" d="${path}" fill="${color}" stroke="var(--surface)" stroke-width="1.5" stroke-linejoin="round" tabindex="0" role="img" aria-label="${title}" data-status="${esc(status.label)}" data-tooltip="${title}"><title>${title}</title></path>`;
  });
  const pieSlices = slices.length ? slices.join('') : '<circle class="recruitment-pie-empty" cx="100" cy="100" r="98" />';
  return `<div class="recruitment-distribution">
      <div class="recruitment-pie-wrap">
        <svg class="recruitment-pie" viewBox="0 0 200 200" role="group" aria-label="${esc(tr('Biểu đồ hồ sơ tuyển dụng theo trạng thái', 'Recruitment pipeline status chart'))}">${pieSlices}</svg>
        <div class="recruitment-pie-tooltip" role="status" aria-live="polite" hidden></div>
      </div>
      <ul class="recruitment-status-legend" aria-label="${esc(tr('Số hồ sơ theo trạng thái', 'Applications by status'))}">
        <li class="recruitment-status-total"><span>${tr('Tổng hồ sơ', 'Total applications')}</span><strong class="num">${total}</strong></li>
        ${counts.map(status => `<li class="recruitment-status-item ${status.count ? '' : 'is-empty'}">
          <span class="recruitment-status-dot" style="--status-color:var(--chart-rec-${status.id}, var(--st-${status.hue}-fg, var(--primary)))" aria-hidden="true"></span>
          <span class="recruitment-status-label">${esc(status.label)}</span>
          <strong class="num">${status.count}</strong>
        </li>`).join('')}
      </ul>
  </div>`;
}

function showRecruitmentPieTooltip(slice, clientX, clientY) {
  const wrap = slice?.closest('.recruitment-pie-wrap');
  const tooltip = wrap?.querySelector('.recruitment-pie-tooltip');
  if (!wrap || !tooltip) return;
  tooltip.textContent = slice.dataset.tooltip || slice.getAttribute('aria-label') || '';
  tooltip.hidden = false;
  const bounds = wrap.getBoundingClientRect();
  const left = Math.max(4, Math.min(clientX - bounds.left + 8, bounds.width - tooltip.offsetWidth - 4));
  const top = Math.max(4, Math.min(clientY - bounds.top + 8, bounds.height - tooltip.offsetHeight - 4));
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function hideRecruitmentPieTooltip(wrap) {
  const tooltip = wrap?.querySelector('.recruitment-pie-tooltip');
  if (!tooltip) return;
  tooltip.hidden = true;
  tooltip.textContent = '';
}

document.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch') return;
  const slice = event.target?.closest?.('.recruitment-pie-slice');
  if (slice) showRecruitmentPieTooltip(slice, event.clientX, event.clientY);
});
document.addEventListener('pointerout', event => {
  const slice = event.target?.closest?.('.recruitment-pie-slice');
  if (!slice) return;
  const wrap = slice.closest('.recruitment-pie-wrap');
  const nextSlice = event.relatedTarget?.closest?.('.recruitment-pie-slice');
  if (nextSlice) showRecruitmentPieTooltip(nextSlice, event.clientX, event.clientY);
  else if (!document.activeElement?.matches?.('.recruitment-pie-slice')) hideRecruitmentPieTooltip(wrap);
});
document.addEventListener('focusin', event => {
  const slice = event.target?.closest?.('.recruitment-pie-slice');
  if (!slice) return;
  const bounds = slice.closest('.recruitment-pie-wrap').getBoundingClientRect();
  showRecruitmentPieTooltip(slice, bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
});
document.addEventListener('focusout', event => {
  const slice = event.target?.closest?.('.recruitment-pie-slice');
  if (!slice) return;
  const wrap = slice.closest('.recruitment-pie-wrap');
  if (!wrap?.contains(event.relatedTarget)) hideRecruitmentPieTooltip(wrap);
});

// === DASHBOARD HOME VIEW & ROLE CONFIGURATIONS ===
const DASHBOARD_CONFIGS = {
    EMPLOYEE_FACTORY: {
      widgets: ['wEmergencyBanner', 'wMyTickets', 'wShortcuts', 'wNewsMini', 'wBirthdayToday', 'wMyCards']
    },
    ENGINEER: {
      widgets: ['wCremaQuick', 'wSafetyNews', 'wExpiringDocs', 'wMyTickets', 'wBirthdayToday']
    },
    HR_HANDLER: {
      widgets: ['wPriorityQueue', 'wProbationVerify', 'wRecruitFunnel', 'wCremaFaq']
    },
    HR_MANAGER: {
      widgets: ['wKpiManager', 'wConfidentialMini', 'wApprovals', 'wSlaChartMini', 'wRecruitFunnel']
    },
    GENERAL_DIRECTOR: {
      widgets: ['wKpiDirector', 'wEmergencySign', 'wConfidentialSummary', 'wRecruitPositions', 'wDeptCardsMini']
    },
    DEPT_MANAGER: {
      widgets: ['wApprovalsDept', 'wDeptRecognition', 'wNewsMini', 'wMyReferrals', 'wMyTickets']
    },
    DIGITAL_ADMIN: {
      widgets: ['wNewsPipeline', 'wNewsReadRate', 'wExpiringNews', 'wNewsReactions', 'wComposeShortcut']
    },
    SUPER_ADMIN: {
      widgets: ['wSystemAccounts', 'wPasswordResetReq', 'wAdminActions']
    }
  };

function renderHome() {
    const u = currentUser();
    if (!u) return '';
    const role = u.role || 'EMPLOYEE_FACTORY';
    const cfg = DASHBOARD_CONFIGS[role] || DASHBOARD_CONFIGS.EMPLOYEE_FACTORY;

    const widgetRenderers = {
      wEmergencyBanner: () => {
        const emerg = (db.news || []).filter(n => n.emergency && n.status === 'published');
        if (!emerg.length) return '';
        return emerg.map(n => `
          <div class="dashboard-widget g-span-12 emergency-banner" style="background:var(--st-red-bg);border:1px solid var(--st-red-bd);grid-column:1/-1;border-radius:var(--r-panel);padding:12px 16px;">
            <div class="between items-center wrap gap12">
              <div class="row gap12 items-center" style="color:var(--st-red-fg);min-width:0;flex:1 1 auto;">
                <span style="display:flex;align-items:center;color:var(--st-red-fg);flex-shrink:0;">${icon('alert','sm')}</span>
                <span class="badge danger" style="flex-shrink:0;font-weight:700">${tr('KHẨN CẤP', 'URGENT')}</span>
                <strong style="color:var(--st-red-fg);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tx(n.title))}</strong>
              </div>
              <button type="button" class="btn danger" style="min-height:36px;padding:6px 14px;font-size:13px;flex-shrink:0" data-action="open-news" data-id="${n.id}">${S.common.view}</button>
            </div>
          </div>
        `).join('');
      },
      wPlantPulseBanner: () => {
        const roleTitle = generalRoleTitle(u);
        const deptName = tr('Nhà máy iLD Coffee', 'iLD Coffee Plant');

        return `
          <div class="dashboard-widget g-span-12 plant-pulse-banner">
            <div class="plant-pulse-inner">
              <!-- Cột trái: Định danh & Đơn vị công tác chuẩn doanh nghiệp -->
              <div class="plant-pulse-left">
                <div class="row gap12 items-center">
                  <div class="plant-avatar-wrap">
                    ${avatar(u.id, 'lg')}
                    <span class="plant-live-status" title="${esc(tr('Hệ thống vận hành trực tuyến', 'System online'))}"></span>
                  </div>
                  <div style="flex:1;min-width:0">
                    <div class="plant-greeting-row">
                      <span class="badge st-green" style="font-size:11px;font-weight:700">${tr('🟢 SCADA Trực tuyến', '🟢 SCADA Online')}</span>
                      <span class="crumb-separator" style="opacity:.4">·</span>
                      <span class="caption muted" style="font-weight:600">${shortDate(ENV.businessDate)}</span>
                    </div>
                    <h2 class="plant-user-name">${esc(tx(u.name))} <span class="plant-user-badge">${esc(roleTitle)}</span></h2>
                    <p class="plant-user-sub">${esc(deptName)} <span class="plant-dept-dot">·</span> <strong>${tr('KCN Quốc tế Protrade, An Tây, Bến Cát', 'Protrade International IP, An Tay, Ben Cat')}</strong></p>
                  </div>
                </div>
              </div>

              <!-- Cột phải: Thông số vi mô nhà máy cà phê & Kỷ lục An toàn (Điều hướng sang trang chuyên sâu) -->
              <div class="plant-pulse-right">
                <div class="telemetry-chip-group">
                  <div class="telemetry-chip chip-lti clickable-telemetry" data-action="navigate" data-route="plant-telemetry" title="${esc(tr('Xem chi tiết: Kỷ lục an toàn không tai nạn lao động theo chuẩn ISO 45001', 'Details: Zero Lost-Time Injury record per ISO 45001'))}" role="button" tabindex="0">
                    <span class="telemetry-pulse-dot"></span>
                    <div class="telemetry-info">
                      <span class="telemetry-val">842 <small>${tr('ngày', 'days')}</small></span>
                      <span class="telemetry-lbl">${tr('Kỷ lục Zero LTI ↗', 'Zero LTI Record ↗')}</span>
                    </div>
                  </div>

                  <div class="telemetry-chip clickable-telemetry" data-action="navigate" data-route="plant-telemetry" title="${esc(tr('Xem chi tiết: Áp suất buồng sấy thăng hoa chân không', 'Details: Freeze-drying vacuum chamber pressure'))}" role="button" tabindex="0">
                    <span class="telemetry-icon-box">${icon('snow', 'xs')}</span>
                    <div class="telemetry-info">
                      <span class="telemetry-val">0,5 <small>mbar</small></span>
                      <span class="telemetry-lbl">${tr('Sấy thăng hoa ↗', 'Freeze-Drying ↗')}</span>
                    </div>
                  </div>

                  <div class="telemetry-chip clickable-telemetry" data-action="navigate" data-route="plant-telemetry" title="${esc(tr('Xem chi tiết: Độ ẩm kho nguyên liệu hạt cà phê xanh chuẩn LDC/Instanta', 'Details: Green bean warehouse moisture per LDC/Instanta standard'))}" role="button" tabindex="0">
                    <span class="telemetry-icon-box">${icon('bean', 'xs')}</span>
                    <div class="telemetry-info">
                      <span class="telemetry-val">11,8%</span>
                      <span class="telemetry-lbl">${tr('Kho hạt xanh ↗', 'Green Bean Silo ↗')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      },
      wSafety: () => '',
      wShortcuts: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('tools','sm')} ${tr('Thao tác nhanh', 'Quick Actions')}</h3>
            <span class="badge neutral" style="font-size:10.5px">${tr('Kỹ sư & Nhân sự', 'Engineers & HR')}</span>
          </div>
          <div class="dashboard-widget-body" style="padding:12px 14px">
            <div class="shortcuts-grid">
              <button type="button" class="shortcut-grid-tile" data-action="new-ticket">
                <div class="shortcut-icon-box tile-dark">
                  ${icon('plus','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">${tr('Gửi yêu cầu HR', 'Submit HR Case')}</div>
                  <div class="shortcut-hint">${tr('Lương, công, bảo hiểm', 'Payroll, attendance, insurance')}</div>
                </div>
              </button>

              <button type="button" class="shortcut-grid-tile" data-action="navigate" data-route="chatbot">
                <div class="shortcut-icon-box tile-amber">
                  ${icon('bean','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">Crema AI 24/7</div>
                  <div class="shortcut-hint">HSE, PPE, LOTO</div>
                </div>
              </button>

              <button type="button" class="shortcut-grid-tile" data-action="new-card">
                <div class="shortcut-icon-box tile-green">
                  ${icon('heartHand','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">${tr('Gửi thiệp tri ân', 'Send Appreciation')}</div>
                  <div class="shortcut-hint">${tr('Tặng hạt tổ chuyền', 'Add beans to team jar')}</div>
                </div>
              </button>

              <button type="button" class="shortcut-grid-tile" data-action="navigate" data-route="birthday">
                <div class="shortcut-icon-box tile-pink">
                  ${icon('cake','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">${tr('Lịch & Sinh nhật', 'Birthday Calendar')}</div>
                  <div class="shortcut-hint">${tr('Kỷ niệm & thiệp ẩn', 'Wishes & secret cards')}</div>
                </div>
              </button>

              <button type="button" class="shortcut-grid-tile" data-action="navigate" data-route="ticket-lookup">
                <div class="shortcut-icon-box tile-blue">
                  ${icon('search','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">${tr('Tra cứu #TKT', 'Track Case ID')}</div>
                  <div class="shortcut-hint">${tr('Theo dõi tiến độ ẩn danh', 'Anonymous reference tracking')}</div>
                </div>
              </button>

              <button type="button" class="shortcut-grid-tile" data-action="navigate" data-route="plant-telemetry">
                <div class="shortcut-icon-box tile-teal">
                  ${icon('shield','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">${tr('Giám sát Phân xưởng', 'Workshop Telemetry')}</div>
                  <div class="shortcut-hint">${tr('Thông số & ISO 45001', 'Live metrics & ISO 45001')}</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      `,
      wMyTickets: (cls = '', isHighlight = false) => {
        const mine = visibleTickets(u).filter(t => t.creator === u.id);
        const headerH3Style = isHighlight ? 'style="font-size:14px;font-weight:700"' : '';
        const bodyStyle = isHighlight ? 'style="padding:12px 14px"' : '';
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3 ${headerH3Style}>${icon('ticket','sm')} ${tr('Phiếu sự vụ của tôi', 'My Cases')} (${mine.length})</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="tickets">${S.common.viewAll}</button>
            </div>
            <div class="dashboard-widget-body stack gap8" ${bodyStyle}>
              ${mine.length ? mine.slice(0, 3).map(t => {
                const s = ticketSla(t);
                const rem = Math.min(s.remaining, s.hard);
                const isLate = s.overdue;
                const isSoon = s.soon;
                const isWaiting = t.status === 'waiting';
                const slaText = isWaiting ? tr('Đang đóng băng', 'SLA paused') : isLate ? tr(`Trễ ${Math.abs(rem)}d`, `${Math.abs(rem)}d late`) : rem === 0 ? tr('Hôm nay', 'Due today') : tr(`${rem}d còn`, `${rem}d left`);
                const progressPct = Math.max(10, Math.min(100, Math.round(((7 - Math.max(0, s.remaining)) / 7) * 100)));
                const barColor = isLate ? 'var(--danger)' : isWaiting ? 'var(--st-blue-fg)' : isSoon ? '#F59E0B' : '#10B981';

                return `
                  <div class="p-2 ticket-row-hover" style="border:1px solid var(--line);border-radius:8px;background:var(--soft);cursor:pointer;padding:10px 12px" data-action="open-ticket" data-id="${t.id}">
                    <div class="between items-center wrap gap8">
                      <div class="row gap8 items-center" style="min-width:0;flex:1 1 auto;margin-right:12px">
                        <span class="badge neutral t-code" style="flex-shrink:0">${esc(t.code || ('#TKT-' + t.id))}</span>
                        <strong class="t-label fw-semibold" style="color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tx(t.title))}</strong>
                        ${t.anonymous ? `<span class="badge st-red t-micro" style="padding:1px 5px;flex-shrink:0">${icon('lock','xs')} ${S.common.anonymous}</span>` : ''}
                      </div>
                      <div class="row gap8 items-center" style="flex-shrink:0">
                        <span class="badge ${isLate ? 'st-red' : isWaiting ? 'st-blue' : isSoon ? 'st-amber' : 'neutral'} t-micro fw-semibold">
                          ${isWaiting ? '❄️ ' : ''}${slaText}
                        </span>
                        ${statusBadge(t)}
                      </div>
                    </div>
                    <!-- Thanh tiến độ SLA trực quan -->
                    <div style="height:3px;background:var(--line);border-radius:2px;overflow:hidden;margin-top:8px">
                      <div style="width:${progressPct}%;height:100%;background:${barColor};border-radius:2px;transition:width .3s ease"></div>
                    </div>
                  </div>
                `;
              }).join('') : `
                <div class="text-center p-4 muted">
                  ${icon('ticket','lg')}
                  <p class="small mt8">${tr('Bạn chưa có phiếu sự vụ nào đang mở.', 'You have no open HR cases yet.')}</p>
                  <button type="button" class="btn primary mt8" style="min-height:32px;font-size:12px;padding:4px 12px" data-action="new-ticket">
                    ${icon('plus','sm')} ${tr('Gửi yêu cầu HR mới', 'Submit new HR case')}
                  </button>
                </div>
              `}
            </div>
          </div>
        `;
      },
      wNewsMini: (cls = '') => {
        const news = (db.news || []).filter(n => n.status==='published' && !n.emergency).slice(0, 2);
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('news','sm')} ${S.home.news}</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="news">${S.common.viewAll}</button>
            </div>
            <div class="dashboard-widget-body stack gap8" style="padding:10px 12px">
              ${news.length ? news.map(n => `
                <div class="p-2 mini-news-card" style="border:1px solid var(--line);border-radius:6px;background:var(--soft);cursor:pointer;transition:all .15s ease" data-action="open-news" data-id="${n.id}">
                  <div class="between items-center mb2">
                    <span class="badge ${n.audience === 'SAFETY' ? 'st-amber' : 'neutral'}" style="font-size:10px;padding:1px 5px">
                      ${n.audience === 'SAFETY' ? icon('shield','xs') + ' ' + tr('An toàn', 'Safety') : tr('Nội bộ', 'Internal')}
                    </span>
                    <span class="caption muted" style="font-size:10.5px">${shortDate(n.date || ENV.businessDate)}</span>
                  </div>
                  <strong style="font-size:12.5px;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.3">${esc(tx(n.title))}</strong>
                </div>
              `).join('') : `<p class="small muted p-2 text-center">${tr('Chưa có bản tin mới.', 'No recent announcements.')}</p>`}
            </div>
          </div>
        `;
      },
      wBirthdayToday: (cls = '') => {
        const today = ENV.businessDate;
        const mmdd = today.slice(5);
        const bdays = (db.people || []).filter(p => p.birthdayVisibility === 'public' && (p.birthday || p.birthdate || '').slice(-5) === mmdd);
        const secrets = (db.people || []).filter(p => p.birthdayVisibility === 'secret' && (p.birthday || p.birthdate || '').slice(-5) === mmdd);
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('cake','sm')} ${tr('Sinh nhật hôm nay', 'Birthdays Today')}</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="birthday">${tr('Lịch sinh nhật', 'Calendar')}</button>
            </div>
            <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
              ${bdays.length ? bdays.map(p => `
                <div class="between items-center wrap gap8 p-2" style="background:var(--soft);border-radius:6px;border:1px solid var(--line)">
                  <div class="row gap8 items-center">
                    ${avatar(p.id)}
                    <div>
                      <strong style="font-size:13px;color:var(--ink)">${esc(tx(p.name))}</strong>
                      <div class="caption muted" style="font-size:11px">${esc(generalRoleTitle(p))}</div>
                    </div>
                  </div>
                  <button type="button" class="btn primary" style="min-height:28px;padding:2px 10px;font-size:11px" data-action="birthday-wish" data-id="${p.id}">${icon('send','sm')} ${tr('Chúc mừng', 'Wish')}</button>
                </div>
              `).join('') : ''}
              ${secrets.length ? `
                <div class="row between items-center wrap gap8 p-2" style="background:var(--st-amber-bg);border-radius:6px;border:1px solid var(--st-amber-bd)">
                  <div class="row gap8 items-center">
                    <span style="font-size:16px">🎂</span>
                    <span class="small font-medium" style="color:var(--st-amber-fg)">${tr(`Có ${secrets.length} đồng nghiệp bí mật hôm nay!`, `${secrets.length} secret colleague birthday(s) today!`)}</span>
                  </div>
                  <button type="button" class="btn" style="min-height:28px;padding:2px 10px;font-size:11px;background:#fff;border-color:var(--st-amber-bd)" data-action="birthday-secret">${tr('Gửi thiệp ẩn', 'Send secret wish')}</button>
                </div>
              ` : ''}
              ${!bdays.length && !secrets.length ? `
                <div class="text-center p-3 muted">
                  ${icon('cake','lg')}
                  <p class="small mt4">${tr('Hôm nay không có sinh nhật nào.', 'No birthdays today.')}</p>
                  <button type="button" class="text-link mt4" style="font-size:11px" data-action="navigate" data-route="birthday">${tr('Xem lịch sinh nhật tháng →', 'View monthly calendar →')}</button>
                </div>
              ` : ''}
            </div>
          </div>
        `;
      },
      wMyCards: (cls = '') => {
        const count = db.cards.filter(c => person(c.sender)?.department === u.department).length;
        const myCards = (db.cards || []).filter(c => c.recipient === u.id);
        const latest = myCards[0];
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('heartHand','sm')} ${tr('Hũ Cà Phê Tri Ân', 'Appreciation Coffee Jar')}</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="recognition">${S.common.viewAll}</button>
            </div>
            <div class="dashboard-widget-body stack gap10" style="padding:12px 14px">
              <div class="between items-center p-2" style="background:var(--soft);border-radius:8px;border:1px solid var(--line);gap:12px">
                <div style="width:36px;height:46px;flex-shrink:0;color:var(--primary)">
                  ${jarMarkup(count)}
                </div>
                <div style="flex:1;min-width:0">
                  <div class="between items-center">
                    <strong class="num" style="font-size:15px;color:var(--ink)">${Math.min(40, count)} / 40 ${tr('Hạt', 'Beans')}</strong>
                    <span class="badge st-amber" style="font-size:10px;padding:1px 6px">${tr('Gắn kết nội bộ', 'Team Spirit')}</span>
                  </div>
                  <div class="caption muted mt2" style="font-size:11px">
                    ${count >= 40 ? tr('🎉 Đã đạt mốc tiệc trà kết nối tháng!', '🎉 Monthly coffee-break goal reached!') : tr(`Cần thêm ${40 - count} hạt để chạm mốc tiệc trà`, `${40 - count} more beans to reach monthly goal`)}
                  </div>
                </div>
              </div>
              ${latest ? `
                <div class="p-2" style="background:var(--page);border-radius:6px;border-left:3px solid var(--primary);font-size:12px">
                  <div class="between items-center caption muted mb2">
                    <span>${tr('Từ', 'From')} <strong>${esc(tx(personName(latest.sender)))}</strong></span>
                    <span>${shortDate(latest.date)}</span>
                  </div>
                  <div style="color:var(--ink);font-style:italic;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">"${esc(tx(latest.message))}"</div>
                </div>
              ` : `
                <p class="caption muted text-center p-2 mb0" style="font-size:11.5px">${tr('Chưa có thiệp tri ân mới trong hộp thư.', 'No recent appreciation cards yet.')}</p>
              `}
              <button type="button" class="btn ghost w100" style="min-height:30px;font-size:11.5px;justify-content:center" data-action="new-card">
                ${icon('plus','sm')} ${tr('Gửi thiệp cảm ơn đồng đội', 'Send Kudos Card')}
              </button>
            </div>
          </div>
        `;
      },
      wCremaQuick: () => `
        <div class="dashboard-widget">
          <div class="dashboard-widget-header"><h3>${icon('bean','sm')} ${tr('Tra cứu HSE với Crema', 'HSE Lookup with Crema')}</h3></div>
          <div class="dashboard-widget-body stack gap8">
            <div class="row gap8 wrap">
              <button type="button" class="btn ghost" data-action="crema-suggestion" data-index="0">${tr('Khóa hãm LOTO', 'LOTO Isolation')}</button>
              <button type="button" class="btn ghost" data-action="crema-suggestion" data-index="1">${tr('Trang bị PPE', 'Workshop PPE')}</button>
              <button type="button" class="btn ghost" data-action="crema-suggestion" data-index="2">${tr('Quy chuẩn Hot Work', 'Hot-Work Permit')}</button>
            </div>
          </div>
        </div>
      `,
      wSafetyNews: () => {
        const n = (db.news || []).find(item => item.audience === 'SAFETY') || db.news[0];
        return `
          <div class="dashboard-widget">
            <div class="dashboard-widget-header"><h3>${icon('shield','sm')} ${tr('Bản tin An toàn kỹ thuật', 'Technical Safety Bulletin')}</h3></div>
            <div class="dashboard-widget-body">
              ${n ? `<strong>${esc(tx(n.title))}</strong><p class="small muted mt4">${esc(tx(n.body[0]||''))}</p>` : `<p class="small muted">${tr('Chưa có tin.', 'No news yet.')}</p>`}
            </div>
          </div>
        `;
      },
      wExpiringDocs: () => {
        const expiring = (db.documents || []).filter(d => docStatus(d) === 'valid').slice(0, 2);
        return `
          <div class="dashboard-widget">
            <div class="dashboard-widget-header"><h3>${icon('book','sm')} ${tr('Quy chế đang áp dụng', 'Active Policies')}</h3><button type="button" class="text-link" data-action="navigate" data-route="library">${tr('Thư viện', 'Library')}</button></div>
            <div class="dashboard-widget-body stack gap6">
              ${expiring.map(d => `<div class="between"><span class="small font-medium">${esc(tx(d.title))}</span><span class="badge st-green">${S.common.effective}</span></div>`).join('')}
            </div>
          </div>
        `;
      },
      wPriorityQueue: (cls = '') => {
        const vTickets = visibleTickets(u);
        const overdue = vTickets.filter(t => ticketSla(t).overdue).length;
        const soon = vTickets.filter(t => ticketSla(t).soon).length;
        const waiting = vTickets.filter(t => t.status === 'waiting').length;
        const open = vTickets.filter(t => t.status !== 'done').length;
        const queue = sortTickets(vTickets.filter(t => t.status !== 'done')).slice(0, 5);

        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>
                ${icon('chart','sm')} ${tr('Hàng đợi ưu tiên', 'Priority Queue')}
                ${overdue > 0 ? `<span class="badge danger" style="margin-left:6px">${overdue} ${tr('quá hạn', 'overdue')}</span>` : ''}
              </h3>
              <button type="button" class="text-link" data-action="navigate" data-route="tickets">${S.common.viewAll}</button>
            </div>
            <div class="dashboard-widget-body stack gap10" style="padding:14px 16px">
              <div class="stats home-kpi-4col" style="gap:8px">
                <div class="stat priority-kpi-item" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:8px 10px;text-align:center">
                  <div class="value num t-h2 priority-kpi-value ${overdue ? 'danger' : ''}">${overdue}</div>
                  <small class="t-micro fw-semibold priority-kpi-label">${S.tickets.overdue}</small>
                </div>
                <div class="stat priority-kpi-item" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:8px 10px;text-align:center">
                  <div class="value num t-h2 priority-kpi-value ${soon ? 'warning' : ''}">${soon}</div>
                  <small class="t-micro fw-semibold priority-kpi-label">${S.tickets.soon}</small>
                </div>
                <div class="stat priority-kpi-item" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:8px 10px;text-align:center">
                  <div class="value num t-h2 priority-kpi-value">${waiting}</div>
                  <small class="t-micro fw-semibold priority-kpi-label">${S.tickets.waiting}</small>
                </div>
                <div class="stat priority-kpi-item" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:8px 10px;text-align:center">
                  <div class="value num t-h2 priority-kpi-value success">${open}</div>
                  <small class="t-micro fw-semibold priority-kpi-label">${S.tickets.open}</small>
                </div>
              </div>
              <div class="stack gap6 pt4" style="border-top:1px solid var(--line)">
                ${queue.length ? queue.map(t => {
                  const s = ticketSla(t);
                  const rem = Math.min(s.remaining, s.hard);
                  const isLate = s.overdue;
                  const isSoon = s.soon;
                  const slaText = isLate ? tr(`Trễ ${Math.abs(rem)}d`, `${Math.abs(rem)}d late`) : rem === 0 ? tr('Hôm nay', 'Today') : tr(`${rem}d còn`, `${rem}d left`);
                  return `
                    <div class="between items-center wrap gap8 p-2 ticket-row-hover" style="cursor:pointer;border-bottom:1px solid var(--line);border-radius:4px" data-action="open-ticket" data-id="${t.id}">
                      <div class="row gap8 items-center" style="min-width:0;flex:1 1 auto;margin-right:12px">
                        <span class="badge neutral t-code" style="flex-shrink:0">${esc(t.code || ('#TKT-' + t.id))}</span>
                        <span class="small font-medium" title="${esc(tx(t.title))}" style="${isLate ? 'color:var(--danger);font-weight:700' : 'color:var(--ink)'};overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tx(t.title))}</span>
                        ${t.anonymous ? `<span class="badge st-red t-micro" style="padding:1px 6px;flex-shrink:0">${icon('lock','sm')} ${S.common.anonymous}</span>` : ''}
                      </div>
                      <div class="row gap8 items-center" style="flex-shrink:0">
                        <span class="badge ${isLate ? 'st-red' : isSoon ? 'st-amber' : 'neutral'} t-micro fw-semibold">
                          ${isLate ? icon('alert','sm') : icon('clock','sm')} ${slaText}
                        </span>
                        ${statusBadge(t)}
                      </div>
                    </div>
                  `;
                }).join('') : `<p class="small muted p-3 text-center">${tr('Không có phiếu nào trong hàng đợi.', 'No cases in queue.')}</p>`}
              </div>
            </div>
          </div>
        `;
      },
      wKpiHr: (cls = '') => widgetRenderers.wPriorityQueue(cls),
      wTicketQueue: (cls = '') => widgetRenderers.wPriorityQueue(cls),
      wRecruitFunnel: (cls = '') => {
        const apps = visibleApplications(u);
        const activeApps = apps.filter(a => !['hired', 'rejected'].includes(getRecruitStatus(a).id));
        const showProcessingSummary = !String(cls).split(/\s+/).includes('overview-detail');
        return `
          <div class="dashboard-widget recruitment-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('users','sm')} ${tr('Phân loại Hồ sơ Tuyển dụng', 'Recruitment Pipeline Breakdown')}</h3>
              ${showProcessingSummary ? `<button type="button" class="text-link" data-action="navigate" data-route="recruitment">${tr('Quản lý hồ sơ →', 'Manage hiring →')}</button>` : ''}
            </div>
            <div class="dashboard-widget-body stack gap12 recruitment-body" style="padding:14px 16px">
              ${recruitmentDistributionMarkup(apps)}
              ${showProcessingSummary ? `<div class="between items-center wrap gap8 caption muted pt4" style="border-top:1px solid var(--line);font-size:11.5px"><span>${tr('Hồ sơ đang xử lý:', 'In progress:')} <strong>${activeApps.length}</strong> ${tr('ứng viên', 'candidates')}</span></div>` : ''}
              ${!showProcessingSummary ? `<div class="recruitment-footer"><button type="button" class="text-link" data-action="navigate" data-route="recruitment">${tr('Quản lý hồ sơ →', 'Manage hiring →')}</button></div>` : ''}
            </div>
          </div>
        `;
      },
      wProbationVerify: (cls = '') => {
        const prob = (db.applications || []).filter(a => canConfirmTrial(a, u));
        const showConfirmAction = !String(cls).split(/\s+/).includes('overview-detail');
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('checkCircle','sm')} ${tr('Chờ xác nhận thử việc', 'Pending Probation Sign-off')} (${prob.length})</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="recruitment">Pipeline →</button>
            </div>
            <div class="dashboard-widget-body stack gap12" style="padding:14px 16px">
              ${prob.length ? prob.map(a => {
                const jobObj = S.jobs[a.job] || { title: a.position || tr('Nhân sự thử việc', 'Probation candidate'), department: tr('Sản xuất', 'Production') };
                return `
                  <div class="row gap12 items-center">
                    <div style="width:42px;height:42px;border-radius:10px;background:var(--st-amber-bg);color:var(--st-amber-fg);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;border:1px solid var(--st-amber-bd);flex-shrink:0">
                      ${esc((tx(a.candidate) || 'U').charAt(0))}
                    </div>
                    <div style="flex:1;min-width:0">
                      <div class="between items-center">
                        <strong style="font-size:14px;color:var(--ink)">${esc(tx(a.candidate))}</strong>
                        <span class="badge st-amber" style="font-size:11px;padding:2px 8px">${icon('clock','sm')} ${tr('Thử việc', 'Probation')}</span>
                      </div>
                      <div class="caption muted" style="font-size:12px;margin-top:2px">${esc(tx(jobObj.title))} · ${esc(tx(jobObj.department))}</div>
                    </div>
                  </div>

                  ${a.probationPeriod ? `<div class="caption muted">${esc(tx(a.probationPeriod))}</div>` : ''}

                  <div class="row gap8 items-center" style="margin-top:2px">
                    <button type="button" class="btn ${showConfirmAction ? '' : 'overview-profile-action'}" style="flex:1;min-height:36px;padding:6px 10px;font-size:12.5px" data-action="open-application" data-id="${a.id}">${icon('user','sm')} ${tr('Xem hồ sơ', 'View application')}</button>
                    ${showConfirmAction ? `<button type="button" class="btn primary" style="flex:1.4;min-height:36px;padding:6px 12px;font-size:12.5px;font-weight:600" data-action="confirm-trial" data-id="${a.id}">${icon('check','sm')} ${tr('Xác nhận đạt', 'Confirm pass')}</button>` : ''}
                  </div>
                `;
              }).join('') : `
                <div class="text-center p-3 muted">
                  ${icon('checkCircle','lg')}
                  <p class="small mt4">${tr('Không có hồ sơ chờ xác nhận.', 'No pending probation sign-offs.')}</p>
                </div>
              `}
            </div>
          </div>
        `;
      },
      wCremaFaq: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('bean','sm')} ${tr('Trợ lý Crema HSE & HR', 'Crema HSE & HR Assistant')}</h3>
            <span class="badge st-green">${icon('checkCircle','sm')} ${tr('Hoạt động 24/7', 'Online 24/7')}</span>
          </div>
          <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
            <div class="row gap8 items-center p-2" style="background:var(--soft);border-radius:6px;border:1px solid var(--line)">
              <div style="width:32px;height:32px;border-radius:50%;background:var(--st-amber-bg);color:var(--st-amber-fg);display:flex;align-items:center;justify-content:center;flex-shrink:0">
                ${icon('bean','sm')}
              </div>
              <div style="flex:1;min-width:0">
                <div style="font-size:12px;font-weight:700;color:var(--ink)">${tr('Giải đáp tự động: 84%', 'Self-service rate: 84%')}</div>
                <div class="caption muted" style="font-size:11px">${tr('Hỗ trợ tra cứu quy định HSE, LOTO, PCCC', 'Instant lookup for HSE, LOTO & fire rules')}</div>
              </div>
            </div>
            <div class="stack gap4">
              <span class="caption muted" style="font-size:11px;font-weight:600">${tr('CHỦ ĐỀ ĐƯỢC KỸ SƯ HỎI NHIỀU:', 'TOP ENGINEER TOPICS:')}</span>
              <div class="row gap6 wrap">
                <button type="button" class="btn ghost" style="min-height:26px;padding:2px 8px;font-size:11px" data-action="navigate" data-route="chatbot">${tr('Khóa hãm LOTO', 'LOTO Isolation')}</button>
                <button type="button" class="btn ghost" style="min-height:26px;padding:2px 8px;font-size:11px" data-action="navigate" data-route="chatbot">${tr('Trang bị PPE', 'Workshop PPE')}</button>
                <button type="button" class="btn ghost" style="min-height:26px;padding:2px 8px;font-size:11px" data-action="navigate" data-route="chatbot">${tr('Nghỉ phép & BHXH', 'Leave & Insurance')}</button>
              </div>
            </div>
            <div class="pt4" style="border-top:1px solid var(--line)">
              <button type="button" class="btn ghost w100" style="min-height:30px;font-size:11px;justify-content:center" data-action="navigate" data-route="chatbot">
                ${icon('arrow','sm')} ${tr('Mở hộp thoại Crema AI', 'Open Crema AI')}
              </button>
            </div>
          </div>
        </div>
      `,
      wKpiManager: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('chart','sm')} ${tr('Chỉ số Quản trị Nhân sự (HRM)', 'HR Management Metrics (HRM)')}</h3>
            <span class="badge st-green">${icon('clock','sm')} ${tr('Thời gian thực', 'Real-time')}</span>
          </div>
          <div class="dashboard-widget-body hrm-kpi-grid" style="padding:14px 16px">
            <div style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:4px">
              <div class="between items-center">
                <span class="caption muted" style="font-size:11px;font-weight:600">${tr('ĐÚNG HẠN SLA', 'SLA COMPLIANCE')}</span>
                <span class="badge st-green" style="font-size:10px">${tr('Mục tiêu ≥95%', 'Target ≥95%')}</span>
              </div>
              <div class="value num success" style="font-size:26px;font-weight:800">96%</div>
              <div class="caption muted" style="font-size:11px">${tr('Chuẩn phản hồi & xử lý', 'Response & resolution')}</div>
            </div>

            <div style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:4px">
              <div class="between items-center">
                <span class="caption muted" style="font-size:11px;font-weight:600">${tr('ĐIỂM CSAT', 'CSAT SCORE')}</span>
                <span class="badge st-amber" style="font-size:10px">${tr('⭐ Xuất sắc', '⭐ Excellent')}</span>
              </div>
              <div class="value num" style="font-size:26px;font-weight:800">4.8 <span style="font-size:13px;color:var(--muted);font-weight:500">/ 5</span></div>
              <div class="caption muted" style="font-size:11px">${tr('110 lượt đánh giá', '110 ratings')}</div>
            </div>

            <div style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:4px">
              <div class="between items-center">
                <span class="caption muted" style="font-size:11px;font-weight:600">${tr('PHIẾU ĐANG XỬ LÝ', 'OPEN CASES')}</span>
                <span class="badge st-blue" style="font-size:10px">${tr('Hàng đợi', 'Queue')}</span>
              </div>
              <div class="value num warning" style="font-size:26px;font-weight:800">${(db.tickets||[]).filter(t=>t.status!=='done').length}</div>
              <div class="caption muted" style="font-size:11px">${tr('Phân bổ cho Handler', 'Assigned to HR handlers')}</div>
            </div>

            <div style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:4px">
              <div class="between items-center">
                <span class="caption muted" style="font-size:11px;font-weight:600">${tr('KHIẾU NẠI ẨN DANH', 'ANONYMOUS REPORTS')}</span>
                <span class="badge st-red" style="font-size:10px">${tr('Bảo mật', 'Confidential')}</span>
              </div>
              <div class="value num danger" style="font-size:26px;font-weight:800">${(db.tickets||[]).filter(t=>t.anonymous&&t.status!=='done').length}</div>
              <div class="caption muted" style="font-size:11px">${tr('Chỉ Trưởng phòng & TGD', 'HRM & GD only')}</div>
            </div>
          </div>
        </div>
      `,
      wApprovals: (cls = '') => {
        const pNews = (db.news || []).filter(n => canApproveNews(n, u));
        const show = pNews.slice(0, 3);
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('shield','sm')} ${tr('Bản tin chờ duyệt', 'Pending News Approvals')} (${pNews.length})</h3>
              ${pNews.length > 3 ? `<button type="button" class="text-link" data-action="navigate" data-route="news">${S.common.viewAll}</button>` : ''}
            </div>
            <div class="dashboard-widget-body stack gap8" style="padding:14px 16px">
              ${show.length ? show.map(n => `
                <div class="between items-center p-2 ticket-row-hover" style="cursor:pointer;border-bottom:1px solid var(--line);border-radius:4px" data-action="open-news" data-id="${n.id}">
                  <span class="small font-medium">${esc(tx(n.title))}</span>
                  <span class="badge st-amber">${S.common.pending}</span>
                </div>
              `).join('') : `
                <div class="p-3" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;display:flex;align-items:center;gap:12px">
                  <div style="width:32px;height:32px;border-radius:50%;background:var(--st-green-bg);color:var(--st-green-fg);display:flex;align-items:center;justify-content:center;flex-shrink:0">
                    ${icon('checkCircle','sm')}
                  </div>
                  <div style="flex:1">
                    <div style="font-size:12px;font-weight:700;color:var(--ink)">${tr('Không có bản tin nào chờ duyệt', 'No pending news items')}</div>
                  </div>
                </div>
              `}
              <div class="between items-center pt4" style="border-top:1px solid var(--line)">
                <button type="button" class="btn ghost" style="min-height:28px;padding:2px 10px;font-size:11px" data-action="compose-news">${icon('plus','sm')} ${tr('Soạn tin mới', 'Compose news')}</button>
              </div>
            </div>
          </div>
        `;
      },
      wSlaChartMini: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('chart','sm')} ${tr('Tiến độ & Hiệu suất SLA', 'SLA Progress & Performance')}</h3>
            <button type="button" class="text-link" data-action="navigate" data-route="sla-report">${S.tickets.report}</button>
          </div>
          <div class="dashboard-widget-body stack gap10" style="padding:14px 16px">
            <div class="between items-center">
              <div>
                <span class="caption muted" style="font-size:11px;font-weight:600">${tr('THỜI GIAN PHẢN HỒI BÌNH QUÂN', 'AVG FIRST RESPONSE TIME')}</span>
                <div class="row gap8 items-baseline mt2">
                  <span class="num" style="font-size:24px;font-weight:800;color:var(--success)">2.4 ${tr('giờ', 'hrs')}</span>
                  <span class="caption muted">${tr('/ Mục tiêu < 4.0h', '/ Target < 4.0h')}</span>
                </div>
              </div>
              <div class="text-right">
                <span class="badge st-green" style="font-weight:700;font-size:12px">${tr('Đạt: 96%', 'Met: 96%')}</span>
              </div>
            </div>

            <div style="background:var(--soft);border-radius:999px;height:10px;overflow:hidden;border:1px solid var(--line)">
              <div style="width:96%;height:100%;background:linear-gradient(90deg, #2E7D32, #4CAF50);border-radius:999px;transition:width 0.4s ease"></div>
            </div>

            <div class="between items-center caption muted" style="font-size:11px">
              <span>${tr('✅ 92 phiếu xử lý trước hạn', '✅ 92 cases resolved within SLA')}</span>
              <span>${tr('⚠️ 4 phiếu sát trần 15 ngày', '⚠️ 4 cases near 15-day cap')}</span>
            </div>
          </div>
        </div>
      `,
      wConfidentialMini: (cls = '') => {
        const conf = visibleTickets(u).filter(t => t.anonymous && t.status !== 'done');
        const show = conf.slice(0, 3);
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('lock','sm')} ${tr('Phiếu ẩn danh đang mở', 'Open Anonymous Cases')} (${conf.length})</h3>
              ${conf.length > 3 ? `<button type="button" class="text-link" data-action="navigate" data-route="tickets">${S.common.viewAll}</button>` : ''}
            </div>
            <div class="dashboard-widget-body stack gap6" style="padding:12px 14px">
              ${show.length ? show.map(t => `
                <div class="between items-center p-2 ticket-row-hover" style="cursor:pointer;border-bottom:1px solid var(--line);border-radius:4px" data-action="open-ticket" data-id="${t.id}">
                  <div class="row gap8 items-center" style="min-width:0;flex:1">
                    <span class="badge neutral t-code">${esc(t.code || '#TKT')}</span>
                    <span class="small font-medium" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tx(t.title))}</span>
                  </div>
                  <span class="badge st-red t-micro">${icon('lock','sm')} ${tr('Bảo mật cao', 'Restricted')}</span>
                </div>
              `).join('') : `<p class="small muted p-3 text-center">${tr('Không có phiếu ẩn danh đang mở.', 'No open anonymous cases.')}</p>`}
            </div>
          </div>
        `;
      },
      wConfidentialSummary: (cls = '') => {
        const conf = visibleTickets(u).filter(t => t.anonymous && t.status !== 'done');
        const overdue = conf.filter(t => ticketSla(t).overdue).length;
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('lock','sm')} ${tr('Khiếu nại bảo mật / Ẩn danh', 'Confidential & Anonymous Reports')}</h3>
              <button type="button" class="btn ghost" style="min-height:28px;padding:2px 10px;font-size:11px" data-action="navigate" data-route="tickets">${S.common.view}</button>
            </div>
            <div class="dashboard-widget-body stack gap10" style="padding:14px 16px">
              <div class="between items-center p-3" style="background:var(--soft);border-radius:8px;border:1px solid var(--line)">
                <div>
                  <div class="caption muted" style="font-weight:600;font-size:11px">${tr('ĐANG TIẾP NHẬN', 'ACTIVE INTAKE')}</div>
                  <div class="value num danger" style="font-size:28px;font-weight:800;line-height:1.1">${conf.length} <span style="font-size:13px;color:var(--muted);font-weight:500">${tr('vụ việc', 'cases')}</span></div>
                </div>
                <div class="text-right">
                  <span class="badge st-green">${icon('checkCircle','sm')} ${tr('100% Trong hạn SLA', '100% Within SLA')}</span>
                  <div class="caption muted mt4" style="font-size:11px">${tr('Chỉ TGD & Trưởng phòng HR tiếp cận', 'GD & HR Manager access only')}</div>
                </div>
              </div>
              <div class="stack gap6">
                ${conf.slice(0, 2).map(t => `
                  <div class="between items-center p-2 ticket-row-hover" style="border-bottom:1px solid var(--line);cursor:pointer;border-radius:4px" data-action="open-ticket" data-id="${t.id}">
                    <div class="row gap8 items-center" style="min-width:0;flex:1">
                      <span class="badge neutral t-code">${esc(t.code || '#TKT')}</span>
                      <span class="small font-medium" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tx(t.title))}</span>
                    </div>
                    <span class="badge st-red t-micro">${tr('Bảo mật cao', 'Restricted')}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `;
      },
      wKpiDirector: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('chart','sm')} ${tr('Chỉ số Vận hành Toàn nhà máy', 'Plant-Wide Operations Metrics')}</h3>
            <span class="badge st-green">${icon('shield','sm')} ${tr('Chuẩn ISO 45001 & Tự động hóa', 'ISO 45001 & Automated')}</span>
          </div>
          <div class="dashboard-widget-body exec-kpi-grid" style="padding:16px 18px">
            <div class="exec-metric-card" style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:6px">
              <div class="between items-center">
                <span class="caption muted" style="font-weight:600;font-size:11px">${tr('HIỆU SUẤT VẬN HÀNH', 'OPERATIONAL OEE')}</span>
                <span class="badge st-green" style="font-size:11px">${tr('▲ +0.4% tháng', '▲ +0.4% MoM')}</span>
              </div>
              <div class="value num success" style="font-size:32px;font-weight:800;line-height:1.1">98.2%</div>
              <div class="caption muted" style="font-size:11px">${tr('Dây chuyền sấy lạnh & sấy phun tự động', 'Automated freeze & spray drying lines')}</div>
            </div>

            <div class="exec-metric-card" style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:6px">
              <div class="between items-center">
                <span class="caption muted" style="font-weight:600;font-size:11px">${tr('AN TOÀN LAO ĐỘNG LTI', 'WORKPLACE SAFETY LTI')}</span>
                <span class="badge st-green" style="font-size:11px">${tr('Kỷ lục ISO 45001', 'ISO 45001 Record')}</span>
              </div>
              <div class="value num success" style="font-size:32px;font-weight:800;line-height:1.1">842 <span style="font-size:14px;color:var(--muted);font-weight:500">${tr('ngày', 'days')}</span></div>
              <div class="caption muted" style="font-size:11px">${tr('Kỷ lục Zero LTI — Không tai nạn mất ngày công', 'Zero LTI Record — Zero lost-time incidents')}</div>
            </div>

            <div class="exec-metric-card" style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:6px">
              <div class="between items-center">
                <span class="caption muted" style="font-weight:600;font-size:11px">${tr('HÀI LÒNG NỘI BỘ (CSAT)', 'INTERNAL CSAT')}</span>
                <span class="badge st-amber" style="font-size:11px">${tr('⭐ 96% Đúng hạn', '⭐ 96% SLA Met')}</span>
              </div>
              <div class="value num" style="font-size:32px;font-weight:800;line-height:1.1">4.9 <span style="font-size:14px;color:var(--muted);font-weight:500">/ 5.0</span></div>
              <div class="caption muted" style="font-size:11px">${tr('Đánh giá từ 110 kỹ sư & nhân sự nhà máy', 'Feedback from 110 plant engineers & staff')}</div>
            </div>
          </div>
        </div>
      `,
      wEmergencySign: (cls = '') => {
        const emerg = (db.news || []).filter(n => n.emergency && !n.signedBy);
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('alert','sm')} ${tr('Thông báo khẩn cần ký', 'Urgent Notices Awaiting Sign-off')} (${emerg.length})</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="news">${tr('Lịch sử điều hành', 'News archive')}</button>
            </div>
            <div class="dashboard-widget-body stack gap10" style="padding:16px 18px">
              ${emerg.length ? emerg.map(n => `
                <div class="between items-center wrap gap8 p-3" style="border:1px solid var(--st-red-bd);background:var(--st-red-bg);border-radius:8px;cursor:pointer" data-action="open-news" data-id="${n.id}">
                  <div class="row gap10 items-center">
                    <span style="color:var(--danger)">${icon('alert','sm')}</span>
                    <strong style="color:var(--st-red-fg);font-size:13px">${esc(tx(n.title))}</strong>
                  </div>
                  <button class="btn danger" style="min-height:30px;padding:2px 12px;font-size:12px">${tr('Ký duyệt', 'Sign')}</button>
                </div>
              `).join('') : `
                <div class="p-3" style="background:var(--soft);border:1px solid var(--line);border-radius:8px;display:flex;align-items:center;gap:14px">
                  <div style="width:40px;height:40px;border-radius:50%;background:var(--st-green-bg);color:var(--st-green-fg);border:1px solid var(--st-green-bd);display:flex;align-items:center;justify-content:center;flex-shrink:0">
                    ${icon('checkCircle','sm')}
                  </div>
                  <div style="flex:1;min-width:0">
                    <div style="font-weight:700;font-size:13px;color:var(--ink)">${tr('Không có thông báo khẩn chờ ký', 'No urgent notices pending sign-off')}</div>
                  </div>
                </div>
              `}
            </div>
          </div>
        `;
      },
      wExecutiveReviews: (cls = '') => {
        const pendingNews = (db.news || []).filter(n => canApproveNews(n, u) && !n.emergency).length;
        const pendingCards = (db.cards || []).filter(c => canModerateCard(c, u)).length;
        return `<div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('shield','sm')} ${tr('Chờ phê duyệt', 'Pending Approvals')}</h3></div>
          <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
            <div class="between items-center wrap gap8"><span>${tr('Bản tin', 'News')} <strong class="num">${pendingNews}</strong></span><button type="button" class="btn ghost" data-action="home-primary">${tr('Xem bản tin', 'Review news')}</button></div>
            <div class="between items-center wrap gap8"><span>${tr('Thiệp công khai', 'Public cards')} <strong class="num">${pendingCards}</strong></span><button type="button" class="btn ghost" data-action="open-recognition-pending">${tr('Xem thiệp', 'Review cards')}</button></div>
          </div>
        </div>`;
      },
      wRecruitPositions: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('users','sm')} ${tr('Kế hoạch Tuyển dụng Trọng điểm', 'Key Open Positions')}</h3>
            <button type="button" class="text-link" data-action="navigate" data-route="recruitment">${S.common.viewAll}</button>
          </div>
          <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
            ${S.jobs.slice(0, 3).map(j => `
              <div class="between items-center wrap gap8 p-2 ticket-row-hover" style="border-bottom:1px solid var(--line);border-radius:4px">
                <div class="row gap8 items-center wrap">
                  <span class="badge st-blue" style="font-size:11px">${icon('briefcase','sm')} ${esc(tx(j.department))}</span>
                  <strong style="font-size:13px;color:var(--ink)">${esc(tx(j.title))}</strong>
                </div>
                <div class="row gap8 items-center">
                  <span class="badge neutral">${j.openings} ${tr('chỉ tiêu', 'slots')}</span>
                  <span class="caption muted" style="font-size:11px">${tr('Hạn:', 'Due:')} ${esc(j.deadline)}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `,
      wDeptCardsMini: (cls = '') => {
        const approvedCount = (db.cards || []).filter(c => (c.status || 'approved') === 'approved').length;
        return `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('heartHand','sm')} ${tr('Hũ cà phê Tri ân Nhà máy', 'Plant Coffee Appreciation Jar')}</h3>
            <button type="button" class="text-link" data-action="navigate" data-route="recognition">${S.recognition.wall}</button>
          </div>
          <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
            <div class="between items-center p-2" style="background:var(--soft);border-radius:6px;border:1px solid var(--line)">
              <div class="row gap8 items-center">
                <div style="width:32px;height:32px;border-radius:50%;background:var(--st-amber-bg);color:var(--st-amber-fg);display:flex;align-items:center;justify-content:center">
                  ${icon('bean','sm')}
                </div>
                <div>
                  <div class="value num" style="font-size:22px;font-weight:800;line-height:1.1">${approvedCount}</div>
                  <small class="caption muted">${tr('Hạt cà phê đã gửi', 'Coffee beans sent')}</small>
                </div>
              </div>
              <span class="badge st-green">${tr('Gắn kết 92%', '92% Engagement')}</span>
            </div>
            <div class="caption muted text-center" style="font-size:11px">${tr('Lan tỏa văn hóa cảm ơn giữa các tổ chuyền sản xuất', 'Spreading appreciation across workshop teams')}</div>
          </div>
        </div>
      `;
      },
      wApprovalsDept: (cls = '') => {
        const pendNews = (db.news || []).filter(n => canApproveNews(n, u)).length;
        const pendCards = (db.cards || []).filter(c => canModerateCard(c, u)).length;
        return `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('shield','sm')} ${tr('Duyệt tin & Thiệp bộ phận', 'Dept News & Card Approvals')}</h3></div>
          <div class="dashboard-widget-body stack gap8">
            ${(pendNews || pendCards) ? `
              ${pendNews ? `<div class="between items-center wrap gap8"><span class="small">${tr('Bản tin chuyên môn chờ duyệt', 'Department news pending')}</span><button type="button" class="btn primary sm" data-action="home-primary">${pendNews} ${tr('bài · Duyệt', 'items · Review')}</button></div>` : ''}
              ${pendCards ? `<div class="between items-center wrap gap8"><span class="small">${tr('Thiệp công khai chờ duyệt', 'Public cards pending')}</span><button type="button" class="btn ghost sm" data-action="open-recognition-pending">${pendCards} ${tr('thiệp · Xem', 'cards · Review')}</button></div>` : ''}
            ` : `<p class="small muted">${tr('Không có bản tin nội bộ hoặc thiệp công khai đang chờ duyệt.', 'No department announcements or cards awaiting approval.')}</p>`}
          </div>
        </div>
      `;
      },
      wDeptRecognition: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('award','sm')} ${tr('Thiệp tri ân nội bộ', 'Internal Appreciation Cards')}</h3></div>
          <div class="dashboard-widget-body"><div class="stat"><div class="value num success">18 / 40</div><small>${tr('Hạt cà phê tích lũy tháng này', 'Coffee beans earned this month')}</small></div></div>
        </div>
      `,
      wMyReferrals: (cls = '') => {
        const refs = (db.applications || []).filter(a => a.owner === u.id);
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header"><h3>${icon('users','sm')} ${tr('Hồ sơ tôi đã giới thiệu', 'My Submitted Referrals')} (${refs.length})</h3></div>
            <div class="dashboard-widget-body stack gap6">
              ${refs.length ? refs.map(a => `<div class="between"><span class="small font-medium">${esc(tx(a.candidate))}</span>${applicationStatusBadge(a)}</div>`).join('') : `<p class="small muted">${tr('Bạn chưa giới thiệu ứng viên nào.', 'You have not referred any candidates yet.')}</p>`}
            </div>
          </div>
        `;
      },
      wNewsPipeline: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('news','sm')} ${tr('Đường ống Bản tin Truyền thông', 'Communications Pipeline')}</h3><button type="button" class="btn primary" style="min-height:28px;padding:2px 8px;font-size:11px" data-action="compose-news">${tr('Soạn tin', 'Compose')}</button></div>
          <div class="dashboard-widget-body row gap8 wrap">
            <div class="stat"><div class="value num">${db.news.filter(n=>n.status==='published').length}</div><small>${tr('Đã đăng', 'Published')}</small></div>
            <div class="stat"><div class="value num warning">${db.news.filter(n=>n.status==='pending').length}</div><small>${S.common.pending}</small></div>
            <div class="stat"><div class="value num danger">${db.news.filter(n=>n.status==='rejected').length}</div><small>${S.common.rejected}</small></div>
          </div>
        </div>
      `,
      wNewsReadRate: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('chart','sm')} ${tr('Tỷ lệ đọc bản tin', 'Announcement Read Rate')}</h3></div>
          <div class="dashboard-widget-body"><div class="stat"><div class="value num success">84%</div><small>${tr('Nhân sự đã đọc các thông báo chính', 'Personnel have read key bulletins')}</small></div></div>
        </div>
      `,
      wExpiringNews: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('clock','sm')} ${tr('Bản tin sắp hết hạn', 'Expiring Announcements')}</h3></div>
          <div class="dashboard-widget-body"><p class="small muted">${tr('Không có bản tin nào sắp hết hạn trong 7 ngày tới.', 'No announcements expiring in the next 7 days.')}</p></div>
        </div>
      `,
      wNewsReactions: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('heart','sm')} ${tr('Tương tác & Phản ứng', 'Engagement & Reactions')}</h3></div>
          <div class="dashboard-widget-body"><div class="stat"><div class="value num">42</div><small>${tr('Lượt thả tim và vỗ tay trong tuần', 'Hearts and claps this week')}</small></div></div>
        </div>
      `,
      wComposeShortcut: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('file','sm')} ${tr('Soạn thảo', 'Drafting')}</h3></div>
          <div class="dashboard-widget-body"><button type="button" class="btn primary w100" data-action="compose-news">${tr('Soạn bản tin mới', 'Compose new announcement')}</button></div>
        </div>
      `,
      wSystemAccounts: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('users','sm')} ${tr('Quản lý tài khoản', 'Account Overview')}</h3></div>
          <div class="dashboard-widget-body stats" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div class="stat"><div class="value num">${db.people.length}</div><small>${tr('Tổng tài khoản', 'Total accounts')}</small></div>
            <div class="stat"><div class="value num warning">${db.people.filter(p=>p.mustChange).length}</div><small>${tr('Cần đổi mật khẩu', 'Reset due')}</small></div>
          </div>
        </div>
      `,
      wPasswordResetReq: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('lock','sm')} ${tr('Yêu cầu bảo mật', 'Security Controls')}</h3></div>
          <div class="dashboard-widget-body"><button type="button" class="btn ghost danger w100" data-action="reset-password-flag">${tr('Đặt cờ đổi mật khẩu', 'Set password-reset flag')}</button></div>
        </div>
      `,
      wAdminActions: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('tools','sm')} ${tr('Thao tác quản trị', 'Admin Actions')}</h3></div>
          <div class="dashboard-widget-body row gap8 wrap">
            <button type="button" class="btn primary" data-action="provision">${icon('plus','sm')} ${S.account.provision}</button>
          </div>
        </div>
      `,
      wKioskStorage: () => ''
    };

    const pulseHtml = '';
    const emergencyHtml = widgetRenderers.wEmergencyBanner();

    // Topic panels are scoped to records this role may already see.
    const ticketRecords = (role === 'EMPLOYEE_FACTORY' || role === 'ENGINEER')
      ? visibleTickets(u).filter(t => t.creator === u.id)
      : visibleTickets(u);
    const statusRows = [
      [S.tickets.states.new, ticketRecords.filter(t => t.status === 'new' && !t.pendingClosure).length, 'blue'],
      [S.tickets.states.assigned, ticketRecords.filter(t => t.status === 'assigned' && !t.pendingClosure).length, 'violet'],
      [S.tickets.states.progress, ticketRecords.filter(t => t.status === 'progress' && !t.pendingClosure).length, 'amber'],
      [S.tickets.states.waiting, ticketRecords.filter(t => t.status === 'waiting' && !t.pendingClosure).length, 'slate'],
      [S.tickets.waitingRating, ticketRecords.filter(t => t.pendingClosure && t.status !== 'done').length, 'violet'],
      [S.tickets.states.done, ticketRecords.filter(t => t.status === 'done').length, 'green']
    ];
    const barChart = (title, rows) => {
      const maximum = Math.max(1, ...rows.map(row => row[1]));
      const total = rows.reduce((sum, row) => sum + row[1], 0);
      return `<section class="overview-chart ticket-status-chart" aria-label="${esc(title)}">
        <header class="overview-chart-header"><h3>${esc(title)}</h3><span class="overview-chart-total num">${total} ${tr('phiếu', 'cases')}</span></header>
        <div class="overview-chart-rows">${rows.map(([label, value, hue]) => `<div class="overview-chart-row ${value ? '' : 'is-empty'}" style="--chart-status-color:var(--st-${hue}-fg, var(--primary));--chart-status-bg:var(--st-${hue}-bg, var(--soft))">
          <span class="overview-chart-label"><span class="overview-status-dot" aria-hidden="true"></span>${esc(label)}</span>
          <span class="overview-bar-track" aria-hidden="true"><span class="overview-bar" style="width:${value / maximum * 100}%"></span></span>
          <strong class="num">${value}</strong>
        </div>`).join('')}</div>
      </section>`;
    };
    const ticketChart = barChart(tr('Trạng thái phiếu', 'Case Status Overview'), statusRows);
    const recruitChart = () => `<section class="overview-chart recruitment-overview-chart" aria-label="${esc(tr('Hồ sơ theo trạng thái', 'Applications by Status'))}">
      <header class="overview-chart-header"><h3>${tr('Hồ sơ theo trạng thái', 'Applications by Status')}</h3></header>
      ${recruitmentDistributionMarkup(visibleApplications(u))}
    </section>`;
    const engineer = role === 'EMPLOYEE_FACTORY' || role === 'ENGINEER';
    const openTickets = ticketRecords.filter(t => t.status !== 'done');
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      const myApps = visibleApplications(u);
      const pendingApps = myApps.filter(a => !['hired', 'rejected'].includes(getRecruitStatus(a).id));
      const emgItem = (db.news || []).find(n => n.emergency && n.status === 'published' && canReadNews(n, u));
      const emgHtml = emgItem ? `
        <button type="button" class="m-emg-strip" data-action="open-news" data-id="${esc(emgItem.id)}">
          <span class="badge st-red nowrap">${tr('KHẨN', 'URGENT')}</span>
          <span class="m-emg-title">${esc(tx(emgItem.title))}</span>
        </button>
      ` : '';

      const overdueCount = openTickets.filter(t => ticketSla(t).overdue).length;
      const newCount = openTickets.filter(t => t.status === 'new').length;
      const pendingNews = (db.news || []).filter(n => n.status === 'published' && canReadNews(n, u) && !(n.readBy || []).includes(u.id));
      const pendingApproveNews = (db.news || []).filter(n => n.status === 'pending' && canApproveNews(n, u));
      const pendingCards = (db.cards || []).filter(c => canModerateCard(c, u));
      const unreadBdays = weekBirthdays(u).length;

      let kpis = [];
      let secTitle = tr('Việc cần xử lý', 'Action items');
      let rowsHtml = '';

      if (role === 'HR_HANDLER' || role === 'HR_MANAGER') {
        kpis = [
          { val: overdueCount, lbl: tr('Phiếu quá hạn', 'Overdue'), danger: overdueCount > 0, route: 'tickets' },
          { val: newCount, lbl: tr('Chờ phân loại', 'Triage'), route: 'tickets' },
          { val: pendingApps.length, lbl: tr('Hồ sơ UV', 'Candidates'), route: 'recruitment' }
        ];
        const sorted = openTickets.slice().sort((a, b) => ticketSla(a).remaining - ticketSla(b).remaining).slice(0, 5);
        rowsHtml = sorted.map(t => {
          const sla = ticketSla(t);
          const rem = Math.min(sla.remaining, sla.hard);
          const dueTxt = t.status === 'waiting' ? tr('Đóng băng', 'Paused') : sla.overdue ? tr(`Trễ ${Math.abs(rem)}d`, `${Math.abs(rem)}d late`) : rem === 0 ? tr('Hôm nay', 'Today') : tr(`Còn ${rem}d`, `${rem}d left`);
          return mFlatRow({
            code: t.code,
            title: tx(t.title),
            badgeHtml: statusBadge(t),
            metaLeft: serviceTypeLabel(t),
            metaRight: dueTxt,
            urgent: sla.overdue,
            secure: !!t.anonymous,
            action: 'open-ticket',
            id: t.id
          });
        }).join('');
      } else if (role === 'GENERAL_DIRECTOR') {
        const approveTotal = pendingApproveNews.length + pendingCards.length;
        kpis = [
          { val: approveTotal, lbl: tr('Chờ phê duyệt', 'Approvals'), danger: approveTotal > 0, route: 'news' },
          { val: overdueCount, lbl: tr('Quá hạn SLA', 'SLA Overdue'), danger: overdueCount > 0, route: 'tickets' },
          { val: pendingApps.length, lbl: tr('Hồ sơ UV', 'Candidates'), route: 'recruitment' }
        ];
        secTitle = tr('Cần phê duyệt & giám sát', 'Approvals & oversight');
        rowsHtml = [
          ...pendingApproveNews.slice(0, 3).map(n => mFlatRow({
            code: n.emergency ? tr('KHẨN', 'URGENT') : tr('BẢN TIN', 'NEWS'),
            title: tx(n.title),
            badgeHtml: `<span class="badge st-amber">${S.common.pending}</span>`,
            metaLeft: tx(personName(n.author)),
            action: 'open-news',
            id: n.id,
            urgent: !!n.emergency
          })),
          ...openTickets.filter(t => ticketSla(t).overdue || t.anonymous).slice(0, 3).map(t => mFlatRow({
            code: t.code,
            title: tx(t.title),
            badgeHtml: statusBadge(t),
            metaLeft: t.anonymous ? tr('Báo cáo bảo mật', 'Confidential report') : serviceTypeLabel(t),
            metaRight: ticketSla(t).overdue ? tr(`Trễ ${Math.abs(ticketSla(t).remaining)}d`, `${Math.abs(ticketSla(t).remaining)}d late`) : '',
            urgent: ticketSla(t).overdue,
            secure: !!t.anonymous,
            action: 'open-ticket',
            id: t.id
          }))
        ].join('');
      } else if (role === 'DIGITAL_ADMIN') {
        const rejectedNews = (db.news || []).filter(n => n.status === 'rejected' && canReadNews(n, u));
        kpis = [
          { val: (db.news || []).filter(n => n.status === 'pending').length, lbl: S.common.pending, route: 'news' },
          { val: rejectedNews.length, lbl: tr('Cần sửa', 'Needs edit'), danger: rejectedNews.length > 0, route: 'news' },
          { val: (db.news || []).filter(n => n.status === 'published').length, lbl: tr('Đã đăng', 'Published'), route: 'news' }
        ];
        secTitle = tr('Bản tin cần theo dõi', 'Tracked news');
        rowsHtml = [...rejectedNews, ...(db.news || []).filter(n => n.status === 'pending')].slice(0, 5).map(n => mFlatRow({
          code: n.docNo || tx(n.category) || tr('TIN', 'NEWS'),
          title: tx(n.title),
          badgeHtml: `<span class="badge ${n.status === 'rejected' ? 'st-red' : 'st-amber'}">${n.status === 'rejected' ? tr('Cần sửa', 'Needs edit') : S.common.pending}</span>`,
          metaLeft: dateLabel(n.published || n.effective),
          action: 'open-news',
          id: n.id
        })).join('');
      } else if (role === 'SUPER_ADMIN') {
        const mustReset = (db.people || []).filter(p => p.mustChange);
        kpis = [
          { val: (db.people || []).length, lbl: tr('Tài khoản', 'Accounts'), route: 'settings' },
          { val: mustReset.length, lbl: tr('Đổi mật khẩu', 'Reset due'), danger: mustReset.length > 0, route: 'settings' },
          { val: (db.documents || []).length, lbl: tr('Văn bản', 'Policies'), route: 'library' }
        ];
        secTitle = tr('Quản trị hệ thống', 'System Administration');
        rowsHtml = [
          mFlatRow({ iconLeft: 'plus', title: tr('Cấp tài khoản mới', 'Provision new account'), metaLeft: tr('Tạo tài khoản nhân sự & kỹ sư', 'Create engineer & staff logins'), action: 'provision' }),
          mFlatRow({ iconLeft: 'shield', title: tr('Phân quyền & Dữ liệu hệ thống', 'RBAC & Local Storage'), metaLeft: tr('Kiểm tra RBAC và sao lưu nội bộ', 'Inspect permissions and local data'), action: 'settings' }),
          ...mustReset.slice(0, 3).map(p => mFlatRow({
            code: p.id,
            title: tx(p.name),
            badgeHtml: `<span class="badge st-amber">${tr('Đổi MK', 'Reset')}</span>`,
            metaLeft: generalRoleTitle(p),
            action: 'settings'
          }))
        ].join('');
      } else {
        // EMPLOYEE_FACTORY, ENGINEER, DEPT_MANAGER
        const approvals = role === 'DEPT_MANAGER' ? (pendingApproveNews.length + pendingCards.length) : 0;
        kpis = [
          { val: openTickets.length, lbl: tr('Phiếu đang mở', 'Open cases'), route: 'tickets' },
          role === 'DEPT_MANAGER'
            ? { val: approvals, lbl: tr('Chờ duyệt', 'Approvals'), danger: approvals > 0, route: 'news' }
            : { val: pendingNews.length, lbl: tr('Tin chưa đọc', 'Unread news'), route: 'news' },
          { val: unreadBdays, lbl: tr('Sinh nhật tuần', 'Week bdays'), route: 'birthday' }
        ];
        secTitle = openTickets.length ? tr('Phiếu & Tin mới nhất', 'Cases & Latest Updates') : tr('Cập nhật dành cho bạn', 'Updates for you');
        rowsHtml = [
          ...openTickets.slice(0, 3).map(t => {
            const sla = ticketSla(t);
            return mFlatRow({
              code: t.code,
              title: tx(t.title),
              badgeHtml: statusBadge(t),
              metaLeft: serviceTypeLabel(t),
              metaRight: sla.overdue ? tr(`Trễ ${Math.abs(sla.remaining)}d`, `${Math.abs(sla.remaining)}d late`) : tr(`Còn ${Math.max(0, sla.remaining)}d`, `${Math.max(0, sla.remaining)}d left`),
              urgent: sla.overdue,
              action: 'open-ticket',
              id: t.id
            });
          }),
          ...pendingApproveNews.slice(0, 2).map(n => mFlatRow({
            code: tr('CHỜ DUYỆT', 'REVIEW'),
            title: tx(n.title),
            badgeHtml: `<span class="badge st-amber">${tr('Duyệt tin', 'Approve')}</span>`,
            metaLeft: tx(personName(n.author)),
            action: 'open-news',
            id: n.id
          })),
          ...pendingNews.filter(n => !n.emergency).slice(0, 2).map(n => mFlatRow({
            code: tx(n.category) || tr('BẢN TIN', 'NEWS'),
            title: tx(n.title),
            metaLeft: dateLabel(n.published || n.effective),
            action: 'open-news',
            id: n.id
          })),
          mFlatRow({ iconLeft: 'coffee', title: tr('Hỏi Crema AI về an toàn & PCCC', 'Ask Crema AI about Safety & Fire'), metaLeft: tr('Tra cứu nhanh quy định nhà máy', 'Instant policy & SOP lookup'), action: 'navigate', extraAttr: 'data-route="chatbot"' })
        ].join('');
      }

      const actionsHtml = [
        engineer ? `<button type="button" class="m-icon-btn" data-action="navigate" data-route="plant-telemetry" aria-label="${esc(tr('Phân xưởng', 'Plant telemetry'))}">${icon('coffee', 'sm')}</button>` : '',
        `<button type="button" class="m-icon-btn" data-action="new-ticket" aria-label="${esc(S.tickets.create)}">${icon('plus', 'sm')}</button>`
      ].filter(Boolean).join('');

      return `
        <div class="m-page">
          ${mTopbar({ title: S.nav.home, actionsHtml })}
          ${emgHtml}
          <div class="m-kpi-strip">
            ${kpis.map(k => `
              <button type="button" class="m-kpi-cell m-kpi-btn" data-action="navigate" data-route="${esc(k.route)}">
                <span class="m-kpi-val num ${k.danger ? 'is-danger' : ''}">${esc(String(k.val))}</span>
                <span class="m-kpi-lbl">${esc(k.lbl)}</span>
              </button>
            `).join('')}
          </div>
          <div class="m-section-gap"></div>
          <div class="m-section-head">
            <h3>${esc(secTitle)}</h3>
            <button type="button" class="text-link" data-action="navigate" data-route="${role === 'SUPER_ADMIN' ? 'settings' : (role === 'DIGITAL_ADMIN' ? 'news' : 'tickets')}">${S.common.viewAll}</button>
          </div>
          <div class="m-flat-list">
            ${rowsHtml || mEmptyState({ iconName: 'checkCircle', title: tr('Mọi tác vụ đã hoàn tất', 'All caught up') })}
          </div>
        </div>
      `;
    }
    const leadershipMetrics = role === 'GENERAL_DIRECTOR' ? [
      [tr('Tin thường & thiệp chờ duyệt', 'News & cards pending'), (db.news || []).filter(n => !n.emergency && canApproveNews(n, u)).length + (db.cards || []).filter(c => canModerateCard(c, u)).length],
      [tr('Phiếu đang mở', 'Open cases'), openTickets.length],
      [tr('Hồ sơ đang xử lý', 'Active candidates'), visibleApplications(u).filter(a => !['hired', 'rejected'].includes(getRecruitStatus(a).id)).length]
    ] : null;
    const isHrOverview = ['HR_HANDLER', 'HR_MANAGER'].includes(role);
    const hrOverviewTopics = isHrOverview ? [
      {
        label: S.nav.tickets,
        chart: ticketChart,
        primary: role === 'HR_MANAGER' ? widgetRenderers.wPriorityQueue('overview-detail') : '',
        detail: role === 'HR_MANAGER' ? widgetRenderers.wConfidentialMini('overview-detail') : widgetRenderers.wPriorityQueue('overview-detail')
      },
      {
        label: S.nav.recruitment,
        chart: '',
        detail: widgetRenderers.wRecruitFunnel('overview-detail') + ((db.applications || []).some(application => canConfirmTrial(application, u)) ? widgetRenderers.wProbationVerify('overview-detail') : '')
      }
    ] : null;
    const topics = engineer ? [
      { label: S.tickets.my, chart: ticketChart, detail: widgetRenderers.wMyTickets('overview-detail', true) },
      { label: tr('Tin nội bộ', 'Internal news'), chart: '', detail: widgetRenderers.wNewsMini('overview-detail') },
      { label: S.nav.recognition, chart: '', detail: widgetRenderers.wMyCards('overview-detail') + widgetRenderers.wBirthdayToday('overview-detail') }
    ] : isHrOverview ? hrOverviewTopics : role === 'GENERAL_DIRECTOR' ? [
      { label: tr('Phê duyệt', 'Approvals'), chart: '', detail: widgetRenderers.wEmergencySign('overview-detail') + widgetRenderers.wExecutiveReviews('overview-detail') },
      { label: S.nav.recruitment, chart: recruitChart(), detail: widgetRenderers.wRecruitPositions('overview-detail') },
      { label: S.nav.tickets, chart: ticketChart, detail: widgetRenderers.wConfidentialMini('overview-detail') }
    ] : null;
    if (topics) {
      return `<div class="dashboard-page overview-topics ${engineer ? 'dashboard-engineer' : 'dashboard-' + role.toLowerCase()}">
        ${emergencyHtml}
        ${leadershipMetrics ? `<dl class="overview-leadership-metrics" aria-label="${esc(tr('Chỉ số tổng quan', 'Overview metrics'))}">${leadershipMetrics.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd class="num">${value}</dd></div>`).join('')}</dl>` : ''}
        <div class="overview-layout">
          <div class="overview-main">
            <div class="overview-tabs" role="radiogroup" aria-label="${esc(tr('Chủ đề tổng quan', 'Overview topics'))}">
              ${topics.map((topic, i) => `<input type="radio" name="overview-topic" id="overview-topic-${i}" ${i === 0 ? 'checked' : ''}><label for="overview-topic-${i}">${esc(topic.label)}</label>`).join('')}
              ${topics.map((topic, i) => `<div class="overview-topic-panel overview-panel-${i}">${isHrOverview && role === 'HR_MANAGER' && i === 0 ? `<div class="overview-priority">${topic.primary}</div><div class="overview-ticket-side">${topic.chart}<div class="overview-details">${topic.detail}</div></div>` : isHrOverview ? `${topic.chart}<div class="overview-details">${topic.detail}</div>` : role === 'HR_HANDLER' ? `<div class="overview-details">${topic.detail}</div>${topic.chart}` : `${topic.chart}<div class="overview-details">${topic.detail}</div>`}</div>`).join('')}
            </div>
          </div>
          ${engineer ? `<aside class="overview-aside">${widgetRenderers.wShortcuts('overview-detail')}</aside>` : ''}
        </div>
      </div>`;
    }

    return `
      <div class="dashboard-page">
        <div class="dashboard-grid-v2">
          ${pulseHtml}
          ${emergencyHtml}
          ${cfg.widgets.map(wId => (widgetRenderers[wId] ? widgetRenderers[wId]('g-span-6') : '')).join('')}
        </div>
      </div>
    `;
  }

  /* === TRANG GIÁM SÁT PHÂN XƯỞNG & KỶ LỤC AN TOÀN (DEDICATED SUBPAGE, KHÔNG DÙNG POPUP) === */
  function renderPlantTelemetryPage() {
    if (typeof isMobileShell === 'function' && isMobileShell()) {
      return `
        <div class="m-page">
          ${mSubpageHeader({ title: tr('Phân xưởng & An toàn', 'Plant & Safety'), fallback: 'home' })}
          <div class="m-sub-body stack gap12">
            <div class="panel panel-pad">
              <div class="between wrap gap8 items-center mb8">
                <span class="badge st-green">${tr('SCADA TRỰC TUYẾN 100%', 'SCADA 100% ONLINE')}</span>
                <span class="badge st-amber num">Zero LTI: 842 ${tr('ngày', 'days')}</span>
              </div>
              <h2 style="font-size:17px;margin:0 0 4px">${S.company}</h2>
              <p class="small muted m0">${S.organization.site}</p>
            </div>
            <section class="panel panel-pad">
              <div class="between items-center gap8 mb8"><h3 style="font-size:15px;margin:0">${tr('01. Trích Ly & Cô Đặc', '01. Extraction & Concentration')}</h3><span class="badge st-green">${tr('Chuẩn', 'Nominal')}</span></div>
              <dl class="m-kv-list"><div class="m-kv-row"><dt>${tr('Áp suất / Nhiệt độ', 'Pressure / Temp')}</dt><dd class="num">2.4 bar · 85°C</dd></div><div class="m-kv-row"><dt>${tr('Nồng độ dịch', 'Extract Brix')}</dt><dd class="num">45° Brix (EU)</dd></div></dl>
            </section>
            <section class="panel panel-pad">
              <div class="between items-center gap8 mb8"><h3 style="font-size:15px;margin:0">${tr('02. Sấy Thăng Hoa', '02. Freeze-Drying')}</h3><span class="badge st-blue">${tr('Mẻ #FD-04', 'Batch #FD-04')}</span></div>
              <dl class="m-kv-list"><div class="m-kv-row"><dt>${tr('Chân không / Cấp đông', 'Vacuum / Deep Freeze')}</dt><dd class="num">0,5 mbar · -42°C</dd></div><div class="m-kv-row"><dt>${tr('Tiến độ / Giữ hương', 'Cycle / Aroma')}</dt><dd class="num">82% · 98.2%</dd></div></dl>
            </section>
            <section class="panel panel-pad">
              <div class="between items-center gap8 mb8"><h3 style="font-size:15px;margin:0">${tr('03. Tháp Sấy Phun', '03. Spray-Drying')}</h3><span class="badge st-green">${tr('Ổn định', 'Stable')}</span></div>
              <dl class="m-kv-list"><div class="m-kv-row"><dt>${tr('Nhiệt độ / Lưu lượng', 'Inlet Temp / Flow')}</dt><dd class="num">208°C · 350 kg/h</dd></div><div class="m-kv-row"><dt>${tr('Độ ẩm thành phẩm', 'Powder Moisture')}</dt><dd class="num">2.9% (&lt;3.5%)</dd></div></dl>
            </section>
            <section class="panel panel-pad">
              <div class="between items-center gap8 mb8"><h3 style="font-size:15px;margin:0">${tr('04. Silo & Đóng Gói N₂', '04. Silo & N₂ Packaging')}</h3><span class="badge st-green">ISO 45001</span></div>
              <dl class="m-kv-list"><div class="m-kv-row"><dt>${tr('Độ ẩm / Khí trơ N₂', 'Moisture / Inert N₂')}</dt><dd class="num">11,8% · 99.8%</dd></div><div class="m-kv-row"><dt>Zero LTI</dt><dd class="num">842 ${tr('ngày', 'days')}</dd></div></dl>
            </section>
          </div>
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow(tr('Hệ Thống Giám Sát Phân Xưởng & Kỷ Lục An Toàn Nhà Máy', 'Workshop Telemetry & Plant Safety Record'), 'home')}

        <div class="dashboard-grid-v2">
          <!-- Header Panel Giám Sát SCADA -->
          <div class="dashboard-widget g-span-12 plant-pulse-banner" style="padding:20px 24px">
            <div class="between items-center wrap gap16">
              <div>
                <span class="badge st-green" style="font-weight:700">${tr('🟢 SCADA & TELEMETRY TRỰC TUYẾN 100%', '🟢 SCADA & TELEMETRY 100% ONLINE')}</span>
                <h2 style="font-size:20px;font-weight:800;color:var(--ink);margin:8px 0 4px">${S.company.name || S.fullCompany}</h2>
                <p class="caption muted" style="margin:0;font-size:12.5px">${tr('Đường 11B, KCN Quốc tế Protrade, Xã An Tây, Thị xã Bến Cát, Tỉnh Bình Dương · Liên doanh LDC & Instanta', 'Road 11B, Protrade International IP, An Tay, Ben Cat, Binh Duong · LDC & Instanta Joint Venture')}</p>
              </div>
              <div class="row gap12 items-center">
                <div class="telemetry-chip chip-lti" style="padding:10px 16px">
                  <span class="telemetry-pulse-dot"></span>
                  <div class="telemetry-info">
                    <span class="telemetry-val" style="font-size:18px">842 <small>${tr('ngày', 'days')}</small></span>
                    <span class="telemetry-lbl">${tr('Kỷ lục Zero LTI (ISO 45001)', 'Zero LTI Record (ISO 45001)')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 4 Phân Xưởng Sản Xuất Cốt Lõi -->
          <div class="dashboard-widget g-span-6">
            <div class="dashboard-widget-header">
              <div class="row gap8 items-center">
                <span class="zone-icon-box" style="background:var(--st-amber-bg);color:var(--st-amber-fg);">${icon('coffee','xs')}</span>
                <h3 style="font-size:14px;font-weight:700">${tr('01. Phân Xưởng Trích Ly & Cô Đặc', '01. Extraction & Concentration Hall')}</h3>
              </div>
              <span class="badge st-green">${tr('Vận hành chuẩn', 'Nominal')}</span>
            </div>
            <div class="dashboard-widget-body stack gap10">
              <div class="zone-stats">
                <div class="zone-stat"><span class="lbl">${tr('Áp suất hơi trích ly:', 'Extraction steam pressure:')}</span><span class="val num">2.4 bar</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Nhiệt độ dòng trích ly:', 'Extraction line temp:')}</span><span class="val num">85°C</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Nồng độ dịch trích ly:', 'Extract concentration:')}</span><span class="val num">${tr('45° Brix (Chuẩn EU)', '45° Brix (EU Std)')}</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Hệ thống van SCADA:', 'SCADA valve control:')}</span><span class="val" style="color:var(--st-green-fg)">${tr('100% Tự động', '100% Automated')}</span></div>
              </div>
              <p class="caption muted mb0" style="font-size:12px;line-height:1.4">
                ${tr('Dây chuyền 3 tháp trích ly liên tục áp suất cao, trích xuất trọn vẹn hương vị đặc trưng từ hạt Robusta và Arabica chọn lọc.', 'Continuous 3-column high-pressure extraction line preserving rich aroma from selected Robusta and Arabica beans.')}
              </p>
            </div>
          </div>

          <div class="dashboard-widget g-span-6" style="border-color:#93C5FD">
            <div class="dashboard-widget-header" style="background:rgba(239,246,255,0.7)">
              <div class="row gap8 items-center">
                <span class="zone-icon-box" style="background:var(--st-blue-bg);color:var(--st-blue-fg);">${icon('snow','xs')}</span>
                <h3 style="font-size:14px;font-weight:700">${tr('02. Buồng Sấy Thăng Hoa Chân Không (Freeze-Drying)', '02. Vacuum Freeze-Drying Chambers')}</h3>
              </div>
              <span class="badge st-blue">${tr('Đang chạy mẻ #FD-04', 'Running Batch #FD-04')}</span>
            </div>
            <div class="dashboard-widget-body stack gap10">
              <div class="zone-stats" style="background:rgba(255,255,255,0.7);border-color:#BFDBFE">
                <div class="zone-stat"><span class="lbl">${tr('Áp suất buồng chân không:', 'Chamber vacuum pressure:')}</span><span class="val num" style="color:var(--primary);font-weight:800;font-size:14px">0,5 mbar</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Nhiệt độ cấp đông sâu:', 'Deep-freeze temperature:')}</span><span class="val num">-42°C</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Tiến độ chu trình 18h:', '18h cycle progress:')}</span><span class="val num">${tr('82% (còn 3h15m)', '82% (3h15m left)')}</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Tỷ lệ giữ hương tự nhiên:', 'Natural aroma retention:')}</span><span class="val" style="color:var(--st-green-fg);font-weight:700">98.2%</span></div>
              </div>
              <p class="caption muted mb0" style="font-size:12px;line-height:1.4">
                ${tr('Công nghệ sấy lạnh thăng hoa hiện đại bậc nhất khu vực: nước đóng băng thăng hoa trực tiếp thành thể khí dưới áp suất 0,5 mbar, giữ nguyên vẹn cấu trúc xốp và tinh dầu thơm.', 'State-of-the-art freeze-drying sublimating ice directly to vapor at 0.5 mbar to preserve porous crystal structure and volatile aromatics.')}
              </p>
            </div>
          </div>

          <div class="dashboard-widget g-span-6">
            <div class="dashboard-widget-header">
              <div class="row gap8 items-center">
                <span class="zone-icon-box" style="background:var(--st-red-bg);color:var(--st-red-fg);">${icon('sun','xs')}</span>
                <h3 style="font-size:14px;font-weight:700">${tr('03. Tháp Sấy Phun Tự Động (Spray-Drying)', '03. Automated Spray-Drying Tower')}</h3>
              </div>
              <span class="badge st-green">${tr('Hoạt động ổn định', 'Stable')}</span>
            </div>
            <div class="dashboard-widget-body stack gap10">
              <div class="zone-stats">
                <div class="zone-stat"><span class="lbl">${tr('Nhiệt độ khí nạp tháp:', 'Tower inlet air temp:')}</span><span class="val num">208°C</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Lưu lượng đĩa phun ly tâm:', 'Centrifugal atomizer flow:')}</span><span class="val num">350 kg/h</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Độ ẩm bột thành phẩm:', 'Output moisture:')}</span><span class="val num">${tr('2.9% (Chuẩn an toàn <3.5%)', '2.9% (Limit <3.5%)')}</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Bộ lọc Cyclone thu hồi:', 'Cyclone recovery filter:')}</span><span class="val" style="color:var(--st-green-fg)">${tr('Hiệu suất 99.6%', '99.6% Efficiency')}</span></div>
              </div>
              <p class="caption muted mb0" style="font-size:12px;line-height:1.4">
                ${tr('Hệ thống sấy phun tuần hoàn nhiệt tiết kiệm năng lượng, sản xuất bột cà phê hòa tan tơi xốp, tan nhanh trong nước lạnh.', 'Heat-recovery spray-drying producing fast-dissolving soluble coffee powder.')}
              </p>
            </div>
          </div>

          <div class="dashboard-widget g-span-6">
            <div class="dashboard-widget-header">
              <div class="row gap8 items-center">
                <span class="zone-icon-box" style="background:var(--st-green-bg);color:var(--st-green-fg);">${icon('bean','xs')}</span>
                <h3 style="font-size:14px;font-weight:700">${tr('04. Silo Hạt & Đóng Gói Khí Trơ Nitơ', '04. Bean Silo & N₂ Inert Packaging')}</h3>
              </div>
              <span class="badge st-green">${tr('Chuẩn ISO 45001', 'ISO 45001')}</span>
            </div>
            <div class="dashboard-widget-body stack gap10">
              <div class="zone-stats">
                <div class="zone-stat"><span class="lbl">${tr('Độ ẩm silo hạt xanh:', 'Green bean silo moisture:')}</span><span class="val num">${tr('11,8% (Kiểm nghiệm định kỳ)', '11.8% (Periodic QA)')}</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Nồng độ khí trơ N₂ bao bì:', 'Inert N₂ flush purity:')}</span><span class="val num">${tr('99.8% (Chống oxy hóa)', '99.8% (Oxidation guard)')}</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Tạp chất hạt đầu vào:', 'Raw intake foreign matter:')}</span><span class="val num">&lt; 0.1%</span></div>
                <div class="zone-stat"><span class="lbl">${tr('Kỷ lục Zero LTI:', 'Zero LTI Record:')}</span><span class="val" style="color:var(--st-green-fg);font-weight:800">842 ${tr('ngày không tai nạn', 'safe days')}</span></div>
              </div>
              <p class="caption muted mb0" style="font-size:12px;line-height:1.4">
                ${tr('Quy trình đóng gói tự động hóa 100% trong môi trường khí trơ Nitơ, ngăn chặn hoàn toàn hiện tượng oxy hóa lipid, bảo toàn chất lượng tới tay người tiêu dùng toàn cầu.', '100% automated nitrogen-flushed packaging preventing lipid oxidation for global export quality.')}
              </p>
            </div>
          </div>

          <!-- Băng chứng chỉ an toàn & Tiêu chuẩn Quốc tế -->
          <div class="dashboard-widget g-span-12" style="padding:16px 20px">
            <div class="between items-center wrap gap12">
              <span style="font-size:13px;font-weight:700;color:var(--ink)">${tr('Tiêu chuẩn & Chứng nhận Hệ thống Quản trị Nhà máy:', 'Plant Governance Standards & Certifications:')}</span>
              <div class="row gap8 wrap">
                <span class="cert-pill">${tr('ISO 45001:2018 (An toàn Sức khỏe Lao động)', 'ISO 45001:2018 (Occupational Health & Safety)')}</span>
                <span class="cert-pill">${tr('FSSC 22000 (An toàn Thực phẩm Quốc tế)', 'FSSC 22000 (Global Food Safety)')}</span>
                <span class="cert-pill">HACCP</span>
                <span class="cert-pill">HALAL &amp; KOSHER</span>
                <span class="cert-pill">Zero Lost Time Injury</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* === CARD DESIGNER COMPONENT (FREESTYLE, TEMPLATE FULL, MANUAL) === */
