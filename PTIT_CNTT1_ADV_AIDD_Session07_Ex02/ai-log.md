# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Cho đặt phòng hộ đồng nghiệp trong ứng dụng ở thư mục ex02/draft-app.` | Agent tự sửa `server/db.js`, `server/index.js`, `src/main.jsx`, `src/BookingForm.jsx`, `src/MyBookings.jsx`, `src/styles.css`: thêm cột `booked_by`, tạo mới bảng `colleagues` gồm 5 người mẫu, đổi API `GET /api/bookings?owner=` trả cả lịch đặt hộ, thêm chế độ radio đặt hộ + gợi ý chip + ô nhập tự do, thêm bộ lọc `Tất cả / Của tôi / Đặt hộ` và nhãn `Đặt hộ: <tên>` ở màn Lịch của tôi. | Đọc toàn bộ diff mã nguồn, chạy `npm run build`, khởi động server + web tại `http://localhost:5190`, bấm thử đặt phòng hộ `Hà` (`Họp bàn giao dự án`), kiểm tra màn `Lịch của tôi`, chạy `node ex02/draft-app/server/show-bookings.js` và `PRAGMA table_info(bookings)`, lưu ảnh `evidence/01-draft-book-on-behalf-form.png` và `evidence/02-draft-my-bookings-proxy.png`. |
| 2 | `Sửa lời báo "Thông tin chưa hợp lệ" trong ex02/app thành câu nói rõ ô nào còn thiếu (và báo rõ nếu giờ kết thúc không sau giờ bắt đầu), giữ nguyên schema và các quy ước trong AGENTS.md.` | Agent cập nhật `ex02/app/server/index.js` với `validateBookingInput` và `validateRescheduleInput` trả về danh sách các ô tiếng Việt còn thiếu (`Vui lòng điền đầy đủ: ...`) hoặc lỗi giờ (`Giờ kết thúc phải sau giờ bắt đầu.`), đồng thời cập nhật `ex02/app/src/BookingForm.jsx` hiển thị lỗi nổi bật bằng `.error-text`. | Chạy `npm run build` trong `ex02/app`, kiểm tra API trực tiếp 4 trường hợp (thiếu `Nội dung`, thiếu nhiều ô, giờ kết thúc nhỏ hơn giờ bắt đầu, đặt hợp lệ), mở trình duyệt tại `http://localhost:5190` bấm thử và chụp ảnh `evidence/03-product-missing-title.png` đến `evidence/06-product-my-bookings.png`, kiểm tra DB bằng `node ex02/app/server/show-bookings.js`. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Chọn việc ghi **Có** để thử giao một câu trên bản nháp | Việc 2 (*Cho đặt phòng hộ đồng nghiệp*) trên thư mục bản nháp riêng `ex02/draft-app` | Có nhiều hướng thiết kế hợp lý khác nhau ở cả schema DB, hợp đồng API lẫn quyền hủy/đổi giờ; chạy trên bản nháp tách biệt giúp giữ `starter-booking-app` và sản phẩm `ex02/app` sạch sẽ. |
| Chọn việc ghi **Không** để giao thẳng và giữ trong sản phẩm | Việc 7 (*Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu*) trong `ex02/app` | Chỉ ảnh hưởng thông báo kiểm tra đầu vào, không đổi schema DB, dễ bấm thử nhiều kịch bản trên giao diện đặt phòng và sửa câu chữ rất nhanh nếu cần. |
| Cách hiển thị khi thiếu nhiều ô cùng lúc ở việc 7 | Liệt kê tất cả các ô còn thiếu trong một câu (`Vui lòng điền đầy đủ: Nội dung, Ngày, Giờ kết thúc (Đến).`) và loại bỏ khoảng trắng thừa | Người dùng nhìn thấy ngay mọi ô cần điền trong một lần bấm thay vì phải sửa từng ô một; kiểm tra ở backend nên cả UI lẫn API đều nhất quán. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Lệch gì: Ở lần giao 1 (việc #2 trên bản nháp `ex02/draft-app` không có spec), agent đã **tự đoán hàng loạt quyết định dữ liệu và nghiệp vụ**: (1) tự tạo bảng `colleagues` với 5 nhân sự và phòng ban giả định, (2) cho phép nhập tự do tên đồng nghiệp song song với chọn chip (dễ gây lệch tên như `Ha` và `Hà`), (3) tự đổi hành vi API `GET /api/bookings?owner=` từ chỉ trả lịch của `owner` sang trả cả `owner` lẫn `booked_by`, và (4) tự cho phép người đặt hộ được trực tiếp đổi giờ và hủy lịch của đồng nghiệp.
- Phát hiện bằng cách nào: Đọc mã nguồn `ex02/draft-app/server/db.js`, `ex02/draft-app/server/index.js`, `ex02/draft-app/src/BookingForm.jsx`, `ex02/draft-app/src/MyBookings.jsx`, chạy `PRAGMA table_info(bookings)` cùng `show-bookings.js` và bấm thử đặt phòng hộ `Hà` trên trình duyệt (`evidence/01-draft-book-on-behalf-form.png`, `evidence/02-draft-my-bookings-proxy.png`).
- Đã xử lý và kiểm lại ra sao: Giữ nguyên toàn bộ thay đổi đó trong thư mục bản nháp `ex02/draft-app` để làm minh chứng cho Yêu cầu 2, **không** đưa vào sản phẩm `ex02/app`. Trong sản phẩm `ex02/app` chỉ triển khai việc #7 (không cần spec), kiểm lại thấy bảng `bookings` giữ nguyên đúng 8 cột gốc (`show-bookings.js`), `vite build` thành công và các trường hợp thiếu 1 ô, thiếu nhiều ô, sai giờ, đặt thành công đều hoạt động đúng.
