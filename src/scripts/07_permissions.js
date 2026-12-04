const hasRole = (user,...roles) => !!user&&roles.includes(user.role);
  const confidential = u => hasRole(u,'HR_MANAGER','GENERAL_DIRECTOR');
  const hrStaff = u => hasRole(u,'HR_HANDLER','HR_MANAGER','GENERAL_DIRECTOR');
  const isCremaAdmin = u => hasRole(u,'HR_MANAGER');
  const recruiter = u => hasRole(u,'HR_HANDLER','HR_MANAGER');
  const moderator = u => hasRole(u,'HR_MANAGER','DEPT_MANAGER','GENERAL_DIRECTOR');
  const newsWriter = u => hasRole(u,'HR_HANDLER','HR_MANAGER','DEPT_MANAGER','DIGITAL_ADMIN','GENERAL_DIRECTOR');
  const newsApprover = u => hasRole(u,'HR_MANAGER','GENERAL_DIRECTOR');
  const isLeadOrHead = u => hasRole(u,'DEPT_MANAGER','HR_MANAGER','GENERAL_DIRECTOR');
  function userDeptKey(u=currentUser()) {
    const d = normalize(u?.department || '');
    if (d.includes('nhan su')) return 'HR';
    if (d.includes('hanh chinh') || d.includes('truyen thong')) return 'ADMIN';
    if (d.includes('ke toan') || d.includes('tai chinh')) return 'FINANCE';
    if (d.includes('ky thuat')) return 'TECHNICAL';
    if (d.includes('an toan') || d.includes('hse')) return 'HSE';
    if (d.includes('san xuat') || d.includes('say lanh') || d.includes('dong goi') || d.includes('trich ly')) return 'PRODUCTION';
    return 'HR';
  }
  function isRoutedDeptMember(t,u=currentUser()) {
    if(!t||!u||t.anonymous)return false;
    const deptKey=userDeptKey(u);
    return hasRole(u,'DEPT_MANAGER')&&(t.primaryDept===deptKey||(t.supportingDepts||[]).includes(deptKey));
  }
  function canReadTicket(t,u,token=null) {
    if(!t||!u)return false;
    if(t.anonymous){
      if(confidential(u))return true;
      return hasRole(u,'EMPLOYEE_FACTORY','ENGINEER')&&token===t.code;
    }
    return t.creator===u.id||hrStaff(u)||isRoutedDeptMember(t,u);
  }
  function visibleTickets(u=currentUser(),data=db) {return (data?.tickets||[]).filter(t=>canReadTicket(t,u));}
  function canProcessTicket(t,u=currentUser()) {
    if(!t||!u||t.status==='done')return false;
    return t.anonymous?confidential(u):hrStaff(u);
  }
  function canDeptReceiveTicket(t,u=currentUser()) {
    if(!t||!u||t.anonymous||t.status==='done')return false;
    if(!t.primaryDept||t.primaryDept==='HR'||t.deptReceived)return false;
    return isRoutedDeptMember(t,u)||hrStaff(u);
  }
  function canViewInternalNotes(t,u=currentUser()) {
    if(!t||!u)return false;
    return t.anonymous?confidential(u):hrStaff(u);
  }
  function canViewPriority(u=currentUser()) {
    return hrStaff(u);
  }
  function canAddInternalNote(t,u=currentUser()) {
    return canProcessTicket(t,u);
  }
  function visibleInternalNotes(t,u=currentUser()) {
    return canViewInternalNotes(t,u)?(t.internalNotes||[]):[];
  }
  function canAssignTicket(t,assignee,data=db) {
    const p=person(assignee,data);
    if(!p)return false;
    return t.anonymous?confidential(p):hrStaff(p);
  }
  function isTicketSender(t,u=currentUser(),token=state.ticketToken) {return !!u&&(t.anonymous?token===t.code&&canReadTicket(t,u,token):t.creator===u.id);}
  function canMutateTicket(t,u,operation,token=null) {
    if(!t||t.status==='done')return false;
    if(operation==='reply')return canProcessTicket(t,u)||isTicketSender(t,u,token)||isRoutedDeptMember(t,u);
    if(operation==='rate')return t.pendingClosure&&isTicketSender(t,u,token);
    return canProcessTicket(t,u);
  }
  function ticketSla(t,asOf=ENV.businessDate) {
    const end=t.status==='done'&&t.lockedAt?t.lockedAt:asOf;
    const paused=(t.pauses||[]).reduce((n,p)=>{const stop=p.to&&p.to<end?p.to:end;return n+(p.from<stop?workDays(p.from,stop):0);},0);
    const used=Math.max(0,workDays(t.created,end)-paused), remaining=7-used, hard=15-calendarDays(t.created,end);
    return {used,remaining,hard,frozen:t.status==='waiting',overdue:t.status!=='done'&&(remaining<0||hard<0),soon:t.status!=='done'&&remaining>=0&&hard>=0&&Math.min(remaining,hard)<=1,sort:Math.min(remaining,hard)};
  }
  function ticketClosureWindow(t, asOf = ENV.businessDate) {
    if (!t || !t.pendingClosure || t.status === 'done') return null;
    const limit = ENV.closureLimitDays || 3;
    const requestedAt = t.closureRequestedAt || t.created;
    const deadline = isoDate(new Date(dateObj(requestedAt).getTime() + limit * DAY));
    const elapsed = calendarDays(requestedAt, asOf);
    const remaining = limit - elapsed;
    return { requestedAt, deadline, limit, elapsed, remaining, expired: remaining <= 0 };
  }
  function autoCloseExpiredTickets(data = db, asOf = ENV.businessDate) {
    if (!data || !Array.isArray(data.tickets)) return 0;
    let closedCount = 0;
    for (const t of data.tickets) {
      if (t.status !== 'done' && t.pendingClosure) {
        const cw = ticketClosureWindow(t, asOf);
        if (cw && cw.expired) {
          t.status = 'done';
          t.pendingClosure = false;
          t.autoClosed = true;
          t.lockedAt = cw.deadline;
          (t.pauses || []).filter(p => !p.to).forEach(p => { p.to = cw.deadline; });
          t.history = t.history || [];
          t.history.push({ date: cw.deadline, event: 'eventAutoClosed', actor: null, note: S.tickets.eventAutoClosed });
          closedCount++;
        }
      }
    }
    return closedCount;
  }
  function sortTickets(list, mode = state?.ticketSort || 'sla', u = currentUser()) {
    const requested = mode || 'sla';
    const useMode = (!canViewPriority(u) && requested.startsWith('priority-')) ? 'sla' : requested;
    const prioRank = t => (t.ticketType || 'request') !== 'request' ? 0 : (t.priority === 'high' ? 2 : 1);
    return [...list].sort((a, b) => {
      if (useMode === 'date-desc') {
        return String(b.created || '').localeCompare(String(a.created || '')) || String(b.code || '').localeCompare(String(a.code || ''));
      }
      if (useMode === 'date-asc') {
        return String(a.created || '').localeCompare(String(b.created || '')) || String(a.code || '').localeCompare(String(b.code || ''));
      }
      const doneDiff = (a.status === 'done') - (b.status === 'done');
      if (doneDiff) return doneDiff;
      if (useMode === 'priority-asc') {
        const pd = prioRank(a) - prioRank(b);
        if (pd) return pd;
      } else if (useMode === 'priority-desc') {
        const pd = prioRank(b) - prioRank(a);
        if (pd) return pd;
      } else if (useMode === 'sla-desc') {
        const sd = ticketSla(b).sort - ticketSla(a).sort;
        if (sd) return sd;
      }
      return ticketSla(a).sort - ticketSla(b).sort || String(a.created || '').localeCompare(String(b.created || ''));
    });
  }
  const effectiveNewsState = n => n.expires<ENV.businessDate?'archived':n.status;
  function canApproveNews(n,u=currentUser()) {if(!n||!u||n.author===u.id||n.status!=='pending'||n.expires<ENV.businessDate)return false;if(n.emergency)return hasRole(u,'GENERAL_DIRECTOR');const aud=n.audience||n.dept||'ALL';return hasRole(u,'GENERAL_DIRECTOR')||(hasRole(u,'HR_MANAGER')&&['HR','ALL'].includes(aud))||(hasRole(u,'DEPT_MANAGER')&&['PRODUCTION','SAFETY','HSE','TECH','QA'].includes(aud));}
  function canReadNews(n,u=currentUser()) {return !!n&&!!u&&((n.status==='published'&&(!n.effective||n.effective<=ENV.businessDate))||n.author===u.id||n.approver===u.id||canApproveNews(n,u)||(n.status!=='published'&&hasRole(u,'HR_MANAGER','GENERAL_DIRECTOR')));}
  function visibleNews(u=currentUser(),data=db) {return (data?.news||[]).filter(n=>canReadNews(n,u));}
  function activeDocuments(data=db) {return (data?.documents||[]).filter(d=>d.effective<=ENV.businessDate&&d.expires>=ENV.businessDate);}
  function canReadCard(c,u=currentUser()) {if(!u||!c)return false;const st=c.status||'approved';if(c.visibility==='public'&&st==='approved')return true;if(c.visibility==='private'&&(c.sender===u.id||c.recipient===u.id))return true;if(c.sender===u.id)return true;if(c.visibility==='public'&&st!=='approved'&&moderator(u))return true;return false;}
  function canModerateCard(c,u=currentUser()) {return !!c&&!!u&&c.visibility==='public'&&c.status==='pending'&&moderator(u);}
  function visibleCards(u=currentUser(),data=db) {return (data?.cards||[]).filter(c=>canReadCard(c,u));}
  function visibleApplications(u=currentUser(),data=db) {return (data?.applications||[]).filter(a=>u&&(a.owner===u.id||hrStaff(u)));}
  function canConfirmTrial(a,u=currentUser()) {
    if(!a||!recruiter(u)||a.type!=='external')return false;
    if(a.trialConfirmed)return false;
    if(a.step===2)return false;
    const st=getRecruitStatus(a);
    return st.id==='probation'||a.step===3;
  }
