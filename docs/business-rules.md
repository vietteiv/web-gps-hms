# GPS Attendance System — Business Rules

## Purpose

Tài liệu này định nghĩa các quy tắc nghiệp vụ bắt buộc cho Task 1 của GPS Attendance System.

Các quy tắc này được sử dụng để quyết định:

- Ai được phép truy cập hệ thống.
- Ai được phép quản lý nhân viên.
- Khi nào nhân viên được check-in hoặc check-out.
- Khi nào hệ thống phải từ chối một yêu cầu.
- Dữ liệu nào phải được xác minh ở phía server.


## 1. Google Account Rules

### BR-AUTH-001 — Google email is required

Người dùng chỉ được phép đăng nhập khi Google cung cấp một địa chỉ email hợp lệ.

Nếu Google Account không trả về email, hệ thống phải từ chối đăng nhập.

### BR-AUTH-002 — Email normalization

Trước khi so sánh hoặc lưu trữ, email phải được:

- Loại bỏ khoảng trắng ở đầu và cuối.
- Chuyển toàn bộ thành chữ thường.

Ví dụ:

`Binh.Dang@gmail.com` và `binh.dang@gmail.com` phải được xử lý như cùng một email.

### BR-AUTH-003 — Employee email must exist

Google email phải khớp với email của một employee record trong PostgreSQL.

Nếu không tìm thấy employee phù hợp, hệ thống phải từ chối truy cập.

Thông báo:

> Tài khoản của bạn chưa được cấp quyền truy cập. Vui lòng liên hệ quản trị viên.

### BR-AUTH-004 — Employee must be active

Employee chỉ được đăng nhập khi `employment_status` là `active`.

Employee có trạng thái `inactive` không được phép sử dụng hệ thống.

### BR-AUTH-005 — User account must be active

Nếu user record đã tồn tại nhưng `is_active` là `false`, hệ thống phải từ chối tạo session.

### BR-AUTH-006 — Google subject must be unique

Mỗi Google Account chỉ được liên kết với một user record.

`google_subject` không được trùng giữa nhiều users.

### BR-AUTH-007 — First valid login creates or updates user identity

Khi Google email hợp lệ và employee đang active, hệ thống được phép:

- Tạo user record nếu chưa tồn tại.
- Liên kết user với employee.
- Đồng bộ tên và ảnh đại diện Google.
- Cập nhật thời gian đăng nhập gần nhất.

## 2. Role and Authorization Rules

### BR-AUTHZ-001 — Supported roles

Task 1 chỉ có hai role:

- `admin`
- `employee`

Mọi role khác đều không hợp lệ.

### BR-AUTHZ-002 — Dashboard access

Cả Admin và Employee đang active đều được truy cập `/dashboard`.

### BR-AUTHZ-003 — Employee Management access

Chỉ Admin được truy cập `/employees`.

Employee truy cập trực tiếp `/employees` phải bị từ chối hoặc redirect.

### BR-AUTHZ-004 — Admin actions require server authorization

Các hành động sau chỉ được thực hiện bởi Admin:

- Tạo nhân viên.
- Chỉnh sửa nhân viên.
- Kích hoạt nhân viên.
- Vô hiệu hóa nhân viên.
- Xem dữ liệu attendance toàn công ty.
- Xem selfie của nhân viên khác.
- Export báo cáo toàn công ty.

### BR-AUTHZ-005 — UI visibility is not authorization

Ẩn nút hoặc menu không được xem là biện pháp bảo mật.

Mỗi Server Action hoặc Route Handler phải kiểm tra role trước khi thực hiện hành động.

### BR-AUTHZ-006 — Company data isolation

Admin chỉ được quản lý dữ liệu thuộc company của mình.

Employee chỉ được truy cập dữ liệu cá nhân thuộc company của mình.

Người dùng thuộc company A không được đọc hoặc thay đổi dữ liệu của company B.

## 3. Employee Management Rules

### BR-EMP-001 — Employee code is required

Mỗi employee phải có một `employee_code`.

Mã nhân viên không được để trống.

### BR-EMP-002 — Employee code is unique within a company

Hai employee trong cùng một company không được có cùng `employee_code`.

Hai company khác nhau có thể sử dụng cùng một employee code.

### BR-EMP-003 — Employee email is required

Mỗi employee phải có một Google email hợp lệ.

Email này được sử dụng để liên kết với Google Account.

### BR-EMP-004 — Employee email is unique within a company

Hai employee trong cùng company không được sử dụng cùng một email.

### BR-EMP-005 — Department must belong to the same company

Employee chỉ được liên kết với một department thuộc cùng company.

### BR-EMP-006 — Supported employment statuses

Task 1 hỗ trợ:

- `active`
- `inactive`
- `on_leave`

### BR-EMP-007 — Inactive employees cannot log in

Khi employee bị chuyển sang `inactive`, người đó không được tạo session mới.

Attendance history cũ vẫn phải được giữ lại.

### BR-EMP-008 — Employees with attendance records are not hard deleted

Employee đã có attendance record không được xóa vĩnh viễn trong Task 1.

Admin phải vô hiệu hóa hoặc soft delete thay vì hard delete.

### BR-EMP-009 — Email changes require account relinking

Nếu Admin thay đổi email của employee, lần đăng nhập tiếp theo phải sử dụng Google Account có email mới.

User identity liên kết với email cũ phải được xem xét lại.

## 4. GPS Rules

### BR-GPS-001 — Location permission is required

Employee phải cấp quyền truy cập vị trí trước khi check-in hoặc check-out.

Nếu permission bị từ chối, attendance action phải dừng lại.

### BR-GPS-002 — Valid latitude range

Latitude phải nằm trong khoảng:

`-90` đến `90`.

### BR-GPS-003 — Valid longitude range

Longitude phải nằm trong khoảng:

`-180` đến `180`.

### BR-GPS-004 — GPS accuracy is required

Browser phải cung cấp giá trị GPS accuracy hợp lệ và lớn hơn `0`.

### BR-GPS-005 — GPS accuracy must meet company requirements

Nếu accuracy vượt quá `maximum_gps_accuracy_meters` của company, hệ thống phải từ chối attendance action.

### BR-GPS-006 — Office coordinates come from the server

Office latitude, longitude và allowed radius phải được đọc từ PostgreSQL phía server.

Client không được quyết định vị trí văn phòng.

### BR-GPS-007 — Distance is calculated on the server

Server phải tự tính khoảng cách giữa employee location và office location.

Khoảng cách do client gửi lên không được tin cậy.

### BR-GPS-008 — Employee must be inside the allowed radius

Employee chỉ được check-in hoặc check-out khi khoảng cách nhỏ hơn hoặc bằng `allowed_radius_meters`.

### BR-GPS-009 — A fresh location is required

Check-in và check-out phải sử dụng vị trí mới.

Không tái sử dụng GPS cũ của lần check-in cho lần check-out.

### BR-GPS-010 — GPS errors must not create attendance

Các lỗi sau không được tạo hoặc cập nhật attendance record:

- Permission denied.
- Timeout.
- Unsupported browser.
- Invalid coordinates.
- Low accuracy.
- Outside office radius.

## 5. Selfie Rules

### BR-SELFIE-001 — Selfie is required

Mỗi lần check-in và check-out phải có một selfie mới.

### BR-SELFIE-002 — Check-in and check-out use different selfies

Không được tái sử dụng selfie check-in cho check-out.

### BR-SELFIE-003 — Camera permission is required

Nếu camera permission bị từ chối, attendance action không được tiếp tục.

### BR-SELFIE-004 — Selfie must be validated on the server

Server phải kiểm tra:

- File tồn tại.
- MIME type được cho phép.
- File size nằm trong giới hạn.
- File thực sự là dữ liệu ảnh hợp lệ.

### BR-SELFIE-005 — Storage bucket is private

Selfie phải được lưu trong private Supabase Storage bucket.

### BR-SELFIE-006 — Database stores the storage path

PostgreSQL chỉ lưu storage path.

Database không lưu signed URL vì signed URL có thời hạn.

### BR-SELFIE-007 — Storage path is generated by the server

Server phải tạo path từ:

- Company ID.
- Employee ID.
- Attendance date.
- Attendance action.

Client không được tự quyết định path cuối cùng.

### BR-SELFIE-008 — Employee selfie access

Employee chỉ được xem selfie của chính mình.

### BR-SELFIE-009 — Admin selfie access

Admin chỉ được xem selfie của employee thuộc cùng company.

### BR-SELFIE-010 — Temporary signed URL

Selfie chỉ được hiển thị thông qua signed URL có thời hạn ngắn.

## 6. Check-in Rules

### BR-CHECKIN-001 — Valid session is required

Employee phải có Auth.js session hợp lệ.

### BR-CHECKIN-002 — Active identity is required

Cả user record và employee record phải đang active.

### BR-CHECKIN-003 — One attendance record per day

Mỗi employee chỉ có tối đa một attendance record cho mỗi ngày làm việc.

### BR-CHECKIN-004 — Duplicate check-in is not allowed

Nếu employee đã check-in trong ngày, hệ thống phải từ chối check-in lần nữa.

### BR-CHECKIN-005 — GPS validation is required

Check-in chỉ được phép khi GPS hợp lệ, đủ chính xác và nằm trong bán kính văn phòng.

### BR-CHECKIN-006 — Fresh selfie is required

Check-in phải có selfie mới và hợp lệ.

### BR-CHECKIN-007 — Server creates the timestamp

`check_in_time` phải được tạo ở phía server.

Client timestamp không được sử dụng làm thời gian chấm công chính thức.

### BR-CHECKIN-008 — Server determines the employee

Server phải xác định employee từ Auth.js session và user record.

Client không được cung cấp employee ID như nguồn đáng tin cậy.

### BR-CHECKIN-009 — Attendance date uses company timezone

Attendance date phải được xác định dựa trên timezone của company, không dựa vào timezone tùy ý của browser.

### BR-CHECKIN-010 — Late status

Nếu check-in sau giờ bắt đầu làm việc được cấu hình, attendance status phải được đánh dấu là `late`.

## 7. Check-out Rules

### BR-CHECKOUT-001 — Check-in must exist

Employee chỉ được check-out khi attendance record của ngày hiện tại đã có `check_in_time`.

### BR-CHECKOUT-002 — Check-out before check-in is not allowed

Nếu chưa check-in, hệ thống phải từ chối check-out.

### BR-CHECKOUT-003 — Duplicate check-out is not allowed

Nếu attendance record đã có `check_out_time`, hệ thống phải từ chối check-out lần nữa.

### BR-CHECKOUT-004 — Fresh GPS is required

Check-out phải lấy lại GPS mới.

### BR-CHECKOUT-005 — Fresh selfie is required

Check-out phải chụp selfie mới.

### BR-CHECKOUT-006 — Server creates check-out timestamp

`check_out_time` phải được tạo ở phía server.

### BR-CHECKOUT-007 — Early leave status

Nếu check-out trước giờ kết thúc làm việc, attendance record có thể được đánh dấu `early_leave`.

### BR-CHECKOUT-008 — Existing attendance record is updated

Check-out phải cập nhật attendance record hiện tại, không tạo một record mới.

## 8. Dashboard and Reporting Rules

### BR-DASH-001 — Employee dashboard scope

Employee chỉ được xem:

- Attendance hôm nay của mình.
- Lịch sử attendance của mình.
- Selfie của mình.

### BR-DASH-002 — Admin dashboard scope

Admin được xem dữ liệu tổng hợp và attendance của employee thuộc cùng company.

### BR-REPORT-001 — Reports respect company boundaries

Mọi report query phải được giới hạn theo company của Admin.

### BR-REPORT-002 — Report filters are server validated

Employee ID và department ID trong filter phải thuộc đúng company.

### BR-REPORT-003 — Date range validation

Ngày bắt đầu không được sau ngày kết thúc.

### BR-REPORT-004 — CSV uses the active filters

CSV export phải sử dụng cùng bộ filter đang được áp dụng trong report.

### BR-REPORT-005 — Signed selfie URLs are not exported

CSV không được chứa signed selfie URL vì URL có thời hạn và có thể làm lộ dữ liệu.

### BR-REPORT-006 — Missing attendance wording

Vì Task 1 chưa có Holiday Calendar và Leave Request, report nên sử dụng:

`No attendance record`

thay vì khẳng định chắc chắn:

`Absent`

## 9. PWA and Offline Rules

### BR-PWA-001 — Attendance requires an Internet connection

Check-in và check-out chỉ được phép khi thiết bị đang online.

### BR-PWA-002 — Offline attendance is not queued

Task 1 không lưu attendance offline để tự động gửi lại sau.

### BR-PWA-003 — Offline success must not be displayed

Ứng dụng không được hiển thị check-in hoặc check-out thành công khi server chưa xác nhận.

### BR-PWA-004 — Sensitive data is not cached

Service worker không được cache:

- Auth session responses.
- Selfies.
- Signed URLs.
- Admin reports.
- Sensitive attendance responses.

### BR-PWA-005 — Offline fallback is required

Khi mất mạng, ứng dụng phải hiển thị thông báo rõ rằng attendance yêu cầu kết nối Internet.

## 10. Client Trust Boundary

Client chỉ được cung cấp dữ liệu đầu vào cần thiết như:

- Latitude.
- Longitude.
- Accuracy.
- Selfie file.
- Search text.
- Report filter values.

Server không được tin trực tiếp các giá trị sau từ client:

- User ID.
- Employee ID.
- Company ID.
- Role.
- Office coordinates.
- Allowed radius.
- Calculated distance.
- Attendance status.
- Check-in timestamp.
- Check-out timestamp.
- Final selfie storage path.

Server phải tự lấy hoặc xác định các giá trị này từ:

- Auth.js session.
- PostgreSQL.
- Server configuration.
- Server-side calculations.

## 11. Definition of Done

Business Rules được xem là hoàn thành khi:

- Quy tắc đăng nhập Google đã rõ.
- Quy tắc role và authorization đã rõ.
- Quy tắc quản lý nhân viên đã rõ.
- Quy tắc GPS đã rõ.
- Quy tắc selfie đã rõ.
- Quy tắc check-in đã rõ.
- Quy tắc check-out đã rõ.
- Quy tắc Dashboard và report đã rõ.
- Quy tắc PWA offline đã rõ.
- Dữ liệu client không đáng tin cậy đã được xác định.

