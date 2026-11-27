# iLD Together — Modular Prototype Architecture

Phiên bản tái cấu trúc module hóa (Decomposed Modular Architecture), tích hợp bài học giảng viên và nâng tầm chuẩn mực UI/UX & Bảo mật thực chiến (Vibe Coding Craft & Anti-AI Slop) của **iLD Together** (ICPC 200 - EIU).

---

## 1. Cấu trúc thư mục

```
01_Modular_Prototype/
├── build.py                    # Build script tự động gộp CSS & JS thành 1 file độc lập
├── index.demo.html             # Bản build duy nhất, chạy trực tiếp trên mọi trình duyệt
├── README.md                   # Tài liệu hướng dẫn cấu trúc
└── src/
    ├── template.html           # Khung HTML gốc
    │
    ├── styles/                 # 8 stylesheet chuyên biệt
    │   ├── 01_variables.css    # Biến màu, dark/night mode, tokens thương hiệu
    │   ├── 02_base.css         # Typography, reset, buttons, badges, custom slim scrollbar
    │   ├── 03_components.css   # Cards, modals, dialogs, toasts, forms
    │   ├── 04_layout.css       # Khung desktop, header, sidebar, topnav, footer
    │   ├── 05_login.css        # Giao diện đăng nhập & brand art
    │   ├── 06_features.css     # Định dạng Tickets (Context Rail, Stepper, Key-Fact Strip), Modal Animations, Card Hover Lift
    │   ├── 07_enhancements.css # Bảng vẽ thiệp, QR, thanh topnav hợp nhất, banner khẩn cấp
    │   └── 08_responsive.css   # Toàn bộ media queries cho tablet/mobile
    │
    └── scripts/                # 19 module JS có phạm vi trách nhiệm (Single Responsibility)
        ├── 01_config.js        # ENV, cấu hình storage, hằng số hệ thống
        ├── 02_strings.js       # Từ điển tiếng Việt toàn diện (STRINGS & S), AI Legal Disclaimer
        ├── 03_routes.js        # Danh mục route, quan hệ cha-con và tiêu đề trang
        ├── 04_icons.js         # Thư viện SVG Icons
        ├── 05_utils.js         # Các hàm tiện ích thuần túy (clone, esc, fmt, date, empty state có ngữ cảnh)
        ├── 06_mock_data.js     # Data seeding, khởi tạo state, quản lý persistence
        ├── 07_permissions.js   # Ma trận phân quyền (canReadTicket, confidential, v.v.)
        ├── 08_ui_core.js       # UI helpers (toast, modal, sound, loader, copyText với visual feedback)
        ├── 09_shell.js         # Shell ứng dụng (sidebar, header, topnav, footer)
        ├── 10_router.js        # Router client-side (parseRoute, go, renderPage)
        ├── 11_view_home.js     # Trang chủ Dashboard & các widget theo vai trò
        ├── 12_view_tickets.js  # Module Ticket (Context Rail, Stepper, Triage, Honeypot bot trap)
        ├── 13_view_news.js     # Module Bản tin (bài viết, chi tiết, soạn bài, duyệt bài)
        ├── 14_view_recruitment.js # Module Tuyển dụng (tin tuyển dụng, hồ sơ ứng viên)
        ├── 15_view_crema.js    # Trợ lý AI Crema (khung chat, FAQ, thư viện quy chế HSE)
        ├── 16_view_social.js   # Module Gắn kết (sinh nhật, thiệp tri ân, bảng vinh danh)
        ├── 17_view_settings.js # Cài đặt, tài khoản, đổi mật khẩu, trợ giúp, điều khoản
        ├── 18_events.js        # Event delegation toàn cục (click, submit, change, timers, shortcuts)
        └── 19_boot.js          # Khởi động ứng dụng (boot, suite kiểm thử tự động 13 checks)
```

---

## 2. Các cải tiến thực dụng tích hợp (Học từ Teacher Reference)

1. **Bố cục 2 cột Context Rail (Workspace Standard):**
   - Cột trái (65%): Dòng thời gian trao đổi, nội dung sự vụ gốc, tệp đính kèm và form tương tác.
   - Cột phải (35% - Sticky Context Rail): Nhóm 4 card thông tin cô đọng: (1) Mã tra cứu & QR BYOD, (2) Đồng hồ SLA chuẩn 7 ngày và trần cứng 15 ngày, (3) Điều phối phòng ban chủ trì/phối hợp, (4) Bảng thao tác chuyên trách.
2. **Key-Fact Strip & Visual Stepper 5 bước:**
   - Dải thông số nhanh ngay dưới tiêu đề: Người gửi, Đơn vị chủ trì, Phạm vi, Khu vực xưởng, Ngày tạo.
   - Stepper tiến trình trực quan: *Tạo yêu cầu → Tiếp nhận & Phân công → Đang xử lý → Chờ nghiệm thu → Hoàn tất & Khóa*.
3. **Quy trình Triage & Phân công liên phòng ban:**
   - Phân biệt rõ Đơn vị chủ trì (Primary Department) và Đơn vị phối hợp (Supporting Departments: HR, HSE, Kỹ thuật/Bảo trì, Hành chính, Tài chính, Phân xưởng).
   - Nút tiếp nhận sự vụ (*Receive Ticket*) ghi nhận dấu vết kiểm toán (Audit Trail) và thời điểm tiếp nhận.
4. **Phân cấp kênh tiếp nhận khiếu nại ẩn danh:**
   - Người gửi chọn: Hộp thư chung HR (*HR Intake Pool*) hoặc Gửi riêng Trưởng phòng HR (*Confidential HR Manager*).
   - Quyền hạn truy cập được bảo vệ nghiêm ngặt: chỉ Trưởng phòng HR và Ban Giám đốc tiếp cận.
5. **Đóng băng SLA thông minh khi chờ phản hồi kỹ sư:**
   - Khi chuyên viên HR yêu cầu kỹ sư cung cấp thêm chứng từ, đồng hồ SLA chuẩn được tạm dừng và tự động kích hoạt lại khi có thông tin bổ sung.
6. **Chuẩn hóa 100% thuật ngữ thực tế nhà máy:**
   - 100% sử dụng thuật ngữ *Kỹ sư / Kỹ sư sản xuất / Kỹ sư vận hành* (loại bỏ hoàn toàn công nhân/worker).
   - Thay thế ca làm bằng *tổ chuyền công nghệ, phân xưởng sản xuất*.
   - Thay thế kiosk bằng *thiết bị xưởng dùng chung / máy tính chung phân xưởng*.

---

## 3. Khử "AI Slop" & Nâng tầm UI/UX Craft (Vibe Coding Standards)

Đúc kết từ 1,438 video thực chiến (*Chris Raroque, The Lazy Developer, Alex Yates, Millee.md, Arjay McCandless*):

1. **Visual Feedback Nút Copy (Tử huyệt #16 & Micro-feature #4):**
   - Nút copy mã ticket đổi tức thì sang icon `checkCircle` xanh lá kèm chữ *"Đã sao chép!"* trong 1.8 giây.
2. **Modal Scale-In & Backdrop Blur (Tử huyệt #17 & Animation #16):**
   - Hộp thoại Modal mở ra với hiệu ứng lò xo mượt mà (`scale(0.96) -> scale(1.0)`) và nền mờ nhẹ `backdrop-filter: blur(5px)`.
3. **Custom Slim Scrollbar (Tử huyệt #10):**
   - Scrollbar siêu mỏng 6px, bo tròn 99px, hòa hợp tự nhiên trên nền Dark/Light mode, loại bỏ thanh cuộn xám cổ điển của Windows.
4. **Card Hover Lift (Micro-feature #3):**
   - Thẻ tin tức, ticket, vinh danh nâng nhẹ `-2px` và đổ bóng mềm mại khi hover chuột.
5. **Contextual Empty States (Tử huyệt #20):**
   - Thay thế chữ "Chưa có dữ liệu" trơ trọi bằng icon đóng khung tròn kèm lời hướng dẫn định hướng hành động tiếp theo.
6. **Bẫy Honeypot Bot Trap (Infra & Security Layer #2):**
   - Form tạo ticket tích hợp trường ẩn `company_fax` đánh lừa bot tự động điền form, bảo vệ hệ thống khỏi spam.
7. **Tuyên bố Miễn trừ Trách nhiệm AI (Legal Shield):**
   - Khung chat Crema AI được trang bị disclaimer chuẩn mực doanh nghiệp về quy chế HSE nội bộ.

---

## 4. Lệnh biên dịch & Kiểm thử

### Biên dịch:
```bash
python build.py
```
*(Tự động tạo `01_Modular_Prototype/index.demo.html` và đồng bộ ra `ild-code/index.demo.html`)*

### Chạy Suite kiểm thử nghiệp vụ (13/13 Checks):
```bash
node tools/verify_prototype.js
```

### Audit từ ngữ cấm (Tuân thủ AGENTS.md):
```bash
python tools/audit_forbidden_terms.py
```
