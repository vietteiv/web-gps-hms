export default function EmployeesPage() {
    return (
        <main>
            <header>
                <h2>Quản lý nhân viên</h2>

                <p>
                    Quản lý tài khoản và thông tin nhân viên trong hệ thống. 
                </p>
            </header>

            <section aria-labelledby="employee-list-title">
                <header>
                    <h3 id="employee-list-title">Danh sách nhân viên</h3>

                    <p>
                        Chức năng quản lý nhân viên sẽ được triển khai trong Sprint 6.
                    </p>
                </header>

                <table>
                    <caption>Danh sách nhân viên hệ thống</caption>

                    <thead>
                        <tr>
                            <th scope="col">Mã nhân viên</th>
                            <th scope="col">Họ tên</th>
                            <th scope="col">Email</th>
                            <th scope="col">Vai trò</th>
                            <th scope="col">Trạng thái</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr>
                            <td colSpan={5}>Chưa có dữ liệu nhân viên.</td>
                        </tr>
                    </tbody>
                </table>
            </section>
        </main>
    );
}