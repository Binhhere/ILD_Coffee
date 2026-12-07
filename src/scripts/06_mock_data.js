function addOverviewSamples(data) {
    if (data.overviewSamplesAdded) return data;

    const samples = [
      {id:'T-DEMO-01', creator:'ILD-001', created:'2026-11-02', status:'new', serviceType:'insurance',
        title:'Kiểm tra thông tin trên thẻ BHYT', body:'Nhờ HR xác nhận thông tin trên thẻ BHYT điện tử đã được cập nhật.',
        serviceMeta:{insuranceType:'Cập nhật BHXH / BHYT'}},
      {id:'T-DEMO-02', creator:null, created:'2026-10-30', status:'assigned', serviceType:'report',
        title:'Góp ý quy trình tiếp nhận phản ánh', body:'Đề xuất rà soát cách lưu và tiếp nhận phản ánh bảo mật trong nguyên mẫu.',
        topic:'Phản ánh bảo mật khác', scope:2},
      {id:'T-DEMO-03', creator:'ILD-007', created:'2026-10-22', status:'progress', serviceType:'interdept',
        title:'Đối chiếu danh mục dụng cụ bàn giao', body:'Nhờ HR phối hợp bộ phận Sản xuất để so khớp danh mục bàn giao.',
        primaryDept:'PRODUCTION', serviceMeta:{suggestedDept:'PRODUCTION'}, scope:1, priority:'high', updated:'2026-10-23'},
      {id:'T-DEMO-04', creator:'ILD-001', created:'2026-10-28', status:'waiting', serviceType:'document',
        title:'Xin giấy xác nhận quá trình làm việc', body:'Tôi cần giấy xác nhận quá trình làm việc để bổ sung hồ sơ cá nhân.',
        serviceMeta:{docType:'Quá trình làm việc', purpose:'Bổ sung hồ sơ cá nhân', language:'VI', delivery:'DIGITAL'},
        updated:'2026-10-30', reply:'Nhờ bạn bổ sung khoảng thời gian cần xác nhận.'},
      {id:'T-DEMO-05', creator:'ILD-001', created:'2026-10-26', status:'done', serviceType:'document',
        title:'Nhận giấy xác nhận công tác', body:'Tôi cần bản điện tử của giấy xác nhận công tác.',
        serviceMeta:{docType:'Xác nhận công tác', purpose:'Hoàn thiện hồ sơ cá nhân', language:'VI', delivery:'DIGITAL'},
        updated:'2026-10-28', lockedAt:'2026-10-29', csat:4, reply:'HR đã gửi bản điện tử để bạn kiểm tra.',
        csatComment:'Tôi đã nhận đủ thông tin cần thiết.'},
      {id:'T-DEMO-06', creator:'ILD-009', created:'2026-10-19', status:'done', serviceType:'payroll',
        title:'Đối chiếu số liệu bảng công', body:'Nhờ HR giải thích chênh lệch trong số liệu bảng công mẫu.',
        updated:'2026-10-29', lockedAt:'2026-10-30', csat:3, reply:'HR đã gửi kết quả đối chiếu.',
        csatComment:'Nội dung rõ ràng, nhưng thời gian phản hồi lâu.'}
    ];
    const peopleIds = new Set(data.people.map(person => person.id));
    const ticketIds = new Set(data.tickets.map(ticket => ticket.id));
    const ticketCodes = new Set(data.tickets.map(ticket => ticket.code));
    let nextCode = 410;
    for (const sample of samples) {
      const { updated, reply, ...fields } = sample;
      if (ticketIds.has(fields.id)) continue;
      const anonymous = fields.creator === null;
      const ticketType = anonymous ? 'report' : 'request';
      const received = fields.status !== 'new';
      const assignee = anonymous ? 'ILD-003' : received ? 'ILD-002' : null;
      const primaryDept = fields.primaryDept || 'HR';
      const deptReceived = received && (primaryDept === 'HR' || !!updated);
      const deptReceivedBy = deptReceived ? (primaryDept === 'HR' ? assignee : 'ILD-006') : null;
      if ([fields.creator, assignee, deptReceivedBy].some(id => id !== null && !peopleIds.has(id))) continue;
      while (nextCode <= 9999 && ticketCodes.has(`HR-${String(nextCode).padStart(4, '0')}`)) nextCode++;
      if (nextCode > 9999) break;
      const code = `HR-${String(nextCode++).padStart(4, '0')}`;
      const history = [{date:fields.created, event:'eventCreated', actor:fields.creator}];
      if (received) history.push({date:fields.created, event:'eventAssigned', actor:assignee});
      if (fields.status === 'progress') history.push({date:updated, event:'eventStarted', actor:assignee});
      if (fields.status === 'waiting') history.push({date:updated, event:'eventPaused', actor:assignee});
      if (fields.lockedAt) history.push(
        {date:updated, event:'eventClosure', actor:assignee},
        {date:fields.lockedAt, event:'eventClosed', actor:fields.creator}
      );
      data.tickets.push({
        topic:null, serviceMeta:null, scope:0, location:2, lockedAt:null, csat:null, csatComment:'',
        ...fields, code, ticketType, category:anonymous ? 'complaint' : 'question',
        priority:anonymous ? null : (fields.priority || 'normal'),
        anonymous, anonymousRecipient:anonymous ? 'HR_MANAGER' : null,
        primaryDept, supportingDepts:[], received, receivedAt:received ? fields.created : null, receivedBy:assignee,
        deptReceived, deptReceivedAt:deptReceived ? (primaryDept === 'HR' ? fields.created : updated) : null,
        deptReceivedBy,
        assignee, pauses:fields.status === 'waiting' ? [{from:updated, to:null}] : [],
        pendingClosure:false, closureRequestedAt:fields.lockedAt ? updated : null, autoClosed:false,
        attachments:[], messages:reply ? [{id:`M-${fields.id}`, sender:assignee, text:reply, date:updated}] : [],
        internalNotes:[], history
      });
      ticketIds.add(fields.id);
    }

    const applicationSamples = [
      {id:'A-DEMO-01', jobId:'J1', owner:'ILD-009', candidate:'Ứng viên mẫu 01', date:'2026-11-02',
        specialty:'Vận hành thiết bị sấy', status:'received', step:0},
      {id:'A-DEMO-02', jobId:'J2', owner:'ILD-007', date:'2026-10-28',
        specialty:'Bảo trì thiết bị cơ điện', status:'screening', step:1,
        updates:[['2026-10-29','change_status','screening','Đang đối chiếu kinh nghiệm bảo trì với yêu cầu vị trí.']]},
      {id:'A-DEMO-03', jobId:'J3', owner:'ILD-010', candidate:'Ứng viên mẫu 03', date:'2026-10-29',
        specialty:'Kiểm nghiệm chất lượng mẫu', status:'waiting', step:1,
        updates:[['2026-10-30','request_info','waiting','Yêu cầu bổ sung CV PDF.']]},
      {id:'A-DEMO-04', jobId:'J1', owner:'ILD-011', candidate:'Ứng viên mẫu 04', date:'2026-10-26',
        specialty:'Theo dõi thông số dây chuyền sấy', status:'interview', step:2,
        interviewDate:'04/11/2026 · 09:00', interviewLocation:'Phòng họp Kỹ thuật', interviewFormat:'Phỏng vấn chuyên môn',
        updates:[
          ['2026-10-27','change_status','screening','Đã kiểm tra hồ sơ và kinh nghiệm vận hành.'],
          ['2026-10-30','change_status','interview','Đã thống nhất lịch phỏng vấn chuyên môn.']
        ]},
      {id:'A-DEMO-05', jobId:'J2', owner:'ILD-006', candidate:'Ứng viên mẫu 05', date:'2026-10-20',
        specialty:'Bảo trì điện công nghiệp', status:'probation', step:3,
        probationPeriod:'02/11/2026 – 31/12/2026', probationDept:'Kỹ thuật',
        probationTarget:'Hoàn thành kiểm tra an toàn và bảo trì theo danh mục.',
        updates:[
          ['2026-10-22','change_status','screening','Đủ điều kiện thẩm định chuyên môn.'],
          ['2026-10-27','change_status','interview','Đã phỏng vấn và đánh giá chuyên môn.'],
          ['2026-11-02','change_status','probation','Đã bắt đầu thử việc theo kế hoạch.']
        ]},
      {id:'A-DEMO-06', jobId:'J3', owner:'ILD-002', candidate:'Ứng viên mẫu 06', date:'2026-10-27',
        specialty:'Kiểm soát hồ sơ chất lượng', status:'rejected', step:1,
        rejectionReason:'Kinh nghiệm thực hành phòng lab chưa phù hợp với vị trí.',
        updates:[
          ['2026-10-28','change_status','screening','Đã tiếp nhận và kiểm tra hồ sơ.'],
          ['2026-10-30','reject','rejected','Kinh nghiệm thực hành phòng lab chưa phù hợp với vị trí.']
        ]}
    ];
    const applicationIds = new Set(data.applications.map(application => application.id));
    for (const sample of applicationSamples) {
      const { jobId, updates = [], ...fields } = sample;
      const job = data.jobs.findIndex(position => position.id === jobId);
      const owner = data.people.find(person => person.id === fields.owner);
      if (job < 0 || !owner || (updates.length && !peopleIds.has('ILD-002')) || applicationIds.has(fields.id)) continue;
      const external = !!fields.candidate;
      const candidate = fields.candidate || owner.name;
      const history = [{at:fields.date, by:owner.id, action:'create', from:null, to:'received', note:'Tiếp nhận hồ sơ mẫu.'}];
      for (const [at, action, to, note] of updates) {
        history.push({at, by:'ILD-002', action, from:history.at(-1).to, to, note});
      }
      data.applications.push({
        ...fields, job, candidate, type:external ? 'external' : 'internal', phone:'',
        cv:external && fields.status !== 'waiting' ? {generated:true, name:`CV-${fields.id}.pdf`, type:'application/pdf'} : null,
        consent:external, rejected:fields.status === 'rejected',
        trialConfirmed:false, trialConfirmedBy:null, trialConfirmedOn:null, history
      });
      applicationIds.add(fields.id);
    }
    data.overviewSamplesAdded = samples.every(sample => ticketIds.has(sample.id)) &&
      applicationSamples.every(sample => applicationIds.has(sample.id));
    return data;
  }
  function makeSeed() {
    const people=clone(S.people).map(p=>{
      const bVis = p.id === 'ILD-024' ? 'secret' : (p.showBirthday === false ? 'hidden' : 'public');
      return {
        ...p,
        mustChange: p.username === 'minh.lh',
        passwordChanged: false,
        birthdayVisibility: bVis,
        settings: {
          notify: { ticket: true, news: true, social: true, recruit: true, approval: true },
          birthdayVisibility: bVis
        }
      };
    });
    const specs=[['ILD-009','2026-10-12','assigned','question'],['ILD-001','2026-10-23','new','question'],['ILD-001','2026-10-23','waiting','question'],['ILD-010','2026-10-29','progress','question'],['ILD-001','2026-11-02','assigned','question'],['ILD-001','2026-10-21','done','question'],['ILD-001','2026-10-26','progress','question'],[null,'2026-10-26','progress','complaint'],[null,'2026-11-02','new','complaint']];
    const ticketTypes=['request','request','request','request','request','request','request','report','complaint'];
    const priorities=['high','normal','normal','high','normal','normal','normal',null,null];
    const serviceTypes=['payroll','payroll','insurance','insurance','interdept','document','payroll','report','complaint'];
    const topics={
      7:'Vi phạm Quy tắc ứng xử / Đạo đức',
      8:'Phân công & đánh giá công việc'
    };
    const serviceMetas={
      2:{ insuranceType:'Bổ sung người phụ thuộc' },
      3:{ insuranceType:'Cập nhật thông tin BHXH / BHYT' },
      4:{ suggestedDept:'PRODUCTION' },
      5:{ docType:'Bản sao hợp đồng lao động', purpose:'Hoàn thiện hồ sơ cá nhân', language:'VI', delivery:'PICKUP' }
    };
    const primaryDepts=['HR','HR','TECHNICAL','HSE','PRODUCTION','HR','HR','HR','HR'];
    const tickets=specs.map((x,i)=>{
      const pDept=primaryDepts[i];
      const hrRecv=i!==1 && i!==8;
      const deptRecv=pDept==='HR' ? hrRecv : (i===2);
      return {
        id:`T${i+1}`,
        code:`HR-${String(401+i).padStart(4,'0')}`,
        title:S.ticketSeed[i][0],
        body:S.ticketSeed[i][1],
        creator:x[0],
        anonymous:x[0]===null,
        anonymousRecipient: x[0]===null ? (i===7 ? 'HR_MANAGER' : 'HR_POOL') : null,
        primaryDept: pDept,
        supportingDepts: i===2 ? ['HSE'] : (i===7 ? ['ADMIN'] : []),
        received: hrRecv,
        receivedAt: hrRecv ? x[1] : null,
        receivedBy: hrRecv ? (x[0]===null ? 'ILD-003' : 'ILD-002') : null,
        deptReceived: deptRecv,
        deptReceivedAt: deptRecv ? (i===2 ? '2026-10-24' : x[1]) : null,
        deptReceivedBy: deptRecv ? (i===2 ? 'ILD-006' : 'ILD-002') : null,
        created:x[1],
        status:x[2],
        category:x[3],
        ticketType:ticketTypes[i],
        priority:priorities[i],
        serviceType:serviceTypes[i],
        topic:topics[i] || null,
        serviceMeta:serviceMetas[i] || null,
        scope:i===7?2:0,
        location:i===2?1:2,
        assignee:x[0]===null?'ILD-003':(hrRecv?'ILD-002':null),
        pauses:i===2?[{from:'2026-10-27',to:null}]:[],
        csat:i===5?5:null,
        csatComment:i===5?'Phòng Nhân sự đã hỗ trợ kiểm tra bảng công và bổ sung phụ cấp rất nhanh chóng, rõ ràng. Cảm ơn đội ngũ HR!':'',
        lockedAt:i===5?'2026-10-27':null,
        pendingClosure:i===6,
        closureRequestedAt:i===6?'2026-10-31':null,
        autoClosed:false,
        attachments:[],
        messages:[],
        internalNotes:[],
        history: hrRecv ? [{date:x[1],event:'eventCreated',actor:x[0]},{date:x[1],event:'eventAssigned',actor:null}] : [{date:x[1],event:'eventCreated',actor:x[0]}]
      };
    });
    [[2,'waiting'],[3,'progress'],[5,'complete'],[6,'rating']].forEach(([i,k])=>tickets[i].messages.push({id:`M${i}`,sender:'ILD-002',text:S.seedReplies[k],date:i===2?'2026-10-27':i===5?'2026-10-27':ENV.businessDate}));
    tickets[0].internalNotes.push({id:'IN1',author:'ILD-002',text:'Đã gửi bảng đối chiếu phụ cấp tháng 10 sang Kế toán rà soát trước khi phản hồi chính thức.',date:'2026-10-15'});
    tickets[2].internalNotes.push({id:'IN2',author:'ILD-002',text:'Hồ sơ người phụ thuộc còn thiếu bản chụp giấy khai sinh; đã tạm dừng đồng hồ SLA chuẩn để chờ kỹ sư bổ sung.',date:'2026-10-27'});
    tickets[7].internalNotes.push({id:'IN3',author:'ILD-003',text:'Đang xác minh độc lập cùng phòng Hành chính, đảm bảo bảo mật danh tính người phản ánh theo Quy tắc ứng xử.',date:'2026-10-28'});
    tickets[5].history.push({date:'2026-10-27',event:'eventClosed',actor:'ILD-001'});
    tickets[6].history.push({date:'2026-10-31',event:'eventClosure',actor:'ILD-002'});
    const news = S.newsSeed.map((item, i) => {
      const isN4 = (item.id === 'N4' || i === 3);
      const isN5 = (item.id === 'N5' || i === 4);
      return {
        ...clone(item),
        id: item.id || `N${i+1}`,
        status: isN4 || isN5 ? 'pending' : (item.status || 'published'),
        audience: isN4 ? 'HR' : (isN5 ? 'PRODUCTION' : (item.audience || 'ALL')),
        author: item.author || (i === 4 ? 'ILD-003' : 'ILD-005'),
        approver: isN4 || isN5 ? null : (item.approver || (i === 2 || i === 5 ? 'ILD-006' : 'ILD-004')),
        readBy: i === 1 ? ['ILD-001', 'ILD-002'] : (i === 3 ? ['ILD-001'] : []),
        reactions: i === 1 ? [['ILD-001'], ['ILD-002'], [], []] : [[], [], [], []]
      };
    });
    const cardSpecs=[['ILD-002','ILD-009',0,'public','approved'],['ILD-006','ILD-014',1,'public','approved'],['ILD-009','ILD-019',2,'public','approved'],['ILD-001','ILD-002',3,'public','approved'],['ILD-006','ILD-001',0,'private','approved'],['ILD-003','ILD-001',3,'private','approved']];
    const cards=cardSpecs.map((x,i)=>({id:`C${i+1}`,sender:x[0],recipient:x[1],value:x[2],visibility:x[3],status:x[4],message:S.recognition.seedMessages[i],date:'2026-11-02',opened:[],hearts:i===0?['ILD-003','ILD-006']:[],claps:i===1?['ILD-001']:[],moderator:null}));
    cards.push({id:'CARD-TEMPLATE-TY4',sender:'ILD-002',recipient:'ILD-009',value:0,visibility:'public',status:'approved',message:S.recognition.seedMessages[0],design:{mode:'template_asset',dataUrl:'./editor/templates/TY_4.png',message:S.recognition.seedMessages[0]},date:'2026-11-02',opened:[],hearts:[],claps:[],moderator:null});
    const applications=[
      {
        id:'A1',job:0,type:'internal',owner:'ILD-001',candidate:people[0].name,specialty:'Kỹ sư vận hành · Phân xưởng Sấy lạnh',status:'received',step:0,phone:'',cv:null,trialConfirmed:false,
        history:[
          {at:'2026-10-28',by:'ILD-001',action:'create',from:null,to:'received',note:'Kỹ sư nộp đơn ứng tuyển nội bộ vị trí Vận hành máy sấy (Phân xưởng Sấy lạnh).'}
        ]
      },
      {
        id:'A2',job:0,type:'external',owner:'ILD-001',candidate:S.recruitment.candidateNames[0],specialty:'Vận hành dây chuyền sấy (3 năm KN)',status:'screening',step:1,phone:'0901234567',cv:null,trialConfirmed:false,
        history:[
          {at:'2026-10-28',by:'ILD-001',action:'create',from:null,to:'received',note:'Nộp hồ sơ ứng viên qua kênh giới thiệu đồng nghiệp.'},
          {at:'2026-10-29',by:'ILD-003',action:'change_status',from:'received',to:'screening',note:'Thẩm định hồ sơ: Ứng viên có 3 năm kinh nghiệm vận hành dây chuyền thực phẩm. Chuyển sang thẩm định chuyên môn.'}
        ]
      },
      {
        id:'A3',job:1,type:'external',owner:'ILD-002',candidate:S.recruitment.candidateNames[1],specialty:'Kỹ sư cơ điện công nghiệp & PLC',status:'interview',step:2,phone:'0912345678',cv:null,trialConfirmed:false,
        interviewDate:'30/10/2026 · 09:30',
        interviewLocation:'Phòng Kỹ thuật & Phân xưởng cơ điện',
        interviewPanel:'Chị B (HR), Nguyễn Minh Hoàng (Trưởng bộ phận Sản xuất)',
        interviewFormat:'Phỏng vấn chuyên môn & Kiểm tra tay nghề vận hành tủ điện',
        history:[
          {at:'2026-10-28',by:'ILD-002',action:'create',from:null,to:'received',note:'Tiếp nhận hồ sơ kỹ sư cơ điện qua kênh giới thiệu chuyên môn.'},
          {at:'2026-10-29',by:'ILD-003',action:'change_status',from:'received',to:'screening',note:'Thẩm định hồ sơ đạt yêu cầu bằng cấp kỹ thuật và chứng chỉ an toàn điện.'},
          {at:'2026-10-30',by:'ILD-002',action:'change_status',from:'screening',to:'interview',note:'Đã liên hệ ứng viên và chốt lịch hẹn phỏng vấn trực tiếp tại xưởng vào 09:30 ngày 30/10/2026.'}
        ]
      },
      {
        id:'A4',job:2,type:'external',owner:'ILD-006',candidate:S.recruitment.candidateNames[2],specialty:'Cử nhân Công nghệ thực phẩm · QA Lab',status:'probation',step:3,phone:'0923456789',cv:null,trialConfirmed:false,
        probationPeriod:'01/11/2026 – 31/12/2026 (60 ngày)',
        probationDept:'Phòng kiểm nghiệm QA lab',
        probationMentor:'Chị C (HRM) & Giám sát QA Lab',
        probationTarget:'Nắm vững quy trình lấy mẫu, kiểm tra chỉ tiêu vi sinh và an toàn thực phẩm FSSC 22000.',
        history:[
          {at:'2026-10-28',by:'ILD-006',action:'create',from:null,to:'received',note:'Giới thiệu ứng viên cử nhân công nghệ sinh học / thực phẩm cho vị trí QA lab.'},
          {at:'2026-10-29',by:'ILD-003',action:'change_status',from:'received',to:'screening',note:'Thẩm định hồ sơ đạt loại Tốt, chuyển sang phỏng vấn chuyên môn.'},
          {at:'2026-10-30',by:'ILD-002',action:'change_status',from:'screening',to:'interview',note:'Hoàn thành phỏng vấn chuyên môn và đánh giá kỹ năng thực hành lab đạt 85/100 điểm.'},
          {at:'2026-11-01',by:'ILD-003',action:'change_status',from:'interview',to:'probation',note:'Trúng tuyển phỏng vấn. Bắt đầu thời gian thử việc 60 ngày tại phân xưởng QA lab.'}
        ]
      },
      {
        id:'A5',job:0,type:'external',owner:'ILD-003',candidate:S.recruitment.candidateNames[3],specialty:'Kỹ thuật viên sấy thăng hoa',status:'hired',step:3,phone:'0934567890',cv:null,trialConfirmed:true,
        history:[
          {at:'2026-10-15',by:'ILD-003',action:'create',from:null,to:'received',note:'Tiếp nhận hồ sơ ứng viên vận hành máy sấy qua kênh giới thiệu nội bộ.'},
          {at:'2026-10-18',by:'ILD-002',action:'change_status',from:'received',to:'screening',note:'Thẩm định hồ sơ đạt tiêu chuẩn kinh nghiệm và hồ sơ sức khỏe.'},
          {at:'2026-10-22',by:'ILD-002',action:'change_status',from:'screening',to:'interview',note:'Phỏng vấn trực tiếp tại xưởng đạt loại Giỏi.'},
          {at:'2026-10-25',by:'ILD-003',action:'change_status',from:'interview',to:'probation',note:'Bắt đầu giai đoạn thử việc tại phân xưởng sấy lạnh.'},
          {at:'2026-11-02',by:'ILD-003',action:'confirm_success',from:'probation',to:'hired',note:'Đánh giá hoàn thành xuất sắc kỳ thử việc và ký hợp đồng lao động chính thức.'}
        ]
      }
    ].map(a=>({
      ...a,
      date:'2026-10-28',
      consent:a.type==='external',
      cv:a.type==='external'?{generated:true,name:fmt(S.files.cvName,{name:normalize(a.candidate).replace(/ /g,'-')}),type:'application/pdf'}:null,
      trialConfirmedBy:a.trialConfirmed?'ILD-003':null,
      trialConfirmedOn:a.trialConfirmed?'2026-11-02':null,
      history: a.history || [
        {at:'2026-10-28',by:a.owner,action:'create',from:null,to:'received',note:'Nộp hồ sơ ứng tuyển'}
      ]
    }));
    const wishes=[['ILD-002','ILD-024',0],['ILD-001','ILD-014',1],['ILD-003','ILD-001',0],['ILD-006','ILD-019',2],['ILD-009','ILD-001',1]].map((x,i)=>({id:`W${i+1}`,sender:x[0],recipient:x[1],gift:x[2],message:S.birthday.seedWishes[i],date:ENV.businessDate}));
    const notifications=cards.filter(c=>c.visibility==='private').map(c=>({id:`NC${c.id}`,to:c.recipient,text:fmt(S.recognition.notification,{sender:people.find(p=>p.id===c.sender).name}),route:'recognition',target:c.id,type:'card',date:ENV.businessDate,read:false}));
    wishes.forEach(w=>notifications.push({id:`NW${w.id}`,to:w.recipient,text:fmt(S.birthday.notification,{sender:people.find(p=>p.id===w.sender).name,gift:S.birthday.gifts[w.gift].toLowerCase()}),route:'birthday',target:w.id,type:'wish',date:ENV.businessDate,read:false}));
    const talentPool = [
      {
        id: 'TP1',
        kind: 'self',
        owner: 'ILD-001',
        candidate: people[0].name,
        phone: '0988111222',
        phoneKey: '0988111222',
        specialty: 'Vận hành hệ thống sấy lạnh & SCADA',
        desiredDept: 'Sấy lạnh',
        note: 'Sẵn sàng luân chuyển khi mở vị trí Kỹ sư trưởng tổ.',
        consent: true,
        cv: { generated: true, name: 'cv-nguyen-van-a-du-bi.pdf', type: 'application/pdf', size: 245760 },
        createdAt: '2026-10-26',
        updatedAt: '2026-10-26'
      },
      {
        id: 'TP2',
        kind: 'referral',
        owner: 'ILD-001',
        candidate: 'Lê Hoàng Nam',
        phone: '0977333444',
        phoneKey: '0977333444',
        specialty: 'Kỹ sư điện công nghiệp & bảo trì chiller',
        desiredDept: 'Kỹ thuật',
        note: 'Ứng viên 4 năm kinh nghiệm nhà máy thực phẩm Bình Dương.',
        consent: true,
        cv: { generated: true, name: 'cv-le-hoang-nam.pdf', type: 'application/pdf', size: 312000 },
        createdAt: '2026-10-29',
        updatedAt: '2026-10-29'
      }
    ];
    const cremaSeed = makeCremaSeed();
    return addOverviewSamples({
      version:ENV.version,
      people,
      tickets,
      news,
      cards,
      applications,
      talentPool,
      wishes,
      notifications,
      jobs: clone(S.jobs).map((j, idx) => ({ id: 'J' + (idx + 1), status: 'open', created: '2026-10-15', ...j })),
      documents:clone(S.documents),
      faqs:S.faqSeed.map((q,i)=>({id:`F${i+1}`,question:q,key:normalize(q),count:[3,2,1,2,1][i],resolved:false,date:ENV.businessDate})),
      chats:{},
      cremaConversations: cremaSeed.conversations,
      cremaMessages: cremaSeed.messages
    });
  }
  function migrateData(input) {
    if(!input||typeof input!=='object')return makeSeed();
    const old=input.data&&typeof input.data==='object'?input.data:input;
    const seed=makeSeed();
    const data={...seed,...old,version:ENV.version,overviewSamplesAdded:old.overviewSamplesAdded};
    ['people','tickets','news','cards','applications','talentPool','wishes','notifications','documents','faqs','cremaConversations','cremaMessages'].forEach(k=>{if(!Array.isArray(data[k]))data[k]=seed[k];});
    data.cards = data.cards.map(c => c ? { ...c, status: c.status || 'approved' } : c);
    const hasTemplateAsset = data.cards.some(c => c?.design?.mode === 'template_asset' && c.design.dataUrl === './editor/templates/TY_4.png');
    if (hasTemplateAsset) {
      data.cards = data.cards.filter(c => !(c?.id === 'CARD-TEMPLATE-TY4' && c.design?.dataUrl === './editor/templates/TY_4.png'));
    }
    if (!old.recognitionWallTemplateAssetAdded) {
      const templateSample = seed.cards.find(c => c.id === 'CARD-TEMPLATE-TY4');
      if (!hasTemplateAsset && templateSample && !data.cards.some(c => c?.id === templateSample.id)) data.cards.push(templateSample);
      data.recognitionWallTemplateAssetAdded = true;
    }
    if (!Array.isArray(data.jobs) || !data.jobs.length) data.jobs = seed.jobs;
    data.jobs = data.jobs.map((j, idx) => {
      const sj = seed.jobs.find(x => x.id === j.id) || seed.jobs[idx] || {};
      return {
        field: sj.field || 'Vận hành & Kỹ thuật nhà máy',
        workLocation: sj.workLocation || 'KCN Protrade, Bến Cát',
        educationReq: sj.educationReq || 'Trung cấp / Cao đẳng trở lên',
        ...j
      };
    });
    if ((old.version || 0) < ENV.version && !data.jobs.some(j => j.id === 'J4')) {
      const j4 = seed.jobs.find(j => j.id === 'J4');
      if (j4) data.jobs.push(clone(j4));
    }
    S.jobs = data.jobs;
    if (!data.cremaConversations || data.cremaConversations.length === 0) {
      const seed = makeCremaSeed();
      data.cremaConversations = seed.conversations;
      data.cremaMessages = seed.messages;
    }
    if(!data.news || data.news.length < 9 || !data.news[0]?.lead){ data.news = seed.news; }
    const legacyCoreNames = {
      'ILD-001': 'Nguyễn Văn An',
      'ILD-002': 'Trần Thị Mai Phương',
      'ILD-003': 'Lê Thị Yến',
      'ILD-004': 'Đặng Quốc Dũng'
    };
    const coreSeedById = Object.fromEntries(
      ['ILD-001','ILD-002','ILD-003','ILD-004']
        .map(id => [id, S.people.find(x => x.id === id)])
        .filter(([, p]) => !!p)
    );
    data.people=data.people.map(p=>{
      if(p.job==='Kỹ sư ca xưởng'||p.job==='Kỹ sư ca xưởng · Sấy lạnh')p.job='Kỹ sư vận hành';
      const {password,secret,...safe}=p;
      if (coreSeedById[safe.id] && safe.name === legacyCoreNames[safe.id]) {
        safe.name = coreSeedById[safe.id].name;
        safe.short = coreSeedById[safe.id].short;
        safe.username = coreSeedById[safe.id].username;
      }
      let bVis = safe.birthdayVisibility;
      if (!bVis) {
        bVis = safe.showBirthday === false ? 'hidden' : (safe.id === 'ILD-024' ? 'secret' : 'public');
      }
      const settings = safe.settings || {
        notify: { ticket: true, news: true, social: true, recruit: true, approval: true },
        birthdayVisibility: bVis
      };
      return {
        ...safe,
        mustChange: !!safe.mustChange,
        passwordChanged: !!safe.passwordChanged,
        birthdayVisibility: bVis,
        settings
      };
    });
    data.news = data.news.map(n => {
      if (!n) return n;
      let signedBy = n.signedBy;
      if (signedBy === 'Đặng Quốc Dũng') signedBy = 'Anh D';
      else if (signedBy === 'Lê Thị Yến') signedBy = 'Chị C';
      return { ...n, signedBy };
    });
    data.applications = data.applications.map(a => {
      if (!a) return a;
      const next = { ...a };
      if (next.id === 'A1' && next.candidate === 'Nguyễn Văn An') next.candidate = 'Anh A';
      if (typeof next.interviewPanel === 'string') next.interviewPanel = next.interviewPanel.replace('Trần Thị Mai Phương', 'Chị B');
      if (typeof next.probationMentor === 'string') next.probationMentor = next.probationMentor.replace('Lê Thị Yến', 'Chị C');
      return next;
    });
    data.tickets=data.tickets.map((t,i)=>{
      const done=t.status==='done'||t.status==='closed';
      const isAnon = !!t.anonymous;
      const anonRec = isAnon ? (t.anonymousRecipient || (i===7 ? 'HR_MANAGER' : 'HR_POOL')) : null;
      const tType = ['request','complaint','report'].includes(t.ticketType) ? t.ticketType : ((isAnon && i===7) ? 'report' : (isAnon || t.category==='complaint' ? 'complaint' : 'request'));
      const defPrio = ['high','normal','normal','high','normal','normal','normal'][i] || 'normal';
      const defSvc = tType==='report' ? 'report' : (tType==='complaint' ? 'complaint' : (['payroll','payroll','insurance','insurance','interdept','document','payroll'][i] || 'payroll'));
      const pDept = t.primaryDept || (['HR','HR','TECHNICAL','HSE','PRODUCTION','HR','HR','HR','HR'][i] || 'HR');
      const hrRecv = t.received !== undefined ? t.received : (t.status !== 'new');
      const deptRecv = t.deptReceived !== undefined ? t.deptReceived : (pDept === 'HR' ? hrRecv : (i===2));
      const normPrio = tType==='request' ? (t.priority==='high' ? 'high' : ((t.priority==='normal'||t.priority==='low') ? 'normal' : defPrio)) : null;
      return {
        ...t,
        code:t.code&&/^HR-\d{4}$/.test(t.code)?t.code:`HR-${String(401+i).padStart(4,'0')}`,
        creator:isAnon?null:t.creator,
        anonymous:isAnon,
        anonymousRecipient:anonRec,
        ticketType:tType,
        priority:normPrio,
        serviceType:['payroll','insurance','document','interdept','complaint','report'].includes(t.serviceType)?t.serviceType:defSvc,
        topic:t.topic || (i===7?'Vi phạm Quy tắc ứng xử / Đạo đức':(i===8?'Phân công & đánh giá công việc':null)),
        serviceMeta:t.serviceMeta||null,
        primaryDept:pDept,
        supportingDepts:Array.isArray(t.supportingDepts) ? t.supportingDepts : (i===2 ? ['HSE'] : (i===7 ? ['ADMIN'] : [])),
        received:hrRecv,
        receivedAt:t.receivedAt || (hrRecv ? t.created : null),
        receivedBy:t.receivedBy || (hrRecv ? (t.assignee || 'ILD-002') : null),
        deptReceived:deptRecv,
        deptReceivedAt:t.deptReceivedAt || (deptRecv ? t.created : null),
        deptReceivedBy:t.deptReceivedBy || (deptRecv ? (pDept==='HR' ? (t.assignee||'ILD-002') : 'ILD-006') : null),
        assignee:isAnon?(data.people.find(p=>p.id===t.assignee&&['HR_MANAGER','GENERAL_DIRECTOR'].includes(p.role))?.id||'ILD-003'):(t.assignee!==undefined?t.assignee:(hrRecv?'ILD-002':null)),
        pauses:t.pauses||[],
        messages:t.messages||[],
        internalNotes:Array.isArray(t.internalNotes)?t.internalNotes:[],
        history:t.history||[],
        attachments:t.attachments||[],
        status:(()=>{const autoClosed=done&&!t.csat&&!!t.autoClosed;return done?((t.csat||autoClosed)?'done':'progress'):t.status;})(),
        csat:t.csat??null,
        csatComment:typeof t.csatComment==='string'?t.csatComment:(done&&t.csat?'Đã được hỗ trợ đầy đủ và nhiệt tình.':''),
        pendingClosure:(()=>{const autoClosed=done&&!t.csat&&!!t.autoClosed;return done&&!t.csat&&!autoClosed?true:!!t.pendingClosure;})(),
        autoClosed:done&&!t.csat&&!!t.autoClosed,
        closureRequestedAt:t.closureRequestedAt||(((done&&!t.csat&&!t.autoClosed)||t.pendingClosure)?'2026-10-31':null),
        lockedAt:done&&(t.csat||t.autoClosed)?(t.lockedAt||ENV.businessDate):null
      };
    });
    if(!data.chats||typeof data.chats!=='object')data.chats={};
    autoCloseExpiredTickets(data, ENV.businessDate);
    return addOverviewSamples(data);
  }
  const readStored = (key,fallback=null) => {try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
  function readSession() {
    try {
      const raw = sessionStorage.getItem(STORAGE.session);
      if (raw) return JSON.parse(raw);
      const legacy = localStorage.getItem(STORAGE.session);
      if (legacy) {
        sessionStorage.setItem(STORAGE.session, legacy);
        localStorage.removeItem(STORAGE.session);
        return JSON.parse(legacy);
      }
    } catch {}
    return null;
  }
  function writeSession(val, mode = state) {
    if (!canPersist(mode)) return false;
    try {
      sessionStorage.setItem(STORAGE.session, JSON.stringify(val));
      localStorage.removeItem(STORAGE.session);
      return true;
    } catch { return false; }
  }
  function clearSession() {
    try { sessionStorage.removeItem(STORAGE.session); } catch {}
    try { localStorage.removeItem(STORAGE.session); } catch {}
  }
  const RECRUIT_VIEW_KEY = 'ild-together-recruit-view';
  const readRecruitView = () => {
    try {
      const v = localStorage.getItem(RECRUIT_VIEW_KEY);
      return (v === 'card' || v === 'kanban' || v === 'list') ? v : 'list';
    } catch { return 'list'; }
  };
  let db=migrateData(readStored(STORAGE.data));
  let state={userId:null,route:'home',kiosk:false,standby:false,drawer:false,popover:false,modal:null,pendingUserId:null,rememberAfterChange:false,settingsTab:'appearance',searchOpen:false,profileMenuOpen:false,headerCondensed:false,dragShelfOpen:false,ticketFilter:'all',ticketTypeFilter:'all',ticketPriorityFilter:'all',ticketSort:'sla',ticketDetailTab:'public',deptCoordOpen:false,justCreatedTicket:null,recognitionSendMenuOpen:false,ticketMine:false,ticketToken:null,currentTicket:null,ticketFiles:[],sendingTicket:false,newsTab:'current',recognitionTab:'wall',chatBusy:false,calendarMonth:10,calendarYear:2026,calendarDay:null,draft:null,tests:null,formContext:null,cardMode:'template',cardTemplate:'t1',drawColor:'#5D4037',drawWidth:4,drawHistory:[],manualBg:'bg1',manualStickers:[],recruitFilter:{search:'',job:'all',type:'all',status:'all',sort:'date-desc'},recruitDeptFilter:'all',recruitSubTab:null,newsSearch:'',selectedJob:0,jobDetailTab:'pipeline',jobStageFilter:'all',recruitViewMode:readRecruitView(),jobStatusFilter:'all',appDecisions:{},selectedApps:[],bulkActionMode:'advance',bulkTargetStatus:'next',bulkNotifyUnselected:false,jobSwitcherOpen:false,kanbanHideEmptyAux:false,advancingAppId:null};
  let epoch=0, audioContext=null, kioskTimer=null, cameraStream=null, cameraTimer=null, particleFrame=null, modalFocus=null, brandTimer=null;
  const timers=new Set();
  const blobUrls=new Set();
  const frostTimers=new Map();
  let lastActivity=Date.now(),cameraEpoch=0;
  function later(fn,ms) {const id=setTimeout(()=>{timers.delete(id);fn();},ms);timers.add(id);return id;}
  const canPersist = mode => !mode.kiosk;
  function writeStored(key,value,mode=state,storage=null) {if(!canPersist(mode))return false;try{(storage||localStorage).setItem(key,JSON.stringify(value));return true;}catch{toast(S.common.notStored,true);return false;}}
  function persist() {return db ? writeStored(STORAGE.data,db) : false;}
  const currentUser = () => db?.people.find(p=>p.id===state.userId)||null;
  const person = (id,data=db) => data?.people.find(p=>p.id===id)||null;
  const personName = (id,data=db) => person(id,data)?.name||S.tickets.anonymousSender;

  /* === CREMA CONVERSATION SEED & REPOSITORY HELPERS === */
  function generateConvTitle(rawText) {
    if (!rawText) return 'Hội thoại mới';
    let clean = String(rawText)
      .replace(/[#*_~`>[\]()!-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return 'Hội thoại mới';
    const words = clean.split(' ').filter(Boolean);
    if (words.length === 0) return 'Hội thoại mới';
    if (words.length <= 5) {
      let t = words.join(' ');
      if (t.length > 40) t = t.substring(0, 39) + '…';
      return t;
    }
    let t = words.slice(0, 5).join(' ') + '…';
    if (t.length > 40) t = t.substring(0, 39) + '…';
    return t;
  }

  function makeCremaSeed() {
    const conversations = [
      // ILD-001 (Anh A)
      { id: 'CONV-001-1', userId: 'ILD-001', title: 'Cần mang PPE gì tại…', isRenamed: false, isPinned: true, pinnedAt: '2026-11-01T08:00:00Z', createdAt: '2026-10-31T09:00:00Z', updatedAt: '2026-11-01T08:00:00Z' },
      { id: 'CONV-001-2', userId: 'ILD-001', title: 'Lối thoát hiểm và điểm…', isRenamed: false, isPinned: false, pinnedAt: null, createdAt: '2026-10-30T14:20:00Z', updatedAt: '2026-10-30T14:21:00Z' },
      { id: 'CONV-001-3', userId: 'ILD-001', title: 'Thủ tục ra vào đối…', isRenamed: false, isPinned: false, pinnedAt: null, createdAt: '2026-10-28T10:15:00Z', updatedAt: '2026-10-28T10:16:00Z' },

      // ILD-002 (Chị B)
      { id: 'CONV-002-1', userId: 'ILD-002', title: 'Công việc hàn cắt phát…', isRenamed: false, isPinned: true, pinnedAt: '2026-11-01T10:00:00Z', createdAt: '2026-10-30T11:00:00Z', updatedAt: '2026-11-01T10:00:00Z' },
      { id: 'CONV-002-2', userId: 'ILD-002', title: 'Kiểm tra an toàn khu…', isRenamed: false, isPinned: false, pinnedAt: null, createdAt: '2026-10-29T08:30:00Z', updatedAt: '2026-10-29T08:31:00Z' },
      { id: 'CONV-002-3', userId: 'ILD-002', title: 'Quy định bảo hộ bản…', isRenamed: false, isPinned: false, pinnedAt: null, createdAt: '2026-10-25T16:00:00Z', updatedAt: '2026-10-25T16:01:00Z' },

      // ILD-003 (Chị C)
      { id: 'CONV-003-1', userId: 'ILD-003', title: 'Lối thoát nạn và điểm…', isRenamed: false, isPinned: true, pinnedAt: '2026-11-02T08:00:00Z', createdAt: '2026-10-31T08:00:00Z', updatedAt: '2026-11-02T08:00:00Z' },
      { id: 'CONV-003-2', userId: 'ILD-003', title: 'Quy trình khóa và gắn…', isRenamed: false, isPinned: false, pinnedAt: null, createdAt: '2026-10-30T09:10:00Z', updatedAt: '2026-10-30T09:11:00Z' },
      { id: 'CONV-003-3', userId: 'ILD-003', title: 'Đăng ký nhà thầu thi…', isRenamed: false, isPinned: false, pinnedAt: null, createdAt: '2026-10-27T14:00:00Z', updatedAt: '2026-10-27T14:01:00Z' },

      // ILD-006 (Minh Hoàng)
      { id: 'CONV-006-1', userId: 'ILD-006', title: 'Khóa cô lập năng lượng…', isRenamed: false, isPinned: true, pinnedAt: '2026-11-02T09:00:00Z', createdAt: '2026-11-01T15:00:00Z', updatedAt: '2026-11-02T09:00:00Z' },
      { id: 'CONV-006-2', userId: 'ILD-006', title: 'Kiểm tra an toàn bồn…', isRenamed: false, isPinned: false, pinnedAt: null, createdAt: '2026-10-31T16:20:00Z', updatedAt: '2026-10-31T16:21:00Z' },
      { id: 'CONV-006-3', userId: 'ILD-006', title: 'Giấy phép hàn cắt trong…', isRenamed: false, isPinned: false, pinnedAt: null, createdAt: '2026-10-29T11:45:00Z', updatedAt: '2026-10-29T11:46:00Z' }
    ];

    const messages = [
      // CONV-001-1 (Anh A)
      { id: 'MSG-001-1-1', conversationId: 'CONV-001-1', role: 'user', text: 'Cần mang PPE gì tại phân xưởng?', date: '2026-10-31', createdAt: '2026-10-31T09:00:00Z' },
      { id: 'MSG-001-1-2', conversationId: 'CONV-001-1', role: 'assistant', text: 'Tại phân xưởng, người lao động phải sử dụng đầy đủ mũ bảo hộ, giày bảo hộ, kính và trang phục phù hợp với biển báo tại vị trí làm việc. Kiểm tra tình trạng PPE trước giờ vận hành; không dùng trang bị hư hỏng.', doc: 'ATLD-QD-01', clause: '4.2', kind: 'answer', date: '2026-10-31', createdAt: '2026-10-31T09:00:05Z' },

      // CONV-001-2 (Anh A)
      { id: 'MSG-001-2-1', conversationId: 'CONV-001-2', role: 'user', text: 'Lối thoát hiểm và điểm tập trung ở đâu?', date: '2026-10-30', createdAt: '2026-10-30T14:20:00Z' },
      { id: 'MSG-001-2-2', conversationId: 'CONV-001-2', role: 'assistant', text: 'Giữ thông thoáng lối thoát hiểm và cửa thoát nạn. Khi có báo động, dừng công việc an toàn, đi theo chỉ dẫn thoát hiểm đến điểm tập trung được niêm yết trên sơ đồ tại khu vực. Báo cáo quản lý phân xưởng để điểm danh; không tự ý quay lại.', doc: 'PCCC-QD-02', clause: '3.1', kind: 'answer', date: '2026-10-30', createdAt: '2026-10-30T14:20:04Z' },

      // CONV-001-3 (Anh A)
      { id: 'MSG-001-3-1', conversationId: 'CONV-001-3', role: 'user', text: 'Thủ tục ra vào đối tác nhà thầu thế nào?', date: '2026-10-28', createdAt: '2026-10-28T10:15:00Z' },
      { id: 'MSG-001-3-2', conversationId: 'CONV-001-3', role: 'assistant', text: 'Nhà thầu đăng ký danh sách nhân sự và phạm vi công việc với đơn vị phụ trách trước khi vào nhà máy. Hoàn tất hướng dẫn an toàn, nhận và đeo thẻ nhà thầu trong suốt thời gian làm việc. Chỉ di chuyển trong khu vực đã được cho phép.', doc: 'NT-QD-03', clause: '2.4', kind: 'answer', date: '2026-10-28', createdAt: '2026-10-28T10:15:04Z' },

      // CONV-002-1 (Chị B)
      { id: 'MSG-002-1-1', conversationId: 'CONV-002-1', role: 'user', text: 'Công việc hàn cắt phát sinh tia lửa cần giấy tờ gì?', date: '2026-10-30', createdAt: '2026-10-30T11:00:00Z' },
      { id: 'MSG-002-1-2', conversationId: 'CONV-002-1', role: 'assistant', text: 'Công việc hàn, cắt hoặc phát sinh tia lửa phải có giấy phép làm việc nóng được phê duyệt trước khi bắt đầu. Kiểm soát vật liệu dễ cháy, bố trí phương tiện PCCC và người giám sát theo giấy phép. Dừng công việc khi điều kiện không còn bảo đảm.', doc: 'NT-QD-03', clause: '5.4', kind: 'answer', date: '2026-10-30', createdAt: '2026-10-30T11:00:04Z' },

      // CONV-002-2 (Chị B)
      { id: 'MSG-002-2-1', conversationId: 'CONV-002-2', role: 'user', text: 'Kiểm tra an toàn khu vực lò hơi và kho lạnh?', date: '2026-10-29', createdAt: '2026-10-29T08:30:00Z' },
      { id: 'MSG-002-2-2', conversationId: 'CONV-002-2', role: 'assistant', text: 'Tại khu lò hơi và kho lạnh, kiểm tra lối thoát, tín hiệu cảnh báo và phương tiện chữa cháy theo phân công công việc. Không che khuất thiết bị PCCC. Khi phát hiện bất thường, báo giám sát phân xưởng và đội an toàn HSE; không tự xử lý ngoài phạm vi được đào tạo.', doc: 'PCCC-QD-02', clause: '5.3', kind: 'answer', date: '2026-10-29', createdAt: '2026-10-29T08:30:05Z' },

      // CONV-002-3 (Chị B - P2: Cites expired doc ATLD-QD-00)
      { id: 'MSG-002-3-1', conversationId: 'CONV-002-3', role: 'user', text: 'Quy định bảo hộ bản cũ trước đây lưu ở đâu?', date: '2026-10-25', createdAt: '2026-10-25T16:00:00Z' },
      { id: 'MSG-002-3-2', conversationId: 'CONV-002-3', role: 'assistant', text: 'Văn bản đã hết hạn, được lưu trữ để đối chiếu lịch sử. Không sử dụng làm hướng dẫn hiện hành.', doc: 'ATLD-QD-00', clause: '4.2', kind: 'answer', date: '2026-10-25', createdAt: '2026-10-25T16:00:04Z' },

      // CONV-003-1 (Chị C)
      { id: 'MSG-003-1-1', conversationId: 'CONV-003-1', role: 'user', text: 'Lối thoát nạn và điểm tập trung khi có diễn tập PCCC?', date: '2026-10-31', createdAt: '2026-10-31T08:00:00Z' },
      { id: 'MSG-003-1-2', conversationId: 'CONV-003-1', role: 'assistant', text: 'Giữ thông thoáng lối thoát hiểm và cửa thoát nạn. Khi có báo động, dừng công việc an toàn, đi theo chỉ dẫn thoát hiểm đến điểm tập trung được niêm yết trên sơ đồ tại khu vực. Báo cáo quản lý phân xưởng để điểm danh; không tự ý quay lại.', doc: 'PCCC-QD-02', clause: '3.1', kind: 'answer', date: '2026-10-31', createdAt: '2026-10-31T08:00:04Z' },

      // CONV-003-2 (Chị C)
      { id: 'MSG-003-2-1', conversationId: 'CONV-003-2', role: 'user', text: 'Quy trình khóa và gắn thẻ LOTO khi nghiệm thu xưởng?', date: '2026-10-30', createdAt: '2026-10-30T09:10:00Z' },
      { id: 'MSG-003-2-2', conversationId: 'CONV-003-2', role: 'assistant', text: 'Trước khi bảo trì, cô lập mọi nguồn năng lượng, khóa và gắn thẻ theo quy trình LOTO. Kiểm tra trạng thái không còn năng lượng trước khi thao tác. Chỉ người có trách nhiệm mới được tháo khóa của mình.', doc: 'ATLD-QD-01', clause: '6.1', kind: 'answer', date: '2026-10-30', createdAt: '2026-10-30T09:10:05Z' },

      // CONV-003-3 (Chị C)
      { id: 'MSG-003-3-1', conversationId: 'CONV-003-3', role: 'user', text: 'Đăng ký nhà thầu thi công lắp đặt thiết bị mới?', date: '2026-10-27', createdAt: '2026-10-27T14:00:00Z' },
      { id: 'MSG-003-3-2', conversationId: 'CONV-003-3', role: 'assistant', text: 'Nhà thầu đăng ký danh sách nhân sự và phạm vi công việc với đơn vị phụ trách trước khi vào nhà máy. Hoàn tất hướng dẫn an toàn, nhận và đeo thẻ nhà thầu trong suốt thời gian làm việc. Chỉ di chuyển trong khu vực đã được cho phép.', doc: 'NT-QD-03', clause: '2.4', kind: 'answer', date: '2026-10-27', createdAt: '2026-10-27T14:00:04Z' },

      // CONV-006-1 (Minh Hoàng)
      { id: 'MSG-006-1-1', conversationId: 'CONV-006-1', role: 'user', text: 'Khóa cô lập năng lượng tiêu chuẩn bảo dưỡng toàn xưởng?', date: '2026-11-01', createdAt: '2026-11-01T15:00:00Z' },
      { id: 'MSG-006-1-2', conversationId: 'CONV-006-1', role: 'assistant', text: 'Trước khi bảo trì, cô lập mọi nguồn năng lượng, khóa và gắn thẻ theo quy trình LOTO. Kiểm tra trạng thái không còn năng lượng trước khi thao tác. Chỉ người có trách nhiệm mới được tháo khóa của mình.', doc: 'ATLD-QD-01', clause: '6.1', kind: 'answer', date: '2026-11-01', createdAt: '2026-11-01T15:00:05Z' },

      // CONV-006-2 (Minh Hoàng)
      { id: 'MSG-006-2-1', conversationId: 'CONV-006-2', role: 'user', text: 'Kiểm tra an toàn bồn sấy và phòng cháy chữa cháy?', date: '2026-10-31', createdAt: '2026-10-31T16:20:00Z' },
      { id: 'MSG-006-2-2', conversationId: 'CONV-006-2', role: 'assistant', text: 'Tại khu lò hơi và kho lạnh, kiểm tra lối thoát, tín hiệu cảnh báo và phương tiện chữa cháy theo phân công công việc. Không che khuất thiết bị PCCC. Khi phát hiện bất thường, báo giám sát phân xưởng và đội an toàn HSE; không tự xử lý ngoài phạm vi được đào tạo.', doc: 'PCCC-QD-02', clause: '5.3', kind: 'answer', date: '2026-10-31', createdAt: '2026-10-31T16:20:04Z' },

      // CONV-006-3 (Minh Hoàng)
      { id: 'MSG-006-3-1', conversationId: 'CONV-006-3', role: 'user', text: 'Giấy phép hàn cắt trong khu vực sản xuất tự động?', date: '2026-10-29', createdAt: '2026-10-29T11:45:00Z' },
      { id: 'MSG-006-3-2', conversationId: 'CONV-006-3', role: 'assistant', text: 'Công việc hàn, cắt hoặc phát sinh tia lửa phải có giấy phép làm việc nóng được phê duyệt trước khi bắt đầu. Kiểm soát vật liệu dễ cháy, bố trí phương tiện PCCC và người giám sát theo giấy phép. Dừng công việc khi điều kiện không còn bảo đảm.', doc: 'NT-QD-03', clause: '5.4', kind: 'answer', date: '2026-10-29', createdAt: '2026-10-29T11:45:05Z' }
    ];

    return { conversations, messages };
  }

  function getUserCremaConversations(userId) {
    if (!db || !db.cremaConversations) return [];
    // Strict Privacy (RLS): Only return conversations owned by this user
    const list = db.cremaConversations.filter(c => c.userId === userId);
    return list.sort((a, b) => {
      // Pinned items on top
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      if (a.isPinned && b.isPinned) {
        return new Date(b.pinnedAt || b.updatedAt || b.createdAt) - new Date(a.pinnedAt || a.updatedAt || a.createdAt);
      }
      return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    });
  }

  function getCremaConversation(convId, userId) {
    if (!db || !db.cremaConversations) return null;
    return db.cremaConversations.find(c => c.id === convId && c.userId === userId) || null;
  }

  function getCremaMessages(convId) {
    if (!db || !db.cremaMessages) return [];
    return db.cremaMessages.filter(m => m.conversationId === convId);
  }

  function createCremaConversation(userId, firstQuestion) {
    if (!db) return null;
    if (!db.cremaConversations) db.cremaConversations = [];
    if (!db.cremaMessages) db.cremaMessages = [];
    const id = 'CONV-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    const title = generateConvTitle(firstQuestion);
    const now = new Date().toISOString();
    const conv = {
      id,
      userId,
      title,
      isRenamed: false,
      isPinned: false,
      pinnedAt: null,
      createdAt: now,
      updatedAt: now
    };
    db.cremaConversations.unshift(conv);
    persist();
    return conv;
  }

  function saveCremaMessage(convId, role, text, meta = {}) {
    if (!db || !db.cremaMessages) return null;
    const conv = db.cremaConversations.find(c => c.id === convId);
    const now = new Date().toISOString();
    const msgId = 'MSG-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    const msg = {
      id: msgId,
      conversationId: convId,
      role,
      text,
      date: ENV.businessDate,
      createdAt: now,
      ...meta
    };
    db.cremaMessages.push(msg);
    if (conv) {
      conv.updatedAt = now;
    }
    persist();
    return msg;
  }

  function pinCremaConversation(convId, userId) {
    if (!db || !db.cremaConversations) return false;
    const conv = db.cremaConversations.find(c => c.id === convId && c.userId === userId);
    if (!conv) return false;
    conv.isPinned = !conv.isPinned;
    conv.pinnedAt = conv.isPinned ? new Date().toISOString() : null;
    persist();
    return true;
  }

  function renameCremaConversation(convId, userId, newTitle) {
    if (!db || !db.cremaConversations) return false;
    const conv = db.cremaConversations.find(c => c.id === convId && c.userId === userId);
    if (!conv) return false;
    const trimmed = String(newTitle || '').trim().slice(0, 80);
    if (!trimmed) return false;
    conv.title = trimmed;
    conv.isRenamed = true;
    conv.updatedAt = new Date().toISOString();
    persist();
    return true;
  }

  function deleteCremaConversation(convId, userId) {
    if (!db || !db.cremaConversations) return false;
    const idx = db.cremaConversations.findIndex(c => c.id === convId && c.userId === userId);
    if (idx === -1) return false;
    db.cremaConversations.splice(idx, 1);
    // Cascade delete messages (Hard delete)
    if (db.cremaMessages) {
      db.cremaMessages = db.cremaMessages.filter(m => m.conversationId !== convId);
    }
    persist();
    return true;
  }
