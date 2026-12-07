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
    const title = `${esc(status.label)} · ${status.count} hồ sơ`;
    const color = `var(--st-${status.hue}-fg, var(--primary))`;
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
        <svg class="recruitment-pie" viewBox="0 0 200 200" role="group" aria-label="Biểu đồ hồ sơ tuyển dụng theo trạng thái">${pieSlices}</svg>
        <div class="recruitment-pie-tooltip" role="status" aria-live="polite" hidden></div>
      </div>
      <ul class="recruitment-status-legend" aria-label="Số hồ sơ theo trạng thái">
        <li class="recruitment-status-total"><span>Tổng hồ sơ</span><strong class="num">${total}</strong></li>
        ${counts.map(status => `<li class="recruitment-status-item ${status.count ? '' : 'is-empty'}">
          <span class="recruitment-status-dot" style="--status-color:var(--st-${status.hue}-fg, var(--primary))" aria-hidden="true"></span>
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
                <span class="badge danger" style="flex-shrink:0;font-weight:700">KHẨN CẤP</span>
                <strong style="color:var(--st-red-fg);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(n.title)}</strong>
              </div>
              <button type="button" class="btn danger" style="min-height:36px;padding:6px 14px;font-size:13px;flex-shrink:0" data-action="open-news" data-id="${n.id}">Xem chi tiết</button>
            </div>
          </div>
        `).join('');
      },
      wPlantPulseBanner: () => {
        const roleTitle = generalRoleTitle(u);
        const deptName = 'Nhà máy iLD Coffee';

        return `
          <div class="dashboard-widget g-span-12 plant-pulse-banner">
            <div class="plant-pulse-inner">
              <!-- Cột trái: Định danh & Đơn vị công tác chuẩn doanh nghiệp -->
              <div class="plant-pulse-left">
                <div class="row gap12 items-center">
                  <div class="plant-avatar-wrap">
                    ${avatar(u.id, 'lg')}
                    <span class="plant-live-status" title="Hệ thống vận hành trực tuyến"></span>
                  </div>
                  <div style="flex:1;min-width:0">
                    <div class="plant-greeting-row">
                      <span class="badge st-green" style="font-size:11px;font-weight:700">🟢 SCADA Trực tuyến</span>
                      <span class="crumb-separator" style="opacity:.4">·</span>
                      <span class="caption muted" style="font-weight:600">${shortDate(ENV.businessDate)}</span>
                    </div>
                    <h2 class="plant-user-name">${esc(u.name)} <span class="plant-user-badge">${esc(roleTitle)}</span></h2>
                    <p class="plant-user-sub">${esc(deptName)} <span class="plant-dept-dot">·</span> <strong>KCN Quốc tế Protrade, An Tây, Bến Cát</strong></p>
                  </div>
                </div>
              </div>

              <!-- Cột phải: Thông số vi mô nhà máy cà phê & Kỷ lục An toàn (Điều hướng sang trang chuyên sâu) -->
              <div class="plant-pulse-right">
                <div class="telemetry-chip-group">
                  <div class="telemetry-chip chip-lti clickable-telemetry" data-action="navigate" data-route="plant-telemetry" title="Xem chi tiết: Kỷ lục an toàn không tai nạn lao động theo chuẩn ISO 45001" role="button" tabindex="0">
                    <span class="telemetry-pulse-dot"></span>
                    <div class="telemetry-info">
                      <span class="telemetry-val">842 <small>ngày</small></span>
                      <span class="telemetry-lbl">Kỷ lục Zero LTI ↗</span>
                    </div>
                  </div>

                  <div class="telemetry-chip clickable-telemetry" data-action="navigate" data-route="plant-telemetry" title="Xem chi tiết: Áp suất buồng sấy thăng hoa chân không" role="button" tabindex="0">
                    <span class="telemetry-icon-box">${icon('snow', 'xs')}</span>
                    <div class="telemetry-info">
                      <span class="telemetry-val">0,5 <small>mbar</small></span>
                      <span class="telemetry-lbl">Sấy thăng hoa ↗</span>
                    </div>
                  </div>

                  <div class="telemetry-chip clickable-telemetry" data-action="navigate" data-route="plant-telemetry" title="Xem chi tiết: Độ ẩm kho nguyên liệu hạt cà phê xanh chuẩn LDC/Instanta" role="button" tabindex="0">
                    <span class="telemetry-icon-box">${icon('bean', 'xs')}</span>
                    <div class="telemetry-info">
                      <span class="telemetry-val">11,8%</span>
                      <span class="telemetry-lbl">Kho hạt xanh ↗</span>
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
            <h3>${icon('tools','sm')} Thao tác nhanh</h3>
            <span class="badge neutral" style="font-size:10.5px">Kỹ sư & Nhân sự</span>
          </div>
          <div class="dashboard-widget-body" style="padding:12px 14px">
            <div class="shortcuts-grid">
              <button type="button" class="shortcut-grid-tile" data-action="new-ticket">
                <div class="shortcut-icon-box tile-dark">
                  ${icon('plus','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">Gửi yêu cầu HR</div>
                  <div class="shortcut-hint">Lương, công, bảo hiểm</div>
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
                  <div class="shortcut-title">Gửi thiệp tri ân</div>
                  <div class="shortcut-hint">Tặng hạt tổ chuyền</div>
                </div>
              </button>

              <button type="button" class="shortcut-grid-tile" data-action="navigate" data-route="birthday">
                <div class="shortcut-icon-box tile-pink">
                  ${icon('cake','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">Lịch & Sinh nhật</div>
                  <div class="shortcut-hint">Kỷ niệm & thiệp ẩn</div>
                </div>
              </button>

              <button type="button" class="shortcut-grid-tile" data-action="navigate" data-route="ticket-lookup">
                <div class="shortcut-icon-box tile-blue">
                  ${icon('search','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">Tra cứu #TKT</div>
                  <div class="shortcut-hint">Theo dõi tiến độ ẩn danh</div>
                </div>
              </button>

              <button type="button" class="shortcut-grid-tile" data-action="navigate" data-route="plant-telemetry">
                <div class="shortcut-icon-box tile-teal">
                  ${icon('shield','sm')}
                </div>
                <div class="shortcut-copy">
                  <div class="shortcut-title">Giám sát Phân xưởng</div>
                  <div class="shortcut-hint">Thông số & ISO 45001</div>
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
              <h3 ${headerH3Style}>${icon('ticket','sm')} Phiếu sự vụ của tôi (${mine.length})</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="tickets">Xem tất cả</button>
            </div>
            <div class="dashboard-widget-body stack gap8" ${bodyStyle}>
              ${mine.length ? mine.slice(0, 3).map(t => {
                const s = ticketSla(t);
                const rem = Math.min(s.remaining, s.hard);
                const isLate = s.overdue;
                const isSoon = s.soon;
                const isWaiting = t.status === 'waiting';
                const slaText = isWaiting ? 'Đang đóng băng' : isLate ? `Trễ ${Math.abs(rem)}d` : rem === 0 ? 'Hôm nay' : `${rem}d còn`;
                const progressPct = Math.max(10, Math.min(100, Math.round(((7 - Math.max(0, s.remaining)) / 7) * 100)));
                const barColor = isLate ? 'var(--danger)' : isWaiting ? 'var(--st-blue-fg)' : isSoon ? '#F59E0B' : '#10B981';

                return `
                  <div class="p-2 ticket-row-hover" style="border:1px solid var(--line);border-radius:8px;background:var(--soft);cursor:pointer;padding:10px 12px" data-action="open-ticket" data-id="${t.id}">
                    <div class="between items-center wrap gap8">
                      <div class="row gap8 items-center" style="min-width:0;flex:1 1 auto;margin-right:12px">
                        <span class="badge neutral t-code" style="flex-shrink:0">${esc(t.code || ('#TKT-' + t.id))}</span>
                        <strong class="t-label fw-semibold" style="color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.title)}</strong>
                        ${t.anonymous ? `<span class="badge st-red t-micro" style="padding:1px 5px;flex-shrink:0">${icon('lock','xs')} Ẩn danh</span>` : ''}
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
                  <p class="small mt8">Bạn chưa có phiếu sự vụ nào đang mở.</p>
                  <button type="button" class="btn primary mt8" style="min-height:32px;font-size:12px;padding:4px 12px" data-action="new-ticket">
                    ${icon('plus','sm')} Gửi yêu cầu HR mới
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
              <h3>${icon('news','sm')} Bản tin mới</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="news">Xem tất cả</button>
            </div>
            <div class="dashboard-widget-body stack gap8" style="padding:10px 12px">
              ${news.length ? news.map(n => `
                <div class="p-2 mini-news-card" style="border:1px solid var(--line);border-radius:6px;background:var(--soft);cursor:pointer;transition:all .15s ease" data-action="open-news" data-id="${n.id}">
                  <div class="between items-center mb2">
                    <span class="badge ${n.audience === 'SAFETY' ? 'st-amber' : 'neutral'}" style="font-size:10px;padding:1px 5px">
                      ${n.audience === 'SAFETY' ? icon('shield','xs') + ' An toàn' : 'Nội bộ'}
                    </span>
                    <span class="caption muted" style="font-size:10.5px">${shortDate(n.date || ENV.businessDate)}</span>
                  </div>
                  <strong style="font-size:12.5px;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.3">${esc(n.title)}</strong>
                </div>
              `).join('') : '<p class="small muted p-2 text-center">Chưa có bản tin mới.</p>'}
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
              <h3>${icon('cake','sm')} Sinh nhật hôm nay</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="birthday">Lịch sinh nhật</button>
            </div>
            <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
              ${bdays.length ? bdays.map(p => `
                <div class="between items-center wrap gap8 p-2" style="background:var(--soft);border-radius:6px;border:1px solid var(--line)">
                  <div class="row gap8 items-center">
                    ${avatar(p.id)}
                    <div>
                      <strong style="font-size:13px;color:var(--ink)">${esc(p.name)}</strong>
                      <div class="caption muted" style="font-size:11px">${esc(generalRoleTitle(p))}</div>
                    </div>
                  </div>
                  <button type="button" class="btn primary" style="min-height:28px;padding:2px 10px;font-size:11px" data-action="birthday-wish" data-id="${p.id}">${icon('send','sm')} Chúc mừng</button>
                </div>
              `).join('') : ''}
              ${secrets.length ? `
                <div class="row between items-center wrap gap8 p-2" style="background:var(--st-amber-bg);border-radius:6px;border:1px solid var(--st-amber-bd)">
                  <div class="row gap8 items-center">
                    <span style="font-size:16px">🎂</span>
                    <span class="small font-medium" style="color:var(--st-amber-fg)">Có ${secrets.length} đồng nghiệp bí mật hôm nay!</span>
                  </div>
                  <button type="button" class="btn" style="min-height:28px;padding:2px 10px;font-size:11px;background:#fff;border-color:var(--st-amber-bd)" data-action="birthday-secret">Gửi thiệp ẩn</button>
                </div>
              ` : ''}
              ${!bdays.length && !secrets.length ? `
                <div class="text-center p-3 muted">
                  ${icon('cake','lg')}
                  <p class="small mt4">Hôm nay không có sinh nhật nào.</p>
                  <button type="button" class="text-link mt4" style="font-size:11px" data-action="navigate" data-route="birthday">Xem lịch sinh nhật tháng →</button>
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
              <h3>${icon('heartHand','sm')} Hũ Cà Phê Tri Ân</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="recognition">Xem tất cả</button>
            </div>
            <div class="dashboard-widget-body stack gap10" style="padding:12px 14px">
              <div class="between items-center p-2" style="background:var(--soft);border-radius:8px;border:1px solid var(--line);gap:12px">
                <div style="width:36px;height:46px;flex-shrink:0;color:var(--primary)">
                  ${jarMarkup(count)}
                </div>
                <div style="flex:1;min-width:0">
                  <div class="between items-center">
                    <strong class="num" style="font-size:15px;color:var(--ink)">${Math.min(40, count)} / 40 Hạt</strong>
                    <span class="badge st-amber" style="font-size:10px;padding:1px 6px">Gắn kết nội bộ</span>
                  </div>
                  <div class="caption muted mt2" style="font-size:11px">
                    ${count >= 40 ? '🎉 Đã đạt mốc tiệc trà kết nối tháng!' : `Cần thêm ${40 - count} hạt để chạm mốc tiệc trà`}
                  </div>
                </div>
              </div>
              ${latest ? `
                <div class="p-2" style="background:var(--page);border-radius:6px;border-left:3px solid var(--primary);font-size:12px">
                  <div class="between items-center caption muted mb2">
                    <span>Từ <strong>${esc(personName(latest.sender))}</strong></span>
                    <span>${shortDate(latest.date)}</span>
                  </div>
                  <div style="color:var(--ink);font-style:italic;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">"${esc(latest.message)}"</div>
                </div>
              ` : `
                <p class="caption muted text-center p-2 mb0" style="font-size:11.5px">Chưa có thiệp tri ân mới trong hộp thư.</p>
              `}
              <button type="button" class="btn ghost w100" style="min-height:30px;font-size:11.5px;justify-content:center" data-action="new-card">
                ${icon('plus','sm')} Gửi thiệp cảm ơn đồng đội
              </button>
            </div>
          </div>
        `;
      },
      wCremaQuick: () => `
        <div class="dashboard-widget">
          <div class="dashboard-widget-header"><h3>${icon('bean','sm')} Tra cứu HSE với Crema</h3></div>
          <div class="dashboard-widget-body stack gap8">
            <div class="row gap8 wrap">
              <button type="button" class="btn ghost" data-action="crema-suggestion" data-index="0">Khóa hãm LOTO</button>
              <button type="button" class="btn ghost" data-action="crema-suggestion" data-index="1">Trang bị PPE</button>
              <button type="button" class="btn ghost" data-action="crema-suggestion" data-index="2">Quy chuẩn Hot Work</button>
            </div>
          </div>
        </div>
      `,
      wSafetyNews: () => {
        const n = (db.news || []).find(item => item.audience === 'SAFETY') || db.news[0];
        return `
          <div class="dashboard-widget">
            <div class="dashboard-widget-header"><h3>${icon('shield','sm')} Bản tin An toàn kỹ thuật</h3></div>
            <div class="dashboard-widget-body">
              ${n ? `<strong>${esc(n.title)}</strong><p class="small muted mt4">${esc(n.body[0]||'')}</p>` : '<p class="small muted">Chưa có tin.</p>'}
            </div>
          </div>
        `;
      },
      wExpiringDocs: () => {
        const expiring = (db.documents || []).filter(d => docStatus(d) === 'valid').slice(0, 2);
        return `
          <div class="dashboard-widget">
            <div class="dashboard-widget-header"><h3>${icon('book','sm')} Quy chế đang áp dụng</h3><button type="button" class="text-link" data-action="navigate" data-route="library">Thư viện</button></div>
            <div class="dashboard-widget-body stack gap6">
              ${expiring.map(d => `<div class="between"><span class="small font-medium">${esc(d.title)}</span><span class="badge st-green">Còn hiệu lực</span></div>`).join('')}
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
                ${icon('chart','sm')} Hàng đợi ưu tiên
                ${overdue > 0 ? `<span class="badge danger" style="margin-left:6px">${overdue} quá hạn</span>` : ''}
              </h3>
              <button type="button" class="text-link" data-action="navigate" data-route="tickets">Xem tất cả</button>
            </div>
            <div class="dashboard-widget-body stack gap10" style="padding:14px 16px">
              <div class="stats home-kpi-4col" style="gap:8px">
                <div class="stat priority-kpi-item" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:8px 10px;text-align:center">
                  <div class="value num t-h2 priority-kpi-value ${overdue ? 'danger' : ''}">${overdue}</div>
                  <small class="t-micro fw-semibold priority-kpi-label">Quá hạn</small>
                </div>
                <div class="stat priority-kpi-item" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:8px 10px;text-align:center">
                  <div class="value num t-h2 priority-kpi-value ${soon ? 'warning' : ''}">${soon}</div>
                  <small class="t-micro fw-semibold priority-kpi-label">Sắp đến hạn</small>
                </div>
                <div class="stat priority-kpi-item" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:8px 10px;text-align:center">
                  <div class="value num t-h2 priority-kpi-value">${waiting}</div>
                  <small class="t-micro fw-semibold priority-kpi-label">Chờ bổ sung</small>
                </div>
                <div class="stat priority-kpi-item" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:8px 10px;text-align:center">
                  <div class="value num t-h2 priority-kpi-value success">${open}</div>
                  <small class="t-micro fw-semibold priority-kpi-label">Đang mở</small>
                </div>
              </div>
              <div class="stack gap6 pt4" style="border-top:1px solid var(--line)">
                ${queue.length ? queue.map(t => {
                  const s = ticketSla(t);
                  const rem = Math.min(s.remaining, s.hard);
                  const isLate = s.overdue;
                  const isSoon = s.soon;
                  const slaText = isLate ? `Trễ ${Math.abs(rem)}d` : rem === 0 ? 'Hôm nay' : `${rem}d còn`;
                  return `
                    <div class="between items-center wrap gap8 p-2 ticket-row-hover" style="cursor:pointer;border-bottom:1px solid var(--line);border-radius:4px" data-action="open-ticket" data-id="${t.id}">
                      <div class="row gap8 items-center" style="min-width:0;flex:1 1 auto;margin-right:12px">
                        <span class="badge neutral t-code" style="flex-shrink:0">${esc(t.code || ('#TKT-' + t.id))}</span>
                        <span class="small font-medium" title="${esc(t.title)}" style="${isLate ? 'color:var(--danger);font-weight:700' : 'color:var(--ink)'};overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.title)}</span>
                        ${t.anonymous ? `<span class="badge st-red t-micro" style="padding:1px 6px;flex-shrink:0">${icon('lock','sm')} Ẩn danh</span>` : ''}
                      </div>
                      <div class="row gap8 items-center" style="flex-shrink:0">
                        <span class="badge ${isLate ? 'st-red' : isSoon ? 'st-amber' : 'neutral'} t-micro fw-semibold">
                          ${isLate ? icon('alert','sm') : icon('clock','sm')} ${slaText}
                        </span>
                        ${statusBadge(t)}
                      </div>
                    </div>
                  `;
                }).join('') : '<p class="small muted p-3 text-center">Không có phiếu nào trong hàng đợi.</p>'}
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
              <h3>${icon('users','sm')} Phân loại Hồ sơ Tuyển dụng</h3>
              ${showProcessingSummary ? '<button type="button" class="text-link" data-action="navigate" data-route="recruitment">Quản lý hồ sơ →</button>' : ''}
            </div>
            <div class="dashboard-widget-body stack gap12 recruitment-body" style="padding:14px 16px">
              ${recruitmentDistributionMarkup(apps)}
              ${showProcessingSummary ? `<div class="between items-center wrap gap8 caption muted pt4" style="border-top:1px solid var(--line);font-size:11.5px"><span>Hồ sơ đang xử lý: <strong>${activeApps.length}</strong> ứng viên</span></div>` : ''}
              ${!showProcessingSummary ? '<div class="recruitment-footer"><button type="button" class="text-link" data-action="navigate" data-route="recruitment">Quản lý hồ sơ →</button></div>' : ''}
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
              <h3>${icon('checkCircle','sm')} Chờ xác nhận thử việc (${prob.length})</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="recruitment">Pipeline →</button>
            </div>
            <div class="dashboard-widget-body stack gap12" style="padding:14px 16px">
              ${prob.length ? prob.map(a => {
                const jobObj = S.jobs[a.job] || { title: a.position || 'Nhân sự thử việc', department: 'Sản xuất' };
                return `
                  <div class="row gap12 items-center">
                    <div style="width:42px;height:42px;border-radius:10px;background:var(--st-amber-bg);color:var(--st-amber-fg);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;border:1px solid var(--st-amber-bd);flex-shrink:0">
                      ${esc((a.candidate || 'U').charAt(0))}
                    </div>
                    <div style="flex:1;min-width:0">
                      <div class="between items-center">
                        <strong style="font-size:14px;color:var(--ink)">${esc(a.candidate)}</strong>
                        <span class="badge st-amber" style="font-size:11px;padding:2px 8px">${icon('clock','sm')} Thử việc</span>
                      </div>
                      <div class="caption muted" style="font-size:12px;margin-top:2px">${esc(jobObj.title)} · ${esc(jobObj.department)}</div>
                    </div>
                  </div>

                  ${a.probationPeriod ? `<div class="caption muted">${esc(a.probationPeriod)}</div>` : ''}

                  <div class="row gap8 items-center" style="margin-top:2px">
                    <button type="button" class="btn ${showConfirmAction ? '' : 'overview-profile-action'}" style="flex:1;min-height:36px;padding:6px 10px;font-size:12.5px" data-action="open-application" data-id="${a.id}">${icon('user','sm')} Xem hồ sơ</button>
                    ${showConfirmAction ? `<button type="button" class="btn primary" style="flex:1.4;min-height:36px;padding:6px 12px;font-size:12.5px;font-weight:600" data-action="confirm-trial" data-id="${a.id}">${icon('check','sm')} Xác nhận đạt</button>` : ''}
                  </div>
                `;
              }).join('') : `
                <div class="text-center p-3 muted">
                  ${icon('checkCircle','lg')}
                  <p class="small mt4">Không có hồ sơ chờ xác nhận.</p>
                </div>
              `}
            </div>
          </div>
        `;
      },
      wCremaFaq: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('bean','sm')} Trợ lý Crema HSE & HR</h3>
            <span class="badge st-green">${icon('checkCircle','sm')} Hoạt động 24/7</span>
          </div>
          <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
            <div class="row gap8 items-center p-2" style="background:var(--soft);border-radius:6px;border:1px solid var(--line)">
              <div style="width:32px;height:32px;border-radius:50%;background:var(--st-amber-bg);color:var(--st-amber-fg);display:flex;align-items:center;justify-content:center;flex-shrink:0">
                ${icon('bean','sm')}
              </div>
              <div style="flex:1;min-width:0">
                <div style="font-size:12px;font-weight:700;color:var(--ink)">Giải đáp tự động: 84%</div>
                <div class="caption muted" style="font-size:11px">Hỗ trợ tra cứu quy định HSE, LOTO, PCCC</div>
              </div>
            </div>
            <div class="stack gap4">
              <span class="caption muted" style="font-size:11px;font-weight:600">CHỦ ĐỀ ĐƯỢC KỸ SƯ HỎI NHIỀU:</span>
              <div class="row gap6 wrap">
                <button type="button" class="btn ghost" style="min-height:26px;padding:2px 8px;font-size:11px" data-action="navigate" data-route="chatbot">Khóa hãm LOTO</button>
                <button type="button" class="btn ghost" style="min-height:26px;padding:2px 8px;font-size:11px" data-action="navigate" data-route="chatbot">Trang bị PPE</button>
                <button type="button" class="btn ghost" style="min-height:26px;padding:2px 8px;font-size:11px" data-action="navigate" data-route="chatbot">Nghỉ phép & BHXH</button>
              </div>
            </div>
            <div class="pt4" style="border-top:1px solid var(--line)">
              <button type="button" class="btn ghost w100" style="min-height:30px;font-size:11px;justify-content:center" data-action="navigate" data-route="chatbot">
                ${icon('arrow','sm')} Mở hộp thoại Crema AI
              </button>
            </div>
          </div>
        </div>
      `,
      wKpiManager: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('chart','sm')} Chỉ số Quản trị Nhân sự (HRM)</h3>
            <span class="badge st-green">${icon('clock','sm')} Thời gian thực</span>
          </div>
          <div class="dashboard-widget-body hrm-kpi-grid" style="padding:14px 16px">
            <div style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:4px">
              <div class="between items-center">
                <span class="caption muted" style="font-size:11px;font-weight:600">ĐÚNG HẠN SLA</span>
                <span class="badge st-green" style="font-size:10px">Mục tiêu ≥95%</span>
              </div>
              <div class="value num success" style="font-size:26px;font-weight:800">96%</div>
              <div class="caption muted" style="font-size:11px">Chuẩn phản hồi & xử lý</div>
            </div>

            <div style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:4px">
              <div class="between items-center">
                <span class="caption muted" style="font-size:11px;font-weight:600">ĐIỂM CSAT</span>
                <span class="badge st-amber" style="font-size:10px">⭐ Xuất sắc</span>
              </div>
              <div class="value num" style="font-size:26px;font-weight:800">4.8 <span style="font-size:13px;color:var(--muted);font-weight:500">/ 5</span></div>
              <div class="caption muted" style="font-size:11px">110 lượt đánh giá</div>
            </div>

            <div style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:4px">
              <div class="between items-center">
                <span class="caption muted" style="font-size:11px;font-weight:600">PHIẾU ĐANG XỬ LÝ</span>
                <span class="badge st-blue" style="font-size:10px">Hàng đợi</span>
              </div>
              <div class="value num warning" style="font-size:26px;font-weight:800">${(db.tickets||[]).filter(t=>t.status!=='done').length}</div>
              <div class="caption muted" style="font-size:11px">Phân bổ cho Handler</div>
            </div>

            <div style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:4px">
              <div class="between items-center">
                <span class="caption muted" style="font-size:11px;font-weight:600">KHIẾU NẠI ẨN DANH</span>
                <span class="badge st-red" style="font-size:10px">Bảo mật</span>
              </div>
              <div class="value num danger" style="font-size:26px;font-weight:800">${(db.tickets||[]).filter(t=>t.anonymous&&t.status!=='done').length}</div>
              <div class="caption muted" style="font-size:11px">Chỉ Trưởng phòng & TGD</div>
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
              <h3>${icon('shield','sm')} Bản tin chờ duyệt (${pNews.length})</h3>
              ${pNews.length > 3 ? `<button type="button" class="text-link" data-action="navigate" data-route="news">Xem tất cả</button>` : ''}
            </div>
            <div class="dashboard-widget-body stack gap8" style="padding:14px 16px">
              ${show.length ? show.map(n => `
                <div class="between items-center p-2 ticket-row-hover" style="cursor:pointer;border-bottom:1px solid var(--line);border-radius:4px" data-action="open-news" data-id="${n.id}">
                  <span class="small font-medium">${esc(n.title)}</span>
                  <span class="badge st-amber">Chờ duyệt</span>
                </div>
              `).join('') : `
                <div class="p-3" style="background:var(--soft);border:1px solid var(--line);border-radius:6px;display:flex;align-items:center;gap:12px">
                  <div style="width:32px;height:32px;border-radius:50%;background:var(--st-green-bg);color:var(--st-green-fg);display:flex;align-items:center;justify-content:center;flex-shrink:0">
                    ${icon('checkCircle','sm')}
                  </div>
                  <div style="flex:1">
                    <div style="font-size:12px;font-weight:700;color:var(--ink)">Không có bản tin nào chờ duyệt</div>
                  </div>
                </div>
              `}
              <div class="between items-center pt4" style="border-top:1px solid var(--line)">
                <button type="button" class="btn ghost" style="min-height:28px;padding:2px 10px;font-size:11px" data-action="compose-news">${icon('plus','sm')} Soạn tin mới</button>
              </div>
            </div>
          </div>
        `;
      },
      wSlaChartMini: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('chart','sm')} Tiến độ & Hiệu suất SLA</h3>
            <button type="button" class="text-link" data-action="navigate" data-route="sla-report">Báo cáo SLA</button>
          </div>
          <div class="dashboard-widget-body stack gap10" style="padding:14px 16px">
            <div class="between items-center">
              <div>
                <span class="caption muted" style="font-size:11px;font-weight:600">THỜI GIAN PHẢN HỒI BÌNH QUÂN</span>
                <div class="row gap8 items-baseline mt2">
                  <span class="num" style="font-size:24px;font-weight:800;color:var(--success)">2.4 giờ</span>
                  <span class="caption muted">/ Mục tiêu &lt; 4.0h</span>
                </div>
              </div>
              <div class="text-right">
                <span class="badge st-green" style="font-weight:700;font-size:12px">Đạt: 96%</span>
              </div>
            </div>

            <div style="background:var(--soft);border-radius:999px;height:10px;overflow:hidden;border:1px solid var(--line)">
              <div style="width:96%;height:100%;background:linear-gradient(90deg, #2E7D32, #4CAF50);border-radius:999px;transition:width 0.4s ease"></div>
            </div>

            <div class="between items-center caption muted" style="font-size:11px">
              <span>✅ 92 phiếu xử lý trước hạn</span>
              <span>⚠️ 4 phiếu sát trần 15 ngày</span>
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
              <h3>${icon('lock','sm')} Phiếu ẩn danh đang mở (${conf.length})</h3>
              ${conf.length > 3 ? `<button type="button" class="text-link" data-action="navigate" data-route="tickets">Xem tất cả</button>` : ''}
            </div>
            <div class="dashboard-widget-body stack gap6" style="padding:12px 14px">
              ${show.length ? show.map(t => `
                <div class="between items-center p-2 ticket-row-hover" style="cursor:pointer;border-bottom:1px solid var(--line);border-radius:4px" data-action="open-ticket" data-id="${t.id}">
                  <div class="row gap8 items-center" style="min-width:0;flex:1">
                    <span class="badge neutral t-code">${esc(t.code || '#TKT')}</span>
                    <span class="small font-medium" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.title)}</span>
                  </div>
                  <span class="badge st-red t-micro">${icon('lock','sm')} Bảo mật cao</span>
                </div>
              `).join('') : '<p class="small muted p-3 text-center">Không có phiếu ẩn danh đang mở.</p>'}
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
              <h3>${icon('lock','sm')} Khiếu nại bảo mật / Ẩn danh</h3>
              <button type="button" class="btn ghost" style="min-height:28px;padding:2px 10px;font-size:11px" data-action="navigate" data-route="tickets">Xem chi tiết</button>
            </div>
            <div class="dashboard-widget-body stack gap10" style="padding:14px 16px">
              <div class="between items-center p-3" style="background:var(--soft);border-radius:8px;border:1px solid var(--line)">
                <div>
                  <div class="caption muted" style="font-weight:600;font-size:11px">ĐANG TIẾP NHẬN</div>
                  <div class="value num danger" style="font-size:28px;font-weight:800;line-height:1.1">${conf.length} <span style="font-size:13px;color:var(--muted);font-weight:500">vụ việc</span></div>
                </div>
                <div class="text-right">
                  <span class="badge st-green">${icon('checkCircle','sm')} 100% Trong hạn SLA</span>
                  <div class="caption muted mt4" style="font-size:11px">Chỉ TGD & Trưởng phòng HR tiếp cận</div>
                </div>
              </div>
              <div class="stack gap6">
                ${conf.slice(0, 2).map(t => `
                  <div class="between items-center p-2 ticket-row-hover" style="border-bottom:1px solid var(--line);cursor:pointer;border-radius:4px" data-action="open-ticket" data-id="${t.id}">
                    <div class="row gap8 items-center" style="min-width:0;flex:1">
                      <span class="badge neutral t-code">${esc(t.code || '#TKT')}</span>
                      <span class="small font-medium" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.title)}</span>
                    </div>
                    <span class="badge st-red t-micro">Bảo mật cao</span>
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
            <h3>${icon('chart','sm')} Chỉ số Vận hành Toàn nhà máy</h3>
            <span class="badge st-green">${icon('shield','sm')} Chuẩn ISO 45001 & Tự động hóa</span>
          </div>
          <div class="dashboard-widget-body exec-kpi-grid" style="padding:16px 18px">
            <div class="exec-metric-card" style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:6px">
              <div class="between items-center">
                <span class="caption muted" style="font-weight:600;font-size:11px">HIỆU SUẤT VẬN HÀNH</span>
                <span class="badge st-green" style="font-size:11px">▲ +0.4% tháng</span>
              </div>
              <div class="value num success" style="font-size:32px;font-weight:800;line-height:1.1">98.2%</div>
              <div class="caption muted" style="font-size:11px">Dây chuyền sấy lạnh & sấy phun tự động</div>
            </div>

            <div class="exec-metric-card" style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:6px">
              <div class="between items-center">
                <span class="caption muted" style="font-weight:600;font-size:11px">AN TOÀN LAO ĐỘNG LTI</span>
                <span class="badge st-green" style="font-size:11px">Kỷ lục ISO 45001</span>
              </div>
              <div class="value num success" style="font-size:32px;font-weight:800;line-height:1.1">842 <span style="font-size:14px;color:var(--muted);font-weight:500">ngày</span></div>
              <div class="caption muted" style="font-size:11px">Kỷ lục Zero LTI — Không tai nạn mất ngày công</div>
            </div>

            <div class="exec-metric-card" style="background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:6px">
              <div class="between items-center">
                <span class="caption muted" style="font-weight:600;font-size:11px">HÀI LÒNG NỘI BỘ (CSAT)</span>
                <span class="badge st-amber" style="font-size:11px">⭐ 96% Đúng hạn</span>
              </div>
              <div class="value num" style="font-size:32px;font-weight:800;line-height:1.1">4.9 <span style="font-size:14px;color:var(--muted);font-weight:500">/ 5.0</span></div>
              <div class="caption muted" style="font-size:11px">Đánh giá từ 110 kỹ sư & nhân sự nhà máy</div>
            </div>
          </div>
        </div>
      `,
      wEmergencySign: (cls = '') => {
        const emerg = (db.news || []).filter(n => n.emergency && !n.signedBy);
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header">
              <h3>${icon('alert','sm')} Thông báo khẩn cần ký (${emerg.length})</h3>
              <button type="button" class="text-link" data-action="navigate" data-route="news">Lịch sử điều hành</button>
            </div>
            <div class="dashboard-widget-body stack gap10" style="padding:16px 18px">
              ${emerg.length ? emerg.map(n => `
                <div class="between items-center wrap gap8 p-3" style="border:1px solid var(--st-red-bd);background:var(--st-red-bg);border-radius:8px;cursor:pointer" data-action="open-news" data-id="${n.id}">
                  <div class="row gap10 items-center">
                    <span style="color:var(--danger)">${icon('alert','sm')}</span>
                    <strong style="color:var(--st-red-fg);font-size:13px">${esc(n.title)}</strong>
                  </div>
                  <button class="btn danger" style="min-height:30px;padding:2px 12px;font-size:12px">Ký duyệt</button>
                </div>
              `).join('') : `
                <div class="p-3" style="background:var(--soft);border:1px solid var(--line);border-radius:8px;display:flex;align-items:center;gap:14px">
                  <div style="width:40px;height:40px;border-radius:50%;background:var(--st-green-bg);color:var(--st-green-fg);border:1px solid var(--st-green-bd);display:flex;align-items:center;justify-content:center;flex-shrink:0">
                    ${icon('checkCircle','sm')}
                  </div>
                  <div style="flex:1;min-width:0">
                    <div style="font-weight:700;font-size:13px;color:var(--ink)">Không có thông báo khẩn chờ ký</div>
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
          <div class="dashboard-widget-header"><h3>${icon('shield','sm')} Chờ phê duyệt</h3></div>
          <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
            <div class="between items-center wrap gap8"><span>Bản tin <strong class="num">${pendingNews}</strong></span><button type="button" class="btn ghost" data-action="home-primary">Xem bản tin</button></div>
            <div class="between items-center wrap gap8"><span>Thiệp công khai <strong class="num">${pendingCards}</strong></span><button type="button" class="btn ghost" data-action="open-recognition-pending">Xem thiệp</button></div>
          </div>
        </div>`;
      },
      wRecruitPositions: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header">
            <h3>${icon('users','sm')} Kế hoạch Tuyển dụng Trọng điểm</h3>
            <button type="button" class="text-link" data-action="navigate" data-route="recruitment">Xem tất cả</button>
          </div>
          <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
            ${S.jobs.slice(0, 3).map(j => `
              <div class="between items-center wrap gap8 p-2 ticket-row-hover" style="border-bottom:1px solid var(--line);border-radius:4px">
                <div class="row gap8 items-center wrap">
                  <span class="badge st-blue" style="font-size:11px">${icon('briefcase','sm')} ${esc(j.department)}</span>
                  <strong style="font-size:13px;color:var(--ink)">${esc(j.title)}</strong>
                </div>
                <div class="row gap8 items-center">
                  <span class="badge neutral">${j.openings} chỉ tiêu</span>
                  <span class="caption muted" style="font-size:11px">Hạn: ${esc(j.deadline)}</span>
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
            <h3>${icon('heartHand','sm')} Hũ cà phê Tri ân Nhà máy</h3>
            <button type="button" class="text-link" data-action="navigate" data-route="recognition">Tường tri ân</button>
          </div>
          <div class="dashboard-widget-body stack gap8" style="padding:12px 14px">
            <div class="between items-center p-2" style="background:var(--soft);border-radius:6px;border:1px solid var(--line)">
              <div class="row gap8 items-center">
                <div style="width:32px;height:32px;border-radius:50%;background:var(--st-amber-bg);color:var(--st-amber-fg);display:flex;align-items:center;justify-content:center">
                  ${icon('bean','sm')}
                </div>
                <div>
                  <div class="value num" style="font-size:22px;font-weight:800;line-height:1.1">${approvedCount}</div>
                  <small class="caption muted">Hạt cà phê đã gửi</small>
                </div>
              </div>
              <span class="badge st-green">Gắn kết 92%</span>
            </div>
            <div class="caption muted text-center" style="font-size:11px">Lan tỏa văn hóa cảm ơn giữa các tổ chuyền sản xuất</div>
          </div>
        </div>
      `;
      },
      wApprovalsDept: (cls = '') => {
        const pendNews = (db.news || []).filter(n => canApproveNews(n, u)).length;
        const pendCards = (db.cards || []).filter(c => canModerateCard(c, u)).length;
        return `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('shield','sm')} Duyệt tin & Thiệp bộ phận</h3></div>
          <div class="dashboard-widget-body stack gap8">
            ${(pendNews || pendCards) ? `
              ${pendNews ? `<div class="between items-center wrap gap8"><span class="small">Bản tin chuyên môn chờ duyệt</span><button type="button" class="btn primary sm" data-action="home-primary">${pendNews} bài · Duyệt</button></div>` : ''}
              ${pendCards ? `<div class="between items-center wrap gap8"><span class="small">Thiệp công khai chờ duyệt</span><button type="button" class="btn ghost sm" data-action="open-recognition-pending">${pendCards} thiệp · Xem</button></div>` : ''}
            ` : '<p class="small muted">Không có bản tin nội bộ hoặc thiệp công khai đang chờ duyệt.</p>'}
          </div>
        </div>
      `;
      },
      wDeptRecognition: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('award','sm')} Thiệp tri ân nội bộ</h3></div>
          <div class="dashboard-widget-body"><div class="stat"><div class="value num success">18 / 40</div><small>Hạt cà phê tích lũy tháng này</small></div></div>
        </div>
      `,
      wMyReferrals: (cls = '') => {
        const refs = (db.applications || []).filter(a => a.owner === u.id);
        return `
          <div class="dashboard-widget ${cls}">
            <div class="dashboard-widget-header"><h3>${icon('users','sm')} Hồ sơ tôi đã giới thiệu (${refs.length})</h3></div>
            <div class="dashboard-widget-body stack gap6">
              ${refs.length ? refs.map(a => `<div class="between"><span class="small font-medium">${esc(a.candidate)}</span>${applicationStatusBadge(a)}</div>`).join('') : '<p class="small muted">Bạn chưa giới thiệu ứng viên nào.</p>'}
            </div>
          </div>
        `;
      },
      wNewsPipeline: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('news','sm')} Đường ống Bản tin Truyền thông</h3><button type="button" class="btn primary" style="min-height:28px;padding:2px 8px;font-size:11px" data-action="compose-news">Soạn tin</button></div>
          <div class="dashboard-widget-body row gap8 wrap">
            <div class="stat"><div class="value num">${db.news.filter(n=>n.status==='published').length}</div><small>Đã đăng</small></div>
            <div class="stat"><div class="value num warning">${db.news.filter(n=>n.status==='pending').length}</div><small>Chờ duyệt</small></div>
            <div class="stat"><div class="value num danger">${db.news.filter(n=>n.status==='rejected').length}</div><small>Bị từ chối</small></div>
          </div>
        </div>
      `,
      wNewsReadRate: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('chart','sm')} Tỷ lệ đọc bản tin</h3></div>
          <div class="dashboard-widget-body"><div class="stat"><div class="value num success">84%</div><small>Nhân sự đã đọc các thông báo chính</small></div></div>
        </div>
      `,
      wExpiringNews: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('clock','sm')} Bản tin sắp hết hạn</h3></div>
          <div class="dashboard-widget-body"><p class="small muted">Không có bản tin nào sắp hết hạn trong 7 ngày tới.</p></div>
        </div>
      `,
      wNewsReactions: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('heart','sm')} Tương tác & Phản ứng</h3></div>
          <div class="dashboard-widget-body"><div class="stat"><div class="value num">42</div><small>Lượt thả tim và vỗ tay trong tuần</small></div></div>
        </div>
      `,
      wComposeShortcut: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('file','sm')} Soạn thảo</h3></div>
          <div class="dashboard-widget-body"><button type="button" class="btn primary w100" data-action="compose-news">Soạn bản tin mới</button></div>
        </div>
      `,
      wSystemAccounts: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('users','sm')} Quản lý tài khoản</h3></div>
          <div class="dashboard-widget-body stats" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div class="stat"><div class="value num">${db.people.length}</div><small>Tổng tài khoản</small></div>
            <div class="stat"><div class="value num warning">${db.people.filter(p=>p.mustChange).length}</div><small>Cần đổi mật khẩu</small></div>
          </div>
        </div>
      `,
      wPasswordResetReq: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('lock','sm')} Yêu cầu bảo mật</h3></div>
          <div class="dashboard-widget-body"><button type="button" class="btn ghost danger w100" data-action="reset-password-flag">Đặt cờ đổi mật khẩu</button></div>
        </div>
      `,
      wAdminActions: (cls = '') => `
        <div class="dashboard-widget ${cls}">
          <div class="dashboard-widget-header"><h3>${icon('tools','sm')} Thao tác quản trị</h3></div>
          <div class="dashboard-widget-body row gap8 wrap">
            <button type="button" class="btn primary" data-action="provision">${icon('plus','sm')} Cấp tài khoản</button>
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
      ['Chờ phân loại', ticketRecords.filter(t => t.status === 'new' && !t.pendingClosure).length, 'blue'],
      ['Đã giao', ticketRecords.filter(t => t.status === 'assigned' && !t.pendingClosure).length, 'violet'],
      ['Đang xử lý', ticketRecords.filter(t => t.status === 'progress' && !t.pendingClosure).length, 'amber'],
      ['Chờ bổ sung', ticketRecords.filter(t => t.status === 'waiting' && !t.pendingClosure).length, 'slate'],
      ['Chờ đánh giá', ticketRecords.filter(t => t.pendingClosure && t.status !== 'done').length, 'violet'],
      ['Đã hoàn tất', ticketRecords.filter(t => t.status === 'done').length, 'green']
    ];
    const barChart = (title, rows) => {
      const maximum = Math.max(1, ...rows.map(row => row[1]));
      const total = rows.reduce((sum, row) => sum + row[1], 0);
      return `<section class="overview-chart ticket-status-chart" aria-label="${esc(title)}">
        <header class="overview-chart-header"><h3>${esc(title)}</h3><span class="overview-chart-total num">${total} phiếu</span></header>
        <div class="overview-chart-rows">${rows.map(([label, value, hue]) => `<div class="overview-chart-row ${value ? '' : 'is-empty'}" style="--chart-status-color:var(--st-${hue}-fg, var(--primary));--chart-status-bg:var(--st-${hue}-bg, var(--soft))">
          <span class="overview-chart-label"><span class="overview-status-dot" aria-hidden="true"></span>${esc(label)}</span>
          <span class="overview-bar-track" aria-hidden="true"><span class="overview-bar" style="width:${value / maximum * 100}%"></span></span>
          <strong class="num">${value}</strong>
        </div>`).join('')}</div>
      </section>`;
    };
    const ticketChart = barChart('Trạng thái phiếu', statusRows);
    const recruitChart = () => `<section class="overview-chart recruitment-overview-chart" aria-label="Hồ sơ theo trạng thái">
      <header class="overview-chart-header"><h3>Hồ sơ theo trạng thái</h3></header>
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
          <span class="badge st-red nowrap">KHẨN</span>
          <span class="m-emg-title">${esc(emgItem.title)}</span>
          <span class="m-flat-chev" aria-hidden="true">${icon('right', 'xs')}</span>
        </button>
      ` : '';

      const overdueCount = openTickets.filter(t => ticketSla(t).overdue).length;
      const newCount = openTickets.filter(t => t.status === 'new').length;
      const pendingNews = (db.news || []).filter(n => n.status === 'published' && canReadNews(n, u) && !(n.readBy || []).includes(u.id));
      const pendingApproveNews = (db.news || []).filter(n => n.status === 'pending' && canApproveNews(n, u));
      const pendingCards = (db.cards || []).filter(c => canModerateCard(c, u));
      const unreadBdays = weekBirthdays(u).length;

      let kpis = [];
      let secTitle = 'Việc cần xử lý';
      let rowsHtml = '';

      if (role === 'HR_HANDLER' || role === 'HR_MANAGER') {
        kpis = [
          { val: overdueCount, lbl: 'Phiếu quá hạn', danger: overdueCount > 0, route: 'tickets' },
          { val: newCount, lbl: 'Chờ phân loại', route: 'tickets' },
          { val: pendingApps.length, lbl: 'Hồ sơ UV', route: 'recruitment' }
        ];
        const sorted = openTickets.slice().sort((a, b) => ticketSla(a).remaining - ticketSla(b).remaining).slice(0, 5);
        rowsHtml = sorted.map(t => {
          const sla = ticketSla(t);
          const rem = Math.min(sla.remaining, sla.hard);
          const dueTxt = t.status === 'waiting' ? 'Đóng băng' : sla.overdue ? `Trễ ${Math.abs(rem)}d` : rem === 0 ? 'Hôm nay' : `Còn ${rem}d`;
          return mFlatRow({
            code: t.code,
            title: t.title,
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
          { val: approveTotal, lbl: 'Chờ phê duyệt', danger: approveTotal > 0, route: 'news' },
          { val: overdueCount, lbl: 'Quá hạn SLA', danger: overdueCount > 0, route: 'tickets' },
          { val: pendingApps.length, lbl: 'Hồ sơ UV', route: 'recruitment' }
        ];
        secTitle = 'Cần phê duyệt & giám sát';
        rowsHtml = [
          ...pendingApproveNews.slice(0, 3).map(n => mFlatRow({
            code: n.emergency ? 'KHẨN' : 'BẢN TIN',
            title: n.title,
            badgeHtml: `<span class="badge st-amber">Chờ duyệt</span>`,
            metaLeft: personName(n.author),
            action: 'open-news',
            id: n.id,
            urgent: !!n.emergency
          })),
          ...openTickets.filter(t => ticketSla(t).overdue || t.anonymous).slice(0, 3).map(t => mFlatRow({
            code: t.code,
            title: t.title,
            badgeHtml: statusBadge(t),
            metaLeft: t.anonymous ? 'Báo cáo bảo mật' : serviceTypeLabel(t),
            metaRight: ticketSla(t).overdue ? `Trễ ${Math.abs(ticketSla(t).remaining)}d` : '',
            urgent: ticketSla(t).overdue,
            secure: !!t.anonymous,
            action: 'open-ticket',
            id: t.id
          }))
        ].join('');
      } else if (role === 'DIGITAL_ADMIN') {
        const rejectedNews = (db.news || []).filter(n => n.status === 'rejected' && canReadNews(n, u));
        kpis = [
          { val: (db.news || []).filter(n => n.status === 'pending').length, lbl: 'Chờ duyệt', route: 'news' },
          { val: rejectedNews.length, lbl: 'Cần sửa', danger: rejectedNews.length > 0, route: 'news' },
          { val: (db.news || []).filter(n => n.status === 'published').length, lbl: 'Đã đăng', route: 'news' }
        ];
        secTitle = 'Bản tin cần theo dõi';
        rowsHtml = [...rejectedNews, ...(db.news || []).filter(n => n.status === 'pending')].slice(0, 5).map(n => mFlatRow({
          code: n.docNo || n.category || 'TIN',
          title: n.title,
          badgeHtml: `<span class="badge ${n.status === 'rejected' ? 'st-red' : 'st-amber'}">${n.status === 'rejected' ? 'Cần sửa' : 'Chờ duyệt'}</span>`,
          metaLeft: dateLabel(n.published || n.effective),
          action: 'open-news',
          id: n.id
        })).join('');
      } else if (role === 'SUPER_ADMIN') {
        const mustReset = (db.people || []).filter(p => p.mustChange);
        kpis = [
          { val: (db.people || []).length, lbl: 'Tài khoản', route: 'settings' },
          { val: mustReset.length, lbl: 'Đổi mật khẩu', danger: mustReset.length > 0, route: 'settings' },
          { val: (db.documents || []).length, lbl: 'Văn bản', route: 'library' }
        ];
        secTitle = 'Quản trị hệ thống';
        rowsHtml = [
          mFlatRow({ iconLeft: 'plus', title: 'Cấp tài khoản mới', metaLeft: 'Tạo tài khoản nhân sự & kỹ sư', action: 'provision' }),
          mFlatRow({ iconLeft: 'shield', title: 'Phân quyền & Dữ liệu hệ thống', metaLeft: 'Kiểm tra RBAC và sao lưu nội bộ', action: 'settings' }),
          ...mustReset.slice(0, 3).map(p => mFlatRow({
            code: p.id,
            title: p.name,
            badgeHtml: `<span class="badge st-amber">Đổi MK</span>`,
            metaLeft: generalRoleTitle(p),
            action: 'settings'
          }))
        ].join('');
      } else {
        // EMPLOYEE_FACTORY, ENGINEER, DEPT_MANAGER
        const approvals = role === 'DEPT_MANAGER' ? (pendingApproveNews.length + pendingCards.length) : 0;
        kpis = [
          { val: openTickets.length, lbl: 'Phiếu đang mở', route: 'tickets' },
          role === 'DEPT_MANAGER'
            ? { val: approvals, lbl: 'Chờ duyệt', danger: approvals > 0, route: 'news' }
            : { val: pendingNews.length, lbl: 'Tin chưa đọc', route: 'news' },
          { val: unreadBdays, lbl: 'Sinh nhật tuần', route: 'birthday' }
        ];
        secTitle = openTickets.length ? 'Phiếu & Tin mới nhất' : 'Cập nhật dành cho bạn';
        rowsHtml = [
          ...openTickets.slice(0, 3).map(t => {
            const sla = ticketSla(t);
            return mFlatRow({
              code: t.code,
              title: t.title,
              badgeHtml: statusBadge(t),
              metaLeft: serviceTypeLabel(t),
              metaRight: sla.overdue ? `Trễ ${Math.abs(sla.remaining)}d` : `Còn ${Math.max(0, sla.remaining)}d`,
              urgent: sla.overdue,
              action: 'open-ticket',
              id: t.id
            });
          }),
          ...pendingApproveNews.slice(0, 2).map(n => mFlatRow({
            code: 'CHỜ DUYỆT',
            title: n.title,
            badgeHtml: `<span class="badge st-amber">Duyệt tin</span>`,
            metaLeft: personName(n.author),
            action: 'open-news',
            id: n.id
          })),
          ...pendingNews.filter(n => !n.emergency).slice(0, 2).map(n => mFlatRow({
            code: n.category || 'BẢN TIN',
            title: n.title,
            metaLeft: dateLabel(n.published || n.effective),
            action: 'open-news',
            id: n.id
          })),
          mFlatRow({ iconLeft: 'coffee', title: 'Hỏi Crema AI về an toàn & PCCC', metaLeft: 'Tra cứu nhanh quy định nhà máy', action: 'navigate', extraAttr: 'data-route="chatbot"' })
        ].join('');
      }

      const actionsHtml = [
        engineer ? `<button type="button" class="m-icon-btn" data-action="navigate" data-route="plant-telemetry" aria-label="Phân xưởng">${icon('coffee', 'sm')}</button>` : '',
        `<button type="button" class="m-icon-btn" data-action="new-ticket" aria-label="Gửi phiếu">${icon('plus', 'sm')}</button>`
      ].filter(Boolean).join('');

      return `
        <div class="m-page">
          ${mTopbar({ title: 'Tổng quan', actionsHtml })}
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
            <button type="button" class="text-link" data-action="navigate" data-route="${role === 'SUPER_ADMIN' ? 'settings' : (role === 'DIGITAL_ADMIN' ? 'news' : 'tickets')}">Xem tất cả</button>
          </div>
          <div class="m-flat-list">
            ${rowsHtml || mEmptyState({ iconName: 'checkCircle', title: 'Mọi tác vụ đã hoàn tất' })}
          </div>
        </div>
      `;
    }
    const leadershipMetrics = role === 'GENERAL_DIRECTOR' ? [
      ['Tin thường & thiệp chờ duyệt', (db.news || []).filter(n => !n.emergency && canApproveNews(n, u)).length + (db.cards || []).filter(c => canModerateCard(c, u)).length],
      ['Phiếu đang mở', openTickets.length],
      ['Hồ sơ đang xử lý', visibleApplications(u).filter(a => !['hired', 'rejected'].includes(getRecruitStatus(a).id)).length]
    ] : null;
    const isHrOverview = ['HR_HANDLER', 'HR_MANAGER'].includes(role);
    const hrOverviewTopics = isHrOverview ? [
      {
        label: 'Phiếu liên hệ',
        chart: ticketChart,
        primary: role === 'HR_MANAGER' ? widgetRenderers.wPriorityQueue('overview-detail') : '',
        detail: role === 'HR_MANAGER' ? widgetRenderers.wConfidentialMini('overview-detail') : widgetRenderers.wPriorityQueue('overview-detail')
      },
      {
        label: 'Tuyển dụng',
        chart: '',
        detail: widgetRenderers.wRecruitFunnel('overview-detail') + ((db.applications || []).some(application => canConfirmTrial(application, u)) ? widgetRenderers.wProbationVerify('overview-detail') : '')
      }
    ] : null;
    const topics = engineer ? [
      { label: 'Phiếu của tôi', chart: ticketChart, detail: widgetRenderers.wMyTickets('overview-detail', true) },
      { label: 'Tin nội bộ', chart: '', detail: widgetRenderers.wNewsMini('overview-detail') },
      { label: 'Gắn kết', chart: '', detail: widgetRenderers.wMyCards('overview-detail') + widgetRenderers.wBirthdayToday('overview-detail') }
    ] : isHrOverview ? hrOverviewTopics : role === 'GENERAL_DIRECTOR' ? [
      { label: 'Phê duyệt', chart: '', detail: widgetRenderers.wEmergencySign('overview-detail') + widgetRenderers.wExecutiveReviews('overview-detail') },
      { label: 'Tuyển dụng', chart: recruitChart(), detail: widgetRenderers.wRecruitPositions('overview-detail') },
      { label: 'Phiếu liên hệ', chart: ticketChart, detail: widgetRenderers.wConfidentialMini('overview-detail') }
    ] : null;
    if (topics) {
      return `<div class="dashboard-page overview-topics ${engineer ? 'dashboard-engineer' : 'dashboard-' + role.toLowerCase()}">
        ${emergencyHtml}
        ${leadershipMetrics ? `<dl class="overview-leadership-metrics" aria-label="Chỉ số tổng quan">${leadershipMetrics.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd class="num">${value}</dd></div>`).join('')}</dl>` : ''}
        <div class="overview-layout">
          <div class="overview-main">
            <div class="overview-tabs" role="radiogroup" aria-label="Chủ đề tổng quan">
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
          ${mSubpageHeader({ title: 'Phân xưởng & An toàn', fallback: 'home' })}
          <div class="m-sub-body stack gap12">
            <div class="panel panel-pad">
              <div class="between wrap gap8 items-center mb8">
                <span class="badge st-green">SCADA TRỰC TUYẾN 100%</span>
                <span class="badge st-amber num">Zero LTI: 842 ngày</span>
              </div>
              <h2 style="font-size:17px;margin:0 0 4px">iLD Coffee Việt Nam</h2>
              <p class="small muted m0">KCN Quốc tế Protrade, Bến Cát, Bình Dương</p>
            </div>
            <section class="panel panel-pad">
              <div class="between items-center gap8 mb8"><h3 style="font-size:15px;margin:0">01. Trích Ly & Cô Đặc</h3><span class="badge st-green">Chuẩn</span></div>
              <dl class="m-kv-list"><div class="m-kv-row"><dt>Áp suất / Nhiệt độ</dt><dd class="num">2.4 bar · 85°C</dd></div><div class="m-kv-row"><dt>Nồng độ dịch</dt><dd class="num">45° Brix (EU)</dd></div></dl>
            </section>
            <section class="panel panel-pad">
              <div class="between items-center gap8 mb8"><h3 style="font-size:15px;margin:0">02. Sấy Thăng Hoa</h3><span class="badge st-blue">Mẻ #FD-04</span></div>
              <dl class="m-kv-list"><div class="m-kv-row"><dt>Chân không / Cấp đông</dt><dd class="num">0,5 mbar · -42°C</dd></div><div class="m-kv-row"><dt>Tiến độ / Giữ hương</dt><dd class="num">82% · 98.2%</dd></div></dl>
            </section>
            <section class="panel panel-pad">
              <div class="between items-center gap8 mb8"><h3 style="font-size:15px;margin:0">03. Tháp Sấy Phun</h3><span class="badge st-green">Ổn định</span></div>
              <dl class="m-kv-list"><div class="m-kv-row"><dt>Nhiệt độ / Lưu lượng</dt><dd class="num">208°C · 350 kg/h</dd></div><div class="m-kv-row"><dt>Độ ẩm thành phẩm</dt><dd class="num">2.9% (&lt;3.5%)</dd></div></dl>
            </section>
            <section class="panel panel-pad">
              <div class="between items-center gap8 mb8"><h3 style="font-size:15px;margin:0">04. Silo & Đóng Gói N₂</h3><span class="badge st-green">ISO 45001</span></div>
              <dl class="m-kv-list"><div class="m-kv-row"><dt>Độ ẩm / Khí trơ N₂</dt><dd class="num">11,8% · 99.8%</dd></div><div class="m-kv-row"><dt>Zero LTI</dt><dd class="num">842 ngày</dd></div></dl>
            </section>
          </div>
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow('Hệ Thống Giám Sát Phân Xưởng & Kỷ Lục An Toàn Nhà Máy', 'home')}

        <div class="dashboard-grid-v2">
          <!-- Header Panel Giám Sát SCADA -->
          <div class="dashboard-widget g-span-12 plant-pulse-banner" style="padding:20px 24px">
            <div class="between items-center wrap gap16">
              <div>
                <span class="badge st-green" style="font-weight:700">🟢 SCADA & TELEMETRY TRỰC TUYẾN 100%</span>
                <h2 style="font-size:20px;font-weight:800;color:var(--ink);margin:8px 0 4px">Công ty TNHH Cà phê iLD Việt Nam</h2>
                <p class="caption muted" style="margin:0;font-size:12.5px">Đường 11B, KCN Quốc tế Protrade, Xã An Tây, Thị xã Bến Cát, Tỉnh Bình Dương · Liên doanh LDC & Instanta</p>
              </div>
              <div class="row gap12 items-center">
                <div class="telemetry-chip chip-lti" style="padding:10px 16px">
                  <span class="telemetry-pulse-dot"></span>
                  <div class="telemetry-info">
                    <span class="telemetry-val" style="font-size:18px">842 <small>ngày</small></span>
                    <span class="telemetry-lbl">Kỷ lục Zero LTI (ISO 45001)</span>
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
                <h3 style="font-size:14px;font-weight:700">01. Phân Xưởng Trích Ly & Cô Đặc</h3>
              </div>
              <span class="badge st-green">Vận hành chuẩn</span>
            </div>
            <div class="dashboard-widget-body stack gap10">
              <div class="zone-stats">
                <div class="zone-stat"><span class="lbl">Áp suất hơi trích ly:</span><span class="val num">2.4 bar</span></div>
                <div class="zone-stat"><span class="lbl">Nhiệt độ dòng trích ly:</span><span class="val num">85°C</span></div>
                <div class="zone-stat"><span class="lbl">Nồng độ dịch trích ly:</span><span class="val num">45° Brix (Chuẩn EU)</span></div>
                <div class="zone-stat"><span class="lbl">Hệ thống van SCADA:</span><span class="val" style="color:var(--st-green-fg)">100% Tự động</span></div>
              </div>
              <p class="caption muted mb0" style="font-size:12px;line-height:1.4">
                Dây chuyền 3 tháp trích ly liên tục áp suất cao, trích xuất trọn vẹn hương vị đặc trưng từ hạt Robusta và Arabica chọn lọc.
              </p>
            </div>
          </div>

          <div class="dashboard-widget g-span-6" style="border-color:#93C5FD">
            <div class="dashboard-widget-header" style="background:rgba(239,246,255,0.7)">
              <div class="row gap8 items-center">
                <span class="zone-icon-box" style="background:var(--st-blue-bg);color:var(--st-blue-fg);">${icon('snow','xs')}</span>
                <h3 style="font-size:14px;font-weight:700">02. Buồng Sấy Thăng Hoa Chân Không (Freeze-Drying)</h3>
              </div>
              <span class="badge st-blue">Đang chạy mẻ #FD-04</span>
            </div>
            <div class="dashboard-widget-body stack gap10">
              <div class="zone-stats" style="background:rgba(255,255,255,0.7);border-color:#BFDBFE">
                <div class="zone-stat"><span class="lbl">Áp suất buồng chân không:</span><span class="val num" style="color:var(--primary);font-weight:800;font-size:14px">0,5 mbar</span></div>
                <div class="zone-stat"><span class="lbl">Nhiệt độ cấp đông sâu:</span><span class="val num">-42°C</span></div>
                <div class="zone-stat"><span class="lbl">Tiến độ chu trình 18h:</span><span class="val num">82% (còn 3h15m)</span></div>
                <div class="zone-stat"><span class="lbl">Tỷ lệ giữ hương tự nhiên:</span><span class="val" style="color:var(--st-green-fg);font-weight:700">98.2%</span></div>
              </div>
              <p class="caption muted mb0" style="font-size:12px;line-height:1.4">
                Công nghệ sấy lạnh thăng hoa hiện đại bậc nhất khu vực: nước đóng băng thăng hoa trực tiếp thành thể khí dưới áp suất 0,5 mbar, giữ nguyên vẹn cấu trúc xốp và tinh dầu thơm.
              </p>
            </div>
          </div>

          <div class="dashboard-widget g-span-6">
            <div class="dashboard-widget-header">
              <div class="row gap8 items-center">
                <span class="zone-icon-box" style="background:var(--st-red-bg);color:var(--st-red-fg);">${icon('sun','xs')}</span>
                <h3 style="font-size:14px;font-weight:700">03. Tháp Sấy Phun Tự Động (Spray-Drying)</h3>
              </div>
              <span class="badge st-green">Hoạt động ổn định</span>
            </div>
            <div class="dashboard-widget-body stack gap10">
              <div class="zone-stats">
                <div class="zone-stat"><span class="lbl">Nhiệt độ khí nạp tháp:</span><span class="val num">208°C</span></div>
                <div class="zone-stat"><span class="lbl">Lưu lượng đĩa phun ly tâm:</span><span class="val num">350 kg/h</span></div>
                <div class="zone-stat"><span class="lbl">Độ ẩm bột thành phẩm:</span><span class="val num">2.9% (Chuẩn an toàn &lt;3.5%)</span></div>
                <div class="zone-stat"><span class="lbl">Bộ lọc Cyclone thu hồi:</span><span class="val" style="color:var(--st-green-fg)">Hiệu suất 99.6%</span></div>
              </div>
              <p class="caption muted mb0" style="font-size:12px;line-height:1.4">
                Hệ thống sấy phun tuần hoàn nhiệt tiết kiệm năng lượng, sản xuất bột cà phê hòa tan tơi xốp, tan nhanh trong nước lạnh.
              </p>
            </div>
          </div>

          <div class="dashboard-widget g-span-6">
            <div class="dashboard-widget-header">
              <div class="row gap8 items-center">
                <span class="zone-icon-box" style="background:var(--st-green-bg);color:var(--st-green-fg);">${icon('bean','xs')}</span>
                <h3 style="font-size:14px;font-weight:700">04. Silo Hạt & Đóng Gói Khí Trơ Nitơ</h3>
              </div>
              <span class="badge st-green">Chuẩn ISO 45001</span>
            </div>
            <div class="dashboard-widget-body stack gap10">
              <div class="zone-stats">
                <div class="zone-stat"><span class="lbl">Độ ẩm silo hạt xanh:</span><span class="val num">11,8% (Kiểm nghiệm định kỳ)</span></div>
                <div class="zone-stat"><span class="lbl">Nồng độ khí trơ N₂ bao bì:</span><span class="val num">99.8% (Chống oxy hóa)</span></div>
                <div class="zone-stat"><span class="lbl">Tạp chất hạt đầu vào:</span><span class="val num">&lt; 0.1%</span></div>
                <div class="zone-stat"><span class="lbl">Kỷ lục Zero LTI:</span><span class="val" style="color:var(--st-green-fg);font-weight:800">842 ngày không tai nạn</span></div>
              </div>
              <p class="caption muted mb0" style="font-size:12px;line-height:1.4">
                Quy trình đóng gói tự động hóa 100% trong môi trường khí trơ Nitơ, ngăn chặn hoàn toàn hiện tượng oxy hóa lipid, bảo toàn chất lượng tới tay người tiêu dùng toàn cầu.
              </p>
            </div>
          </div>

          <!-- Băng chứng chỉ an toàn & Tiêu chuẩn Quốc tế -->
          <div class="dashboard-widget g-span-12" style="padding:16px 20px">
            <div class="between items-center wrap gap12">
              <span style="font-size:13px;font-weight:700;color:var(--ink)">Tiêu chuẩn & Chứng nhận Hệ thống Quản trị Nhà máy:</span>
              <div class="row gap8 wrap">
                <span class="cert-pill">ISO 45001:2018 (An toàn Sức khỏe Lao động)</span>
                <span class="cert-pill">FSSC 22000 (An toàn Thực phẩm Quốc tế)</span>
                <span class="cert-pill">HACCP</span>
                <span class="cert-pill">HALAL & KOSHER</span>
                <span class="cert-pill">Zero Lost Time Injury</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* === CARD DESIGNER COMPONENT (FREESTYLE, TEMPLATE FULL, MANUAL) === */
