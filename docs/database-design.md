# GPS Attendance System — Database Design

## Purpose

Tài liệu này mô tả thiết kế PostgreSQL database cho Task 1 của GPS Attendance System.

Database phải hỗ trợ:

* Cấu trúc dữ liệu nhiều công ty.
* Liên kết tài khoản Google.
* Quản lý nhân viên.
* GPS check-in và check-out.
* Lưu đường dẫn selfie.
* Dashboard.
* Lịch sử chấm công.
* Báo cáo cơ bản.

---

## 1. Database Tables

Task 1 sử dụng năm bảng chính:

1. `companies`
2. `departments`
3. `employees`
4. `users`
5. `attendance_records`

Vai trò của từng bảng:

```text
companies
→ Lưu thông tin công ty và cấu hình chấm công.

departments
→ Lưu các phòng ban thuộc công ty.

employees
→ Lưu hồ sơ nghiệp vụ của nhân viên.

users
→ Lưu Google identity đã đăng nhập và liên kết với employee.

attendance_records
→ Lưu dữ liệu check-in và check-out theo ngày.
```

---

## 2. Entity Relationships

```text
companies
├── has many departments
├── has many employees
├── has many users
└── has many attendance_records

departments
├── belongs to one company
└── has many employees

employees
├── belongs to one company
├── belongs to zero or one department
├── may have one linked user
└── has many attendance_records

users
├── belongs to one company
└── belongs to one employee

attendance_records
├── belongs to one company
└── belongs to one employee
```

Sơ đồ đơn giản:

```text
Company
├── Departments
│   └── Employees
│       ├── User
│       └── Attendance Records
└── Attendance Records
```

---

## 3. Table: `companies`

Bảng `companies` lưu thông tin doanh nghiệp và cấu hình chấm công tại văn phòng.

| Column                        | Type        | Required | Description                            |
| ----------------------------- | ----------- | -------: | -------------------------------------- |
| `id`                          | UUID        |      Yes | Primary key                            |
| `name`                        | TEXT        |      Yes | Tên công ty                            |
| `office_name`                 | TEXT        |      Yes | Tên văn phòng                          |
| `office_address`              | TEXT        |       No | Địa chỉ văn phòng                      |
| `office_latitude`             | NUMERIC     |      Yes | Latitude của văn phòng                 |
| `office_longitude`            | NUMERIC     |      Yes | Longitude của văn phòng                |
| `allowed_radius_meters`       | INTEGER     |      Yes | Bán kính chấm công cho phép            |
| `maximum_gps_accuracy_meters` | INTEGER     |      Yes | GPS accuracy tối đa được chấp nhận     |
| `timezone`                    | TEXT        |      Yes | Timezone của công ty                   |
| `work_start_time`             | TIME        |      Yes | Giờ bắt đầu làm việc                   |
| `work_end_time`               | TIME        |      Yes | Giờ kết thúc làm việc                  |
| `late_grace_minutes`          | INTEGER     |      Yes | Số phút cho phép trước khi tính đi trễ |
| `is_active`                   | BOOLEAN     |      Yes | Trạng thái công ty                     |
| `created_at`                  | TIMESTAMPTZ |      Yes | Thời gian tạo                          |
| `updated_at`                  | TIMESTAMPTZ |      Yes | Thời gian cập nhật                     |

### Expected defaults

```text
id                  → gen_random_uuid()
late_grace_minutes  → 0
is_active           → true
created_at          → now()
updated_at          → now()
```

### MVP limitation

Task 1 chỉ hỗ trợ một vị trí văn phòng cho mỗi công ty.

Nếu sau này một công ty có nhiều chi nhánh, hệ thống sẽ cần thêm bảng `office_locations`.

---

## 4. Table: `departments`

Bảng `departments` lưu các phòng ban thuộc từng công ty.

| Column       | Type        | Required | Description                    |
| ------------ | ----------- | -------: | ------------------------------ |
| `id`         | UUID        |      Yes | Primary key                    |
| `company_id` | UUID        |      Yes | Foreign key tới `companies.id` |
| `name`       | TEXT        |      Yes | Tên phòng ban                  |
| `is_active`  | BOOLEAN     |      Yes | Trạng thái phòng ban           |
| `created_at` | TIMESTAMPTZ |      Yes | Thời gian tạo                  |
| `updated_at` | TIMESTAMPTZ |      Yes | Thời gian cập nhật             |

### Expected defaults

```text
id          → gen_random_uuid()
is_active   → true
created_at  → now()
updated_at  → now()
```

---

## 5. Table: `employees`

Bảng `employees` lưu hồ sơ nghiệp vụ của nhân viên.

Employee có thể tồn tại trong hệ thống trước khi người đó đăng nhập lần đầu.

| Column              | Type        | Required | Description                      |
| ------------------- | ----------- | -------: | -------------------------------- |
| `id`                | UUID        |      Yes | Primary key                      |
| `company_id`        | UUID        |      Yes | Foreign key tới `companies.id`   |
| `department_id`     | UUID        |       No | Foreign key tới `departments.id` |
| `employee_code`     | TEXT        |      Yes | Mã nhân viên                     |
| `email`             | TEXT        |      Yes | Email Google dùng để đăng nhập   |
| `full_name`         | TEXT        |      Yes | Họ tên nhân viên                 |
| `phone`             | TEXT        |       No | Số điện thoại                    |
| `position`          | TEXT        |       No | Chức vụ                          |
| `hire_date`         | DATE        |       No | Ngày bắt đầu làm việc            |
| `employment_status` | TEXT        |      Yes | Trạng thái làm việc              |
| `role`              | TEXT        |      Yes | `admin` hoặc `employee`          |
| `created_at`        | TIMESTAMPTZ |      Yes | Thời gian tạo                    |
| `updated_at`        | TIMESTAMPTZ |      Yes | Thời gian cập nhật               |
| `deleted_at`        | TIMESTAMPTZ |       No | Thời gian soft delete            |

### Supported employment statuses

```text
active
inactive
on_leave
```

### Supported roles

```text
admin
employee
```

### Expected defaults

```text
id                  → gen_random_uuid()
employment_status   → active
role                → employee
created_at          → now()
updated_at          → now()
deleted_at          → null
```

Email phải được chuẩn hóa trước khi lưu:

```typescript
const normalizedEmail = email.trim().toLowerCase();
```

---

## 6. Table: `users`

Bảng `users` lưu Google identity đã được Auth.js xác minh và liên kết với employee.

Sự khác nhau:

```text
employees
→ Hồ sơ nhân sự do Admin quản lý.

users
→ Tài khoản Google đã đăng nhập thành công.
```

| Column           | Type        | Required | Description                    |
| ---------------- | ----------- | -------: | ------------------------------ |
| `id`             | UUID        |      Yes | Primary key nội bộ             |
| `google_subject` | TEXT        |      Yes | ID duy nhất do Google cung cấp |
| `email`          | TEXT        |      Yes | Email từ Google Account        |
| `full_name`      | TEXT        |      Yes | Tên từ Google                  |
| `image_url`      | TEXT        |       No | Avatar từ Google               |
| `employee_id`    | UUID        |      Yes | Foreign key tới `employees.id` |
| `company_id`     | UUID        |      Yes | Foreign key tới `companies.id` |
| `role`           | TEXT        |      Yes | Role đã xác minh               |
| `is_active`      | BOOLEAN     |      Yes | Trạng thái user identity       |
| `last_login_at`  | TIMESTAMPTZ |       No | Lần đăng nhập gần nhất         |
| `created_at`     | TIMESTAMPTZ |      Yes | Thời gian tạo                  |
| `updated_at`     | TIMESTAMPTZ |      Yes | Thời gian cập nhật             |

### Expected defaults

```text
id             → gen_random_uuid()
is_active      → true
created_at     → now()
updated_at     → now()
last_login_at  → null
```

### Role source of truth

`employees.role` là nguồn dữ liệu chính cho role.

`users.role` là bản sao được đồng bộ để hỗ trợ session.

Khi người dùng đăng nhập, server phải kiểm tra lại role và trạng thái từ employee record trước khi tạo session.

---

## 7. Table: `attendance_records`

Bảng `attendance_records` lưu dữ liệu check-in và check-out của từng employee theo ngày.

| Column                  | Type        | Required | Description                          |
| ----------------------- | ----------- | -------: | ------------------------------------ |
| `id`                    | UUID        |      Yes | Primary key                          |
| `company_id`            | UUID        |      Yes | Foreign key tới `companies.id`       |
| `employee_id`           | UUID        |      Yes | Foreign key tới `employees.id`       |
| `attendance_date`       | DATE        |      Yes | Ngày chấm công theo company timezone |
| `check_in_time`         | TIMESTAMPTZ |      Yes | Thời gian check-in do server tạo     |
| `check_in_latitude`     | NUMERIC     |      Yes | Latitude check-in                    |
| `check_in_longitude`    | NUMERIC     |      Yes | Longitude check-in                   |
| `check_in_accuracy`     | NUMERIC     |      Yes | GPS accuracy khi check-in            |
| `check_in_distance`     | NUMERIC     |      Yes | Khoảng cách đến văn phòng            |
| `check_in_selfie_path`  | TEXT        |      Yes | Storage path selfie check-in         |
| `check_out_time`        | TIMESTAMPTZ |       No | Thời gian check-out                  |
| `check_out_latitude`    | NUMERIC     |       No | Latitude check-out                   |
| `check_out_longitude`   | NUMERIC     |       No | Longitude check-out                  |
| `check_out_accuracy`    | NUMERIC     |       No | GPS accuracy khi check-out           |
| `check_out_distance`    | NUMERIC     |       No | Khoảng cách khi check-out            |
| `check_out_selfie_path` | TEXT        |       No | Storage path selfie check-out        |
| `status`                | TEXT        |      Yes | Trạng thái attendance                |
| `created_at`            | TIMESTAMPTZ |      Yes | Thời gian tạo                        |
| `updated_at`            | TIMESTAMPTZ |      Yes | Thời gian cập nhật                   |

### Supported statuses

```text
present
late
early_leave
late_and_early_leave
incomplete
```

`absent` không được lưu trực tiếp trong bảng ở Task 1.

Trong báo cáo MVP, hệ thống sử dụng trạng thái:

```text
No attendance record
```

vì Task 1 chưa có Holiday Calendar và Leave Request.

### Expected defaults

```text
id          → gen_random_uuid()
created_at  → now()
updated_at  → now()
```

---

## 8. Unique Constraints

Unique constraint ngăn dữ liệu trùng lặp.

### Departments

Tên phòng ban không được trùng trong cùng công ty:

```sql
UNIQUE (company_id, name)
```

### Employees

Mã nhân viên không được trùng trong cùng công ty:

```sql
UNIQUE (company_id, employee_code)
```

Email nhân viên không được trùng trong cùng công ty:

```sql
UNIQUE (company_id, email)
```

Email phải được lưu bằng chữ thường.

### Users

Mỗi Google Account chỉ có một user record:

```sql
UNIQUE (google_subject)
```

Mỗi employee chỉ được liên kết với một user:

```sql
UNIQUE (employee_id)
```

Email Google không được trùng:

```sql
UNIQUE (email)
```

### Attendance Records

Mỗi employee chỉ có một attendance record mỗi ngày:

```sql
UNIQUE (employee_id, attendance_date)
```

Constraint này giúp ngăn:

* Duplicate check-in.
* Double-click tạo nhiều record.
* Hai request đồng thời tạo hai record.

---

## 9. Check Constraints

Check constraint giới hạn các giá trị được phép lưu.

### Companies

```sql
CHECK (
  office_latitude >= -90
  AND office_latitude <= 90
)

CHECK (
  office_longitude >= -180
  AND office_longitude <= 180
)

CHECK (allowed_radius_meters > 0)

CHECK (maximum_gps_accuracy_meters > 0)

CHECK (late_grace_minutes >= 0)
```

### Employees

```sql
CHECK (
  employment_status IN (
    'active',
    'inactive',
    'on_leave'
  )
)

CHECK (
  role IN (
    'admin',
    'employee'
  )
)
```

### Users

```sql
CHECK (
  role IN (
    'admin',
    'employee'
  )
)
```

### Attendance Records

```sql
CHECK (
  status IN (
    'present',
    'late',
    'early_leave',
    'late_and_early_leave',
    'incomplete'
  )
)

CHECK (
  check_in_latitude >= -90
  AND check_in_latitude <= 90
)

CHECK (
  check_in_longitude >= -180
  AND check_in_longitude <= 180
)

CHECK (check_in_accuracy > 0)

CHECK (check_in_distance >= 0)
```

Các check-out coordinates phải tuân theo giới hạn tương tự khi chúng không phải `NULL`.

---

## 10. Check-out Data Consistency

Sau khi check-in, các field check-out có thể là `NULL`.

Ví dụ:

```text
check_in_time  = 2026-07-16 08:55
check_out_time = null
```

Nếu `check_out_time` là `NULL`, các field sau cũng phải là `NULL`:

* `check_out_latitude`
* `check_out_longitude`
* `check_out_accuracy`
* `check_out_distance`
* `check_out_selfie_path`

Nếu `check_out_time` tồn tại, tất cả các field check-out trên cũng phải tồn tại.

Ngoài ra:

```text
check_out_time >= check_in_time
```

---

## 11. Foreign Keys

Foreign key bảo đảm record được liên kết với dữ liệu thực sự tồn tại.

### Departments

```text
departments.company_id
→ companies.id
```

### Employees

```text
employees.company_id
→ companies.id

employees.department_id
→ departments.id
```

### Users

```text
users.company_id
→ companies.id

users.employee_id
→ employees.id
```

### Attendance Records

```text
attendance_records.company_id
→ companies.id

attendance_records.employee_id
→ employees.id
```

Các foreign key liên quan đến dữ liệu lịch sử nên sử dụng:

```sql
ON DELETE RESTRICT
```

---

## 12. Cross-company Consistency

Server phải bảo đảm:

* Department thuộc cùng công ty với employee.
* User thuộc cùng công ty với employee.
* Attendance record thuộc cùng công ty với employee.
* Admin chỉ thao tác dữ liệu của công ty mình.

Ví dụ dữ liệu không hợp lệ:

```text
employee.company_id = Company A
employee.department_id = Department thuộc Company B
```

Client không được tự quyết định `company_id`.

Trong Sprint SQL, hệ thống có thể sử dụng server-side validation và composite constraints để tăng bảo vệ.

---

## 13. Delete Strategy

Task 1 không hard delete employee đã có attendance history.

Quy tắc:

* Company không được xóa nếu còn dữ liệu liên quan.
* Department không được xóa nếu còn employee liên kết.
* Employee có attendance record không được hard delete.
* Employee nên được chuyển sang `inactive`.
* Có thể sử dụng `deleted_at` để soft delete.
* Attendance records phải được giữ lại cho lịch sử và báo cáo.

---

## 14. Indexes

Index được sử dụng cho các column thường xuyên search, filter hoặc join.

### Employees

```text
employees(company_id)
employees(department_id)
employees(employment_status)
employees(role)
```

Các unique constraints trên email và employee code đã tự tạo supporting index, nên không cần tạo thêm index giống hệt.

### Users

```text
users(company_id)
```

Các unique constraints trên `google_subject`, `email` và `employee_id` đã tạo supporting indexes.

### Attendance Records

```text
attendance_records(company_id, attendance_date)
attendance_records(status)
```

Constraint:

```sql
UNIQUE (employee_id, attendance_date)
```

đã tạo supporting index cho employee và attendance date.

---

## 15. Data Ownership

Mọi dữ liệu nghiệp vụ phải được giới hạn theo `company_id`.

### Admin

Admin chỉ được truy cập record khi:

```text
record.company_id === session.user.companyId
```

### Employee

Employee chỉ được truy cập attendance khi:

```text
record.company_id === session.user.companyId
```

và:

```text
record.employee_id === session.user.employeeId
```

Client không được cung cấp các giá trị sau như nguồn đáng tin cậy:

* `company_id`
* `employee_id`
* `role`

Server phải xác định chúng từ Auth.js session và PostgreSQL.

---

## 16. Supabase Storage Relationship

Selfie được lưu trong private bucket:

```text
attendance-selfies
```

Storage path:

```text
{company_id}/{employee_id}/{attendance_date}/check-in.webp
{company_id}/{employee_id}/{attendance_date}/check-out.webp
```

PostgreSQL chỉ lưu:

* `check_in_selfie_path`
* `check_out_selfie_path`

PostgreSQL không lưu:

* Binary image.
* Base64 image.
* Public URL.
* Permanent signed URL.

Server phải tạo storage path từ session và database.

---

## 17. Example Data Flows

### Admin creates an employee

```text
Admin session
→ Validate Admin role
→ Normalize employee email
→ Validate department
→ Use company ID from session
→ Insert employee record
```

### Employee logs in

```text
Google OAuth
→ Auth.js receives email and Google subject
→ Normalize Google email
→ Find employee by email
→ Verify employee is active
→ Create or update user record
→ Create Auth.js session
```

### Employee checks in

```text
Auth.js session
→ Find user and employee
→ Read company office configuration
→ Validate GPS
→ Calculate distance on the server
→ Validate and upload selfie
→ Insert attendance record
```

### Employee checks out

```text
Auth.js session
→ Find today's attendance record
→ Validate fresh GPS
→ Calculate distance again
→ Validate and upload a new selfie
→ Update attendance record
```

---

## 18. MVP Database Decisions

* Sử dụng UUID cho primary keys.
* Sử dụng `TIMESTAMPTZ` cho timestamp.
* Attendance date được tính theo company timezone.
* Employee email được lưu lowercase.
* Employee không bị hard delete.
* Selfie được lưu trong private Storage.
* PostgreSQL chỉ lưu selfie path.
* Mỗi employee chỉ có một attendance record mỗi ngày.
* `departments` là bảng riêng.
* `users` và `employees` là hai bảng khác nhau.
* `employees.role` là nguồn role chính.
* Task 1 chỉ hỗ trợ một office location cho mỗi company.
* Các thao tác database nhạy cảm phải chạy phía server.

---

## 19. Definition of Done

Database design được xem là hoàn thành khi:

* Các bảng chính đã được xác định.
* Primary key của từng bảng đã rõ.
* Foreign key relationships đã rõ.
* Unique constraints đã rõ.
* Check constraints quan trọng đã rõ.
* Check-out data consistency đã rõ.
* Delete strategy đã rõ.
* Indexes cần thiết đã rõ.
* Employee và User đã được phân biệt.
* Role source of truth đã được xác định.
* Attendance và selfie Storage relationship đã rõ.
* Data ownership theo company đã rõ.
* Giới hạn MVP về office location đã được ghi rõ.
