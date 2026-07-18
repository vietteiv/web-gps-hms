export default function DashboardPage() {
    return (
        <main>
            <header>
                <h2>Dashboard</h2>

                <p>
                    Theo dõi thông tin tài khoản và trạng thái chấm công. 
                </p>
            </header>

            <section aria-labelledby="account-summary-title">
                <h3 id="account-summary-title">Thông tin tài khoản</h3>

                <dl>
                    <div>
                        <dt>Họ tên</dt>
                        <dd>Chưa có dữ liệu</dd>
                    </div>

                    <div>
                        <dt>Vai trò</dt>
                        <dd>Chưa xác định</dd>
                    </div>

                    <div>
                        <dt>Trạng thái</dt>
                        <dd>Chưa đăng nhập</dd>
                    </div>
                </dl>
            </section>
        </main>
    )
}