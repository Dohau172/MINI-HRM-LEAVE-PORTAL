# TÀI LIỆU YÊU CẦU NGƯỜI SỬ DỤNG
### (User Requirements Document – URD)
## HỆ THỐNG QUẢN LÝ NGHỈ PHÉP NỘI BỘ (MINI HRM LEAVE PORTAL)
**Phiên bản:** 3.0  
**Đơn vị chủ trì:** Khối Doanh nghiệp & Phòng Quản trị Nhân sự (HR Department)  
**Người biên soạn:** Nhóm Phân tích Nghiệp vụ & Đảm bảo Chất lượng Phần mềm (BA & SQA Team) – Khóa BCSE2023  
**Địa điểm & Thời gian:** TP. Hồ Chí Minh, tháng 10, năm 2026  

---

| Biên soạn bởi | Kiểm thử bởi | Duyệt bởi | Phiên bản |
| :--- | :--- | :--- | :---: |
| **BA Lead**<br>Nguyễn Văn An | **QA / Test Lead**<br>Trần Thị Mai | **Trưởng phòng Nhân sự & PO**<br>Hoàng Thu Trang | **3.0** |
| Ngày: 02/10/2026 | Ngày: 04/10/2026 | Ngày: 06/10/2026 | |

---

## Mục lục
- [Mục lục](#mục-lục)
- [Danh mục hình ảnh, bảng biểu](#danh-mục-hình-ảnh-bảng-biểu)
- [1 Giới thiệu](#1-giới-thiệu)
  - [1.1 Mục đích tài liệu](#11-mục-đích-tài-liệu)
  - [1.2 Phạm vi và đối tượng sử dụng](#12-phạm-vi-và-đối-tượng-sử-dụng)
  - [1.3 Từ điển thuật ngữ](#13-từ-điển-thuật-ngữ)
  - [1.4 Ký hiệu sử dụng](#14-ký-hiệu-sử-dụng)
  - [1.5 Căn cứ và tài liệu tham khảo](#15-căn-cứ-và-tài-liệu-tham-khảo)
- [2 Mô tả chung về hệ thống](#2-mô-tả-chung-về-hệ-thống)
  - [2.1 Mô tả hệ thống hiện tại](#21-mô-tả-hệ-thống-hiện-tại)
  - [2.2 Hạn chế của hệ thống hiện tại](#22-hạn-chế-của-hệ-thống-hiện-tại)
  - [2.3 Mức độ sử dụng và tăng trưởng giao dịch](#23-mức-độ-sử-dụng-và-tăng-trưởng-giao-dịch)
  - [2.4 Mục tiêu của hệ thống cần xây dựng](#24-mục-tiêu-của-hệ-thống-cần-xây-dựng)
  - [2.5 Khung cảnh dự án](#25-khung-cảnh-dự-án)
  - [2.6 Ngữ cảnh hệ thống](#26-ngữ-cảnh-hệ-thống)
  - [2.7 Hiệu quả mong đợi](#27-hiệu-quả-mong-đợi)
- [3 Yêu cầu nghiệp vụ chi tiết](#3-yêu-cầu-nghiệp-vụ-chi-tiết)
  - [3.1 Sơ đồ hoạt động nghiệp vụ tương lai](#31-sơ-đồ-hoạt-động-nghiệp-vụ-tương-lai)
  - [3.2 Luồng Quản lý và Phê duyệt đơn xin nghỉ phép](#32-luồng-quản-lý-và-phê-duyệt-đơn-xin-nghỉ-phép)
    - [3.2.1 Yêu cầu thông tin (các trường dữ liệu)](#321-yêu-cầu-thông-tin-các-trường-dữ-liệu)
    - [3.2.2 Trạng thái của đối tượng](#322-trạng-thái-của-đối-tượng)
    - [3.2.3 Mô tả các chức năng](#323-mô-tả-các-chức-năng)
    - [3.2.4 Bảng mã lỗi](#324-bảng-mã-lỗi)
  - [3.3 Luồng Thiết lập Ủy quyền phê duyệt (DoA) & Chuyển hướng thông báo](#33-luồng-thiết-lập-ủy-quyền-phê-duyệt-doa--chuyển-hướng-thông-báo)
    - [3.3.1 Yêu cầu thông tin luồng DoA](#331-yêu-cầu-thông-tin-luồng-doa)
    - [3.3.2 Trạng thái của ủy quyền](#332-trạng-thái-của-ủy-quyền)
    - [3.3.3 Mô tả các chức năng luồng DoA](#333-mô-tả-các-chức-năng-luồng-doa)
    - [3.3.4 Bảng mã lỗi luồng DoA](#334-bảng-mã-lỗi-luồng-doa)
  - [3.4 Luồng Quản trị Vận hành HR, Khóa kỳ công & Nhật ký Kiểm toán](#34-luồng-quản-trị-vận-hành-hr-khóa-kỳ-công--nhật-ký-kiểm-toán)
    - [3.4.1 Yêu cầu thông tin luồng Quản trị](#341-yêu-cầu-thông-tin-luồng-quản-trị)
    - [3.4.2 Mô tả các chức năng luồng Quản trị](#342-mô-tả-các-chức-năng-luồng-quản-trị)
    - [3.4.3 Bảng mã lỗi luồng Quản trị](#343-bảng-mã-lỗi-luồng-quản-trị)
- [4 Yêu cầu giao diện và dữ liệu](#4-yêu-cầu-giao-diện-và-dữ-liệu)
- [5 Yêu cầu phi chức năng](#5-yêu-cầu-phi-chức-năng)
- [6 Bảng tổng hợp các yêu cầu chức năng](#6-bảng-tổng-hợp-các-yêu-cầu-chức-năng)

---

## Danh mục hình ảnh, bảng biểu

* **Hình ảnh:**
  - Hình 3-1: Sơ đồ hoạt động nghiệp vụ tương lai (To-Be Business Process Flow)

* **Bảng biểu:**
  - Bảng 1-1: Từ điển thuật ngữ
  - Bảng 1-2: Các ký hiệu sử dụng trong tài liệu
  - Bảng 2-1: Mức độ sử dụng và tăng trưởng giao dịch
  - Bảng 2-2: Khung cảnh dự án
  - Bảng 2-3: Ngữ cảnh hệ thống — các hệ thống liên quan
  - Bảng 3-1: Yêu cầu thông tin của luồng Đơn xin nghỉ phép
  - Bảng 3-2: Các trạng thái của đơn nghỉ phép
  - Bảng 3-3: Bảng mã lỗi của luồng Đơn xin nghỉ phép
  - Bảng 3-4: Yêu cầu thông tin của luồng Ủy quyền phê duyệt (DoA)
  - Bảng 3-5: Các trạng thái của bản ghi Ủy quyền DoA
  - Bảng 3-6: Bảng mã lỗi của luồng Ủy quyền DoA
  - Bảng 3-7: Yêu cầu thông tin của luồng Quản trị Kỳ công & Quỹ phép
  - Bảng 3-8: Bảng mã lỗi của luồng Quản trị Kỳ công
  - Bảng 5-1: Các yêu cầu phi chức năng
  - Bảng 6-1: Bảng tổng hợp các yêu cầu chức năng

---

## 1 Giới thiệu

### 1.1 Mục đích tài liệu
Tài liệu này xác định và đặc tả toàn bộ **Yêu cầu của Người sử dụng (User Requirements)** đối với sản phẩm phần mềm **Hệ thống Quản lý Nghỉ phép Nội bộ (Mini HRM Leave Portal)**.  
Tài liệu đóng vai trò là:
1. **Cam kết phạm vi nghiệp vụ:** Căn cứ thống nhất giữa Khối Doanh nghiệp, Bộ phận Quản trị Nhân sự (HR) và Đội ngũ Phát triển Công nghệ Thông tin.
2. **Cơ sở chi tiết hóa kỹ thuật:** Đầu vào trực tiếp để đội ngũ Phân tích Hệ thống chi tiết hóa thành tài liệu **Đặc tả Yêu cầu Phần mềm (SRS v3.3)** và thiết kế kiến trúc hệ thống.
3. **Căn cứ Kiểm thử Nghiệm thu (UAT):** Cơ sở để chuyên viên QA/Tester xây dựng kịch bản kiểm thử chấp nhận người dùng và bộ tiêu chuẩn nghiệm thu bàn giao hệ thống.

### 1.2 Phạm vi và đối tượng sử dụng
Hệ thống là giải pháp web ứng dụng tối ưu hóa trên cả máy tính bàn và thiết bị di động (Mobile Responsive PWA), tự động hóa các hoạt động xin nghỉ, duyệt đơn, tra cứu lịch làm việc và quyết toán công phép tại doanh nghiệp.  
**Đối tượng sử dụng hệ thống:**
* **Nhân viên (Thử việc / Chính thức):** ~500 đến 1.000 nhân sự toàn công ty nộp đơn nghỉ phép và theo dõi lịch nhóm.
* **Quản lý trực tiếp (Line Manager - LM):** Các Trưởng nhóm/Trưởng phòng xét duyệt đơn cấp 1 và thiết lập ủy quyền khi vắng mặt.
* **Giám đốc bộ phận (Head of Department - HoD):** Lãnh đạo cấp khối xét duyệt đơn nghỉ dài ngày ($\ge 3$ ngày) và giám sát nhân lực.
* **HR Manager (Business Admin):** Quản lý hồ sơ công lương, danh mục Lễ/Tết, khóa sổ kỳ công và xuất báo cáo tiền lương.
* **IT Admin (System Admin):** Cấp phát tài khoản gốc, cấu hình đăng nhập tập trung SSO và giám sát độc lập bảng Audit Log.
* **Đội ngũ Kiểm thử viên (SQA / Testers):** Sử dụng để đối chiếu hành vi thực tế so với kỳ vọng nghiệp vụ.

### 1.3 Từ điển thuật ngữ

| Thuật ngữ | Giải thích |
| :--- | :--- |
| **URD** | User Requirements Document (Tài liệu Yêu cầu Người sử dụng). |
| **SRS** | Software Requirements Specification (Tài liệu Đặc tả Kỹ thuật Phần mềm). |
| **Line Manager (LM)** | Quản lý trực tiếp phụ trách xét duyệt đơn nghỉ phép cấp 1 cho nhân viên thuộc nhóm. |
| **Head of Department (HoD)** | Giám đốc bộ phận / Trưởng khối phụ trách xét duyệt cấp 2 cho các đơn nghỉ dài ngày $\ge 3$ ngày làm việc. |
| **HR Manager** | Trưởng phòng/Chuyên viên Quản trị Nhân sự phụ trách nghiệp vụ tính công, quỹ phép và hồ sơ hợp đồng. |
| **IT Admin** | Quản trị viên Kỹ thuật chịu trách nhiệm về hạ tầng, tài khoản gốc, tích hợp SSO và bảo vệ Audit Log. |
| **SoD** | Separation of Duties (Nguyên tắc phân tách trách nhiệm giữa vận hành nhân sự HR và an toàn kỹ thuật IT). |
| **DoA** | Delegation of Authority (Cơ chế ủy quyền phê duyệt tạm thời cho đồng nghiệp khi người duyệt vắng mặt). |
| **Payroll Cutoff Lock** | Mốc khóa sổ kỳ tính lương ngày 25 hàng tháng, ngăn chặn nộp lùi ngày vào kỳ công đã quyết toán. |
| **Carry-over Policy** | Chính sách chuyển số ngày phép năm cũ còn dư sang năm mới, có giá trị sử dụng đến hết ngày 31/03. |
| **Audit Log Trail** | Nhật ký kiểm toán bất biến ghi nhận toàn bộ lịch sử can thiệp dữ liệu hệ thống (Append-only). |

*Bảng 1-1: Từ điển thuật ngữ*

### 1.4 Ký hiệu sử dụng

| Ký hiệu | Ý nghĩa | Diễn giải |
| :---: | :--- | :--- |
| **M** | Mandatory | Trường thông tin bắt buộc phải nhập / cung cấp. |
| **O** | Optional | Trường thông tin tùy chọn, không bắt buộc. |
| **C** | Conditional | Bắt buộc nhập khi thỏa mãn điều kiện nghiệp vụ cụ thể. |
| **PK** | Primary Key | Khóa chính định danh duy nhất của bản ghi. |
| **FK** | Foreign Key | Khóa ngoại liên kết dữ liệu giữa các thực thể. |

*Bảng 1-2: Các ký hiệu sử dụng trong tài liệu*

### 1.5 Căn cứ và tài liệu tham khảo
1. *Bộ luật Lao động nước CHXHCN Việt Nam năm 2019* (Chương VII: Thời giờ làm việc, thời giờ nghỉ ngơi).
2. *Nghị định số 145/2020/NĐ-CP* quy định chi tiết một số điều của Bộ luật Lao động về điều kiện lao động.
3. *Quy chế Quản lý Nhân sự & Nội quy Lao động Doanh nghiệp (v2.5)* – Ban hành năm 2024.
4. *Tiêu chuẩn ISO/IEC/IEEE 29148:2018* về Quy trình Kỹ nghệ Yêu cầu Phần mềm.

---

## 2 Mô tả chung về hệ thống

### 2.1 Mô tả hệ thống hiện tại
Hiện nay, quy trình quản lý nghỉ phép tại doanh nghiệp vẫn phụ thuộc phần lớn vào phương thức **thủ công kết hợp bán tự động**:
* Nhân viên khi có nhu cầu nghỉ phép phải viết email gửi Quản lý trực tiếp và CC cho phòng Nhân sự, hoặc in phiếu xin nghỉ giấy ký tay nộp trực tiếp.
* Quản lý phản hồi email xác nhận duyệt; nhân sự HR đọc email và định kỳ ghi chép thủ công số ngày nghỉ vào bảng tính Microsoft Excel cá nhân (`Bang_Theo_Doi_Phep_2026.xlsx`).
* Khi phát sinh đơn nghỉ dài ngày ($\ge 3$ ngày), email phải được chuyển tiếp thủ công lên Giám đốc khối để chờ phê duyệt bổ sung.

### 2.2 Hạn chế của hệ thống hiện tại
1. **Thất lạc thông tin và chậm trễ duyệt:** Tỷ lệ email xin nghỉ bị trôi hòm thư hoặc chậm phê duyệt chiếm tới **15%**, trung bình mất 2–4 ngày để hoàn tất xét duyệt nếu quản lý đi công tác.
2. **Sai sót số liệu quỹ phép:** Việc tính toán thủ công bằng Excel thường xuyên gây ra tranh chấp số dư phép cuối năm (chiếm ~8% khiếu nại nhân sự), đặc biệt là việc cấn trừ phép năm cũ và tính ngày thưởng thâm niên.
3. **Xung đột quyết toán tiền lương:** Nhân viên hay nộp đơn giấy lùi ngày sau khi HR đã chốt kỳ công ngày 25, dẫn đến việc phòng Kế toán phải điều chỉnh bảng lương nhiều lần, gây sai lệch số liệu thuế và bảo hiểm xã hội.
4. **Thiếu khả năng bao quát lịch nhóm:** Quản lý không có bảng lịch trực quan để biết hôm nay ai nghỉ, dẫn đến việc nhiều nhân sự chủ chốt trong cùng một dự án nghỉ trùng ngày, gây đình trệ tiến độ công việc.
5. **Rủi ro kiểm toán:** Không có cơ chế lưu vết lịch sử (Audit Log); HR có thể tự ý sửa đổi số ngày phép trên file Excel mà không ai kiểm soát được.

### 2.3 Mức độ sử dụng và tăng trưởng giao dịch

| Chỉ số đo lường | Giá trị hiện tại | Dự báo tăng trưởng trong 2 năm | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Số lượng nhân sự sử dụng** | ~500 nhân sự | Tăng lên 1.000 – 1.200 nhân sự | Mở rộng chi nhánh miền Trung và miền Nam. |
| **Số giao dịch tạo đơn trung bình** | ~250 đơn/tháng | ~600 – 800 đơn/tháng | Bình quân mỗi nhân viên tạo 0.5 – 1.0 đơn/tháng. |
| **Giao dịch cao điểm trong ngày** | 40 đơn/ngày | 150 – 200 đơn/ngày | Tập trung vào dịp cận Tết, Lễ 30/4 và hạn 31/03. |
| **Số người dùng đồng thời tối đa (CCU)**| 30 người dùng | 150 – 200 người dùng đồng thời | Khung giờ đầu giờ sáng (08:00 – 09:30). |

*Bảng 2-1: Mức độ sử dụng và tăng trưởng giao dịch*

### 2.4 Mục tiêu của hệ thống cần xây dựng
1. **Tối ưu trải nghiệm nộp đơn (Quy chuẩn 4-Clicks):** Nhân viên chỉ mất dưới 30 giây để hoàn thành và nộp một đơn xin nghỉ phép trên cả điện thoại di động và máy tính.
2. **Tự động hóa 100% công thức tính toán:** Tự động loại trừ Thứ 7, Chủ Nhật và toàn bộ ngày Lễ/Tết quốc gia; tự động kiểm soát hạn chót chuyển phép cũ 31/03 và cộng phép thâm niên.
3. **Cơ chế Duyệt đa cấp và Ủy quyền DoA thông minh:** Đơn $< 3$ ngày chỉ cần Quản lý duyệt; đơn $\ge 3$ ngày tự chuyển tiếp lên Giám đốc. Khi Quản lý vắng mặt, hệ thống tự động chuyển hướng thông báo đơn cho người nhận ủy quyền.
4. **Kiểm soát chặt chẽ kỳ tính lương ngày 25:** Khóa sổ kỳ công định kỳ, ngăn chặn hoàn toàn việc nộp đơn lùi ngày vào các ngày đã chốt lương.
5. **Tuân thủ nguyên tắc Phân tách Trách nhiệm (SoD) & Audit Trail:** HR vận hành nghiệp vụ, IT Admin kiểm soát an toàn kỹ thuật và bảo vệ tính bất biến của bảng Audit Log.

### 2.5 Khung cảnh dự án

| Giai đoạn | Thời gian | Nội dung công việc chính | Kết quả đầu ra |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1: Phân tích & Yêu cầu** | 01/08/2026 – 31/08/2026 | Khảo sát quy trình nghiệp vụ HR, phỏng vấn người dùng, xây dựng URD v3.0 và biểu mẫu SQA. | Tài liệu URD, Biên bản khảo sát. |
| **Giai đoạn 2: Thiết kế & Phát triển** | 01/09/2026 – 05/10/2026 | Lập tài liệu SRS v3.3, thiết kế CSDL PostgreSQL, phát triển NestJS API và React Frontend. | Mã nguồn Backend/Frontend, SRS. |
| **Giai đoạn 3: Kiểm thử & Nghiệm thu**| 06/10/2026 – 25/10/2026 | Thực thi Unit Tests 15 BRs, kiểm thử chức năng hộp đen, kiểm thử bảo mật IDOR và UAT. | Test Cases, Báo cáo Bug Challenge. |
| **Giai đoạn 4: Đóng gói & Triển khai** | 26/10/2026 – 10/11/2026 | Triển khai hệ thống lên Cloud Hosting (Render), hướng dẫn sử dụng và bàn giao chính thức. | Hệ thống chạy trên Render Cloud. |

*Bảng 2-2: Khung cảnh dự án*

### 2.6 Ngữ cảnh hệ thống

| Hệ thống liên quan | Chiều kết nối | Phương thức | Nội dung dữ liệu trao đổi |
| :--- | :---: | :---: | :--- |
| **Google Workspace / Microsoft 365** | 2 chiều | OAuth 2.0 / SSO | Xác thực danh tính nhân sự qua email doanh nghiệp `@company.vn`. |
| **Hệ thống Quản lý File Chứng từ** | 2 chiều | Local Storage / CDN | Tải lên và lưu trữ chứng từ y tế scan/ảnh ($\le 5.0$ MB) phục vụ xét duyệt nghỉ ốm. |
| **Phân hệ Xuất Báo cáo Tiền lương** | 1 chiều | Excel / PDF Engine | Trích xuất bảng tổng hợp công - phép sau khi khóa sổ ngày 25 để phục vụ kế toán chuyển lương. |
| **Hệ thống Gửi Mail & Thông báo** | 1 chiều | SMTP / Push Notification | Gửi email thông báo đơn mới, chuyển hướng thông báo ủy quyền DoA, thông báo duyệt/từ chối. |

*Bảng 2-3: Ngữ cảnh hệ thống — các hệ thống liên quan*

### 2.7 Hiệu quả mong đợi
* **Giảm 80% thời gian duyệt đơn:** Rút ngắn thời gian xét duyệt từ trung bình 3 ngày xuống dưới 4 giờ làm việc.
* **Triệt tiêu 100% sai lệch số liệu:** Loại bỏ hoàn toàn lỗi tính toán số dư phép do thao tác thủ công.
* **Tiết kiệm 30 giờ làm việc/tháng cho bộ phận HR:** Tự động hóa khâu tổng hợp công lương và trích xuất báo cáo nhanh chóng vào ngày 25 hàng tháng.
* **Minh bạch hóa quản trị:** Cán bộ nhân viên chủ động tra cứu quỹ phép cá nhân và lịch vắng mặt của đồng nghiệp, nâng cao mức độ hài lòng nội bộ lên trên 90%.

---

## 3 Yêu cầu nghiệp vụ chi tiết

### 3.1 Sơ đồ hoạt động nghiệp vụ tương lai

```mermaid
flowchart TD
    Start([Nhân viên bắt đầu]) --> FormLeave[Mở form tạo đơn trên Web / Mobile App]
    FormLeave --> Step1[Bước 1: Chọn ngày nghỉ trên Lịch trực quan]
    Step1 --> AutoCalc[Hệ thống tự động loại trừ T7, CN và Lễ/Tết - BR-05]
    AutoCalc --> Step2[Bước 2: Chọn Loại phép & Đơn vị nghỉ]
    
    Step2 --> CheckProbation{Nhân sự Thử việc?}
    CheckProbation -- Đúng --> LimitUnpaid[Chỉ cho phép chọn duy nhất 'Nghỉ không lương' - BR-02]
    CheckProbation -- Sai --> AllowAll[Cho phép chọn đầy đủ 5 loại phép]
    
    LimitUnpaid --> Step3
    AllowAll --> Step3[Bước 3: Nhập lý do & Đính kèm chứng từ y tế nếu nghỉ ốm >= 2 ngày - BR-08]
    Step3 --> Step4[Bước 4: Nhấn 'Nộp đơn xin nghỉ phép']
    
    Step4 --> ValRules{Hệ thống kiểm tra hợp lệ}
    ValRules -- Vi phạm khóa kỳ công / Lùi quá 3 ngày --> RejectBackdate[Báo lỗi: Thuộc kỳ lương đã khóa hoặc lùi quá 3 ngày - BR-07]
    ValRules -- Quá số phép khả dụng --> RejectBalance[Báo lỗi: Vượt quá số phép năm khả dụng - BR-01]
    ValRules -- Trùng lịch đơn khác --> RejectOverlap[Báo lỗi: Trùng lặp khoảng thời gian - BR-13]
    
    ValRules -- Hợp lệ 100% --> CreatePending[Lưu đơn: Trạng thái CHỜ DUYỆT]
    
    CreatePending --> CheckDoA{Quản lý có DoA còn hiệu lực?}
    CheckDoA -- Có --> NotifyDoA[Chuyển hướng thông báo & quyền duyệt cho Người nhận DoA - BR-10]
    CheckDoA -- Không --> NotifyLM[Gửi thông báo đến Quản lý trực tiếp]
    
    NotifyDoA --> ReviewAction{Người duyệt thẩm định đơn}
    NotifyLM --> ReviewAction
    
    ReviewAction -- Bấm Từ chối --> InputReason[Bắt buộc nhập lý do giải trình >= 10 ký tự - BR-12]
    InputReason --> StateReject[Cập nhật trạng thái: ĐÃ TỪ CHỐI]
    
    ReviewAction -- Bấm Phê duyệt --> CheckDays{Số ngày nghỉ >= 3.0 ngày?}
    CheckDays -- Không --> DirectApprove[Quản lý duyệt hoàn tất: ĐÃ DUYỆT & Khấu trừ quỹ phép]
    CheckDays -- Có --> ForwardDirector[Duyệt Cấp 1 -> Chuyển Giám đốc khối: CHỜ GĐ DUYỆT - BR-09]
    
    ForwardDirector --> DirectorAction{Giám đốc duyệt Cấp 2}
    DirectorAction -- Đồng ý --> FinalApprove[Giám đốc duyệt hoàn tất: ĐÃ DUYỆT & Khấu trừ phép]
    DirectorAction -- Từ chối --> InputReason
    
    DirectApprove --> UpdateCal[Cập nhật mã màu Lịch phòng ban & Lưu thông tin]
    FinalApprove --> UpdateCal
    StateReject --> End([Kết thúc quy trình])
    UpdateCal --> End
    RejectBackdate --> End
    RejectBalance --> End
    RejectOverlap --> End
```
*Hình 3-1: Sơ đồ hoạt động nghiệp vụ tương lai*

---

### 3.2 Luồng Quản lý và Phê duyệt đơn xin nghỉ phép

#### 3.2.1 Yêu cầu thông tin (các trường dữ liệu)

| TT | Tên trường (VIE) | Tên trường (ENG) | Định dạng | Bắt buộc | Ghi chú / Quy tắc kiểm tra |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Mã đơn nghỉ phép | `id` | UUID | M | Mã định danh duy nhất của đơn nghỉ phép do hệ thống tự sinh. |
| 2 | Mã nhân viên nộp | `userId` | UUID | M | Khóa ngoại liên kết tới bảng Người dùng (`users.id`). |
| 3 | Loại nghỉ phép | `leaveType` | Enum | M | Thuộc 5 giá trị: `ANNUAL`, `SICK`, `UNPAID`, `MATERNITY`, `WEDDING_BEREAVEMENT`. Với nhân sự thử việc, bắt buộc duy nhất là `UNPAID`. |
| 4 | Đơn vị nghỉ | `leaveUnit` | Enum | M | `FULL_DAY` (Cả ngày - 1.0), `MORNING` (Sáng - 0.5), `AFTERNOON` (Chiều - 0.5). |
| 5 | Ngày bắt đầu | `startDate` | Date (YYYY-MM-DD) | M | Không được rơi vào kỳ tính lương đã khóa sổ ($\le 25$). Được phép lùi về quá khứ tối đa 3 ngày làm việc. |
| 6 | Ngày kết thúc | `endDate` | Date (YYYY-MM-DD) | M | Phải $\ge startDate$. Nếu chọn đơn vị nghỉ nửa ngày thì bắt buộc $endDate == startDate$. |
| 7 | Số ngày làm việc tính trừ | `workingDays` | Decimal (3,1) | M | Tự động tính toán: Loại trừ Thứ 7, Chủ Nhật và danh mục ngày Lễ/Tết quốc gia. Bước nhảy: 0.5 ngày. |
| 8 | Lý do xin nghỉ | `reason` | String | M | Độ dài từ 5 đến 500 ký tự. |
| 9 | Tệp chứng từ y tế | `attachmentUrl`| String (URL) | C | Bắt buộc đối với loại phép `SICK` có thời lượng $workingDays \ge 2.0$. Chỉ chấp nhận `.pdf, .jpg, .png` dung lượng $\le 5.0$ MB. |
| 10 | Trạng thái đơn | `status` | Enum | M | `PENDING`, `PENDING_DIRECTOR`, `APPROVED`, `REJECTED`, `CANCEL_REQUESTED`, `CANCELLED`. |
| 11 | Cấp độ phê duyệt | `approvalLevel`| Integer | M | Giá trị: `1` (đơn $< 3.0$ ngày) hoặc `2` (đơn $\ge 3.0$ ngày làm việc). |
| 12 | Người phê duyệt | `approvedById` | UUID | O | Mã người dùng của Quản lý hoặc Giám đốc thực hiện phê duyệt cuối cùng. |
| 13 | Lý do từ chối | `rejectReason` | String | C | Bắt buộc khi trạng thái chuyển sang `REJECTED`, độ dài tối thiểu $\ge 10$ ký tự. |
| 14 | Lý do yêu cầu hủy | `cancelReason` | String | C | Bắt buộc khi nhân viên gửi yêu cầu hủy đơn đã duyệt, độ dài $\ge 5$ ký tự. |

*Bảng 3-1: Yêu cầu thông tin của luồng Đơn xin nghỉ phép*

#### 3.2.2 Trạng thái của đối tượng

| Trạng thái | Mô tả và điều kiện chuyển trạng thái |
| :--- | :--- |
| **`PENDING` (Chờ duyệt Cấp 1)** | Trạng thái khởi tạo ngay khi nhân viên nộp đơn thành công đối với mọi đơn hợp lệ chưa quá hạn. |
| **`PENDING_DIRECTOR` (Chờ GĐ duyệt)** | Trạng thái sau khi Quản lý trực tiếp đã duyệt Cấp 1 đối với các đơn có thời lượng $\ge 3.0$ ngày làm việc. Chờ Giám đốc khối xem xét Cấp 2. |
| **`APPROVED` (Đã duyệt)** | Đơn đã hoàn tất quy trình phê duyệt (Cấp 1 cho đơn $< 3$ ngày hoặc Cấp 2 cho đơn $\ge 3$ ngày). Hệ thống chính thức khấu trừ quỹ phép năm. |
| **`REJECTED` (Đã từ chối)** | Người duyệt từ chối đơn kèm lý do giải trình bắt buộc $\ge 10$ ký tự. Ngày giữ chỗ trên Lịch được giải phóng. |
| **`CANCEL_REQUESTED` (Chờ hủy duyệt)** | Nhân viên gửi yêu cầu hủy đối với đơn đã ở trạng thái `APPROVED` (chưa thuộc kỳ công đã khóa). Chờ Quản lý xác nhận. |
| **`CANCELLED` (Đã hủy)** | Đơn được hủy thành công: Do nhân viên rút đơn khi đang `PENDING`, hoặc do Quản lý chấp thuận yêu cầu hủy đơn đã duyệt (hệ thống hoàn lại số ngày phép). |

*Bảng 3-2: Các trạng thái của đơn nghỉ phép*

#### 3.2.3 Mô tả các chức năng

##### Chức năng 1: Tạo đơn xin nghỉ phép (Quy chuẩn 4-Clicks)
* **Mô tả:** Cung cấp giao diện tối giản cho nhân sự nộp đơn xin nghỉ chỉ qua 4 thao tác chuột: Chọn ngày $\rightarrow$ Chọn loại phép/đơn vị $\rightarrow$ Nhập lý do $\rightarrow$ Nhấn gửi.
* **Luồng xử lý:**
  1. Người dùng chọn ngày bắt đầu và ngày kết thúc trên Lịch. Hệ thống tự động gọi API tính toán số ngày làm việc loại trừ Thứ 7, Chủ Nhật và ngày Lễ/Tết.
  2. Người dùng chọn loại phép và đơn vị nghỉ (Cả ngày, Sáng, Chiều).
  3. Người dùng nhập lý do (và đính kèm tệp nếu nghỉ ốm $\ge 2$ ngày).
  4. Người dùng bấm "Nộp đơn xin nghỉ phép". Hệ thống thẩm tra tất cả các ràng buộc nghiệp vụ, ghi nhận đơn vào CSDL và phát thông báo tới Quản lý.
* **Quy tắc nghiệp vụ:** Tuân thủ `BR-01` (Kiểm soát quỹ phép khả dụng), `BR-02` (Ràng buộc thử việc), `BR-05` (Loại trừ cuối tuần và ngày Lễ), `BR-06` (Nghỉ nửa ngày trong cùng 1 ngày), `BR-07` (Lùi ngày $\le 3$ ngày và chặn kỳ công đã khóa), `BR-08` (Chứng từ y tế $\ge 2$ ngày $\le 5$ MB), `BR-13` (Chống trùng lịch cá nhân).

##### Chức năng 2: Rút đơn và Yêu cầu hủy đơn đã duyệt
* **Mô tả:** Cho phép nhân viên chủ động thay đổi kế hoạch nghỉ ngơi bằng cách rút đơn hoặc gửi yêu cầu hủy đơn đã được duyệt trước đó.
* **Luồng xử lý:**
  1. *Đối với đơn đang `PENDING`:* Nhân viên nhấp "Rút đơn", xác nhận cửa sổ cảnh báo $\rightarrow$ Đơn lập tức chuyển sang trạng thái `CANCELLED`.
  2. *Đối với đơn đã `APPROVED`:* Nếu ngày nghỉ chưa thuộc kỳ công đã khóa ngày 25, nhân viên nhấp "Yêu cầu hủy đơn", nhập lý do giải trình $\rightarrow$ Đơn chuyển sang `CANCEL_REQUESTED`.
  3. Quản lý trực tiếp nhận thông báo, vào màn hình duyệt chọn "Chấp thuận hủy" (đơn chuyển `CANCELLED`, hệ thống tự động hoàn trả số ngày phép đã trừ) hoặc "Bác bỏ" (giữ nguyên trạng thái `APPROVED`).
* **Quy tắc nghiệp vụ:** Tuân thủ `BR-11` (Vòng đời hủy đơn) và `BR-07` (Chặn yêu cầu hủy đối với các ngày thuộc kỳ công đã khóa sổ).

##### Chức năng 3: Xét duyệt đơn xin nghỉ phép đa cấp
* **Mô tả:** Phân luồng xét duyệt thông minh theo quy mô thời lượng ngày nghỉ.
* **Luồng xử lý:**
  1. Quản lý trực tiếp xem danh sách đơn chờ duyệt của bộ phận.
  2. *Nếu đơn $< 3.0$ ngày làm việc:* Bấm "Duyệt" $\rightarrow$ Đơn chuyển thành `APPROVED`, chính thức khấu trừ phép.
  3. *Nếu đơn $\ge 3.0$ ngày làm việc:* Quản lý bấm "Duyệt Cấp 1" $\rightarrow$ Đơn chuyển sang `PENDING_DIRECTOR`, phát thông báo tới Giám đốc khối. Giám đốc duyệt Cấp 2 thì đơn mới chính thức là `APPROVED`.
  4. Bất kỳ cấp nào bấm "Từ chối" bắt buộc phải nhập lý do giải trình tối thiểu 10 ký tự $\rightarrow$ Đơn chuyển sang `REJECTED`.
* **Quy tắc nghiệp vụ:** Tuân thủ `BR-09` (Ngưỡng phê duyệt 3 ngày) và `BR-12` (Bắt buộc lý do từ chối $\ge 10$ ký tự).

#### 3.2.4 Bảng mã lỗi

| TT | Mã lỗi | Trường hợp phát sinh | Thông báo hiển thị cho người dùng |
| :---: | :--- | :--- | :--- |
| 1 | `URD-ERR-01` | Số ngày xin nghỉ vượt quá số dư phép năm khả dụng. | *"Số ngày xin nghỉ vượt quá số phép năm khả dụng còn lại của bạn."* |
| 2 | `URD-ERR-02` | Nhân sự thử việc chọn loại phép hưởng lương. | *"Nhân sự trong thời gian thử việc chỉ được phép chọn 'Nghỉ không hưởng lương'."* |
| 3 | `URD-ERR-05` | Nhập Đến ngày nhỏ hơn Từ ngày. | *"Đến ngày phải lớn hơn hoặc bằng Từ ngày."* |
| 4 | `URD-ERR-06` | Nghỉ nửa ngày nhưng Từ ngày khác Đến ngày. | *"Nghỉ nửa ngày (0.5 ngày) chỉ được áp dụng khi Từ ngày trùng với Đến ngày."* |
| 5 | `URD-ERR-07` | Nộp đơn có ngày nghỉ nằm trong kỳ công đã khóa ngày 25. | *"Khoảng thời gian nghỉ thuộc kỳ tính lương đã khóa sổ. Hệ thống từ chối ghi nhận."* |
| 6 | `URD-ERR-07B`| Nộp đơn lùi về quá khứ vượt quá 3 ngày làm việc. | *"Từ ngày không được lùi về quá khứ quá 3 ngày làm việc."* |
| 7 | `URD-ERR-08` | Nghỉ ốm $\ge 2.0$ ngày nhưng thiếu tệp chứng từ y tế. | *"Nghỉ ốm đau từ 2 ngày làm việc trở lên bắt buộc phải đính kèm chứng từ y tế hợp lệ."* |
| 8 | `URD-ERR-12` | Từ chối đơn nhưng nhập lý do dưới 10 ký tự. | *"Lý do từ chối bắt buộc phải có tối thiểu 10 ký tự trở lên."* |
| 9 | `URD-ERR-13` | Khoảng thời gian xin nghỉ bị trùng với đơn khác đã nộp. | *"Khoảng thời gian xin nghỉ đã trùng lặp với đơn xin nghỉ phép khác của bạn."* |

*Bảng 3-3: Bảng mã lỗi của luồng Đơn xin nghỉ phép*

---

### 3.3 Luồng Thiết lập Ủy quyền phê duyệt (DoA) & Chuyển hướng thông báo

#### 3.3.1 Yêu cầu thông tin luồng DoA

| TT | Tên trường (VIE) | Tên trường (ENG) | Định dạng | Bắt buộc | Ghi chú / Quy tắc kiểm tra |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Mã ủy quyền | `id` | UUID | M | Khóa chính tự sinh. |
| 2 | Người ủy quyền | `delegatorId` | UUID | M | Mã người dùng của Quản lý hoặc Giám đốc thiết lập ủy quyền. |
| 3 | Người nhận ủy quyền | `delegateeId` | UUID | M | Bắt buộc phải có thẩm quyền duyệt (`canApprove = true`) và khác `delegatorId`. |
| 4 | Ngày bắt đầu hiệu lực | `startDate` | Date (YYYY-MM-DD) | M | Phải $\ge$ Ngày hiện tại. |
| 5 | Ngày kết thúc hiệu lực| `endDate` | Date (YYYY-MM-DD) | M | Phải $\ge startDate$. |
| 6 | Lý do ủy quyền | `reason` | String | M | Tối thiểu 5 ký tự (VD: Đi công tác, nghỉ phép dài ngày). |
| 7 | Trạng thái hiệu lực | `isActive` | Boolean | M | Mặc định `true`; chuyển sang `false` khi hết hạn hoặc khi bị thu hồi sớm. |

*Bảng 3-4: Yêu cầu thông tin của luồng Ủy quyền phê duyệt (DoA)*

#### 3.3.2 Trạng thái của ủy quyền

| Trạng thái | Mô tả và điều kiện chuyển trạng thái |
| :--- | :--- |
| **`ACTIVE` (Đang hiệu lực)** | Ủy quyền được kích hoạt; toàn bộ quyền duyệt và thông báo đơn mới được chuyển sang Người nhận. |
| **`EXPIRED` (Đã hết hạn)** | Quá mốc 23:59:59 của ngày kết thúc `endDate`; quyền duyệt và luồng thông báo tự hoàn trả về người ban đầu. |
| **`REVOKED` (Đã thu hồi)** | Người ủy quyền bấm "Thu hồi sớm" trước thời hạn; hệ thống hủy quyền của người nhận ngay lập tức. |

*Bảng 3-5: Các trạng thái của bản ghi Ủy quyền DoA*

#### 3.3.3 Mô tả các chức năng luồng DoA
* **Thiết lập ủy quyền:** Quản lý chọn nhân sự nhận ủy quyền, nhập thời hạn hiệu lực và lý do.
* **Tự động chuyển hướng thông báo:** Trong suốt thời gian DoA có hiệu lực, 100% email và thông báo chuông *"Có đơn nghỉ phép mới"* từ cấp dưới sẽ tự động gửi thẳng đến Người nhận ủy quyền (đồng thời gửi bản sao CC cho Người ủy quyền).
* **Ghi nhận thẩm quyền:** Thao tác duyệt của người nhận được hệ thống gắn nhãn minh bạch: *"Duyệt bởi [B] theo ủy quyền của [A]"*.

#### 3.3.4 Bảng mã lỗi luồng DoA

| TT | Mã lỗi | Trường hợp phát sinh | Thông báo hiển thị cho người dùng |
| :---: | :--- | :--- | :--- |
| 1 | `DOA-ERR-01` | Chọn người nhận ủy quyền trùng với bản thân. | *"Người nhận ủy quyền không được trùng với người ủy quyền."* |
| 2 | `DOA-ERR-02` | Người được chọn không có thẩm quyền phê duyệt. | *"Nhân sự được chọn không đủ thẩm quyền để nhận ủy quyền phê duyệt."* |
| 3 | `DOA-ERR-03` | Ngày kết thúc nhỏ hơn ngày bắt đầu ủy quyền. | *"Ngày kết thúc ủy quyền phải lớn hơn hoặc bằng ngày bắt đầu."* |

*Bảng 3-6: Bảng mã lỗi của luồng Ủy quyền DoA*

---

### 3.4 Luồng Quản trị Vận hành HR, Khóa kỳ công & Nhật ký Kiểm toán

#### 3.4.1 Yêu cầu thông tin luồng Quản trị

| TT | Tên trường (VIE) | Tên trường (ENG) | Định dạng | Bắt buộc | Ghi chú / Quy tắc kiểm tra |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Kỳ tính lương chốt | `monthYear` | String (MM/YYYY) | M | Mặc định kỳ công từ ngày 26 tháng trước đến ngày 25 tháng này. |
| 2 | Trạng thái khóa sổ | `isLocked` | Boolean | M | `true` khi HR đã bấm khóa sổ kỳ công ngày 25. |
| 3 | Nhân sự bị can thiệp | `targetUserId` | UUID | M | Mã nhân viên được điều chỉnh số ngày phép. |
| 4 | Số ngày điều chỉnh | `quotaChange` | Decimal (3,1) | M | Số ngày cộng thêm hoặc bớt đi (+1.0, -0.5, v.v.). |
| 5 | Lý do điều chỉnh | `adjustReason` | String | M | Tối thiểu 5 ký tự; bắt buộc lưu vết vào bảng Audit Log bất biến. |
| 6 | Địa chỉ IP thao tác | `ipAddress` | String | M | Tự động ghi lại IP thực hiện để phục vụ kiểm toán an toàn. |

*Bảng 3-7: Yêu cầu thông tin của luồng Quản trị Kỳ công & Quỹ phép*

#### 3.4.2 Mô tả các chức năng luồng Quản trị
* **Khóa sổ kỳ tính lương ngày 25 (`FR-12`):** Đúng ngày 25 hàng tháng, HR bấm "Khóa sổ kỳ công". Hệ thống chặn tuyệt đối mọi hành vi nộp đơn hoặc hủy đơn thuộc kỳ công này.
* **Xuất báo cáo công lương chuẩn hóa:** Xuất dữ liệu bảng tổng hợp chi tiết dạng **Excel (`.csv`/`.xlsx`)** và **PDF** phục vụ Kế toán làm căn cứ chi trả thu nhập.
* **Điều chỉnh quỹ phép & Ghi Audit Log bất biến (`BR-15`):** HR có quyền điều chỉnh phép cho nhân sự khi có quyết định khen thưởng hoặc sửa lỗi, bắt buộc nhập lý do giải trình. Bảng Audit Log có thuộc tính Append-only, cấm tuyệt đối việc chỉnh sửa hoặc xóa dòng, được giám sát chéo bởi IT Admin.

#### 3.4.3 Bảng mã lỗi luồng Quản trị

| TT | Mã lỗi | Trường hợp phát sinh | Thông báo hiển thị cho người dùng |
| :---: | :--- | :--- | :--- |
| 1 | `ADM-ERR-01` | Điều chỉnh quỹ phép nhưng không nhập lý do giải trình. | *"Lý do điều chỉnh quỹ phép bắt buộc phải có từ 5 ký tự trở lên để lưu vết kiểm toán."* |
| 2 | `ADM-ERR-02` | Người dùng không có vai trò `ADMIN` truy cập phân hệ quản trị. | *"Truy cập bị từ chối! Bạn không có quyền truy cập cổng quản trị (403 Forbidden)."* |
| 3 | `ADM-ERR-03` | Mở khóa kỳ công mà không có quyền phê duyệt của HR Manager. | *"Bạn không đủ thẩm quyền mở khóa kỳ tính lương đã chốt."* |

*Bảng 3-8: Bảng mã lỗi của luồng Quản trị Kỳ công*

---

## 4 Yêu cầu giao diện và dữ liệu

1. **Chuẩn tối giản 4-Clicks (`NFR-02`):** Toàn bộ giao diện form nộp đơn được thiết kế tinh gọn trên 1 màn hình duy nhất, người dùng chỉ mất đúng 4 thao tác click chuột để gửi đơn thành công.
2. **Quy chuẩn Lịch phòng ban 4 màu trực quan (`FR-10`):**
   - 🟢 **Xanh lá (Present):** Có mặt làm việc bình thường.
   - 🔴 **Đỏ (On Leave):** Nghỉ phép cả ngày (Full-day).
   - 🟡 **Vàng (Half-day):** Nghỉ nửa ngày (sáng hoặc chiều).
   - 🔵 **Xanh dương (Public Holiday):** Ngày Lễ / Tết quốc gia theo quy định.
3. **Màu sắc thương hiệu Enterprise Trust:** Tone màu chủ đạo là **Xanh dương (Trust Blue `#2563eb`)** và **Xanh Navy (`#1e293b`)**, nền xám sáng chống lóa mắt, thẻ số dư hiển thị dạng chỉ số to rõ ràng.
4. **Tính tương thích thiết bị di động (Mobile-First PWA):** Tự động co giãn giao diện tương thích 100% trên điện thoại di động thông minh (iOS Safari, Android Chrome), cho phép dùng camera chụp và tải trực tiếp giấy chứng từ y tế.

---

## 5 Yêu cầu phi chức năng

| Nhóm yêu cầu | Nội dung yêu cầu cụ thể | Tiêu chí đo lường / Kiểm thử |
| :--- | :--- | :--- |
| **Hiệu năng (Performance)** | - Thời gian tính toán ngày làm việc loại trừ Lễ/cuối tuần $\le 300$ ms.<br>- Thời gian tải trang ban đầu (FCP) $\le 1.5$ giây.<br>- Khả năng chịu tải đồng thời tối thiểu 200 CCU không gây lỗi 500. | Đo bằng Lighthouse, JMeter và Apache Bench. |
| **Khả dụng (Availability)** | Hệ thống hoạt động liên tục với mức độ sẵn sàng đạt tối thiểu **99.5%** trong giờ hành chính (08:00 – 18:00 từ Thứ 2 đến Thứ 6). | Giám sát qua uptime monitor trên Cloud Render. |
| **Bảo mật (Security)** | - Mật khẩu băm Bcrypt (`saltRounds = 10`), truyền tải qua HTTPS/TLS 1.3.<br>- Xác thực phân quyền JWT RBAC bảo vệ 100% API endpoints.<br>- Bảng Audit Log Append-only chống sửa/xóa.<br>- Phân tách SoD giữa HR và IT Admin. | Kiểm thử thâm nhập OWASP Top 10 và kiểm toán log định kỳ. |
| **Tương thích (Compatibility)** | Tương thích hoàn hảo với các trình duyệt phổ biến: Google Chrome, Microsoft Edge, Safari, Mozilla Firefox phiên bản mới nhất. | Kiểm thử đa trình duyệt (Cross-browser testing). |
| **Sao lưu & Phục hồi (Backup)** | Cơ sở dữ liệu PostgreSQL được tự động sao lưu định kỳ hàng ngày (Daily Backup lúc 01:00 AM). Thời gian khôi phục dữ liệu (RTO) $\le 30$ phút, mức độ mất mát dữ liệu tối đa (RPO) $\le 24$ giờ. | Diễn tập khôi phục dữ liệu từ bản backup định kỳ. |

*Bảng 5-1: Các yêu cầu phi chức năng*

---

## 6 Bảng tổng hợp các yêu cầu chức năng

| Mã YC | Tên yêu cầu nghiệp vụ | Mô tả ngắn gọn | Mức độ ưu tiên |
| :---: | :--- | :--- | :---: |
| **URD-01** | Quản lý Quỹ phép năm khả dụng | Tính toán số dư phép khả dụng dựa trên phép tích lũy, phép tồn cũ và phép đã duyệt (`BR-01`). | **Bắt buộc (High)** |
| **URD-02** | Ràng buộc nhân sự thử việc | Chặn nhân sự thử việc xin phép hưởng lương; chỉ cho phép chọn duy nhất "Nghỉ không lương" (`BR-02`). | **Bắt buộc (High)** |
| **URD-03** | Thưởng ngày phép thâm niên | Cứ đủ 03 năm làm việc liên tục được tự động cộng thêm +1.0 ngày phép năm vĩnh viễn (`BR-03`). | **Trung bình (Medium)**|
| **URD-04** | Hạn chót chuyển phép cũ 31/03 | Phép năm cũ chuyển sang chỉ có giá trị dùng đến 23:59:59 ngày 31/03, sau đó tự reset về 0 (`BR-04`). | **Bắt buộc (High)** |
| **URD-05** | Tự động loại trừ ngày Lễ, Tết & Cuối tuần | Khi tính số ngày nghỉ thực tế, hệ thống tự động loại trừ Thứ 7, Chủ Nhật và ngày Lễ/Tết (`BR-05`). | **Bắt buộc (High)** |
| **URD-06** | Đơn vị nghỉ nửa ngày (Half-day) | Cho phép xin nghỉ nửa ngày (sáng/chiều) và chỉ hợp lệ khi `Từ ngày == Đến ngày` (`BR-06`). | **Bắt buộc (High)** |
| **URD-07** | Ràng buộc nộp lùi ngày & Khóa kỳ công | Cho phép nộp lùi tối đa 3 ngày làm việc, nhưng chặn tuyệt đối nếu rơi vào kỳ công đã khóa ngày 25 (`BR-07`). | **Bắt buộc (High)** |
| **URD-08** | Linh hoạt chứng từ y tế cho nghỉ ốm | Nghỉ ốm $< 2$ ngày không cần nộp; từ 2 ngày trở lên bắt buộc 100% đính kèm tệp $\le 5$ MB (`BR-08`). | **Bắt buộc (High)** |
| **URD-09** | Phê duyệt đa cấp theo thời lượng | Đơn $< 3$ ngày làm việc qua 1 cấp duyệt (LM); đơn $\ge 3$ ngày qua 2 cấp duyệt (LM $\rightarrow$ Giám đốc) (`BR-09`). | **Bắt buộc (High)** |
| **URD-10** | Ủy quyền DoA & Chuyển hướng thông báo | Quản lý ủy quyền duyệt khi vắng mặt; hệ thống tự động chuyển tiếp 100% thông báo đơn mới (`BR-10`). | **Bắt buộc (High)** |
| **URD-11** | Vòng đời Rút đơn & Yêu cầu hủy đơn | Đơn chờ duyệt được rút trực tiếp; đơn đã duyệt phải gửi yêu cầu hủy và cần Quản lý duyệt mới hoàn phép (`BR-11`). | **Bắt buộc (High)** |
| **URD-12** | Lý do bắt buộc khi từ chối đơn | Người duyệt khi bấm Từ chối bắt buộc phải nhập lý do giải trình tối thiểu 10 ký tự trở lên (`BR-12`). | **Trung bình (Medium)**|
| **URD-13** | Chống trùng lịch nghỉ cá nhân | Chặn tạo đơn nếu khoảng thời gian giao thoa với bất kỳ đơn nào đang Chờ duyệt hoặc Đã duyệt (`BR-13`). | **Bắt buộc (High)** |
| **URD-14** | Phân tách Cổng truy cập & Nguyên tắc SoD | Phân quyền RBAC nghiêm ngặt: HR vận hành công lương, IT Admin kiểm soát hạ tầng và giám sát Audit Log (`BR-14`). | **Bắt buộc (High)** |
| **URD-15** | Nhật ký Kiểm toán Bất biến (Audit Log) | Mọi thao tác can thiệp quỹ phép của Admin đều bắt buộc nhập lý do và lưu vào bảng Audit Log bất biến (`BR-15`). | **Bắt buộc (High)** |

*Bảng 6-1: Bảng tổng hợp các yêu cầu chức năng*
