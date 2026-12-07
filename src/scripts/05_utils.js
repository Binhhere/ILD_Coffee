const clone = value => JSON.parse(JSON.stringify(value));
  const esc = value => { const n=document.createElement('span'); n.textContent=String(value??''); return n.innerHTML.replace(/"/g,'&#34;').replace(/'/g,'&#39;'); };
  const fmt = (text,values={}) => text.replace(/\{(\w+)\}/g,(_,key)=>String(values[key]??''));
  const icon = (name,cls='') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]||ICONS.info}</svg>`;
  const btn = (text,action,ico='',cls='',extra='') => `<button type="button" class="btn ${cls}" data-action="${action}" ${extra}>${ico?icon(ico):''}<span>${esc(text)}</span></button>`;
  const ibtn = (label,action,ico,cls='',extra='') => `<button type="button" class="icon-btn ${cls}" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}" ${extra}>${icon(ico)}</button>`;
  const empty = (msg=null, actionHtml='') => `<div class="empty"><div class="empty-icon-wrap">${icon('box')}</div><p class="empty-text mt8">${esc(msg||S.common.empty)}</p>${actionHtml?`<div class="empty-action mt16">${actionHtml}</div>`:''}</div>`;
  const heading = (title, description = '', actions = '') => actions ? `<div class="page-actions mb16" style="display:flex;justify-content:flex-end;gap:12px">${actions}</div>` : '';
  const wordmark = (size=null,tone='reverse') => `<svg class="wordmark${tone==='ink'?' wordmark--ink':''}"${size?` style="font-size:${size}px"`:''} viewBox="-1 -1 202 120" fill="currentColor" role="img" aria-label="${esc(S.brand.word)}" focusable="false" preserveAspectRatio="xMidYMid meet">
    <path class="logo-accent" d="M4 1h12c4 0 7 3 7 7v8c0 5 2 9 5 12H12C5 28 2 25 2 19v-9C2 6 0 5 0 3c0-1 2-2 4-2Z"/>
    <path d="M3 35h13c9 0 14 6 14 15v59c0 6-3 9-10 9h-7c-7 0-10-3-10-10V35Z"/>
    <path d="M46 3h7c8 0 13 5 13 13v78h41v12c0 7-5 12-12 12H52c-9 0-13-5-13-14V9c0-4 2-6 7-6Z"/>
    <path d="M85 1h54c35 0 61 24 61 58s-26 59-61 59h-16c-7 0-11-4-11-11V35c0-2 2-3 5-3h9c7 0 13 6 13 13v51c23-1 38-16 38-37s-15-36-38-36H96c-9 0-14-6-14-15V5c0-3 1-4 3-4Z"/>
  </svg>`;
  const togetherMark = () => `<span class="together-wordmark" aria-label="${esc(S.brandSecond)}"><span class="together-char">T</span><span class="together-bean-o" aria-hidden="true"><svg class="together-bean-svg" viewBox="0 0 24 26" fill="currentColor" focusable="false"><g transform="rotate(20 12 14.2)"><path d="M10.8 3.1C5.3 4.0 2.9 8.7 2.9 14.2C2.9 19.6 5.2 24.1 10.3 25.2C11.0 25.3 11.3 24.9 11.5 24.2C13.6 19.6 8.0 9.4 11.2 4.2C11.5 3.5 11.4 3.0 10.8 3.1Z"/><path d="M13.2 25.3C18.7 24.4 21.1 19.7 21.1 14.2C21.1 8.8 18.8 4.3 13.7 3.2C13.0 3.1 12.7 3.5 12.5 4.2C10.4 8.8 16.0 19.0 12.8 24.2C12.5 24.9 12.6 25.4 13.2 25.3Z"/></g></svg></span><span class="together-char">gether</span></span>`;
  const initials = name => name.split(' ').filter(Boolean).slice(-2).map(p=>p[0]).join('');
  const dateObj = value => new Date(String(value).slice(0,10)+'T00:00:00Z');
  const isoDate = value => value.toISOString().slice(0,10);
  const calendarDays = (from,to) => Math.max(0,Math.floor((dateObj(to)-dateObj(from))/DAY));
  const dateLabel = value => { if (!value) return '—'; const d = dateObj(value); return isNaN(d.getTime()) ? String(value) : new Intl.DateTimeFormat(typeof isEn==='function'&&isEn()?'en-GB':'vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(d); };
  const shortDate = value => { if (!value) return '—'; const d = dateObj(value); return isNaN(d.getTime()) ? String(value) : new Intl.DateTimeFormat(typeof isEn==='function'&&isEn()?'en-GB':'vi-VN',{day:'2-digit',month:'2-digit',timeZone:'UTC'}).format(d); };
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().trim().replace(/\s+/g,' ');
  function workDays(from,to) { let n=0; for(let d=dateObj(from).getTime()+DAY;d<=dateObj(to).getTime();d+=DAY) { const day=new Date(d).getUTCDay(); if(day!==0&&day!==6)n++; } return n; }
  // Cấu hình Pipeline Tuyển dụng linh hoạt (Flexible Pipeline)
  const RECRUIT_STATUSES = [
    { id: 'received',  labelVi: 'Tiếp nhận',     labelEn: 'Received',     get label() { return typeof tr==='function' ? tr(this.labelVi, this.labelEn) : this.labelVi; }, type: 'start',   hue: 'blue',   icon: 'inbox',     cls: 'st-blue' },
    { id: 'screening', labelVi: 'Thẩm định',     labelEn: 'Screening',    get label() { return typeof tr==='function' ? tr(this.labelVi, this.labelEn) : this.labelVi; }, type: 'active',  hue: 'violet', icon: 'filter',    cls: 'st-violet' },
    { id: 'waiting',   labelVi: 'Chờ bổ sung',   labelEn: 'Awaiting CV',  get label() { return typeof tr==='function' ? tr(this.labelVi, this.labelEn) : this.labelVi; }, type: 'waiting', hue: 'slate',  icon: 'clock',     cls: 'st-slate' },
    { id: 'interview', labelVi: 'Hẹn phỏng vấn', labelEn: 'Interview',    get label() { return typeof tr==='function' ? tr(this.labelVi, this.labelEn) : this.labelVi; }, type: 'active',  hue: 'amber',  icon: 'users',     cls: 'st-amber' },
    { id: 'probation', labelVi: 'Thử việc',      labelEn: 'Probation',    get label() { return typeof tr==='function' ? tr(this.labelVi, this.labelEn) : this.labelVi; }, type: 'active',  hue: 'amber',  icon: 'briefcase', cls: 'st-amber' },
    { id: 'hired',     labelVi: 'Đã tuyển',      labelEn: 'Hired',        get label() { return typeof tr==='function' ? tr(this.labelVi, this.labelEn) : this.labelVi; }, type: 'success', hue: 'green',  icon: 'check',     cls: 'st-green' },
    { id: 'rejected',  labelVi: 'Từ chối',       labelEn: 'Rejected',     get label() { return typeof tr==='function' ? tr(this.labelVi, this.labelEn) : this.labelVi; }, type: 'fail',    hue: 'red',    icon: 'close',     cls: 'st-red' }
  ];

  function getRecruitStatus(key) {
    if (!key) return RECRUIT_STATUSES[0];
    if (typeof key === 'object') {
      if (key.status) return RECRUIT_STATUSES.find(s => s.id === key.status) || RECRUIT_STATUSES[0];
      if (key.rejected) return RECRUIT_STATUSES.find(s => s.id === 'rejected');
      if (key.type === 'external' && !key.cv) return RECRUIT_STATUSES.find(s => s.id === 'waiting');
      if (key.step !== undefined) {
        const stepMap = { 0: 'received', 1: 'screening', 2: 'interview', 3: key.trialConfirmed ? 'hired' : 'probation' };
        return RECRUIT_STATUSES.find(s => s.id === stepMap[key.step]) || RECRUIT_STATUSES[0];
      }
    }
    return RECRUIT_STATUSES.find(s => s.id === key) || RECRUIT_STATUSES[0];
  }

  function actionLabel(act) {
    const en = typeof isEn === 'function' && isEn();
    const map = {
      create: en ? 'Application submitted' : 'Nộp hồ sơ',
      change_status: en ? 'Status changed' : 'Chuyển trạng thái',
      request_info: en ? 'Requested info' : 'Yêu cầu bổ sung',
      reject: en ? 'Application rejected' : 'Từ chối hồ sơ',
      confirm_success: en ? 'Probation confirmed / Completed' : 'Xác nhận đạt thử việc / Hoàn tất'
    };
    return map[act] || act || (en ? 'Updated' : 'Cập nhật');
  }

  function generalRoleTitle(personOrRole) {
    const role = typeof personOrRole === 'string' ? personOrRole : personOrRole?.role;
    const en = typeof isEn === 'function' && isEn();
    const map = {
      EMPLOYEE_FACTORY: en ? 'Plant Engineer' : 'Kỹ sư nhà máy',
      ENGINEER: en ? 'Plant Engineer' : 'Kỹ sư nhà máy',
      HR_HANDLER: en ? 'HR Specialist' : 'Chuyên viên Nhân sự',
      HR_MANAGER: en ? 'HR Manager' : 'Quản lý Nhân sự',
      GENERAL_DIRECTOR: en ? 'Executive Board' : 'Ban Giám đốc',
      DEPT_MANAGER: en ? 'Department Manager' : 'Quản lý bộ phận',
      DIGITAL_ADMIN: en ? 'Internal Comms' : 'Truyền thông nội bộ',
      SUPER_ADMIN: en ? 'System Admin' : 'Quản trị hệ thống'
    };
    return map[role] || (en ? 'iLD Coffee Staff' : 'Nhân sự iLD Coffee');
  }
  function isCompactOrTouch() {
    return typeof window !== 'undefined' && typeof window.innerWidth === 'number' && (window.innerWidth <= 768 || (window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches));
  }
  function getShellMode() {
    if (typeof window === 'undefined' || typeof window.innerWidth !== 'number') return 'desktop';
    const w = window.innerWidth;
    const h = typeof window.innerHeight === 'number' ? window.innerHeight : 900;
    const forcedPhone = typeof Settings !== 'undefined' && Settings.get && Settings.get('deviceMode') === 'phone';
    if (forcedPhone) return h <= 500 && w > h ? 'mobile-landscape' : 'mobile-portrait';
    if (h <= 500 && w <= 960) return 'mobile-landscape';
    if (w < 768) return 'mobile-portrait';
    if (w < 1024) return 'tablet';
    return 'desktop';
  }
  function isMobileShell() {
    const m = getShellMode();
    return m === 'mobile-portrait' || m === 'mobile-landscape';
  }
  function isTabletShell() {
    return getShellMode() === 'tablet';
  }
  function parseJobDeadlineIso(dl) {
    const raw = String(dl || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    const m = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
  }
  function isJobExpired(job, refDate = ENV.businessDate) {
    if (!job || job.status === 'closed') return true;
    const iso = parseJobDeadlineIso(job.deadline);
    return !!(iso && iso < refDate);
  }
  function normalizePhoneKey(raw) {
    const clean = String(raw || '').replace(/[\s.\-()]/g, '');
    if (/^0\d{9}$/.test(clean)) return clean;
    if (/^\+84\d{9}$/.test(clean)) return '0' + clean.slice(3);
    if (/^84\d{9}$/.test(clean)) return '0' + clean.slice(2);
    return '';
  }
  function downloadCsvRows(filename, rows) {
    const csv = rows.map(row => row.map(v => {
      let str = String(v ?? '');
      if (/^[=+@\-\t\r]/.test(str)) str = "'" + str;
      return '"' + str.replace(/"/g, '""') + '"';
    }).join(',')).join('\r\n');
    downloadBlob(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }), filename);
  }
  function calcFitAverage(fit) {
    if (!fit || typeof fit !== 'object') return null;
    const vals = [Number(fit.field), Number(fit.location), Number(fit.education)].filter(n => n >= 1 && n <= 5);
    return vals.length === 3 ? ((vals[0] + vals[1] + vals[2]) / 3).toFixed(1) : null;
  }
