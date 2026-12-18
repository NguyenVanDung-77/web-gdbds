# Admin
Đăng nhập tại /login, quản trị tại /admin, quản lý tài khoản tại /admin/users.
SQL gốc có 2 admin ACTIVE: dung@gmail.com và no@gmail.com. Không biết mật khẩu
vì DB chỉ lưu BCrypt. Không có ADMIN_EMAIL/ADMIN_PASSWORD bootstrap trong env.

Nếu không biết mật khẩu admin:
1. Đăng ký email của bạn tại /register (cần Turnstile hoạt động).
2. Mở DB: docker compose exec db mariadb -u root -p web_gdbds
   Nhập DB_ROOT_PASSWORD trong .env khi được hỏi.
3. Thay email bên dưới bằng email vừa đăng ký:
   UPDATE users SET role='ADMIN', status='ACTIVE', security_stamp=UUID(),
   updated_at=NOW(6) WHERE email='your-email@example.com';
4. Đăng xuất và đăng nhập lại, truy cập /admin.
Chỉ nâng quyền email bạn sở hữu. Không đưa mật khẩu thô vào password_hash.
Admin đang đăng nhập có thể tạo thêm user với role ADMIN qua /admin/users;
mật khẩu 8–72 ký tự, backend tự BCrypt.
