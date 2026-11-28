# iLD Together — Modular Prototype Architecture

Phiên bản tái cấu trúc module hóa (`01_Modular_Prototype`) của Cổng thông tin nội bộ **iLD Together** (ICPC 200 - EIU), tuân thủ nghiêm ngặt bộ quy chuẩn tại [AGENTS.md](file:///c:/Users/PC/Desktop/icpc%20200/AGENTS.md) và [DESIGN.md](file:///c:/Users/PC/Desktop/icpc%20200/ild-code/DESIGN.md).

---

## 1. Cấu trúc thư mục

```
01_Modular_Prototype/
├── build.py                    # Build script tự động gộp 8 CSS & 19 JS thành index.demo.html
├── index.demo.html             # Bản build độc lập, chạy trực tiếp trên trình duyệt
├── editor/                     # Trình thiết kế thiệp đồ họa iLD Studio
├── README.md                   # Tài liệu hướng dẫn cấu trúc
└── src/
    ├── template.html           # Khung HTML gốc
    ├── styles/                 # 8 stylesheet chuyên biệt (01_variables.css → 08_responsive.css)
    └── scripts/                # 19 module JS (01_config.js → 19_boot.js)
```

Chi tiết từng file và vị trí hàm xem tại [KNOWLEDGE.md](file:///c:/Users/PC/Desktop/icpc%20200/ild-code/KNOWLEDGE.md).

---

## 2. Quy chuẩn giao diện & thuật ngữ bắt buộc

1. **Thuật ngữ thực tế nhà máy:** 100% sử dụng *Kỹ sư / Kỹ sư sản xuất / Kỹ sư vận hành*, *Tổ chuyền công nghệ / Phân xưởng sản xuất*, và *Thiết bị sẵn có tại xưởng & Điện thoại cá nhân (BYOD)*.
2. **Chính sách Popup / Modal:** Hộp thoại nổi chỉ dùng cho xác nhận Yes/No hoặc thông báo ngắn 1 dòng; mọi luồng nghiệp vụ chính đặt trên trang riêng hoặc inline panel.
3. **Quy chuẩn 4 mốc màn hình (`1280px`, `1024px`, `768px`, `390px`):** Tuân thủ bảng dịch chuyển bố cục và tài nguyên trong [DESIGN.md](file:///c:/Users/PC/Desktop/icpc%20200/ild-code/DESIGN.md).

---

## 3. Lệnh biên dịch & kiểm thử

Từ thư mục gốc dự án (`c:\Users\PC\Desktop\icpc 200`):

- **Biên dịch standalone HTML:** `python ild-code/01_Modular_Prototype/build.py`
- **Chạy bộ kiểm thử nghiệp vụ (15/15 Checks):** `node tools/verify_prototype.js`
- **Audit từ ngữ cấm (`AGENTS.md`):** `python tools/audit_forbidden_terms.py`
- **Audit khả năng truy cập route:** `python tools/audit_routes_reachability.py`
