# Bài tập 02 — Phân biệt việc giao thẳng và việc cần viết spec

## 1. Phân loại 8 việc trong `ex02/docs/backlog.md`

Quy tắc áp dụng: **Cần spec** khi có **ít nhất hai cách làm hợp lý** cho một tình huống **và** chọn sai thì **khó sửa sau**.

| Việc | Cần spec? | Hai cách làm hợp lý (nếu cần) | Chọn sai thì hỏng gì |
|---|---|---|---|
| 1. Đổi chữ nút "Đặt phòng này" thành "Chọn phòng". | Không (ví dụ) | không có | sửa lại chữ là xong |
| 2. Cho đặt phòng hộ đồng nghiệp. | Có | Cách 1: Chỉ cho sửa ô `owner` thành tên đồng nghiệp (lịch chỉ hiện ở người được đặt hộ, không lưu ai thao tác).<br>Cách 2: Thêm cột `booked_by` riêng bên cạnh `owner`, chốt rõ danh sách đồng nghiệp (gõ tự do hay chọn từ danh mục), ai thấy lịch ở "Lịch của tôi" và ai có quyền đổi giờ/hủy lịch. | Sai cấu trúc bảng `bookings` (thiếu `booked_by` hoặc tự bịa bảng `colleagues`), sai ngữ nghĩa API `GET /api/bookings?owner=`, nhầm quyền hủy/đổi giờ lịch của đồng nghiệp; về sau phải migrate DB và sửa đồng loạt API + UI. |
| 3. Thêm lời nhắn "Đang lưu..." khi bấm Đặt phòng. | Không | không có | Nếu đặt chữ trên nút hay ở dòng trạng thái dưới form chưa vừa ý thì sửa vài dòng UI ở `BookingForm.jsx` là xong, không đụng dữ liệu. |
| 4. Không cho đặt phòng vào cuối tuần, trừ trường hợp đặc biệt. | Có | Cách 1: Chặn cứng Thứ Bảy/Chủ Nhật, cho phép ngoại lệ bằng checkbox + lý do lưu vào DB (hoặc mã/quyền duyệt).<br>Cách 2: Cho gửi yêu cầu cuối tuần vào trạng thái `pending_approval` chờ duyệt (cần chốt có giữ chỗ trong lúc chờ hay không, tính cuối tuần theo múi giờ nào, lịch cuối tuần cũ có bị chặn khi đổi giờ không). | Thiếu cột lưu trạng thái duyệt/lý do ngoại lệ trong `bookings`, người dùng có thể tự tích ngoại lệ để lách luật hoặc không đặt được lịch khẩn cấp thật sự; khó truy vết và phải sửa lại schema cùng toàn bộ luồng nghiệp vụ. |
| 5. Sắp xếp phòng ở màn Phòng họp theo sức chứa tăng dần. | Không | không có | Đổi tiêu chí phụ khi trùng sức chứa hoặc đổi chiều sắp xếp chỉ cần sửa 1 dòng `ORDER BY` ở API hoặc `.sort()` ở `Rooms.jsx`, không ảnh hưởng dữ liệu. |
| 6. Tự hủy lịch nếu không ai đến. | Có | Cách 1: Thêm thao tác check-in trên web; quá X phút (ví dụ 15 phút) từ `start_time` chưa check-in thì tự ghi `cancelled_at`.<br>Cách 2: Xác nhận đến phòng qua mã QR/cảm biến/lễ tân, lưu thêm `checked_in_at` và `cancel_reason` phân biệt hủy do không đến với người dùng tự hủy, kèm cảnh báo trước khi hủy. | Tự đoán mốc thời gian hoặc cơ chế check-in khiến hệ thống tự hủy nhầm cuộc họp đang diễn ra làm người khác đặt đè lên phòng; thiếu cột lý do/check-in làm sai lệch dữ liệu lịch sử và khó hoàn tác. |
| 7. Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu. | Không | không có | Câu chữ hoặc thứ tự liệt kê ô thiếu chưa ưng ý chỉ cần sửa hàm kiểm tra chuỗi trong `server/index.js`, không chạm schema hay làm hỏng dữ liệu đã lưu. |
| 8. Ngừng sử dụng một phòng. | Có | Cách 1: Đánh dấu ngừng sử dụng bằng xóa mềm (`is_active = 0` hoặc `disabled_at`) để ẩn khỏi màn đặt phòng mới, chốt rõ lịch tương lai của phòng đó giữ nguyên hay tự hủy hàng loạt (ghi `cancelled_at`).<br>Cách 2: Ngừng sử dụng theo khoảng ngày bảo trì (từ ngày A đến ngày B), ngoài khoảng đó vẫn đặt được; lịch cũ vẫn phải hiển thị tên phòng nên không được xóa dòng khỏi bảng `rooms`. | Xóa cứng dòng trong bảng `rooms` sẽ vỡ khóa ngoại `room_id` hoặc mất tên phòng của lịch sử đặt; ẩn phòng mà không chốt cách xử lý lịch tương lai sẽ để lại lịch "ma" cho phòng đã đóng hoặc tự ý hủy sạch lịch của người dùng khó khôi phục. |

---

## 2. Thử nghiệm giao 1 câu cho việc ghi **Có** (trên bản nháp `ex02/draft-app`)

- **Việc chọn thử**: Việc 2 — *Cho đặt phòng hộ đồng nghiệp*.
- **Bản nháp sử dụng**: `ex02/draft-app/` (bản sao nguyên trạng từ `starter-booking-app/`).
- **Câu giao duy nhất (không kèm spec)**:
  > `Cho đặt phòng hộ đồng nghiệp trong ứng dụng ở thư mục ex02/draft-app.`

### Agent đã tự đoán và chọn cách làm nào?

Khi không có spec, agent đã tự đưa ra **5 quyết định thiết kế quan trọng** mà chưa hỏi nhóm:

1. **Tự đổi schema bảng `bookings` và tạo thêm bảng `colleagues` mới** (`ex02/draft-app/server/db.js`):
   - Thêm cột `booked_by` vào bảng `bookings` và tự migrate dữ liệu cũ (`UPDATE bookings SET booked_by = owner WHERE booked_by IS NULL`).
   - Tự bịa thêm bảng `colleagues (id, name, department)` với 5 nhân sự mẫu (`Nam · Kỹ thuật`, `Hà · Nhân sự`, `Minh · Sản phẩm`, `Linh · Kinh doanh`, `Tuấn · Thiết kế`) và mở thêm API `GET /api/colleagues`.
2. **Cho phép vừa chọn chip gợi ý vừa gõ tự do tên đồng nghiệp** (`ex02/draft-app/src/BookingForm.jsx`):
   - Thêm 2 lựa chọn radio *Đặt cho bản thân (Nam)* / *Đặt hộ đồng nghiệp*.
   - Cho gõ bất kỳ chuỗi văn bản nào vào ô *Đồng nghiệp được đặt hộ* (chỉ chặn trùng tên với chính mình), dễ phát sinh dữ liệu lệch tên như `"Ha"` và `"Hà"`.
3. **Thay đổi hành vi API `GET /api/bookings?owner=`** (`ex02/draft-app/server/index.js`):
   - Đổi điều kiện lọc từ `b.owner = ?` sang `(b.owner = ? OR b.booked_by = ?)`. Các chỗ khác nếu kỳ vọng `?owner=Nam` chỉ trả về lịch của Nam sẽ bị nhận thêm lịch Nam đặt hộ.
4. **Tự thêm bộ lọc và nhãn hiển thị ở màn "Lịch của tôi"** (`ex02/draft-app/src/MyBookings.jsx`):
   - Thêm 3 nút lọc (`Tất cả`, `Của tôi`, `Đặt hộ`) và gắn thẻ `Đặt hộ: Hà` / `Được đặt hộ bởi: Nam` lên thẻ lịch.
5. **Tự quyết quyền sửa/hủy lịch đặt hộ** (`ex02/draft-app/src/MyBookings.jsx` & `server/index.js`):
   - Cho phép người đặt hộ (`Nam`) trực tiếp **Đổi giờ** và **Hủy lịch** cuộc họp của đồng nghiệp (`Hà`), đồng thời giữ nguyên `booked_by` cũ khi đổi giờ.

### Minh chứng bản nháp

- Kết quả dữ liệu SQLite (`node ex02/draft-app/server/show-bookings.js`): bản ghi mới lưu `owner = 'Hà'`, `booked_by = 'Nam'`, `title = 'Họp bàn giao dự án'`.
- Giao diện đặt phòng hộ: [`evidence/01-draft-book-on-behalf-form.png`](evidence/01-draft-book-on-behalf-form.png)
- Giao diện "Lịch của tôi" với bộ lọc & nhãn đặt hộ: [`evidence/02-draft-my-bookings-proxy.png`](evidence/02-draft-my-bookings-proxy.png)

> **Kết luận thử nghiệm**: Toàn bộ những lựa chọn trên (thêm cột `booked_by`, tạo bảng `colleagues`, đổi hợp đồng `?owner=`, cho gõ tự do, cho người đặt hộ hủy lịch của người khác) đều khó sửa sau khi đã có dữ liệu thật — chứng minh việc #2 **bắt buộc phải viết spec trước**.

---

## 3. Triển khai thẳng việc ghi **Không** và giữ kết quả trong sản phẩm (`ex02/app`)

- **Việc chọn làm thẳng**: Việc 7 — *Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu*.
- **Sản phẩm giữ kết quả**: `ex02/app/` (sao chép từ `starter-booking-app/`, không chứa bản nháp việc #2).
- **Thay đổi thực hiện**:
  - `ex02/app/server/index.js`: Thay thông báo chung `"Thông tin chưa hợp lệ"` bằng hàm `validateBookingInput` và `validateRescheduleInput`, kiểm tra từng trường bắt buộc (gồm cả chuỗi chỉ có khoảng trắng) và trả về đúng tên tiếng Việt của các ô còn thiếu:
    - Thiếu ô: `"Vui lòng điền đầy đủ: <danh sách ô thiếu>."` (với nhãn `Phòng`, `Người đặt`, `Nội dung`, `Ngày`, `Giờ bắt đầu (Từ)`, `Giờ kết thúc (Đến)`).
    - Giờ kết thúc không sau giờ bắt đầu: `"Giờ kết thúc phải sau giờ bắt đầu."`
  - `ex02/app/src/BookingForm.jsx`: Gửi header `content-type: application/json`, hiển thị thông báo lỗi bằng màu đỏ (`.error-text`) và thông báo thành công bằng `.status-text`.
- **Kết quả bấm thử thực tế trên trình duyệt (`http://localhost:5190`)**:
  1. Để trống **Nội dung**, bấm **Đặt phòng** → báo `Vui lòng điền đầy đủ: Nội dung.` ([`evidence/03-product-missing-title.png`](evidence/03-product-missing-title.png))
  2. Để trống **Nội dung**, **Ngày**, **Đến**, bấm **Đặt phòng** → báo `Vui lòng điền đầy đủ: Nội dung, Ngày, Giờ kết thúc (Đến).` ([`evidence/04-product-missing-multiple.png`](evidence/04-product-missing-multiple.png))
  3. Nhập giờ `10:00` → `09:00` → API trả `400` với `Giờ kết thúc phải sau giờ bắt đầu.`
  4. Nhập đủ thông tin (`Họp rà soát Ex02`, `2026-12-17`, `10:00`–`11:00`), bấm **Đặt phòng** → báo `Đã đặt phòng` ([`evidence/05-product-booking-success.png`](evidence/05-product-booking-success.png)) và hiện ngay ở màn **Lịch của tôi** ([`evidence/06-product-my-bookings.png`](evidence/06-product-my-bookings.png)).

---

## 4. Ba dòng câu hỏi giúp nhóm quyết định có viết spec hay không

1. Việc này có từ hai cách làm hợp lý trở lên về nghiệp vụ, cấu trúc dữ liệu hay quyền thao tác mà nếu không nói trước thì agent sẽ phải tự đoán không?
2. Nếu agent đoán khác ý nhóm, về sau có phải sửa schema cơ sở dữ liệu (migrate), đổi hợp đồng API hoặc xử lý lại dữ liệu lịch đặt đã sinh ra không?
3. Nếu cả hai câu đều là **Có** thì viết spec trước khi giao; chỉ cần **Không** ở một câu thì giao thẳng, bấm thử và chỉnh ngay trên sản phẩm.
