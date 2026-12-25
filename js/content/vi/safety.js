/* Dữ liệu tab "An toàn": CHECK (checklist), GAME ([file, 1 = không nên commit, giải thích]), DANGER (lệnh nguy hiểm). */
var CHECK = [
  "Đã chạy <code>git status</code> và đọc danh sách file sắp commit",
  "Đã xem <code>git diff --staged</code> — không có mật khẩu, API key, token, chuỗi kết nối database nào trong code",
  "File <code>.env</code>, file key (<code>.pem</code>, <code>id_rsa</code>), file cấu hình chứa bí mật đều nằm trong <code>.gitignore</code>",
  "Không có dữ liệu cá nhân/khách hàng (file .sql, .csv, ảnh giấy tờ…) trong commit",
  "Không commit thư mục sinh tự động hay file nặng (<code>node_modules/</code>, <code>dist/</code>, video, file nén)",
  "Biết repo đang <b>public</b> hay <b>private</b> (<code>git remote -v</code> để xem đang đẩy đi đâu)",
  "Đang ở đúng nhánh (không push thẳng vào <code>main</code> của nhóm nếu quy trình yêu cầu Pull Request)",
  "Không dùng <code>--force</code> trừ khi hiểu rõ hậu quả",
];
var GAME = [
  ["src/app.js", 0, "Mã nguồn — đây chính là thứ cần commit"],
  [".env", 1, "Chứa API key, mật khẩu database"],
  ["README.md", 0, "Tài liệu dự án — nên có"],
  ["node_modules/", 1, "Thư viện tải lại được bằng npm install, rất nặng"],
  [".env.example", 0, "File mẫu không chứa giá trị thật — NÊN commit để người khác biết cần biến nào"],
  ["id_rsa", 1, "Private key SSH — lộ là mất quyền truy cập máy chủ"],
  ["package.json", 0, "Danh sách thư viện — cần commit"],
  [".DS_Store", 1, "File rác của macOS"],
  ["config/database.yml (có password)", 1, "Mật khẩu viết thẳng trong file cấu hình"],
  ["backup-khach-hang.sql", 1, "Dữ liệu cá nhân của khách hàng"],
  [".gitignore", 0, "Nên commit để cả nhóm cùng được bảo vệ"],
  ["dist/", 1, "Kết quả build — sinh lại được, không cần lưu"],
  ["firebase-adminsdk-key.json", 1, "Khoá tài khoản dịch vụ — quyền quản trị toàn bộ dự án cloud"],
];
var DANGER = [
  [
    "git push --force",
    "Ghi đè lịch sử trên remote, có thể xoá commit của đồng đội",
    "git push --force-with-lease, và chỉ trên nhánh của riêng bạn",
  ],
  [
    "git reset --hard",
    "Xoá vĩnh viễn mọi thay đổi chưa commit",
    "git stash (cất đi thay vì xoá) hoặc git reset --soft",
  ],
  ["git clean -fd", "Xoá vĩnh viễn file chưa được theo dõi", "git clean -n để xem trước sẽ xoá gì"],
  ["git add . / git add -A", "Dễ cuốn theo file bí mật, file rác", "git status trước; hoặc git add <từng-file>"],
  [
    "git commit --amend / rebase (sau khi đã push)",
    "Sửa lịch sử mà người khác đã kéo về",
    "git revert để tạo commit sửa sai",
  ],
  ["git checkout -- . / git restore .", "Bỏ toàn bộ thay đổi chưa add", "git diff trước để xem mình sắp mất gì"],
];
