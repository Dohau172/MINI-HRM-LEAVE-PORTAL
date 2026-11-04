# BÁO CÁO CÁC LỖI CẤY THÊM NGOÀI ĐẶC TẢ SRS (INJECTED BUGS OUTSIDE SRS)
## MÔN HỌC: ĐẢM BẢO CHẤT LƯỢNG PHẦN MỀM (SQA) - BCSE2023
**Hệ thống:** Mini HRM Leave Portal (v3.3)  
**Tài liệu quy chiếu:** `SRS_Leave_Management_System.md`  

---

## 📌 1. TỔNG QUAN

Tài liệu này ghi nhận **03 lỗi phần mềm (Defects/Bugs) ngoài đặc tả nghiệp vụ SRS** được cấy thêm vào hệ thống với 3 cấp độ nghiêm trọng khác nhau: **Low (Thấp)**, **Medium (Trung bình)** và **High (Cao)**.

### Vì sao các lỗi này được gọi là "Ngoài đặc tả SRS"?
- **10 Lỗi vi phạm đặc tả nghiệp vụ SRS (BUG-01 đến BUG-10)** vẫn được giữ nguyên đầy đủ trong hệ thống theo đúng kịch bản bài tập.
- 03 lỗi này phát sinh từ các góc độ **Kiểm thử Thực tế chuyên sâu trên giao diện (UI/UX, Usability, Data Synchronization)** mà tài liệu đặc tả nghiệp vụ SRS thông thường không liệt kê chi tiết hoặc xem là hiển nhiên:
  1. **Kiểm thử Giao diện & Tràn khung (UI Boundary & Word-break):** SRS không đặc tả việc ngắt dòng khi người dùng nhập chuỗi ký tự siêu dài không có khoảng trắng.
  2. **Kiểm thử Trải nghiệm người dùng & Mất mát dữ liệu (Usability & Destructive Overwrite):** SRS chỉ mô tả tính năng "Gợi ý nhanh" hỗ trợ tối ưu 4-Clicks, nhưng không đặc tả xử lý bảo vệ dữ liệu khi ô nhập liệu đã có sẵn văn bản của người dùng.
  3. **Kiểm thử Tính toàn vẹn & Đồng bộ dữ liệu hiển thị (UI Data Consistency & Desynchronization):** SRS đặc tả bộ lọc theo phòng ban cho danh sách đơn, nhưng không ràng buộc công thức tính của các thẻ số liệu KPI tổng hợp ở đầu trang.

> **Đặc điểm nổi bật:** Cả 3 lỗi đều có thể **kiểm thử trực tiếp 100% bằng chuột và bàn phím trên giao diện web (UI)**, **hoàn toàn KHÔNG cần dùng F12 (Developer Tools) hay Postman**.

---

## 📊 2. BẢNG TỔNG HỢP 3 LỖI NGOÀI SRS

| Mã Bug | Phân loại | Severity | Module / Màn hình | Tiêu chuẩn vi phạm | Mô tả lỗi | Các bước tái hiện | Kết quả mong đợi | Kết quả thực tế | Tệp mã nguồn | Cách khắc phục |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-01-OUTSIDE** | UI Display Glitch | 🟢 **Low** | Bảng lịch sử đơn của tôi (`/employee`) | Ngoài đặc tả SRS (CSS Layout / Word-break) | Vỡ giao diện bảng lịch sử khi lý do chứa chuỗi dài liên tục không ngắt quãng | 1. Đăng nhập `an.nguyen@company.vn`.<br>2. Nhập chuỗi URL dài không có dấu cách vào ô Lý do.<br>3. Bấm nộp đơn.<br>4. Quan sát bảng lịch sử đơn bên phải. | Chuỗi dài phải tự động ngắt dòng (`break-words`) hoặc hiển thị rút gọn (`truncate`) kèm tooltip. | Cột lý do phình to kéo giãn vô hạn, đẩy mất các cột Số ngày, Trạng thái, Thao tác (Rút đơn) ra ngoài màn hình. | `EmployeeDashboard.tsx` (dòng ~585) | Thêm class `truncate max-w-xs` hoặc `break-words` vào thẻ hiển thị `reason`. |
| **BUG-02-OUTSIDE** | UI Data Loss / Usability | 🟡 **Medium** | Form Tạo đơn xin nghỉ (`/employee`) | Ngoài đặc tả SRS (Quy chuẩn 4-Clicks) | Nút Gợi ý nhanh lý do tự ý ghi đè và xóa sạch toàn bộ văn bản người dùng đã gõ mà không có cảnh báo xác nhận. | 1. Đăng nhập `an.nguyen@company.vn`.<br>2. Nhập một đoạn văn bản dài vào ô Lý do.<br>3. Bấm vào nút gợi ý `+ Khám chữa bệnh...`. | Nếu ô lý do đã có dữ liệu, cần hỏi xác nhận trước khi thay thế hoặc cho phép nối tiếp chuỗi. | Dữ liệu người dùng vừa gõ bị xóa sạch ngay lập tức và thay thế bằng câu gợi ý, không thể hoàn tác. | `EmployeeDashboard.tsx` (dòng ~446) | Bổ sung kiểm tra `window.confirm` trước khi gọi `setReason(qr)`. |
| **BUG-03-OUTSIDE** | Data Desync / KPI Glitch | 🔴 **High** | Cổng Quản lý & Phê duyệt (`/manager`) | Ngoài đặc tả SRS (Dashboard Metrics) | Thẻ số liệu thống kê đơn (Stats Cards) trên đầu trang không ăn khớp với Bộ lọc phòng ban, luôn hiển thị tổng toàn công ty. | 1. Đăng nhập `mai.tran@company.vn`.<br>2. Quan sát các thẻ thống kê trên cùng.<br>3. Chọn dropdown Phòng ban: `Phòng Kỹ thuật`.<br>4. Đối chiếu số trên thẻ với bảng bên dưới. | Thẻ thống kê phải tự động cập nhật số lượng tương ứng với phòng ban được chọn. | Thẻ thống kê vẫn giữ nguyên số lượng tổng của toàn công ty, lệch với danh sách đơn bên dưới. | `ManagerDashboard.tsx` (dòng ~103) | Tính toán `stats` dựa trên danh sách đơn đã lọc theo phòng ban (`departmentRequests`). |

---

## 🔍 3. CHI TIẾT TỪNG LỖI & HƯỚNG DẪN KIỂM THỬ THỰC TẾ

---

### 🟢 BUG-01-OUTSIDE: Vỡ layout bảng lịch sử khi lý do chứa chuỗi dài không có dấu cách

- **Vị trí file:** `frontend/src/pages/EmployeeDashboard.tsx` (dòng ~585)
- **Mô tả lỗi:**
  - Trong bảng hiển thị *Lịch sử đơn của tôi*, ô hiển thị cột Lý do (`req.reason`) được đặt thuộc tính CSS `whitespace-nowrap overflow-visible` và loại bỏ cơ chế cắt chuỗi (`truncate` / `break-words`).
  - Khi nhân viên nộp đơn có lý do là một chuỗi ký tự liền nhau không có dấu cách (ví dụ đường dẫn Jira Ticket, link tài liệu hoặc chuỗi lặp `aaaa...`), ô dữ liệu bị kéo giãn vô hạn theo chiều ngang.
- **Hậu quả:**
  - Cột lý do làm phình to chiều rộng toàn bộ bảng dữ liệu, đẩy các cột quan trọng phía sau như **"Số ngày"**, **"Trạng thái"**, và **"Thao tác" (nút Rút đơn, Sửa đơn)** văng ra khỏi khung hình bên phải màn hình.
  - Người dùng phải cuộn ngang màn hình và giao diện bị mất cân đối nghiêm trọng.
- **Các bước tái hiện (Steps to Reproduce - 100% UI):**
  1. Đăng nhập với tài khoản nhân viên: `an.nguyen@company.vn` (Mật khẩu: `Pass@123`).
  2. Tại form xin nghỉ phép, chọn ngày và loại phép bất kỳ.
  3. Tại ô **"3. Lý do xin nghỉ phép"**, nhập chuỗi ký tự liền nhau không có khoảng trắng dài hơn 80 ký tự:
     `https://jira.company.vn/browse/SQA-PROJECT-LONG-TASK-KEY-WITHOUT-ANY-SPACE-IN-THE-REASON-TEXT-FOR-TESTING`
  4. Bấm nút **"Nộp đơn xin nghỉ phép (Hoàn tất)"**.
  5. Nhìn sang bảng **"Lịch sử đơn của tôi"** ở bên phải: Bảng bị vỡ layout ngang, xuất hiện thanh cuộn ngang, nút "Rút đơn" bị đẩy trôi ra ngoài màn hình.
- **Kết quả thực tế (Actual Result):** Cột bảng bị kéo giãn không giới hạn, đẩy mất các nút thao tác.
- **Kết quả mong đợi (Expected Result):** Chuỗi dài phải được tự động ngắt dòng (`break-words`) hoặc hiển thị dạng rút gọn (`truncate`) kèm tooltip hiển thị đầy đủ khi rê chuột.
- **Cách khắc phục (Fix):**
  Thêm class CSS `truncate max-w-xs` hoặc `break-words` vào thẻ `div` hiển thị lý do:
  ```tsx
  <div className="text-xs text-slate-500 truncate max-w-xs" title={req.reason}>
    {req.reason}
  </div>
  ```

---

### 🟡 BUG-02-OUTSIDE: Nút "Gợi ý lý do nhanh" ghi đè và xóa sạch nội dung đã gõ mà không có cảnh báo

- **Vị trí file:** `frontend/src/pages/EmployeeDashboard.tsx` (dòng ~446)
- **Mô tả lỗi:**
  - Form tạo đơn cung cấp các chip nút bấm gợi ý lý do nhanh có dấu `+` ở đầu: `+ Giải quyết việc riêng gia đình đột xuất`, `+ Khám chữa bệnh và chăm sóc sức khỏe`,...
  - Khi người dùng đã tự tay nhập một đoạn văn bản giải trình chi tiết trong ô *Lý do xin nghỉ phép*, nếu họ bấm thử vào bất kỳ chip gợi ý nhanh nào, hệ thống lập tức thực hiện lệnh `setReason(qr)` ghi đè trực tiếp mà **không có hộp thoại xác nhận (confirm popup)** và **không hỗ trợ hoàn tác (undo)**.
  - Ngoài ra, việc dùng biểu tượng dấu `+` khiến người dùng lầm tưởng tính năng này sẽ *thêm/nối tiếp* nội dung gợi ý vào câu của mình, nhưng thực tế lại xóa sạch toàn bộ công sức gõ trước đó.
- **Hậu quả:**
  - Gây mất mát dữ liệu nhập liệu của người dùng (Data Loss), gây ức chế và làm giảm trải nghiệm người dùng (UX).
- **Các bước tái hiện (Steps to Reproduce - 100% UI):**
  1. Đăng nhập tài khoản nhân viên: `an.nguyen@company.vn` (Mật khẩu: `Pass@123`).
  2. Tại ô **"3. Lý do xin nghỉ phép"**, gõ đoạn văn bản:
     `"Tôi có việc gia đình đột xuất ở quê cần phải về gấp vào ngày mai để giải quyết việc cá nhân."`
  3. Sau đó, nhấp chuột vào nút gợi ý: **`+ Khám chữa bệnh và chăm sóc sức khỏe`**.
  4. Quan sát ô nhập liệu: Toàn bộ đoạn văn bản vừa gõ bị biến mất hoàn toàn và bị thay thế bằng câu gợi ý, không hề có thông báo hỏi người dùng.
- **Kết quả thực tế (Actual Result):** Nội dung người dùng đã gõ bị ghi đè tức thì không thể lấy lại.
- **Kết quả mong đợi (Expected Result):**
  - Nếu ô lý do đã có sẵn nội dung, khi bấm gợi ý nhanh hệ thống phải hỏi xác nhận: *"Nội dung bạn đã nhập sẽ bị thay thế, bạn có muốn tiếp tục không?"*, hoặc nối tiếp chuỗi gợi ý vào cuối câu cũ.
- **Cách khắc phục (Fix):**
  Bổ sung kiểm tra trước khi ghi đè state:
  ```tsx
  const handleSelectQuickReason = (qr: string) => {
    if (reason.trim() !== '' && !window.confirm('Nội dung lý do hiện tại sẽ bị thay thế. Bạn có chắc chắn muốn áp dụng gợi ý này không?')) {
      return;
    }
    setReason(qr);
  };
  ```

---

### 🔴 BUG-03-OUTSIDE: Thẻ thống kê số lượng đơn trên Cổng Quản lý không đồng bộ với Bộ lọc phòng ban

- **Vị trí file:** `frontend/src/pages/ManagerDashboard.tsx` (dòng ~103)
- **Mô tả lỗi:**
  - Trên Cổng Quản lý & Phê duyệt (`/manager`), hệ thống cung cấp dropdown lọc theo phòng ban (`selectedDepartment`) và các thẻ đếm KPI thống kê nhanh ở đầu trang (*Tổng số đơn*, *Chờ duyệt*, *Chờ hủy*, *Đã duyệt*, *Đã từ chối*).
  - Khối lệnh `stats` tính toán số lượng đơn được lập trình tính trực tiếp trên mảng dữ liệu gốc `requests` (toàn bộ công ty) thay vì tính trên dữ liệu đã lọc theo phòng ban:
    ```typescript
    const stats = useMemo(() => {
      return {
        total: requests.length, // <-- LỖI: Luôn lấy toàn bộ công ty
        pending: requests.filter((r) => r.status === 'PENDING' || r.status === 'PENDING_DIRECTOR').length,
        pendingCancel: requests.filter((r) => r.status === 'CANCEL_REQUESTED').length,
        approved: requests.filter((r) => r.status === 'APPROVED').length,
        rejected: requests.filter((r) => r.status === 'REJECTED').length,
      };
    }, [requests]);
    ```
- **Hậu quả:**
  - Khi Quản lý chọn lọc xem đơn của một phòng ban cụ thể (ví dụ *Phòng Kỹ thuật*), bảng danh sách bên dưới hiển thị đúng 2 đơn, nhưng **các thẻ số liệu thống kê ở trên đầu vẫn hiển thị 6 đơn (tổng của toàn công ty)**!
  - Lỗi này gây sai lệch nghiêm trọng về mặt báo cáo quản trị và số liệu (KPI Misreporting), khiến người quản lý đưa ra quyết định sai lầm hoặc tưởng hệ thống bị lỗi thất lạc đơn từ.
- **Các bước tái hiện (Steps to Reproduce - 100% UI):**
  1. Đăng nhập với tài khoản Quản lý: `mai.tran@company.vn` (Mật khẩu: `Pass@123`).
  2. Màn hình Cổng Quản lý mở ra. Quan sát các thẻ thống kê trên đầu:
     - Thẻ ghi: **Tổng số đơn: 6** | **Chờ duyệt: 2** (hoặc các số liệu tổng hiện tại).
  3. Tại ô chọn **"Phòng ban"**, nhấp dropdown và chọn: **`Phòng Kỹ thuật`**.
  4. Quan sát: Bảng danh sách đơn bên dưới được lọc lại chính xác (chỉ còn các đơn của phòng Kỹ thuật).
  5. **Nhìn lên các thẻ thống kê phía trên:** Số đếm **vẫn giữ nguyên là 6 đơn**, không hề giảm về số lượng thực tế của phòng Kỹ thuật!
- **Kết quả thực tế (Actual Result):** Số liệu thống kê ở các thẻ không thay đổi theo bộ lọc phòng ban, gây lệch số liệu với bảng chi tiết.
- **Kết quả mong đợi (Expected Result):** Khi chọn lọc theo phòng ban, các thẻ thống kê phải tự động cập nhật số lượng tương ứng với phòng ban đó.
- **Cách khắc phục (Fix):**
  Tính toán thống kê dựa trên mảng đơn đã lọc theo phòng ban:
  ```tsx
  const departmentRequests = useMemo(() => {
    if (selectedDepartment === 'ALL') return requests;
    return requests.filter((r) => r.user?.department === selectedDepartment);
  }, [requests, selectedDepartment]);

  const stats = useMemo(() => {
    return {
      total: departmentRequests.length,
      pending: departmentRequests.filter((r) => r.status === 'PENDING' || r.status === 'PENDING_DIRECTOR').length,
      pendingCancel: departmentRequests.filter((r) => r.status === 'CANCEL_REQUESTED').length,
      approved: departmentRequests.filter((r) => r.status === 'APPROVED').length,
      rejected: departmentRequests.filter((r) => r.status === 'REJECTED').length,
    };
  }, [departmentRequests]);
  ```
