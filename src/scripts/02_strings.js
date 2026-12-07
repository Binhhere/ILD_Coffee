const STRINGS = {
    app:'iLD Together', brandFirst:'iLD', brandSecond:'Together', coffee:'iLD COFFEE', country:'VIETNAM', company:'iLD Coffee Việt Nam', fullCompany:'Công ty TNHH iLD Coffee Việt Nam',
    brand:{word:'iLD',company:'CÔNG TY TNHH',vn:'iLD COFFEE VIỆT NAM',address:'Đường 11B, KCN Quốc Tế Protrade, An Tây, Bến\u00A0Cát'},
    portal:'CỔNG THÔNG TIN NỘI BỘ', prototype:'Phiên bản 1.0 · Cổng thông tin nội bộ', demo:'CHẾ ĐỘ DEMO', demoDate:'02 / 11 / 2026', moreRoles:'Thêm vai trò', menu:'ĐIỀU HƯỚNG',
    organization:{partners:'LDC (Thụy Sĩ) + Instanta (Ba Lan)',site:'KCN Protrade, Bình Dương',operation:'Nhà máy cà phê sấy thăng hoa',workforce:'110 kỹ sư & nhân sự nhà máy'},
    nav:{home:'Tổng quan',tickets:'Phiếu liên hệ',hr:'Kết nối HR',recruitment:'Tuyển dụng',chatbot:'Crema',news:'Bản tin',birthday:'Sinh nhật',recognition:'Gắn kết'},
    mobile:{home:'Tổng quan',hr:'HR',crema:'Crema',news:'Bản tin',more:'Thêm',menu:'Mở trình đơn',closeMenu:'Đóng trình đơn',moreTitle:'Các mục khác',preview:'Xem trước di động',desktop:'Về máy tính',signal:'Sóng, Wi-Fi và pin'},
    common:{close:'Đóng',cancel:'Hủy',understood:'Đã hiểu',save:'Lưu thay đổi',send:'Gửi',edit:'Chỉnh sửa',delete:'Gỡ tệp',back:'Quay lại',all:'Tất cả',viewAll:'Xem tất cả',view:'Xem chi tiết',download:'Tải PDF',copy:'Sao chép',copied:'Đã sao chép.',btnCopied:'Đã sao chép!',confirm:'Xác nhận',search:'Tìm kiếm',help:'Trợ giúp',privacy:'Quyền riêng tư',account:'Tài khoản',logout:'Đăng xuất',empty:'Chưa có dữ liệu.',dot:' · ',dash:' — ',from:'Từ',to:'Đến',none:'Chưa có',today:'Hôm nay',date:'Ngày',status:'Trạng thái',content:'Nội dung',actions:'Thao tác',notice:'Thông báo',yes:'Có',no:'Không',done:'Đã xử lý',required:'Vui lòng điền đầy đủ thông tin.',denied:'Bạn không có quyền thực hiện thao tác này.',notFound:'Không tìm thấy dữ liệu trong phạm vi quyền của bạn.',error:'Không thể hoàn tất. Vui lòng thử lại.',saved:'Đã lưu thay đổi.',notStored:'Bộ nhớ trình duyệt đã đầy hoặc bị chặn. Dữ liệu hiện chỉ được giữ trong phiên này.',fileError:'Không thể đọc tệp. Vui lòng chọn lại.',loading:'Đang tải…',on:'Bật',off:'Tắt',anonymous:'Ẩn danh',private:'Riêng tư',public:'Công khai',approved:'Đã duyệt',pending:'Chờ duyệt',rejected:'Đã từ chối',effective:'Còn hiệu lực',expired:'Hết hiệu lực',page:'Trang {n}',choose:'Chọn',count:'{n} mục',localFile:'Tệp đính kèm',unavailable:'Không còn khả dụng.'},
    files:{cvName:'CV_{name}.pdf',size:'{n} MB',score:'{n} / 5'},
    header:{search:'Tìm phiếu, tin hoặc module',shortcut:'Ctrl K',macShortcut:'⌘ K',soundOn:'Bật âm thanh',soundOff:'Tắt âm thanh',night:'Chế độ ban đêm',concept:'Bảng màu',navy:'Đen - Trắng',emerald:'Xanh lá - Trắng',notifications:'Thông báo',noNotifications:'Chưa có thông báo cá nhân.',shift:'Tổ {n}',subtitle:'{shift} · {job}',markRead:'Đánh dấu đã xem'},
    login:{title:'Đăng nhập',description:'Sử dụng tài khoản do IT cấp để truy cập.',username:'Tên đăng nhập',password:'Mật khẩu',passwordPlaceholder:'Không cần mật khẩu',remember:'Ghi nhớ đăng nhập',forgot:'Quên mật khẩu',hint:'',newHint:'Tài khoản mới cần đổi mật khẩu mặc định trong lần đăng nhập đầu tiên',showPassword:'Hiện mật khẩu',hidePassword:'Ẩn mật khẩu',invalid:'Tên đăng nhập hoặc tài khoản chưa hợp lệ.',forgotTitle:'Liên hệ IT Helpdesk',forgotBody:'Liên hệ Nguyễn Nhật Minh, Quản trị hệ thống, tại văn phòng IT để xác minh mã nhân viên và cấp lại quyền truy cập. Không đặt lại mật khẩu qua email cá nhân.',firstTitle:'Đổi mật khẩu mặc định',firstBody:'Tài khoản mới cần đổi mật khẩu mặc định iLD@2026 trước khi truy cập.',newPassword:'Mật khẩu mới',repeatPassword:'Nhập lại mật khẩu',passwordRule:'Tối thiểu 8 ký tự.',passwordMismatch:'Mật khẩu chưa trùng khớp hoặc chưa đủ 8 ký tự.',change:'Đổi mật khẩu',passwordChanged:'Đã ghi nhận đổi mật khẩu.',passwordDemo:'Đã ghi nhận thay đổi mật khẩu. Sử dụng mật khẩu mới cho lần đăng nhập tiếp theo.',byIT:'Tài khoản được cấp bởi IT. Không có đăng ký trực tuyến.',employeeCode:'Mã nhân viên',accountName:'Tên đăng nhập',logout:'Đăng xuất khỏi hệ thống'},
    people:[
      {id:'ILD-001',username:'anh.a',name:'Anh A',short:'Anh A',job:'Kỹ sư vận hành',role:'EMPLOYEE_FACTORY',department:'Sấy lạnh',shift:'Tổ 1',birthday:'11-05'},
      {id:'ILD-002',username:'chi.b',name:'Chị B',short:'Chị B',job:'Chuyên viên Nhân sự & C&B',role:'HR_HANDLER',department:'Nhân sự',shift:'HC'},
      {id:'ILD-003',username:'chi.c',name:'Chị C',short:'Chị C',job:'Trưởng phòng Nhân sự',role:'HR_MANAGER',department:'Nhân sự',shift:'HC'},
      {id:'ILD-004',username:'anh.d',name:'Anh D',short:'Anh D',job:'Tổng Giám đốc',role:'GENERAL_DIRECTOR',department:'Ban Giám đốc',shift:'HC'},
      {id:'ILD-005',username:'linh.pn',name:'Phạm Ngọc Linh',short:'Ngọc Linh',job:'Digital Admin',role:'DIGITAL_ADMIN',department:'Truyền thông',shift:'HC'},
      {id:'ILD-006',username:'hoang.nm',name:'Nguyễn Minh Hoàng',short:'Minh Hoàng',job:'Trưởng bộ phận Sản xuất',role:'DEPT_MANAGER',department:'Sản xuất',shift:'Tổ 1'},
      {id:'ILD-007',username:'minh.lh',name:'Lê Hoàng Minh',short:'Hoàng Minh',job:'Kỹ sư bảo trì (tài khoản mới)',role:'ENGINEER',department:'Kỹ thuật',shift:'Tổ 2'},
      {id:'ILD-008',username:'it.nm',name:'Nguyễn Nhật Minh',short:'Nhật Minh',job:'Quản trị hệ thống',role:'SUPER_ADMIN',department:'IT',shift:'HC'},
      {id:'ILD-009',name:'Trần Văn Bình',department:'Sấy lạnh',shift:'Tổ 1'}, {id:'ILD-010',name:'Lê Thị Cúc',department:'Đóng gói',shift:'Tổ 1'},
      {id:'ILD-011',name:'Phạm Văn Đạt',department:'Trích ly',shift:'Tổ 2'}, {id:'ILD-012',name:'Nguyễn Thị Hà',department:'Đóng gói',shift:'Tổ 2'},
      {id:'ILD-013',name:'Võ Minh Khang',department:'Cô đặc',shift:'Tổ 3',birthday:'11-20'}, {id:'ILD-014',name:'Đỗ Thị Lan',department:'Kho lạnh',shift:'Tổ 3',birthday:'11-03'},
      {id:'ILD-015',name:'Hồ Văn Long',department:'Lò hơi',shift:'Tổ 1'}, {id:'ILD-016',name:'Bùi Thị Mai',department:'QA lab',shift:'Tổ 2'},
      {id:'ILD-017',name:'Ngô Văn Nam',department:'Sấy lạnh',shift:'Tổ 3'}, {id:'ILD-018',name:'Dương Thị Oanh',department:'Kho',shift:'Tổ 1'},
      {id:'ILD-019',name:'Huỳnh Văn Phúc',department:'Cấp đông',shift:'Tổ 2',birthday:'11-07'}, {id:'ILD-020',name:'Trịnh Thị Quyên',department:'Đóng gói',shift:'Tổ 3'},
      {id:'ILD-021',name:'Lý Thanh Sơn',department:'Mua hàng',shift:'HC'}, {id:'ILD-022',name:'Châu Thị Thảo',department:'Kế toán',shift:'HC',birthday:'11-12'},
      {id:'ILD-023',name:'Đinh Văn Tuấn',department:'QA',shift:'HC'}, {id:'ILD-024',name:'Mai Thị Uyên',department:'Nhân sự',shift:'HC',birthday:'11-02'},
      {id:'ILD-025',name:'Tạ Quốc Việt',department:'Kỹ thuật',shift:'HC'}, {id:'ILD-026',name:'Phan Thị Xuân',department:'Kế hoạch SX',shift:'HC'}
    ],
    home:{date:'THỨ HAI, 02 THÁNG 11 NĂM 2026',description:'{name} · {shift}',mine:'Việc của tôi',waiting:'Chờ xử lý',approval:'Cần duyệt',ticket:'Gửi phiếu HR',ticketSub:'Thắc mắc & khiếu nại',ask:'Hỏi Crema',askSub:'Tra cứu quy định HSE',thank:'Gửi thiệp cảm ơn',thankSub:'Ghi nhận đồng nghiệp',news:'Bản tin mới',birthdays:'Sinh nhật tuần này',birthdayCount:'{n} đồng nghiệp',recognition:'Ghi nhận từ đồng nghiệp',safety:'Ngày làm việc an toàn',safetySub:'Không có tai nạn mất ngày công',safetyUnit:'ngày',myTickets:'Phiếu cần theo dõi',report:'SLA & mức độ hài lòng',viewReport:'Xem báo cáo'},
    tickets:{watermark:'HR Case Management — iLD Coffee Vietnam',description:'Quản lý yêu cầu, khiếu nại và báo cáo.',create:'Gửi phiếu',lookup:'Tra cứu phiếu',scan:'Quét QR',report:'Báo cáo SLA',overdue:'Quá hạn',soon:'Sắp đến hạn',waiting:'Chờ bổ sung',open:'Đang mở',all:'Mọi trạng thái',my:'Phiếu của tôi',sort:'Sắp xếp: SLA ít nhất',title:'Tiêu đề',titlePlaceholder:'Nhập tiêu đề ngắn gọn',body:'Nội dung',bodyPlaceholder:'Nhập nội dung chi tiết...',category:'Danh mục',categories:{request:'Yêu cầu',complaint:'Khiếu nại',report:'Báo cáo',question:'Yêu cầu'},categoryHelp:'Chọn nhóm nội dung phù hợp.',ticketType:'Loại phiếu',ticketTypes:{request:'Yêu cầu',complaint:'Khiếu nại',report:'Báo cáo'},ticketTypeFilterAll:'Mọi loại phiếu',ticketTypeCards:[{key:'request',icon:'briefcase',title:'Yêu cầu',hasPriority:true},{key:'complaint',icon:'alert',title:'Khiếu nại',hasPriority:false},{key:'report',icon:'lock',title:'Báo cáo',hasPriority:false}],scope:'Phạm vi',scopes:['Cá nhân','Tổ chuyền công nghệ','Bộ phận','Toàn nhà máy'],scopeHelp:'',location:'Vị trí',locations:['Sảnh','Văn phòng','Phân xưởng sấy lạnh','Kho lạnh','Khu lò hơi'],mapHelp:'',files:'Tệp đính kèm',fileHelp:'Ảnh / PDF · Tối đa 3 tệp, 1,5 MB',fileChoose:'Đính kèm ảnh / PDF',fileLimit:'Chỉ nhận ảnh/PDF: tối đa 3 tệp, 1,5 MB/tệp.',anonymous:'Gửi ẩn danh',anonHelp:'Ẩn danh tính · Theo dõi qua mã phiếu',draft:'Tự động lưu nháp',kioskDraft:'Tạm lưu trong phiên làm việc',sent:'Đã gửi phiếu: {code}',keepCode:'Lưu mã này để tra cứu phiếu ẩn danh.',code:'Mã phiếu',codePlaceholder:'HR-0412',codeHelp:'Nhập mã định dạng HR-XXXX.',invalidCode:'Mã không hợp lệ hoặc không có quyền truy cập.',copiedCode:'Đã sao chép mã phiếu.',status:'Trạng thái',states:{new:'Chờ phân loại',assigned:'Đã giao',progress:'Đang xử lý',waiting:'Chờ bổ sung',done:'Hoàn thành'},sla:'SLA',remaining:'Còn {n} ngày',late:'Quá {n} ngày',dueToday:'Hạn hôm nay',soonMessage:'Còn {n} ngày làm việc để xử lý.',frozen:'SLA đang tạm dừng',hardCap:'Trần 15 ngày: còn {n} ngày',hardLate:'Vượt trần 15 ngày',standard:'SLA 7 ngày làm việc · Tự động đóng sau 3 ngày chờ CSAT',completed:'Đã khóa',locked:'Phiếu đã đóng và khóa vĩnh viễn.',handler:'Người xử lý',creator:'Người gửi',created:'Ngày tạo',history:'Lịch sử',reply:'Gửi phản hồi',replyPlaceholder:'Nhập phản hồi...',start:'Bắt đầu xử lý',wait:'Chờ bổ sung',resume:'Tiếp tục xử lý',requestClose:'Yêu cầu đánh giá',waitingRating:'Chờ đánh giá',pendingClose:'Vui lòng đánh giá CSAT để hoàn tất phiếu.',closureLimitLabel:'Hạn đóng phiếu',closureCountdown:'Còn {n}/3 ngày',closureDueToday:'Hạn cuối hôm nay',closureAutoNote:'Đã xử lý từ {from}. Vui lòng đánh giá trước {deadline} (sau 3 ngày tự động đóng).',closureAutoBadge:'Tự động đóng (3 ngày)',closureAutoDoneNotice:'Phiếu đã tự động đóng & khóa sau 3 ngày chờ đánh giá.',rate:'Gửi đánh giá & đóng',rateTitle:'Đánh giá hỗ trợ',rateHelp:'Chọn 1–5 sao để đóng và khóa phiếu.',star:'{n} sao',selectStar:'Vui lòng chọn số sao.',rated:'Đã đánh giá & khóa phiếu.',assign:'Phân công',reassigned:'Đã phân công xử lý.',replied:'Đã gửi phản hồi.',changed:'Đã cập nhật trạng thái.',closureRequested:'Đã gửi yêu cầu đánh giá (tự đóng sau 3 ngày).',newFollowup:'Tạo phiếu mới',filter:'Trạng thái',secure:'Bảo mật',normal:'Thường',total:'Tổng',inTime:'Đúng hạn SLA',csat:'CSAT TB',responses:'{n} đánh giá',pendingRatings:'{n} chờ đánh giá',export:'Xuất CSV',exportAll:'Xuất Data',allCsvFile:'iLD_Du-lieu-phieu_2026-11-02.csv',allExported:'Đã xuất file dữ liệu tổng hợp phiếu.',exported:'Đã xuất CSV.',reportTitle:'Báo cáo SLA & CSAT',reportDescription:'Số liệu ngày 02/11/2026.',csvFile:'iLD_Bao-cao-SLA_2026-11-02.csv',csatLabel:'CSAT',timely:'Đúng hạn',anonymousSender:'Ẩn danh',system:'Hệ thống',eventCreated:'Tạo phiếu',eventAssigned:'Phân công xử lý',eventStarted:'Bắt đầu xử lý',eventPaused:'Tạm dừng SLA chuẩn',eventResumed:'Tiếp tục xử lý',eventClosure:'Đề nghị đánh giá CSAT',eventClosed:'Đánh giá CSAT & khóa phiếu',eventAutoClosed:'Tự động đóng & khóa sau 3 ngày chờ đánh giá',attachmentRead:'Xem tệp',
      depts:{
        HR:'Phòng Nhân sự',
        ADMIN:'Phòng Hành chính',
        FINANCE:'Phòng Tài chính',
        TECHNICAL:'Phòng Kỹ thuật & Bảo trì',
        HSE:'Ban An toàn HSE',
        PRODUCTION:'Phân xưởng Sản xuất'
      },
      primaryDept:'Đơn vị chủ trì',
      supportingDepts:'Phối hợp',
      routingTitle:'Điều phối & Lịch sử',
      received:'Đã tiếp nhận',
      waitingReceive:'Chờ tiếp nhận',
      receiveTicketBtn:'Tiếp nhận phiếu',
      assignDeptBtn:'Điều phối phòng ban',
      pauseSlaBtn:'Chờ bổ sung (Dừng SLA)',
      resumeSlaBtn:'Tiếp tục (Chạy SLA)',
      completeBtn:'Hoàn tất — Yêu cầu nghiệm thu',
      anonymousRecipientLabel:'Nơi tiếp nhận ẩn danh',
      anonymousPool:'Hộp thư chung HR',
      anonymousHead:'Riêng Trưởng phòng HR',
      anonymousPoolDesc:'',
      anonymousHeadDesc:'',
      stepper:['Tạo phiếu', 'Tiếp nhận', 'Xử lý', 'Nghiệm thu', 'Hoàn tất'],
      priority:'Mức ưu tiên',
      priorities:{ normal:'Bình thường', high:'Ưu tiên' },
      priorityFilterAll:'Mọi mức ưu tiên',
      priorityHelp:'',
      sortOptions:{ sla:'Hạn SLA: Gấp nhất', 'sla-desc':'Hạn SLA: Nhiều nhất', 'date-desc':'Ngày tạo: Mới nhất', 'date-asc':'Ngày tạo: Cũ nhất', 'priority-asc':'Ưu tiên: Thấp → Cao', 'priority-desc':'Ưu tiên: Cao → Thấp' },
      priorityChanged:'Đã cập nhật mức ưu tiên.',
      eventPriority:'Đổi mức ưu tiên',
      serviceType:'Nhóm dịch vụ',
      serviceTypes:{ payroll:'Lương, công & chế độ', insurance:'Bảo hiểm (BHXH/BHYT)', document:'Xác nhận & giấy tờ', interdept:'Hỗ trợ liên phòng ban', complaint:'Khiếu nại', report:'Báo cáo bảo mật' },
      complaintTopics:['Lương, phụ cấp & bảng công', 'Điều kiện làm việc', 'Phân công & đánh giá', 'Ứng xử nơi làm việc'],
      reportTopics:['Quy tắc ứng xử / Đạo đức', 'Quấy rối / Phân biệt đối xử', 'An toàn lao động (HSE)', 'Phản ánh bảo mật khác'],
      refTemplates:{},
      deptReceived:'Đã tiếp nhận',
      deptWaitingReceive:'Chờ đơn vị',
      deptReceiveBtn:'Đơn vị tiếp nhận',
      deptReceivedToast:'Đã ghi nhận tiếp nhận.',
      suggestedDept:'Phòng ban phối hợp (tùy chọn)',
      suggestedDeptDefault:'HR tự điều phối',
      insuranceTypes:['Cập nhật BHXH / BHYT', 'Bổ sung người phụ thuộc', 'Hỗ trợ hồ sơ bảo hiểm', 'Thắc mắc quyền lợi'],
      documentTypes:['Xác nhận công tác', 'Quá trình làm việc', 'Xác nhận thu nhập', 'Bản sao hợp đồng'],
      documentLanguages:{ VI:'Tiếng Việt', EN:'Tiếng Anh', BILINGUAL:'Song ngữ (Việt - Anh)' },
      documentDeliveries:{ DIGITAL:'Bản điện tử (PDF)', PICKUP:'Bản giấy tại HR' },
      publicRepliesTab:'Trao đổi',
      internalNotesTab:'Nội bộ HR',
      internalNotesBadge:'Chỉ nội bộ HR xem được',
      internalNotePlaceholder:'Nhập ghi chú nội bộ HR...',
      internalNoteAdd:'Lưu ghi chú',
      internalNoteAdded:'Đã lưu ghi chú nội bộ.',
      internalNotesEmpty:'Chưa có ghi chú nội bộ.',
      deptCoordSaved:'Đã cập nhật điều phối.'},
    ticketSeed:[
      ['Chưa cập nhật phụ cấp công việc tháng 10','Phụ cấp công việc tháng 10 chưa được cập nhật trong bảng đối chiếu. Nhờ HR kiểm tra giúp.'],
      ['Đối chiếu giờ làm thêm tháng 10','Tôi cần đối chiếu 4 giờ làm thêm tại phân xưởng sấy lạnh ngày 22/10 với bảng công.'],
      ['Bổ sung hồ sơ người phụ thuộc','Tôi đã gửi thông tin người phụ thuộc. Xin xác nhận giấy tờ cần bổ sung để hoàn tất hồ sơ.'],
      ['Điều chỉnh thông tin BHXH','Thông tin ngày sinh trên hồ sơ BHXH của tôi chưa khớp với căn cước. Nhờ HR hướng dẫn.'],
      ['Xác nhận lịch điều phối phân xưởng tuần tới','Tôi muốn xác nhận lịch luân chuyển từ Tổ 1 sang Tổ 2 của phân xưởng sấy lạnh tuần tới.'],
      ['Cấp bản sao hợp đồng lao động','Tôi cần bản sao hợp đồng lao động đang còn hiệu lực để hoàn thiện hồ sơ cá nhân.'],
      ['Giải thích khoản khấu trừ tháng 10','Nhờ HR giải thích khoản khấu trừ trong bảng lương tháng 10. Tôi đã nhận được đối chiếu chi tiết.'],
      ['Phản ánh về ứng xử tại phân xưởng','Có cách trao đổi chưa phù hợp trong lúc bàn giao công việc. Tôi đề nghị Trưởng phòng HR kiểm tra kín và bảo vệ người phản ánh.'],
      ['Góp ý về việc phân công trong tổ','Tôi muốn phản ánh việc phân công công việc chưa đồng đều trong tổ. Đề nghị tiếp nhận bảo mật.']
    ],
    seedReplies:{waiting:'Vui lòng bổ sung bản chụp giấy khai sinh của người phụ thuộc. Đồng hồ SLA chuẩn tạm dừng trong thời gian chờ; trần 15 ngày vẫn chạy.',progress:'HR đã tiếp nhận và đang đối chiếu thông tin với bộ phận liên quan.',complete:'Bản sao hợp đồng đã được bàn giao tại văn phòng HR.',rating:'HR đã gửi đối chiếu chi tiết. Vui lòng đánh giá hỗ trợ để chốt phiếu.'},
    hr:{
      description:'',
      leaveNote:'Nghỉ phép đăng ký tại hệ thống chấm công. Khẩn cấp tại xưởng báo ngay quản lý hoặc HSE.',
      services:[
        { key:'payroll', ticketType:'request', icon:'chart', badge:'SLA 7 ngày', title:'Lương, công & Chế độ', desc:'Bảng công, tăng ca, phụ cấp & chế độ phúc lợi.', anonymous:false },
        { key:'insurance', ticketType:'request', icon:'shield', badge:'BHXH · BHYT', title:'Dịch vụ Bảo hiểm', desc:'Cập nhật BHXH/BHYT & bổ sung người phụ thuộc.', anonymous:false },
        { key:'document', ticketType:'request', icon:'file', badge:'Giấy tờ HR', title:'Xác nhận & Giấy tờ', desc:'Giấy xác nhận công tác, thu nhập, bản sao hợp đồng.', anonymous:false },
        { key:'interdept', ticketType:'request', icon:'users', badge:'Liên phòng ban', title:'Hỗ trợ liên phòng ban', desc:'Phối hợp Hành chính, Kỹ thuật, Tài chính hoặc HSE.', anonymous:false }
      ],
      channels:[
        { key:'complaint', ticketType:'complaint', icon:'alert', badge:'SLA 7–15 ngày', title:'Khiếu nại', desc:'Phản hồi sai sót lương, quyền lợi hoặc phân công.', anonymous:false },
        { key:'report', ticketType:'report', icon:'lock', badge:'Ẩn danh', title:'Báo cáo bảo mật', desc:'Sự vụ nhạy cảm, an toàn hoặc Quy tắc ứng xử.', anonymous:true, sensitive:true }
      ],
      anonymous:'Báo cáo ẩn danh',confidential:'Chỉ Trưởng phòng HR & TGD',anonBody:'Theo dõi qua mã tra cứu.',named:'Phiếu có tên',standard:'Quy trình HR',namedBody:'Phản hồi trực tiếp trong phiếu.',createAnon:'Gửi báo cáo ẩn danh',createNamed:'Gửi phiếu có tên',warning:''},
    recruitment:{description:'Vị trí đang tuyển và tiến độ hồ sơ ứng tuyển.',jobs:'Vị trí đang tuyển',apply:'Ứng tuyển nội bộ',refer:'Giới thiệu ngoài',applications:'Hồ sơ theo dõi',internal:'Ứng tuyển nội bộ',external:'Giới thiệu ngoài',name:'Tên ứng viên',phone:'Số điện thoại',phonePlaceholder:'10 số hoặc +84',phoneInvalid:'Số điện thoại cần có 10 chữ số hoặc +84 kèm 9 chữ số.',cv:'CV (PDF hoặc ảnh)',cvHelp:'Tệp PDF hoặc ảnh JPG/PNG tối đa 1,5 MB.',consent:'Ứng viên đã đồng ý cho iLD tiếp nhận và xử lý thông tin tuyển dụng.',consentRequired:'Cần có sự đồng ý của ứng viên và tệp CV hợp lệ.',send:'Gửi hồ sơ',sent:'Đã gửi hồ sơ tuyển dụng.',steps:['Tiếp nhận','Thẩm định','Hẹn phỏng vấn','Đã tuyển'],rejected:'Từ chối',missingDoc:'Thiếu hồ sơ',candidate:'Ứng viên',position:'Vị trí',referrer:'Người giới thiệu',reward:'Trạng thái thử việc',notApplicable:'Nội bộ',notYet:'Đang xử lý',trial:'Đang thử việc',eligible:'Đạt thử việc',confirmTrial:'Xác nhận qua thử việc',confirmed:'Đã xác nhận hoàn thành thử việc.',next:'Cập nhật trạng thái',updated:'Đã cập nhật tiến độ hồ sơ.',rewardNote:'',autofill:'Thông tin được điền từ tài khoản hiện tại.',jobCount:'{n} vị trí',openings:'Đang tuyển',factory:'Nhà máy Protrade, Bình Dương',applicationTitle:'Chi tiết hồ sơ',newApplicationNotice:'Có hồ sơ mới: {name} · {job}',applicationUpdate:'Hồ sơ {job}: {step}',candidateNames:['Nguyễn Thanh Tùng','Lê Quốc Bảo','Trần Minh Đức','Phạm Hải Anh'],field:'Ngành nghề / Chuyên môn',workLocation:'Địa điểm làm việc',educationReq:'Tiêu chuẩn bằng cấp',expired:'Hết hạn nộp',expiredBlocked:'Tin tuyển dụng này đã hết hạn tiếp nhận hồ sơ.',deptFilterAll:'Mọi phòng ban',exportAll:'Xuất Data',csvFile:'iLD_Tuyen-dung_2026-11-02.csv',exported:'Đã xuất dữ liệu tuyển dụng.',fitScoreTitle:'Đánh giá mức độ phù hợp (1–5)',fitField:'Ngành nghề',fitLocation:'Địa điểm',fitEducation:'Bằng cấp',fitAvg:'Điểm phù hợp TB',fitSaved:'Đã lưu đánh giá mức độ phù hợp.',talentPool:'Kho CV dự bị',talentPoolSub:'Lưu trữ hồ sơ ứng viên tiềm năng (1 SĐT = 1 CV · tối đa 1 tự ứng tuyển + 3 giới thiệu).',talentPoolNew:'Gửi CV dự bị',talentPoolSelf:'Hồ sơ cá nhân',talentPoolReferral:'Giới thiệu ngoài',talentPoolQuota:'Đã đạt giới hạn ({n}/{max}) cho nhóm hồ sơ này.',talentPoolPhoneDup:'Số điện thoại này đã tồn tại trong Kho CV dự bị.',talentPoolCreated:'Đã lưu CV vào Kho CV dự bị.',talentPoolUpdated:'Đã cập nhật hồ sơ trong Kho CV dự bị.',talentPoolDeleted:'Đã xóa hồ sơ khỏi Kho CV dự bị.',talentPoolDeleteConfirm:'Xóa hồ sơ này khỏi Kho CV dự bị?',talentPoolEmpty:'Chưa có hồ sơ trong Kho CV dự bị.'},
    jobs:[
      {title:'Vận hành máy sấy',department:'Sấy lạnh',schedule:'Tổ chuyền công nghệ',deadline:'30/11/2026',openings:2,field:'Kỹ thuật sản xuất & Sấy công nghiệp',workLocation:'KCN Protrade, Bến Cát',educationReq:'Trung cấp / Cao đẳng Kỹ thuật',description:'Vận hành thiết bị sấy thăng hoa, ghi nhận thông số và tuân thủ quy trình an toàn.'},
      {title:'Kỹ sư bảo trì cơ điện',department:'Kỹ thuật',schedule:'Phân xưởng cơ điện',deadline:'15/12/2026',openings:1,field:'Cơ điện tử & Tự động hóa PLC',workLocation:'KCN Protrade, Bến Cát',educationReq:'Cao đẳng / Đại học Cơ điện',description:'Bảo trì hệ thống cơ điện, kiểm soát khóa-gắn thẻ và hỗ trợ vận hành thiết bị.'},
      {title:'QA phòng lab',department:'QA lab',schedule:'Phòng kiểm nghiệm QA',deadline:'31/12/2026',openings:1,field:'Công nghệ thực phẩm & Kiểm nghiệm',workLocation:'KCN Protrade, Bến Cát',educationReq:'Cao đẳng / Đại học Công nghệ thực phẩm',description:'Kiểm tra chất lượng mẫu, lưu hồ sơ và theo dõi các chỉ tiêu trong quy trình sản xuất.'},
      {title:'Kỹ thuật viên đóng gói thành phẩm',department:'Đóng gói',schedule:'Phân xưởng Đóng gói',deadline:'25/10/2026',openings:1,field:'Đóng gói thực phẩm & Vận hành dây chuyền',workLocation:'KCN Protrade, Bến Cát',educationReq:'THPT / Trung cấp Kỹ thuật',description:'Kiểm soát quy cách đóng gói thành phẩm và vận hành máy đóng gói tự động.'}
    ],
    crema:{watermark:'Crema AI Assistant — iLD Coffee Vietnam',description:'Tra cứu quy định Nhân sự & An toàn lao động từ văn bản đã duyệt.',assistant:'Trợ lý quy định HR & HSE',intro:'Bạn cần tra cứu gì?',introBody:'Nhân sự, tiền lương, an toàn lao động/PPE và quy định nhà thầu.',input:'Nhập câu hỏi về quy định HR & HSE',send:'Gửi câu hỏi',disclaimer:'Crema tra cứu từ văn bản HR & HSE đã duyệt · Tình huống thực tế đối chiếu bản gốc hoặc liên hệ Phòng Nhân sự / Ban An toàn.',brewing:'Đang tra cứu quy định…',sources:'Văn bản đã duyệt',sourceCount:'{n} văn bản còn hiệu lực',hrTitle:'Tình huống cần HR',hrBody:'Lương, nghỉ phép, BHXH và sự vụ cá nhân được tiếp nhận qua phiếu HR.',toHR:'Chuyển sang HR',anonymous:'Gửi phiếu ẩn danh',backlog:'FAQ cần bổ sung',backlogDescription:'Câu hỏi chưa đủ dữ liệu để trả lời.',occurrences:'{n} lượt hỏi',resolve:'Đánh dấu đã xử lý',resolved:'Đã đánh dấu FAQ đã xử lý.',refusal:'Nội dung này liên quan đến hồ sơ cá nhân hoặc cần xác nhận trực tiếp từ Phòng Nhân sự. Bạn vui lòng tạo phiếu HR để được kiểm tra chính xác.',sensitive:'Mình ghi nhận nội dung bạn chia sẻ. Với sự việc cá nhân hoặc hành vi không phù hợp, bạn có thể gửi khiếu nại ẩn danh. Chỉ Trưởng phòng HR và Tổng Giám đốc được tiếp nhận.',unknown:'Mình chưa chắc về nội dung này vì chưa có điều khoản phù hợp trong dữ liệu đã duyệt. Câu hỏi đã được ghi vào FAQ cần bổ sung để HR kiểm tra.',notCurrent:'Văn bản trích dẫn đã hết hiệu lực. Vui lòng tra cứu lại.',sourceLabel:'{clause} · Trang {page}',mockPdf:'Văn bản ban hành nội bộ — Bộ phận An toàn Lao động & PCCC.',effectiveDates:'Hiệu lực: {from} · Hết hạn: {to}',archive:'Văn bản hết hạn không được dùng làm nguồn trả lời.',sampleQuestions:['Cần mang PPE gì tại phân xưởng?','Tăng ca ngày thường và lễ Tết tính bao nhiêu %?','Nhà thầu đăng ký ra vào thế nào?','Quy trình khóa và gắn thẻ LOTO khi bảo trì thiết bị?','Quy định cấp giấy phép làm việc nóng khi hàn cắt?'],sampleQuestionPills:[{short:'Trang bị PPE',icon:'shield'},{short:'Làm thêm giờ',icon:'chart'},{short:'Nhà thầu ra vào',icon:'briefcase'},{short:'Khóa thẻ LOTO',icon:'lock'},{short:'Làm việc nóng',icon:'tools'}],speechMic:'Nhập bằng giọng nói. Âm thanh có thể được trình duyệt gửi tới dịch vụ nhận dạng.',speechListening:'Đang nghe…',speechReviewNote:'Kiểm tra lại nội dung trước khi gửi.',speechNotAllowed:'Quyền truy cập micro đã bị từ chối.',speechNoSpeech:'Không nhận thấy âm thanh giọng nói.',speechNetwork:'Lỗi kết nối dịch vụ nhận dạng.',attachImage:'Đính kèm ảnh',uploadImage:'Tải ảnh lên',takePhoto:'Chụp ảnh',imageHint:'Crema chỉ mô tả ảnh để tra quy định, không đánh giá ảnh có đạt chuẩn hay không.',imageMaxError:'Chỉ được đính kèm tối đa 3 ảnh mỗi tin nhắn.',imageSizeError:'Dung lượng ảnh vượt quá 10MB trước khi xử lý.',imageFormatError:'Chỉ chấp nhận định dạng ảnh JPG, PNG, WebP.',imageUnreadableError:'Định dạng ảnh không được hỗ trợ. Vui lòng chuyển đổi sang JPG hoặc PNG.',attachedImagesNotice:'Đã đính kèm {n} ảnh (không lưu)',imageMockTag:'',imageProcessing:'Đang xử lý ảnh…',imageModalTitle:'Ảnh đính kèm',imageCloseModal:'Đóng xem ảnh',imageUnrelatedNotice:'Ảnh chưa thể hiện rõ các yếu tố an toàn hoặc không nằm trong phạm vi quy định HSE tại nhà máy. Bạn vui lòng chụp góc khác rõ hơn hoặc mô tả bằng chữ để Crema hỗ trợ tra cứu.'},
    documents:[
      {id:'ATLD-QD-01',name:'ATLD-QD-01_An-toan-lao-dong.pdf',title:'An toàn lao động',effective:'2026-01-01',expires:'2027-12-31',pages:12,clauses:[{id:'4.2',code:'Điều 4.2',title:'Trang bị PPE tại phân xưởng',page:7,text:'Tại phân xưởng, người lao động phải sử dụng đầy đủ mũ bảo hộ, giày bảo hộ, kính và trang phục phù hợp với biển báo tại vị trí làm việc. Kiểm tra tình trạng PPE trước giờ vận hành; không dùng trang bị hư hỏng.'},{id:'6.1',code:'Điều 6.1',title:'Khóa-gắn thẻ khi bảo trì',page:12,text:'Trước khi bảo trì, cô lập mọi nguồn năng lượng, khóa và gắn thẻ theo quy trình LOTO. Kiểm tra trạng thái không còn năng lượng trước khi thao tác. Chỉ người có trách nhiệm mới được tháo khóa của mình.'}]},
      {id:'PCCC-QD-02',name:'PCCC-QD-02_Phong-chay-chua-chay.pdf',title:'Phòng cháy chữa cháy',effective:'2026-02-01',expires:'2027-12-31',pages:9,clauses:[{id:'3.1',code:'Điều 3.1',title:'Lối thoát hiểm & điểm tập trung',page:5,text:'Giữ thông thoáng lối thoát hiểm và cửa thoát nạn. Khi có báo động, dừng công việc an toàn, đi theo chỉ dẫn thoát hiểm đến điểm tập trung được niêm yết trên sơ đồ tại khu vực. Báo cáo quản lý phân xưởng để điểm danh; không tự ý quay lại.'},{id:'5.3',code:'Điều 5.3',title:'Khu lò hơi và kho lạnh',page:9,text:'Tại khu lò hơi và kho lạnh, kiểm tra lối thoát, tín hiệu cảnh báo và phương tiện chữa cháy theo phân công công việc. Không che khuất thiết bị PCCC. Khi phát hiện bất thường, báo giám sát phân xưởng và đội an toàn HSE; không tự xử lý ngoài phạm vi được đào tạo.'}]},
      {id:'NT-QD-03',name:'NT-QD-03_Quy-dinh-nha-thau.pdf',title:'Quy định nhà thầu',effective:'2026-03-01',expires:'2027-12-31',pages:9,clauses:[{id:'2.4',code:'Điều 2.4',title:'Đăng ký ra vào & thẻ nhà thầu',page:4,text:'Nhà thầu đăng ký danh sách nhân sự và phạm vi công việc với đơn vị phụ trách trước khi vào nhà máy. Hoàn tất hướng dẫn an toàn, nhận và đeo thẻ nhà thầu trong suốt thời gian làm việc. Chỉ di chuyển trong khu vực đã được cho phép.'},{id:'5.4',code:'Điều 5.4',title:'Giấy phép làm việc nóng',page:9,text:'Công việc hàn, cắt hoặc phát sinh tia lửa phải có giấy phép làm việc nóng được phê duyệt trước khi bắt đầu. Kiểm soát vật liệu dễ cháy, bố trí phương tiện PCCC và người giám sát theo giấy phép. Dừng công việc khi điều kiện không còn bảo đảm.'}]},
      {id:'ATLD-QD-00',name:'ATLD-QD-00_An-toan-lao-dong-ban-cu.pdf',title:'An toàn lao động · bản cũ',effective:'2024-01-01',expires:'2025-12-31',pages:7,clauses:[{id:'4.2',code:'Điều 4.2',title:'Trang bị PPE · bản cũ',page:7,text:'Văn bản đã hết hạn, được lưu trữ để đối chiếu lịch sử. Không sử dụng làm hướng dẫn hiện hành.'}]}
    ],
    faqSeed:['Chu kỳ kiểm tra găng tay chống lạnh định kỳ?','Quy trình xử lý khi máy dò kim loại báo lỗi?','Vị trí lưu phiếu kiểm tra mặt nạ lọc khí?','Nhà thầu có được chụp ảnh thiết bị không?','Mức ồn cho phép tại khu trích ly là bao nhiêu?'],
    news:{description:'Thông báo và chính sách đã được kiểm duyệt.',searchPlaceholder:'Tìm theo tiêu đề hoặc nội dung...',current:'Đang hiệu lực',pending:'Chờ duyệt',archive:'Kho lưu trữ',compose:'Soạn bản tin',title:'Tiêu đề bản tin',titlePlaceholder:'Nhập tiêu đề',body:'Nội dung bản tin',bodyPlaceholder:'Nhập nội dung cần công bố',audience:'Khối nhận tin',audiences:{HR:'HR',ALL:'ALL',PRODUCTION:'Sản xuất',SAFETY:'An toàn'},audienceNames:{HR:'Nhân sự',ALL:'Toàn nhà máy',PRODUCTION:'Sản xuất',SAFETY:'An toàn'},effective:'Ngày hiệu lực',expires:'Ngày hết hạn',invalidDates:'Ngày hết hạn phải sau hoặc bằng ngày hiệu lực.',emergency:'Thông báo khẩn',emergencyHelp:'Chỉ Tổng Giám đốc được ký. Tác giả không được tự duyệt.',submit:'Gửi kiểm duyệt',submitted:'Đã gửi bản tin chờ kiểm duyệt.',approve:'Duyệt & xuất bản',sign:'Ký & xuất bản',reject:'Từ chối bài',approved:'Đã duyệt và xuất bản.',rejected:'Đã từ chối bản tin.',selfApproval:'Tác giả không được duyệt bài của mình.',author:'Người soạn',approver:'Người duyệt',signed:'Tổng Giám đốc đã ký',validUntil:'Hiệu lực đến {date}',archiveNote:'Văn bản hết hạn được lưu trữ, không bị xóa.',pendingNote:'Chưa xuất bản. Chỉ tác giả và người có quyền kiểm duyệt được xem.',read:'Đã đọc',markRead:'Đánh dấu đã đọc',readSaved:'Đã ghi nhận đã đọc.',readCount:'{n} người đã đọc',reactions:['Hữu ích','Tự hào','Cần làm rõ','An toàn'],reactionNotice:'Đã cập nhật phản ứng.',approvalNotification:'Bản tin của bạn đã được duyệt: {title}',rejectedNotification:'Bản tin cần điều chỉnh: {title}',expiring:'Sắp hết hạn',rejectionReason:'Lý do từ chối',reasonPlaceholder:'Nêu nội dung cần điều chỉnh'},
    newsSeed: [
      {
            "id": "N1",
            "no": "01",
            "kicker": "THÔNG BÁO KHẨN · AN TOÀN HSE",
            "category": "THÔNG BÁO AN TOÀN (HSE)",
            "dept": "HSE",
            "audience": "HSE",
            "docNo": "TB-TGĐ-2026/118",
            "title": "Kế hoạch diễn tập phương án PCCC và Cứu nạn cứu hộ định kỳ Quý 4/2026",
            "lead": "Ban Giám đốc ban hành kế hoạch diễn tập phòng cháy chữa cháy và cứu nạn cứu hộ định kỳ Quý 4/2026, áp dụng cho toàn thể kỹ sư, cán bộ nhân viên và đối tác nhà thầu tại nhà máy Protrade.",
            "excerpt": "Toàn bộ cán bộ kỹ sư khối xưởng sấy và đóng gói tham gia diễn tập thoát hiểm định kỳ cùng lực lượng PCCC TP. Bến Cát.",
            "image": "factory",
            "caption": "Khu vực bồn sấy và đường ống cứu hỏa nhà máy iLD Coffee Bến Cát",
            "image2": "crew",
            "caption2": "Đội an toàn PCCC cơ sở kiểm tra thiết bị trước giờ diễn tập",
            "pull": "An toàn không phải là điều ta nhớ khi còi vang lên, mà là điều ta đã rèn luyện thành thói quen mỗi ngày.",
            "body1": [
                  "An toàn của mỗi người là ưu tiên cao nhất của iLD Coffee. Buổi diễn tập PCCC toàn nhà máy được tổ chức định kỳ nhằm nâng cao khả năng phản ứng và sự phối hợp nhịp nhàng giữa các phân xưởng sản xuất.",
                  "Mỗi buổi diễn tập kéo dài tối đa 45 phút. Dây chuyền công nghệ được đưa về trạng thái an toàn theo quy trình dừng có kiểm soát trước khi phát lệnh báo động."
            ],
            "body2": [
                  "Điều khoản PCCC-06 (trang 14): Quản lý và giám sát các phân xưởng có trách nhiệm điểm danh kỹ sư theo danh sách và báo cáo quân số tại điểm tập kết Cổng chính trong vòng 5 phút.",
                  "Nghiêm cấm sử dụng thang máy; kỹ sư di chuyển theo sơ đồ chỉ dẫn thoát hiểm. Không tự ý quay lại phân xưởng khi chưa có thông báo an toàn từ Ban Giám đốc."
            ],
            "signedBy": "Anh D",
            "signedRole": "Tổng Giám đốc",
            "docCode": "PCCC-2026-Dien-tap-Q4",
            "tags": [
                  "#HSE",
                  "#PCCC",
                  "#AnToanLaoDong"
            ],
            "effective": "2026-10-30",
            "expires": "2026-12-31",
            "published": "2026-10-31",
            "emergency": true,
            "urgent": true,
            "status": "published",
            "body": [
                  "An toàn của mỗi người là ưu tiên cao nhất của iLD Coffee. Buổi diễn tập PCCC toàn nhà máy được tổ chức định kỳ nhằm nâng cao khả năng phản ứng và sự phối hợp nhịp nhàng giữa các phân xưởng sản xuất.",
                  "Mỗi buổi diễn tập kéo dài tối đa 45 phút. Dây chuyền công nghệ được đưa về trạng thái an toàn theo quy trình dừng có kiểm soát trước khi phát lệnh báo động.",
                  "Điều khoản PCCC-06 (trang 14): Quản lý và giám sát các phân xưởng có trách nhiệm điểm danh kỹ sư theo danh sách và báo cáo quân số tại điểm tập kết Cổng chính trong vòng 5 phút.",
                  "Nghiêm cấm sử dụng thang máy; kỹ sư di chuyển theo sơ đồ chỉ dẫn thoát hiểm. Không tự ý quay lại phân xưởng khi chưa có thông báo an toàn từ Ban Giám đốc."
            ]
      },
      {
            "id": "N2",
            "no": "02",
            "kicker": "XÃ LUẬN TRANG NHẤT · TIÊU CHUẨN CHẤT LƯỢNG",
            "category": "TIÊU CHUẨN CHẤT LƯỢNG (QA/QC)",
            "dept": "ALL",
            "audience": "ALL",
            "docNo": "QA-TB-18/2026",
            "title": "Nhà máy iLD Coffee đạt chứng chỉ kép quốc tế FSSC 22000 và SMETA 4-Pillar",
            "lead": "Kỳ đánh giá giám sát độc lập năm 2026 xác nhận nhà máy cà phê sấy thăng hoa iLD Coffee tại KCN Quốc tế Protrade tiếp tục giữ vững đồng thời chứng nhận FSSC 22000 và SMETA bốn trụ cột.",
            "excerpt": "Khẳng định cam kết về an toàn vệ sinh thực phẩm khắt khe và bảo đảm quyền lợi người lao động chuẩn mực châu Âu.",
            "image": "together",
            "caption": "Đội ngũ kỹ sư sản xuất và chuyên viên QA/QC tại phân xưởng sấy lạnh",
            "image2": "lab",
            "caption2": "Phòng kiểm nghiệm vi sinh và chỉ số chất lượng cà phê hòa tan",
            "pull": "Chứng chỉ không thay cho sự cẩn thận của mỗi kỹ sư. Nó chỉ ghi lại rằng ta đã hứa — và đang giữ lời.",
            "body1": [
                  "Đây không phải một tấm bằng để treo trên tường. FSSC 22000 buộc mọi mẻ cà phê hòa tan sấy thăng hoa — từ tiếp nhận nhân Robusta đến thành phẩm xuất khẩu — đều có hồ sơ truy xuất nguồn gốc, điểm kiểm soát tới hạn và biện pháp xử lý kịp thời khi có sai lệch chuẩn.",
                  "SMETA 4-Pillar nhìn nhà máy bằng bốn mặt toàn diện: điều kiện làm việc của 110 nhân sự, an toàn vệ sinh lao động, bảo vệ môi trường và sự liêm chính trong kinh doanh."
            ],
            "body2": [
                  "Tổng Giám đốc Anh D nhấn mạnh: Mọi lệch chuẩn chất lượng phải được lập phiếu không phù hợp trước khi mẻ cà phê rời kho thành phẩm. Tuyệt đối không đánh đổi an toàn thực phẩm lấy tiến độ giao hàng.",
                  "Kết quả đánh giá là niềm tự hào chung của toàn thể cán bộ kỹ sư và người lao động nhà máy iLD Coffee Việt Nam."
            ],
            "signedBy": "Anh D",
            "signedRole": "Tổng Giám đốc",
            "docCode": "QA-FSSC22000-SMETA-ILD-2026",
            "tags": [
                  "#FSSC22000",
                  "#SMETA",
                  "#AnToanThucPham",
                  "#ChatLuong"
            ],
            "effective": "2026-10-25",
            "expires": "2029-10-25",
            "published": "2026-10-29",
            "emergency": false,
            "urgent": false,
            "status": "published",
            "body": [
                  "Đây không phải một tấm bằng để treo trên tường. FSSC 22000 buộc mọi mẻ cà phê hòa tan sấy thăng hoa — từ tiếp nhận nhân Robusta đến thành phẩm xuất khẩu — đều có hồ sơ truy xuất nguồn gốc, điểm kiểm soát tới hạn và biện pháp xử lý kịp thời khi có sai lệch chuẩn.",
                  "SMETA 4-Pillar nhìn nhà máy bằng bốn mặt toàn diện: điều kiện làm việc của 110 nhân sự, an toàn vệ sinh lao động, bảo vệ môi trường và sự liêm chính trong kinh doanh.",
                  "Tổng Giám đốc Anh D nhấn mạnh: Mọi lệch chuẩn chất lượng phải được lập phiếu không phù hợp trước khi mẻ cà phê rời kho thành phẩm. Tuyệt đối không đánh đổi an toàn thực phẩm lấy tiến độ giao hàng.",
                  "Kết quả đánh giá là niềm tự hào chung của toàn thể cán bộ kỹ sư và người lao động nhà máy iLD Coffee Việt Nam."
            ]
      },
      {
            "id": "N3",
            "no": "03",
            "kicker": "MÔI TRƯỜNG & PHÁT TRIỂN BỀN VỮNG",
            "category": "MÔI TRƯỜNG & EHS",
            "dept": "HSE",
            "audience": "HSE",
            "docNo": "TB-KT-2026/029",
            "title": "Sáng kiến Net-Zero: Nhà máy đưa vào sử dụng lò hơi sinh khối đốt 100% bã cà phê",
            "lead": "Hướng tới mục tiêu sản xuất xanh và kinh tế tuần hoàn, nhà máy iLD Coffee chính thức đưa vào vận hành hệ thống lò hơi sinh khối tận dụng toàn bộ bã thải sau công đoạn trích ly làm nhiên liệu đốt sạch.",
            "excerpt": "Tận dụng toàn bộ bã thải sau trích ly làm nhiên liệu đốt sạch, cắt giảm hơn 40% phát thải carbon hàng năm.",
            "image": "hero",
            "caption": "Hệ thống lò hơi sinh khối tuần hoàn nhiệt tại nhà máy iLD Coffee Bến Cát",
            "image2": "beans",
            "caption2": "Bã cà phê sau trích ly được sấy khô và tái sinh thành nguồn năng lượng sạch",
            "pull": "Từ hạt cà phê đến hơi nước nuôi dưỡng chính nhà máy — không có gì bị lãng phí.",
            "body1": [
                  "Sáng kiến kỹ thuật này giúp nhà máy tự chủ nguồn nhiệt năng cho các công đoạn cô đặc và sấy chân không, thay thế hoàn toàn nhiên liệu hóa thạch truyền thống.",
                  "Hệ thống được thiết kế khép kín với các cảm biến kiểm soát khí thải đạt chuẩn châu Âu, giúp cắt giảm hơn 40% dấu chân carbon của nhà máy mỗi năm."
            ],
            "body2": [
                  "Điều 2 (Hướng dẫn an toàn): Khu vực kho bã cà phê phải luôn được giữ khô ráo, thông gió tốt và trang bị hệ thống dập lửa tự động. Mọi thao tác bảo trì lò hơi bắt buộc thực hiện thủ tục khóa – gắn thẻ nguồn LOTO.",
                  "Ban Giám đốc khuyến khích các phân xưởng tiếp tục đề xuất các giải pháp cải tiến Kaizen về tiết kiệm năng lượng và thu hồi nhiệt."
            ],
            "signedBy": "Hoàng Nhật Minh",
            "signedRole": "Trưởng Bộ phận Kỹ thuật",
            "docCode": "MT-QD-04-2026-Lo-hoi-ba-ca-phe",
            "tags": [
                  "#KinhTeTuanHoan",
                  "#BiomassBoiler",
                  "#NetZero",
                  "#ESG"
            ],
            "effective": "2026-10-20",
            "expires": "2027-10-20",
            "published": "2026-10-28",
            "emergency": false,
            "urgent": false,
            "status": "published",
            "body": [
                  "Sáng kiến kỹ thuật này giúp nhà máy tự chủ nguồn nhiệt năng cho các công đoạn cô đặc và sấy chân không, thay thế hoàn toàn nhiên liệu hóa thạch truyền thống.",
                  "Hệ thống được thiết kế khép kín với các cảm biến kiểm soát khí thải đạt chuẩn châu Âu, giúp cắt giảm hơn 40% dấu chân carbon của nhà máy mỗi năm.",
                  "Điều 2 (Hướng dẫn an toàn): Khu vực kho bã cà phê phải luôn được giữ khô ráo, thông gió tốt và trang bị hệ thống dập lửa tự động. Mọi thao tác bảo trì lò hơi bắt buộc thực hiện thủ tục khóa – gắn thẻ nguồn LOTO.",
                  "Ban Giám đốc khuyến khích các phân xưởng tiếp tục đề xuất các giải pháp cải tiến Kaizen về tiết kiệm năng lượng và thu hồi nhiệt."
            ]
      },
      {
            "id": "N4",
            "no": "04",
            "kicker": "CỘT MỐC HSE · VĂN HÓA DOANH NGHIỆP",
            "category": "THÔNG BÁO AN TOÀN (HSE)",
            "dept": "HR",
            "audience": "HR",
            "docNo": "HSE-BC-2026/842",
            "title": "842 ngày an toàn: Một kỷ luật được viết bằng những điều nhỏ nhất",
            "lead": "Nhà máy iLD Coffee tại KCN Protrade chính thức bước sang quý mới với cột mốc 842 ngày làm việc liên tục không xảy ra tai nạn mất ngày công (LTI).",
            "excerpt": "Cột mốc an toàn không sự cố, văn hóa bảo hộ lao động tự giác của 110 nhân sự, kiểm soát rủi ro từ đôi giày chống trượt.",
            "image": "clean",
            "caption": "Hành lang phòng sạch và dây chuyền sấy thăng hoa duy trì chuẩn 5S tuyệt đối",
            "image2": "together",
            "caption2": "Kỹ sư phân xưởng kiểm tra lẫn nhau về trang bị bảo hộ trước giờ vào xưởng",
            "pull": "842 ngày không phải là một con số để báo cáo; đó là 842 ngày mỗi người chúng ta đều trở về nhà an toàn.",
            "body1": [
                  "Thành tựu này không đến từ những khẩu hiệu lớn, mà được tích lũy từ từng thói quen nhỏ mỗi ngày: mang đúng giày chống trượt, đội mũ trùm tóc gọn gàng, kiểm tra bảng cảnh báo trước khi bước vào phòng lạnh.",
                  "Tại mỗi phân xưởng, các kỹ sư chủ động quan sát môi trường làm việc, nhận diện rủi ro tiềm ẩn (near-miss) và đề xuất khắc phục ngay lập tức thay vì chờ đợi sự cố xảy ra."
            ],
            "body2": [
                  "Đội ngũ HSE trân trọng gửi lời cảm ơn đến 110 cán bộ kỹ sư toàn nhà máy. Sự an toàn của bạn và đồng nghiệp chính là nền móng vững chắc nhất cho sự phát triển của iLD Coffee."
            ],
            "signedBy": "Nguyễn Văn Hoàng",
            "signedRole": "Giám sát An toàn HSE",
            "docCode": "HSE-Handbook-2026",
            "tags": [
                  "#842NgayAnToan",
                  "#HSE",
                  "#KhongTaiNan",
                  "#KyLuat"
            ],
            "effective": "2026-10-18",
            "expires": "2027-10-18",
            "published": "2026-10-26",
            "emergency": false,
            "urgent": false,
            "status": "published",
            "body": [
                  "Thành tựu này không đến từ những khẩu hiệu lớn, mà được tích lũy từ từng thói quen nhỏ mỗi ngày: mang đúng giày chống trượt, đội mũ trùm tóc gọn gàng, kiểm tra bảng cảnh báo trước khi bước vào phòng lạnh.",
                  "Tại mỗi phân xưởng, các kỹ sư chủ động quan sát môi trường làm việc, nhận diện rủi ro tiềm ẩn (near-miss) và đề xuất khắc phục ngay lập tức thay vì chờ đợi sự cố xảy ra.",
                  "Đội ngũ HSE trân trọng gửi lời cảm ơn đến 110 cán bộ kỹ sư toàn nhà máy. Sự an toàn của bạn và đồng nghiệp chính là nền móng vững chắc nhất cho sự phát triển của iLD Coffee."
            ]
      },
      {
            "id": "N5",
            "no": "05",
            "kicker": "HỒ SƠ DOANH NGHIỆP · VẬN HÀNH NHÀ MÁY",
            "category": "TIN CÔNG TY",
            "dept": "ALL",
            "audience": "ALL",
            "docNo": "TC-BGĐ-2026/005",
            "title": "iLD Coffee Việt Nam vận hành nhà máy cà phê sấy lạnh 84 triệu USD tại Bến Cát",
            "lead": "Nhà máy chế biến cà phê hòa tan sấy lạnh công nghệ cao của Công ty TNHH Cà phê iLD Việt Nam với tổng vốn đầu tư 84 triệu USD đã đi vào vận hành thương mại ổn định.",
            "excerpt": "Nhà máy công suất 5.600 tấn/năm ứng dụng công nghệ sấy thăng hoa tiên tiến của châu Âu, phục vụ xuất khẩu toàn cầu.",
            "image": "harvest",
            "caption": "Dây chuyền tuyển chọn hạt Robusta và công nghệ chế biến sấy thăng hoa hiện đại",
            "image2": "beans",
            "caption2": "Sản phẩm cà phê hòa tan sấy lạnh hạt tinh thể xốp mịn giữ trọn hương thơm",
            "pull": "Nhà máy được dựng lên bằng nguồn vốn đầu tư, nhưng được giữ vững bằng tay nghề và sự tận tâm của 110 con người.",
            "body1": [
                  "Là liên doanh chiến lược giữa tập đoàn nông sản toàn cầu Louis Dreyfus Company (Thụy Sĩ) và Instanta Sp. z o.o. (Ba Lan), nhà máy sở hữu công suất thiết kế 5.600 tấn thành phẩm mỗi năm.",
                  "Dây chuyền áp dụng công nghệ cấp đông sâu ở nhiệt độ cực thấp và thăng hoa chân không khép kín giúp giữ trọn vẹn hương vị tinh túy và đặc trưng của hạt cà phê Robusta Việt Nam."
            ],
            "body2": [
                  "Sản phẩm cà phê sấy lạnh của iLD Coffee hiện được xuất khẩu tới hơn 30 thị trường cao cấp trên thế giới, khẳng định vị thế và giá trị gia tăng của nông sản Việt trên trường quốc tế."
            ],
            "signedBy": "Anh D",
            "signedRole": "Tổng Giám đốc",
            "docCode": "BGD-HS-02-2026-Ho-so-nha-may",
            "tags": [
                  "#iLDCoffee",
                  "#SayThangHoa",
                  "#84TrieuUSD",
                  "#XuatKhau"
            ],
            "effective": "2026-10-15",
            "expires": "2027-10-15",
            "published": "2026-10-20",
            "emergency": false,
            "urgent": false,
            "status": "published",
            "body": [
                  "Là liên doanh chiến lược giữa tập đoàn nông sản toàn cầu Louis Dreyfus Company (Thụy Sĩ) và Instanta Sp. z o.o. (Ba Lan), nhà máy sở hữu công suất thiết kế 5.600 tấn thành phẩm mỗi năm.",
                  "Dây chuyền áp dụng công nghệ cấp đông sâu ở nhiệt độ cực thấp và thăng hoa chân không khép kín giúp giữ trọn vẹn hương vị tinh túy và đặc trưng của hạt cà phê Robusta Việt Nam.",
                  "Sản phẩm cà phê sấy lạnh của iLD Coffee hiện được xuất khẩu tới hơn 30 thị trường cao cấp trên thế giới, khẳng định vị thế và giá trị gia tăng của nông sản Việt trên trường quốc tế."
            ]
      },
      {
            "id": "N6",
            "no": "06",
            "kicker": "QUY CHUẨN KỸ THUẬT · BẢO DƯỠNG THIẾT BỊ",
            "category": "QUY ĐỊNH KỸ THUẬT",
            "dept": "PRODUCTION",
            "audience": "PRODUCTION",
            "docNo": "QC-KT-2026/012",
            "title": "Hướng dẫn an toàn khóa – gắn thẻ nguồn (LOTO) khi bảo dưỡng buồng sấy chân không",
            "lead": "Bộ phận Kỹ thuật ban hành hướng dẫn thực hiện quy trình ngắt nguồn năng lượng, khóa an toàn và gắn thẻ nhận diện (LOTO) trước khi tiến hành vệ sinh hoặc bảo trì buồng sấy thăng hoa.",
            "excerpt": "Quy trình ngắt nguồn điện, áp suất và van chân không trước khi chui vào buồng sấy bảo trì định kỳ.",
            "image": "tanks2",
            "caption": "Hệ thống van khóa chân không và bảng điều áp buồng sấy thăng hoa",
            "image2": "machine",
            "caption2": "Bộ ổ khóa thẻ đỏ LOTO cá nhân trang bị cho từng kỹ sư bảo trì",
            "pull": "Một ổ khóa nhỏ gắn đúng vị trí giữ cho một bàn tay còn nguyên vẹn sau ngày làm việc.",
            "body1": [
                  "Buồng sấy thăng hoa là không gian kín có áp suất âm và hệ thống gia nhiệt phức tạp. Trước khi bất kỳ kỹ sư nào bước vào kiểm tra, các van áp suất, nguồn cấp hơi và nguồn điện động cơ bắt buộc phải được cô lập triệt để.",
                  "Mỗi kỹ sư tham gia bảo trì phải sử dụng ổ khóa cá nhân có dán thẻ tên của chính mình. Tuyệt đối không ai được phép mở khóa thay người khác."
            ],
            "body2": [
                  "Điều 3: Sau khi khóa, kỹ sư phải thực hiện thao tác thử khởi động để xác nhận thiết bị đã thực sự mất điện hoàn toàn (Zero Energy State) trước khi bắt đầu công việc.",
                  "Bản sao quy trình LOTO được niêm yết công khai tại cửa vào buồng sấy để mọi người cùng giám sát."
            ],
            "signedBy": "Hoàng Nhật Minh",
            "signedRole": "Trưởng BP Kỹ thuật",
            "docCode": "ATLD-QD-12-LOTO-Buong-say",
            "tags": [
                  "#LOTO",
                  "#BaoTri",
                  "#BuongSayChanhKhong",
                  "#AnToan"
            ],
            "effective": "2026-10-10",
            "expires": "2027-10-10",
            "published": "2026-10-15",
            "emergency": false,
            "urgent": false,
            "status": "published",
            "body": [
                  "Buồng sấy thăng hoa là không gian kín có áp suất âm và hệ thống gia nhiệt phức tạp. Trước khi bất kỳ kỹ sư nào bước vào kiểm tra, các van áp suất, nguồn cấp hơi và nguồn điện động cơ bắt buộc phải được cô lập triệt để.",
                  "Mỗi kỹ sư tham gia bảo trì phải sử dụng ổ khóa cá nhân có dán thẻ tên của chính mình. Tuyệt đối không ai được phép mở khóa thay người khác.",
                  "Điều 3: Sau khi khóa, kỹ sư phải thực hiện thao tác thử khởi động để xác nhận thiết bị đã thực sự mất điện hoàn toàn (Zero Energy State) trước khi bắt đầu công việc.",
                  "Bản sao quy trình LOTO được niêm yết công khai tại cửa vào buồng sấy để mọi người cùng giám sát."
            ]
      },
      {
            "id": "N7",
            "no": "07",
            "kicker": "SÁNG KIẾN CÔNG ĐOÀN · ĐỒNG HÀNH HSE",
            "category": "CHÍNH SÁCH NHÂN SỰ",
            "dept": "ALL",
            "audience": "ALL",
            "docNo": "CS-NS-2026/09",
            "title": "Từ tháng 02/2027: Mỗi phân xưởng có một đại sứ an toàn luân phiên",
            "lead": "Nhằm phát huy tinh thần dân chủ và tăng cường sự phối hợp giữa người lao động trực tiếp với ban an toàn, nhà máy triển khai chương trình Đại sứ An toàn phân xưởng.",
            "excerpt": "Sáng kiến mới nhằm đưa tiếng nói của người trực tiếp vận hành vào các quyết định HSE.",
            "image": "crew",
            "caption": "Buổi họp trao đổi sáng kiến an toàn giữa các tổ sản xuất và đại diện HSE",
            "image2": null,
            "caption2": "",
            "pull": "Người hiểu rõ rủi ro ở dây chuyền nhất chính là người đang trực tiếp vận hành nó mỗi ngày.",
            "body1": [
                  "Mỗi phân xưởng (Trích ly, Cô đặc, Sấy thăng hoa, Đóng gói) sẽ bình chọn một kỹ sư đảm nhận vai trò Đại sứ An toàn với nhiệm kỳ luân phiên 3 tháng.",
                  "Đại sứ có nhiệm vụ tiếp nhận các ý kiến đóng góp, phản ánh bất cập về công cụ bảo hộ hoặc rủi ro tại hiện trường để trao đổi trực tiếp với Trưởng phòng HSE trong buổi đối thoại hàng tháng."
            ],
            "body2": [
                  "Các đại sứ an toàn được hỗ trợ phụ cấp trách nhiệm và ưu tiên tham gia các khóa đào tạo nâng cao chuyên môn về an toàn lao động quốc tế."
            ],
            "signedBy": "Chị C",
            "signedRole": "Trưởng phòng Nhân sự",
            "docCode": "NS-QD-Dai-su-HSE",
            "tags": [
                  "#DaiSuAnToan",
                  "#CongDoan",
                  "#NhanSu",
                  "#LangNghe"
            ],
            "effective": "2026-10-05",
            "expires": "2027-10-05",
            "published": "2026-10-12",
            "emergency": false,
            "urgent": false,
            "status": "published",
            "body": [
                  "Mỗi phân xưởng (Trích ly, Cô đặc, Sấy thăng hoa, Đóng gói) sẽ bình chọn một kỹ sư đảm nhận vai trò Đại sứ An toàn với nhiệm kỳ luân phiên 3 tháng.",
                  "Đại sứ có nhiệm vụ tiếp nhận các ý kiến đóng góp, phản ánh bất cập về công cụ bảo hộ hoặc rủi ro tại hiện trường để trao đổi trực tiếp với Trưởng phòng HSE trong buổi đối thoại hàng tháng.",
                  "Các đại sứ an toàn được hỗ trợ phụ cấp trách nhiệm và ưu tiên tham gia các khóa đào tạo nâng cao chuyên môn về an toàn lao động quốc tế."
            ]
      },
      {
            "id": "N8",
            "no": "08",
            "kicker": "CHUYỆN NGHỀ iLD · KẾT NỐI ĐỒNG NGHIỆP",
            "category": "TIN CÔNG TY",
            "dept": "ALL",
            "audience": "ALL",
            "docNo": "NB-ILD-2026/015",
            "title": "Ghi chú từ xưởng: Điều một kỹ sư mới học được trong tuần đầu tiên",
            "lead": "Lê Hoàng Minh gia nhập đại gia đình iLD Coffee với vai trò kỹ sư bảo trì cơ điện. Dưới đây là những cảm nhận và trải nghiệm chân thực của anh sau 7 ngày làm việc đầu tiên.",
            "excerpt": "Lê Hoàng Minh gia nhập iLD với vai trò kỹ sư bảo trì. Đây là những gì anh ghi lại sau tuần làm việc đầu tiên.",
            "image": "clean",
            "caption": "Kỹ sư Lê Hoàng Minh ghi chép nhật ký bảo trì tại phân xưởng sấy lạnh",
            "image2": null,
            "caption2": "",
            "pull": "Ở đây, sự cẩn trọng không làm chậm công việc; sự cẩn trọng chính là cách ta hoàn thành công việc nhanh nhất.",
            "body1": [
                  "Điều làm tôi ấn tượng nhất trong tuần đầu không phải là quy mô đồ sộ của dàn máy sấy thăng hoa 84 triệu USD, mà là sự nghiêm túc đến từng chi tiết của các anh chị đi trước.",
                  "Mỗi bước chân vào khu vực phòng sạch đều có quy trình khử trùng, thay giày, trùm tóc. Mọi thao tác đều có bảng kiểm (checklist) rõ ràng, không ai làm theo cảm tính."
            ],
            "body2": [
                  "Một tuần chưa dài, nhưng đủ để tôi cảm nhận được sự ấm áp và sẵn sàng hướng dẫn của các đồng nghiệp phân xưởng. Tôi tự hào là một mảnh ghép của iLD Coffee."
            ],
            "signedBy": "Ban Biên tập Truyền thông Nội bộ",
            "signedRole": "Digital Admin",
            "tags": [
                  "#GocNhinKySu",
                  "#NhanVienMoi",
                  "#VanHoaILD"
            ],
            "effective": "2026-10-01",
            "expires": "2027-10-01",
            "published": "2026-10-08",
            "emergency": false,
            "urgent": false,
            "status": "published",
            "body": [
                  "Điều làm tôi ấn tượng nhất trong tuần đầu không phải là quy mô đồ sộ của dàn máy sấy thăng hoa 84 triệu USD, mà là sự nghiêm túc đến từng chi tiết của các anh chị đi trước.",
                  "Mỗi bước chân vào khu vực phòng sạch đều có quy trình khử trùng, thay giày, trùm tóc. Mọi thao tác đều có bảng kiểm (checklist) rõ ràng, không ai làm theo cảm tính.",
                  "Một tuần chưa dài, nhưng đủ để tôi cảm nhận được sự ấm áp và sẵn sàng hướng dẫn của các đồng nghiệp phân xưởng. Tôi tự hào là một mảnh ghép của iLD Coffee."
            ]
      },
      {
            "id": "N9",
            "no": "09",
            "kicker": "KHO LƯU TRỮ · HẾT HIỆU LỰC",
            "category": "QUY ĐỊNH HSE (HẾT HẠN)",
            "dept": "HSE",
            "audience": "HSE",
            "docNo": "ATLD-QD-00",
            "title": "Quy chế an toàn lao động ATLD-QD-00 (Bản cũ hết hiệu lực)",
            "lead": "Quy chế an toàn lao động giai đoạn chạy thử nghiệm nhà máy năm 2023. Văn bản đã hết hiệu lực và được lưu trữ phục vụ việc tra cứu lịch sử quy chuẩn.",
            "excerpt": "Bản quy chế cũ thời kỳ lắp đặt thiết bị. Đã hết hiệu lực từ ngày 01/10/2026, lưu trữ đối chiếu.",
            "image": "factory",
            "caption": "Tư liệu khu vực phân xưởng trong giai đoạn hoàn thiện lắp đặt thiết bị năm 2023",
            "image2": null,
            "caption2": "",
            "pull": "Hết hiệu lực không có nghĩa là chưa từng đúng. Nó chỉ ghi lại một chặng đường chúng ta đã đi qua.",
            "body1": [
                  "Quy chế này được ban hành trong giai đoạn khởi chạy thử nghiệm ban đầu của nhà máy sấy lạnh tại KCN Protrade.",
                  "Nội dung quy định các biện pháp kiểm soát tạm thời trong khi hoàn thiện lắp đặt các hệ thống an toàn tự động."
            ],
            "body2": [
                  "Lưu ý: Văn bản này đã hết hiệu lực từ ngày 01/10/2026 và được thay thế toàn diện bởi Sổ tay HSE 2026. Nội dung chỉ lưu trữ để tra cứu lịch sử và kiểm toán nội bộ."
            ],
            "signedBy": "Ban Giám đốc tiền nhiệm",
            "signedRole": "Lưu trữ",
            "docCode": "ATLD-QD-00-2022-het-hieu-luc",
            "tags": [
                  "#LuuTru",
                  "#HetHieuLuc",
                  "#LichSuNhaMay"
            ],
            "effective": "2023-01-01",
            "expires": "2026-10-01",
            "published": "2023-01-05",
            "emergency": false,
            "urgent": false,
            "status": "published",
            "body": [
                  "Quy chế này được ban hành trong giai đoạn khởi chạy thử nghiệm ban đầu của nhà máy sấy lạnh tại KCN Protrade.",
                  "Nội dung quy định các biện pháp kiểm soát tạm thời trong khi hoàn thiện lắp đặt các hệ thống an toàn tự động.",
                  "Lưu ý: Văn bản này đã hết hiệu lực từ ngày 01/10/2026 và được thay thế toàn diện bởi Sổ tay HSE 2026. Nội dung chỉ lưu trữ để tra cứu lịch sử và kiểm toán nội bộ."
            ]
      }
],
    birthday:{description:'Lịch sinh nhật đồng nghiệp theo tháng.',week:'Sinh nhật tuần này',send:'Gửi lời chúc',recipient:'Người nhận',message:'Lời chúc',placeholder:'Nhập lời chúc đến đồng nghiệp',gift:'Quà ảo',gifts:['Ly cà phê','Mầm xanh','Cuốn sách'],sent:'Đã gửi lời chúc và quà ảo.',notification:'{sender} gửi lời chúc sinh nhật và {gift} cho bạn.',weekRange:'02/11 - 08/11/2026',weekdays:['T2','T3','T4','T5','T6','T7','CN'],month:'Tháng {month}, {year}',prev:'Tháng trước',next:'Tháng sau',onDate:'Sinh nhật ngày {date}',history:'Lời chúc của tôi',wishDetail:'Lời chúc sinh nhật',seedWishes:['Chúc Uyên tuổi mới nhiều sức khỏe và thuận lợi trong công việc.','Chúc Lan một ngày sinh nhật ấm áp bên gia đình.','Chúc anh A thêm tuổi mới vững vàng, an toàn trong mỗi ngày làm việc.','Chúc Phúc nhiều sức khỏe và luôn giữ được sự tận tâm với công việc.','Chúc anh A sức khỏe và thời gian dành cho những điều mình yêu thích.']},
    recognition:{description:'Tôn vinh nỗ lực đồng đội, lan tỏa tinh thần hợp tác và cùng sẻ chia các dịp kỷ niệm tại iLD Coffee.',send:'Gửi thiệp tri ân',wall:'Thiệp công khai',mine:'Gửi đến tôi',sentTab:'Tôi đã gửi',recipient:'Người nhận',template:'Giá trị cốt lõi',values:['Đồng đội','An toàn là số 1','Kaizen','Tận tâm tương trợ'],message:'Nội dung ghi nhận',placeholder:'Ghi lại việc đồng nghiệp đã hỗ trợ hoặc đóng góp',visibility:'Phạm vi chia sẻ',privateHelp:'Gửi thẳng người nhận.',publicHelp:'Hiển thị ngay trên tường công khai sau khi gửi.',submit:'Gửi thiệp',sent:'Đã gửi thiệp tri ân.',notification:'{sender} gửi bạn một thiệp cảm ơn.',frost:'Giữ để mở thiệp',frostHelp:'Rê chuột hoặc chạm giữ để đọc.',open:'Mở thiệp của tôi',heart:'Thả tim',clap:'Vỗ tay',jar:'Hũ cà phê phòng {department}',beans:'{n} / 40 hạt',beanHelp:'Mỗi thiệp gửi đi thêm 1 hạt.',privateLabel:'Chỉ người gửi và người nhận',invalidRecipient:'Vui lòng chọn một đồng nghiệp khác.',seedMessages:['Cảm ơn Bình đã hỗ trợ kiểm tra lại thông số thiết bị trước khi bàn giao công việc. Kỹ sư tiếp theo nhận máy đầy đủ thông tin.','Cảm ơn Lan đã phát hiện và báo ngay vị trí lối thoát bị che khuất. Khu vực đã được xử lý trước khi bắt đầu công việc.','Đề xuất sắp xếp lại dụng cụ của Phúc giúp tổ giảm thời gian chuẩn bị và tránh nhầm thiết bị.','Cảm ơn chị B đã hướng dẫn tổ hoàn thiện hồ sơ và giải thích từng giấy tờ cần bổ sung.','Cảm ơn anh A đã ở lại hỗ trợ bàn giao rõ ràng cho tổ chuyền sau. Sự cẩn thận của bạn giúp công việc liền mạch.','Cảm ơn anh A đã giúp đồng nghiệp mới làm quen với quy trình kiểm tra đầu giờ làm việc và sử dụng PPE đúng cách.']},
    account:{description:'Thông tin và tùy chọn của tài khoản hiện tại.',kiosk:'Thiết bị xưởng dùng chung',kioskHelp:'Không lưu dữ liệu trên máy tính dùng chung. Tự đăng xuất sau 60 giây không thao tác.',kioskConfirm:'Kích hoạt chế độ thiết bị xưởng dùng chung?',kioskWarning:'Dữ liệu đã lưu trên trình duyệt máy tính này sẽ được xóa. Phiên làm việc chỉ hoạt động tạm thời trong bộ nhớ và không ghi nhớ đăng nhập.',enable:'Kích hoạt',disabled:'Đã tắt chế độ thiết bị dùng chung.',enabled:'Đã kích hoạt chế độ thiết bị dùng chung. Phiên tự kết thúc sau 60 giây không thao tác.',standby:'Chờ quét QR',standbyBody:'Phiên làm việc đã kết thúc. Không còn thông tin của người dùng trước.',manual:'Nhập tài khoản',qrHint:'Quét QR tài khoản để chọn tên đăng nhập. Mật khẩu vẫn được yêu cầu.',admin:'Quản lý tài khoản',provision:'Cấp tài khoản',resetFlag:'Đặt lại cờ đổi mật khẩu',fullName:'Họ tên',role:'Mã vai',department:'Phòng/bộ phận',newUsername:'Tên đăng nhập mới',chooseAccount:'Chọn tài khoản',duplicate:'Tên đăng nhập đã có hoặc không đúng định dạng.',created:'Đã cấp tài khoản. Mật khẩu mặc định: iLD@2026.',reset:'Đã đặt lại cờ. Tài khoản cần đổi mật khẩu mặc định ở lần đăng nhập tiếp theo.',noRemember:'Thiết bị dùng chung không ghi nhớ đăng nhập.'},
    help:{description:'',logic:'Kiểm tra logic',pass:'Đạt',fail:'Cần kiểm tra',result:'{passed} / {total} kiểm tra đạt',checks:['HR_HANDLER không thấy phiếu ẩn danh ở danh sách, tìm kiếm và số liệu','DEPT_MANAGER không truy cập phiếu ẩn danh, kể cả bằng mã','Phiếu ẩn danh chỉ được giao cho HR_MANAGER hoặc GENERAL_DIRECTOR','SLA chuẩn đóng băng trong thời gian chờ bổ sung','Trần 15 ngày vẫn chạy trong thời gian đóng băng','SLA loại thứ Bảy và Chủ nhật','Nguồn Crema loại văn bản đã hết hạn','Phiếu hoàn thành có CSAT, bị khóa và không mở lại','Bài viết không tự duyệt; referral cần HR xác nhận','Kiosk chặn lưu dữ liệu và không ghi nhớ đăng nhập','Bảo vệ sinh nhật bí mật: không rò rỉ danh tính, ngày sinh trước ngày kỷ niệm','Migrate cấu hình Settings mượt mà và Kiosk chặn lưu prefs','Thư viện phân loại Còn/Hết hiệu lực chuẩn xác và Crema loại văn bản cũ','Ghi chú nội bộ và mức ưu tiên (2 mức) ẩn với người gửi; HR lọc/sắp xếp ưu tiên & phân luồng phòng ban'],privacyTitle:'Quyền riêng tư',privacyBody:'Hệ thống cổng thông tin vận hành theo quy chế bảo mật thông tin nội bộ của iLD Coffee Việt Nam. Mọi thao tác truy cập và phân quyền được kiểm soát theo tài khoản đăng nhập.',privacyAnon:'Phiếu ẩn danh được bảo vệ tuyệt đối theo chính sách đạo đức nghề nghiệp. Chỉ Trưởng phòng Nhân sự và Tổng Giám đốc có thẩm quyền tiếp nhận.',privacyKiosk:'Hệ thống tự động giải phóng dữ liệu phiên làm việc trên thiết bị dùng chung tại xưởng sản xuất ngay khi kết thúc phiên.',guide:'Thông tin hệ thống'},
    qr:{title:'Quét QR',start:'Bật camera',fallback:'Camera hoặc BarcodeDetector không khả dụng. Bạn vẫn có thể nhập mã bên dưới.',scanning:'Đưa mã QR vào khung hình.',permission:'Không truy cập được camera. Kiểm tra quyền camera hoặc nhập mã thủ công.',invalid:'QR không chứa mã phù hợp.',accountPlaceholder:'ILD:anh.a',lookup:'Tra cứu',accountTitle:'Quét QR tài khoản'},
    notifications:{sample1:'Đối chiếu bảng công tháng 10 đã được xuất bản.',sample2:'Kiểm tra PPE trước khi vào phân xưởng.',sampleTime:'02/11/2026',reply:'Phiếu {code} có phản hồi mới.',closure:'Phiếu {code} đang chờ bạn đánh giá CSAT.',ticket:'Có phiếu HR mới: {code}',allRead:'Đã đánh dấu thông báo đã xem.'},
    company:{
      title:'Về iLD Coffee & Liên hệ HR',
      name:'Công ty TNHH Cà phê iLD Việt Nam (iLD Coffee Vietnam Ltd.)',
      address:'Đường 11B, KCN Quốc tế Protrade, An Tây, Bến Cát, Bình Dương',
      scale:'Quy mô ~110 nhân sự · Nhà máy sản xuất cà phê sấy lạnh & sấy phun tự động hóa',
      hrEmail:'hr-support@ildcoffee.vn',
      hrPhone:'(0274) 380 8888 (Nhánh Nhân sự)',
      hrHours:'Thứ 2 – Thứ 6 · 08:00 – 17:00',
      note:'Hỗ trợ trực tiếp tại Phòng Nhân sự hoặc gửi phiếu trực tuyến qua cổng iLD Together.'
    }
  };
  const S = STRINGS;
  document.title = S.app;
