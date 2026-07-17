 ## 1. Project Goal

 GPS Attendance System là hệ thống chấm công dành cho doanh nghiệp.
 Nhân viên có thể đăng nhập bằng tài khoản Google, sử dụng GPS và selfie để check-in hoặc check-out.
 Quản trị viên có thể quản lí nhân viên, theo dõi trạng thái chấm công và xem báo cơ bản.
 Mục tiêu là Task 1 là xây dựng phiên bản MVP có thể chạy trên trình duyệt và cài đặt dưới dạng PWA. 

 ## 2. Technology Stack

 ### Frontend

 - Next.js App Router
 - React
 - TypeScript
 - Tailwind CSS

 ### Authentication

 - Auth.js
 - Google OAuth

 ### Database and Storage
 
 - Supabase PostgreSQL
 - Supabase Data API
 - Supabase Storage

 ### Deployment
 
 - Vercel

 ### 3. Architecture Decision

 - Auth.js được sử dụng cho authentication và session.
 - Supabase Auth không được sử dụng trong Task 1.
 - Supabase PostgreSQL được sử dụng làm database.
 - Supabase Storage được sử dụng để lưu selfie.
 - Prisma không được sử dụng trong Task 1. 
 - Các thao tác dữ liệu nhạy cảm chạy ở phía server.
 - Supabase secret key không được gửi đến browser. 

 ### 4. Application Pages

 ### `/login`

 Trang đăng nhập bằng Google.

 Trang này hiển thị:

 - Tên hệ thống.
 - Nút đăng nhập bằng Google.
 - Lỗi đăng nhập.
 - Lỗi tài khoản chưa được cấp quyền.
 - Lỗi tài khoản đã bị vô hiệu hoá.

 ### `/dashboard`

 Trang chính dành cho Admin và Employee.

 Dashboard gồmm:
 - Tổng quann.
 - Chấm công.
 - Lịch sử.
 - Báo cáo cơ bản.

 Nội dung Dashboard thay đổi dựa trên role của người dùng.

 ### `/employees`

 Trang quản lí nhân viên. 

 Trang này chỉ dành cho Admin và bao gồm:

 - Danh sách nhân viên.
 - Thêm nhân viên.
 - Chỉnh sửa nhân viên.
 - Kích hoạt hoặc vô hiệu hoá nhân viên. 
 - Search. 
- Filter.
- Pagination. 

### 5.User Roles

### Admin

Admin có thể:

- Đăng nhập bằng Google.
- Xem Dashboard toàn công ty.
- Xem trạng thái chấm công hôm nay.
- Quản lý nhân viên.
- Thêm nhân viên. 
- Chỉnh sửa nhân viên.
- Kích hoạt hoặc vô hiệu hoá nhân viên.
- Xem lịch sử chấm công. 
- Xem báo cáo cơ bản.
- Xem selfie thông qua signed URL. 
- Export báo cáo CSV. 

### Employee

Employee có thể:

- Đăng nhập bằng Google. 
- Xem Dashboard cá nhân. 
- Cho phép truy cập GPS.
- Chụp selfie. 
- Check-in.
- Check-out.
- Xem trạng thái chấm công hôm nay.
- Xem lịch sử chấm công của chính mình. 

## 6. Core Features

### 6.1 Sign in with Google

- Người dùng đăng nhập bằng Google Account. 
- Auth.js tạo và quản lý session. 
- Email Google phải khớp với employee email.
- Người dùng chưa được đăng ký sẽ bị từ chối. 
- Employee inactive sẽ bị từ chối. 
- Người dùng có thể đăng xuất. 

### 6.2 Employee Management

- Xem danh sách nhân viên.
- Thêm nhân viên. 
- Chỉnh sửa thông tin nhân viên. 
- Kích hoạt hoặc vô hiệu hoá nhân viên. 
- Search theo tên, email hoặc mã nhân viên. 
- Filter theo phòng ban và trạng thái. 
- Server-side pagination. 
- Xem trạng thái chấm công hôm nay. 

### 6.3 GPS Validation

- Xin quyền truy cập vị trí. 
- Lấy latitude, longtitude và accuracy.
- Lưu toạ độ văn phòng. 
- Cấu hình bán kính cho phép. 
- Server tự tính khoảng cách. 
- Xử lý permission denied, timeout và low accuracy. 
- Từ chối chấm công ngoài phạm vi. 

### 6.4 Check-in and Check-out

- Check-in yêu cầu GPS hợp lệ. 
- Check-in yêu cầu selfie mới. 
- Check-out yêu cầu GPS mới. 
- Check-out yêu cầu selfie mới.
- Server tạo thời gian chấm công. 
- Không cho phép duplicate check-in.
- Không cho phép check-out trước check in.
- Không cho phép duplicate check-out. 

### 6.5 Selfie Capture

- Xin quyền camera. 
- Hiển thị camera preview. 
- Chụp selfie.
- Cho phép chụp lại. 
- Nén ảnh. 
- Validation loại file và kích thước. 
- Upload vào private Supabase Storage bucket. 
- Lưu storage path trong PostgreSQL.

### 6.6 Dashboard

Employee Dashboard hiển thị: 

- Tên nhân viên. 
- Ngày hiện tại. 
- Trạng thái chấm công. 
- Check-in time. 
- Check-out time. 
- Trạng thái GPS. 
- Khoảng cách đến văn phòng.
- Check-in hoặc Check-out action.
- Attendance gần nhất. 

Admin Dashboard hiển thị:

- Tổng nhân viên active. 
- Số người đã check-in.
- Số người đi trể.
- Số người đã check-out.
- Record thiếu check-out. 
- Danh sách chấm công hôm nay.  

### 6.7. Basic Reports

- Filter theo khoảng ngày.
- Filter theo nhân viên. 
- Filter theo phòng ban. 
- Filter theo trạng thái. 
- Hiển thị số liệu tổng hợp.
- Hiển thị bảng attendance. 
- Export CSV. 
- Xem selfie thông qua signed URL. 

### 6.8. PWA

- Có web app mainifest. 
- Có application icons. 
- Có standalone display mode.
- Có service worker. 
- Có offline fallback.
- Có thể cài trên thiết bị hỗ trợ. 
- Giao diện responsive. 
- Check-in và Check-out bị tắt khi offline

## 7. Out of Scope

Các chức năng sau không thuộc Task 1:
- Face recognition.
- QR attendance. 
- Native mobile application. 
- Payroll. 
- Overtime calculation. 
- Leave requests. 
- Approval workflow.
- Holiday calendar.
- Shift management nâng cao. 
- Push notifications. 
- Advanced analytics. 
- Advanced fake GPS dectection.
- Location tracking liên tục. 
- Interactive map.
- PDF reports.
- Excel reports nhiều sheet.
- Automated email reports. 

## 8. Success Criteria

Task 1 được xem là hoàn thành khi:

- Người dùng đăng nhập được bằng Google. 
- Người dùng không được đăng ký bị từ chối.
- Admin và Employee có quyền truy cập khác nhau.
- Admin quản lý được nhân viên. 
- Employee check-in và check-out bằng GPS được. 
- Mỗi lần chấm công có selfie. 
- Server tự xác minh khoảng cách. 
- Dashboard hiển thị dữ liệu đúng theo role. 
- Lịch sử và báo cáo cơ bản hoạt động. 
- Export CSV hoạt động.
- PWA có thể cài trên thiết bị hỗ trợ.
- Offline không thể check-in hoặc check-out.
- Ba page sử dụng Semantic HTML5 phù hợp. 
- Header hiển thị "Hệ thống chấm công GPS".
- Footer hiển thị “© 2026 WMS”.
