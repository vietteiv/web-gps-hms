# GPS Attendance System — Authentication Flow

## Purpose

Tài liệu này mô tả quy trình đăng nhập bằng Google cho Task 1 của GPS Attendance System.

Hệ thống sử dụng:

* Google OAuth để xác minh Google Account.
* Auth.js để quản lý authentication và session.
* Supabase PostgreSQL để kiểm tra employee và lưu user identity.

Supabase Auth không được sử dụng trong Task 1.

---

## 1. Authentication Architecture

Luồng tổng quát:

```text
Browser
   │
   ▼
Google OAuth
   │
   ▼
Auth.js
   │
   ▼
Next.js Server
   │
   ▼
Supabase Data API
   │
   ▼
PostgreSQL
```

Vai trò của từng thành phần:

```text
Google OAuth
→ Xác minh Google Account.

Auth.js
→ Quản lý login, callback, JWT session và logout.

Next.js Server
→ Kiểm tra employee, user status và role.

Supabase PostgreSQL
→ Lưu employees, users, companies và roles.
```

---

## 2. Login Page

Route:

```text
/login
```

Trang Login phải hiển thị:

* Tên hệ thống.
* Mô tả đăng nhập.
* Nút “Đăng nhập bằng Google”.
* Lỗi đăng nhập nếu có.
* Thông báo tài khoản chưa được cấp quyền.
* Thông báo tài khoản bị vô hiệu hóa.

Semantic structure dự kiến:

```html
<header>
  <h1>Hệ thống chấm công GPS</h1>
</header>

<main>
  <section aria-labelledby="login-heading">
    <h2 id="login-heading">Đăng nhập</h2>

    <p>
      Sử dụng tài khoản Google đã được công ty cấp quyền.
    </p>

    <form>
      <button type="submit">
        Đăng nhập bằng Google
      </button>
    </form>
  </section>
</main>

<footer>
  <p>&copy; 2026 WMS</p>
</footer>
```

---

## 3. Google Sign-In Flow

Khi người dùng chọn “Đăng nhập bằng Google”:

```text
User clicks Sign in with Google
              │
              ▼
Auth.js starts Google OAuth
              │
              ▼
Google displays consent screen
              │
              ▼
User selects Google Account
              │
              ▼
Google redirects to Auth.js callback
              │
              ▼
Auth.js receives Google profile
```

Google profile dự kiến chứa:

```text
Google subject
Email
Full name
Profile image
Email verification status
```

Google subject là ID duy nhất của Google Account.

Email được sử dụng để tìm employee trong hệ thống.

---

## 4. Required Google Profile Data

Hệ thống tối thiểu cần:

```text
google_subject
email
full_name
image_url
```

Trong đó:

* `google_subject` dùng để nhận diện Google Account.
* `email` dùng để liên kết với employee.
* `full_name` dùng để đồng bộ tên.
* `image_url` dùng làm avatar, nếu có.

Email là dữ liệu bắt buộc.

Nếu Google không trả email, hệ thống phải từ chối đăng nhập.

---

## 5. Email Normalization

Trước khi tìm employee, email phải được chuẩn hóa.

Quy tắc:

```text
Loại bỏ khoảng trắng đầu và cuối
→ Chuyển thành chữ thường
```

Logic tương lai:

```typescript
const normalizedEmail = email.trim().toLowerCase();
```

Ví dụ:

```text
Binh.Dang@Gmail.com
```

được chuẩn hóa thành:

```text
binh.dang@gmail.com
```

Employee email trong PostgreSQL cũng phải được lưu bằng chữ thường.

---

## 6. Employee Lookup Flow

Sau khi nhận Google email:

```text
Google email
     │
     ▼
Normalize email
     │
     ▼
Find employee by email
     │
     ├── Not found
     │      └── Reject login
     │
     └── Found
            └── Continue validation
```

Query logic dự kiến:

```text
employees.email = normalized Google email
```

Trong hệ thống multi-company, email hiện được xem là duy nhất trong company.

Đối với MVP, một Google email không nên được gán cho nhiều employee records khác nhau.

---

## 7. Account Validation Flow

Sau khi tìm thấy employee, server phải kiểm tra lần lượt:

```text
Employee exists?
      │
      ▼
Company active?
      │
      ▼
Employee active?
      │
      ▼
Employee not soft-deleted?
      │
      ▼
Existing user active?
      │
      ▼
Allow login
```

Thứ tự kiểm tra:

1. Employee record tồn tại.
2. Company đang active.
3. Employee có `employment_status = active`.
4. Employee không có `deleted_at`.
5. Nếu user record đã tồn tại, `users.is_active` phải là `true`.
6. Role phải là `admin` hoặc `employee`.

---

## 8. Rejected Login States

Hệ thống phải phân biệt các trạng thái lỗi sau.

### `email_missing`

Google không trả về email.

Thông báo:

```text
Không thể lấy địa chỉ email từ tài khoản Google.
Vui lòng thử lại hoặc sử dụng tài khoản khác.
```

### `not_registered`

Google email không khớp employee nào.

Thông báo:

```text
Tài khoản của bạn chưa được cấp quyền truy cập.
Vui lòng liên hệ quản trị viên.
```

### `employee_inactive`

Employee có trạng thái `inactive`.

Thông báo:

```text
Tài khoản nhân viên hiện đã bị vô hiệu hóa.
Vui lòng liên hệ quản trị viên.
```

### `employee_on_leave`

Đối với Task 1, employee có trạng thái `on_leave` không được chấm công.

Quyết định MVP:

```text
Employee on_leave có thể đăng nhập để xem lịch sử,
nhưng không được check-in hoặc check-out.
```

### `company_inactive`

Company đã bị vô hiệu hóa.

Thông báo:

```text
Công ty hiện không hoạt động trên hệ thống.
Vui lòng liên hệ quản trị viên.
```

### `user_inactive`

User identity đã bị vô hiệu hóa.

Thông báo:

```text
Tài khoản đăng nhập hiện đã bị vô hiệu hóa.
Vui lòng liên hệ quản trị viên.
```

### `invalid_role`

Role trong database không hợp lệ.

Hệ thống phải từ chối tạo session và ghi log lỗi.

### `database_unavailable`

Không thể truy cập Supabase PostgreSQL.

Thông báo:

```text
Hệ thống hiện không thể xác minh tài khoản.
Vui lòng thử lại sau.
```

---

## 9. First Valid Login

Nếu employee hợp lệ nhưng chưa có user record:

```text
Valid Google profile
        │
        ▼
Find active employee
        │
        ▼
No linked user found
        │
        ▼
Create users record
```

Dữ liệu được tạo:

```text
google_subject
email
full_name
image_url
employee_id
company_id
role
is_active
last_login_at
created_at
updated_at
```

Nguồn dữ liệu:

```text
google_subject
email
full_name
image_url
→ Google profile

employee_id
company_id
role
→ Employee record

is_active
→ true

last_login_at
created_at
updated_at
→ Server timestamp
```

Client không được cung cấp:

```text
employee_id
company_id
role
is_active
```

---

## 10. Returning User Login

Nếu user record đã tồn tại:

```text
Google profile
      │
      ▼
Find employee
      │
      ▼
Find linked user
      │
      ▼
Validate both records
      │
      ▼
Update user identity
```

Có thể cập nhật:

* Google full name.
* Google profile image.
* Normalized email.
* Role từ employee.
* Company ID từ employee.
* `last_login_at`.
* `updated_at`.

`employees.role` là nguồn role chính.

`users.role` chỉ là bản sao hỗ trợ session.

---

## 11. Google Subject Validation

Nếu user đã được liên kết với một `google_subject`, server phải kiểm tra Google subject hiện tại.

Trường hợp hợp lệ:

```text
Stored google_subject
===
Current Google subject
```

Trường hợp cần từ chối hoặc xử lý lại:

```text
Employee email giống nhau
nhưng Google subject khác với identity đã liên kết
```

Điều này có thể xảy ra khi:

* Admin đổi employee email.
* Google Account cũ bị thay thế.
* User đăng nhập nhầm tài khoản.
* Identity record bị liên kết sai.

Trong Task 1, hệ thống không tự động thay `google_subject` nếu đã có một subject khác.

Admin hoặc quy trình hỗ trợ phải thực hiện account relinking.

---

## 12. Session Creation

Sau khi employee và user hợp lệ, Auth.js được phép tạo session.

Task 1 sử dụng JWT session strategy.

Session tối thiểu:

```typescript
type AppSessionUser = {
  id: string;
  email: string;
  name: string;
  image?: string;
  employeeId: string;
  companyId: string;
  role: "admin" | "employee";
};
```

Ý nghĩa:

```text
id
→ User identity ID.

employeeId
→ Employee business record ID.

companyId
→ Công ty hiện tại.

role
→ Quyền admin hoặc employee.
```

Không đưa các dữ liệu sau vào session:

* Supabase secret key.
* Google access token nếu không cần.
* Toàn bộ employee record.
* GPS data.
* Attendance data.
* Selfie paths.
* Database credentials.

---

## 13. Session Security

Session giúp xác định identity nhưng không thay thế mọi database check.

Đối với action nhạy cảm, server vẫn phải kiểm tra lại:

```text
Session exists
→ User still active
→ Employee still active
→ Role still valid
→ Company ownership valid
```

Ví dụ Admin đã đăng nhập nhưng sau đó bị chuyển thành Employee:

```text
Old JWT may still contain role = admin
```

Vì vậy thao tác quan trọng như tạo nhân viên phải kiểm tra database lại.

Session role giúp render giao diện nhanh, nhưng database vẫn là nguồn xác minh cuối cùng.

---

## 14. Login Success Redirect

Sau khi session được tạo thành công:

```text
Successful login
      │
      ▼
Redirect to /dashboard
```

Không redirect trực tiếp đến `/employees`, kể cả user là Admin.

Dashboard là entry point chung cho cả hai role.

---

## 15. Existing Session Behavior

Nếu user đã đăng nhập và mở:

```text
/login
```

hệ thống phải redirect đến:

```text
/dashboard
```

Nếu user chưa đăng nhập và mở:

```text
/dashboard
```

hoặc:

```text
/employees
```

hệ thống phải redirect về:

```text
/login
```

---

## 16. Route Access Rules

### `/login`

Cho phép user chưa đăng nhập.

User đã đăng nhập bị redirect về `/dashboard`.

### `/dashboard`

Cho phép:

```text
admin
employee
```

Yêu cầu:

* Session hợp lệ.
* User active.
* Employee không bị inactive.
* Company active.

### `/employees`

Chỉ cho phép:

```text
admin
```

Nếu Employee truy cập:

```text
/employees
```

server phải từ chối hoặc redirect về:

```text
/dashboard
```

Ẩn link `/employees` trên giao diện không đủ để bảo mật.

---

## 17. Authorization Helpers

Trong Sprint code sau này, hệ thống sẽ cần các helper tương tự:

```text
requireSession()
getCurrentIdentity()
requireActiveUser()
requireAdmin()
requireEmployee()
```

Ý nghĩa:

### `requireSession()`

Kiểm tra user đã đăng nhập hay chưa.

### `getCurrentIdentity()`

Lấy user, employee, company và role đã xác minh.

### `requireActiveUser()`

Kiểm tra user, employee và company đang active.

### `requireAdmin()`

Chỉ cho phép role `admin`.

### `requireEmployee()`

Yêu cầu identity được liên kết với một employee hợp lệ.

---

## 18. Logout Flow

Khi user chọn Đăng xuất:

```text
User clicks Logout
       │
       ▼
Auth.js clears session
       │
       ▼
Redirect to /login
```

Sau logout:

* Protected pages không được hiển thị.
* Browser Back không được hiển thị dữ liệu bảo vệ như một session hợp lệ.
* Server phải tiếp tục kiểm tra session khi page được request lại.

---

## 19. Authentication Error Flow

Các lỗi authentication có thể được chuyển về Login page bằng query parameter.

Ví dụ:

```text
/login?error=not_registered
```

```text
/login?error=employee_inactive
```

```text
/login?error=database_unavailable
```

Login page đọc error code và hiển thị thông báo phù hợp.

Không hiển thị trực tiếp database error hoặc stack trace cho user.

---

## 20. Server Trust Boundary

Browser được phép gửi:

```text
Login action
Logout action
Google OAuth response thông qua Auth.js
```

Server không được tin trực tiếp dữ liệu sau từ browser:

```text
user ID
employee ID
company ID
role
account status
Google subject tự khai báo
```

Các giá trị này phải được lấy từ:

* Auth.js callback.
* Auth.js session.
* Google profile đã xác minh.
* PostgreSQL.

---

## 21. Authentication Data Flow Example

Ví dụ một employee hợp lệ:

```text
Admin creates employee
email = binh@gmail.com
role = employee
status = active
```

Sau đó:

```text
Binh clicks Sign in with Google
→ Google returns binh@gmail.com
→ Server normalizes email
→ Server finds employee
→ Employee is active
→ Server creates users record
→ Auth.js creates session
→ Redirect /dashboard
```

Ví dụ user chưa được đăng ký:

```text
Google returns unknown@gmail.com
→ No matching employee
→ No user session
→ Redirect /login?error=not_registered
```

Ví dụ employee inactive:

```text
Google returns employee@gmail.com
→ Matching employee found
→ employment_status = inactive
→ Reject login
→ Redirect /login?error=employee_inactive
```

---

## 22. Development Environment Variables

Các biến môi trường dự kiến:

```env
AUTH_SECRET=

AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
```

Trong một số Supabase projects, key có thể có tên cũ:

```env
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Quy tắc:

* `AUTH_SECRET` chỉ dùng server-side.
* `AUTH_GOOGLE_SECRET` chỉ dùng server-side.
* `SUPABASE_SECRET_KEY` chỉ dùng server-side.
* Không thêm secret vào biến bắt đầu bằng `NEXT_PUBLIC_`.
* Không commit `.env.local` lên GitHub.

---

## 23. Future Domain Restriction

Task 1 chưa bắt buộc giới hạn Google Workspace domain.

Trong tương lai có thể thêm rule:

```text
Only allow emails ending with:
@company.com
```

Tuy nhiên domain restriction không thay thế employee lookup.

Ngay cả email thuộc domain công ty, user vẫn phải có employee record hợp lệ.

---

## 24. Authentication Decisions

Các quyết định chính thức cho Task 1:

* Sử dụng Google OAuth.
* Sử dụng Auth.js.
* Sử dụng JWT session strategy.
* Không sử dụng Supabase Auth.
* Google email phải khớp employee email.
* Employee phải được Admin tạo trước khi đăng nhập.
* First valid login tạo hoặc cập nhật user identity.
* `employees.role` là nguồn role chính.
* Session chỉ chứa dữ liệu identity tối thiểu.
* Protected actions phải kiểm tra authorization phía server.
* Login thành công redirect về `/dashboard`.
* User chưa được đăng ký không được tự tạo employee account.
* Google Workspace domain restriction được để cho phase sau.

---

## 25. Definition of Done

Authentication Flow được xem là hoàn thành khi:

* Google OAuth flow đã rõ.
* Vai trò của Auth.js đã rõ.
* Employee lookup bằng email đã rõ.
* Email normalization đã rõ.
* Các trạng thái từ chối login đã rõ.
* First login user creation đã rõ.
* Returning user update đã rõ.
* Google subject validation đã rõ.
* Session fields đã rõ.
* Route protection đã rõ.
* Admin authorization đã rõ.
* Logout flow đã rõ.
* Error redirect flow đã rõ.
* Server trust boundary đã rõ.
* Environment variable security đã rõ.
