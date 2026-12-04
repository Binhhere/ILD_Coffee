/*!
 * iLD Together — Student Prototype (ICPC200, Trường ĐH Quốc tế Miền Đông - EIU)
 * © 2026 Trần Khánh Bình & Nhóm Đồ án ICPC200 — Student Copyright.
 * Bản mẫu học thuật (Academic Prototype), không dùng cho mục đích thương mại.
 */
'use strict';
const ENV = {
  showDemo:false,
  version:4,
  businessDate:'2026-11-02',
  kioskTimeout:60000,
  closureLimitDays:3,
  cremaApiBase:(typeof window!=='undefined'&&window.__ILD_CREMA_API_BASE__)?window.__ILD_CREMA_API_BASE__:'/api/crema',
  portalAuthBase:(typeof window!=='undefined'&&window.__ILD_PORTAL_AUTH_BASE__)?window.__ILD_PORTAL_AUTH_BASE__:'/api/portal-auth'
};
const STORAGE = {data:'ild-together-demo-data',session:'ild-together-demo-session',prefs:'ild-together-demo-prefs',draft:'ild-together-demo-draft'};
  const DEMO_LOCK = false;
  const DEMO_BLOCKED_ACTIONS = new Set();
  const DEMO_BLOCKED_FORMS = new Set();
  const DAY = 86400000;
