/* Tiếng Việt: nội dung bài học. Mỗi bước là [đề bài, giải thích, lệnh gợi ý].
   Số bước và tên file phải khớp với LESSON_CHECKS trong js/lessons.js. */
var LESSON_TEXT = {
  first: {
    title: "Commit đầu tiên",
    intro:
      "Bạn có một thư mục dự án với file <code>index.html</code>. Hãy biến nó thành kho Git và tạo điểm lưu đầu tiên.",
    setup: ['echo "<h1>Xin chào</h1>" > index.html'],
    steps: [
      [
        "Cho Git biết tên bạn",
        "Mỗi commit đều ghi tên tác giả. Chỉ cần làm một lần trên mỗi máy.",
        'git config --global user.name "Tên Của Bạn"',
      ],
      [
        "…và email của bạn",
        "⚠️ Email này hiện công khai trong mọi commit. Nếu không muốn lộ email thật, dùng email “noreply” mà GitHub cấp (Settings → Emails).",
        'git config --global user.email "ban@example.com"',
      ],
      [
        "Khởi tạo kho Git trong thư mục này",
        "Lệnh này tạo thư mục ẩn <code>.git</code>. Chỉ chạy một lần cho mỗi dự án.",
        "git init",
      ],
      [
        "Hỏi Git: “tình hình thế nào?”",
        "<code>git status</code> là lệnh bạn sẽ gõ nhiều nhất. Không chắc điều gì đang xảy ra? Gõ nó.",
        "git status",
      ],
      [
        "Chọn file <code>index.html</code> để đưa vào lần lưu tới",
        "<code>git add</code> đưa file vào “staging” — giống như bỏ đồ vào thùng trước khi dán băng keo.",
        "git add index.html",
      ],
      [
        "Tạo điểm lưu (commit) kèm lời nhắn",
        "Lời nhắn nên trả lời câu hỏi “thay đổi này làm gì?”. Ví dụ: “Thêm trang chủ”.",
        'git commit -m "Thêm trang chủ"',
      ],
      [
        "Xem lại lịch sử",
        "Mỗi commit có một mã định danh (dãy chữ số) — đó là “địa chỉ” để quay lại sau này.",
        "git log",
      ],
    ],
  },
  edit: {
    title: "Sửa file & lưu tiếp",
    intro: "Vòng lặp hằng ngày của bạn: <b>sửa → xem lại → add → commit</b>. Dự án đã có sẵn một commit.",
    setup: ["git init", 'echo "<h1>Xin chào</h1>" > index.html', "git add .", 'git commit -m "Commit đầu tiên"'],
    steps: [
      [
        "Thêm một dòng vào <code>index.html</code>",
        'Ngoài đời bạn sửa file bằng trình soạn thảo. Ở đây ta dùng <code>echo "…" &gt;&gt; file</code> để thêm dòng.',
        'echo "<p>Trang đầu tiên của tôi</p>" >> index.html',
      ],
      ["Kiểm tra trạng thái", "Git báo file đã bị “modified”.", "git status"],
      [
        "Xem chính xác đã thay đổi gì",
        "Luôn đọc <code>git diff</code> trước khi commit — đây là thói quen an toàn số 1.",
        "git diff",
      ],
      [
        "Đưa mọi thay đổi vào staging",
        "Dấu chấm nghĩa là “tất cả trong thư mục này”. Tiện, nhưng hãy chắc bạn đã xem <code>git status</code> trước.",
        "git add .",
      ],
      ["Commit", "", 'git commit -m "Thêm đoạn giới thiệu"'],
      ["Xem lịch sử dạng gọn", "", "git log --oneline"],
    ],
  },
  branch: {
    title: "Làm việc với nhánh",
    intro:
      "Nhánh (branch) là một “bản nháp song song”: bạn thử nghiệm thoải mái mà không đụng đến bản chính <code>main</code>.",
    setup: ["git init", 'echo "<h1>Xin chào</h1>" > index.html', "git add .", 'git commit -m "Commit đầu tiên"'],
    steps: [
      [
        "Tạo nhánh mới và chuyển sang đó",
        "<code>-c</code> = create. Tên nhánh nên mô tả việc đang làm.",
        "git switch -c them-lien-he",
      ],
      ["Tạo file <code>contact.html</code>", "", 'echo "<h1>Liên hệ</h1>" > contact.html'],
      ["Add file mới", "", "git add contact.html"],
      ["Commit trên nhánh này", "", 'git commit -m "Thêm trang liên hệ"'],
      [
        "Quay về nhánh <code>main</code>",
        "Để ý sơ đồ: <code>contact.html</code> biến mất khỏi thư mục làm việc! Nó vẫn an toàn trên nhánh kia.",
        "git switch main",
      ],
      [
        "Gộp nhánh vừa làm vào <code>main</code>",
        "Luôn đứng ở nhánh <b>nhận</b> (main) rồi merge nhánh <b>cho</b> vào.",
        "git merge them-lien-he",
      ],
      [
        "Xoá nhánh đã gộp xong",
        "<code>-d</code> chỉ xoá khi nhánh đã được gộp nên rất an toàn.",
        "git branch -d them-lien-he",
      ],
    ],
  },
  remote: {
    title: "Đưa code lên GitHub",
    intro:
      "Remote là bản sao của kho nằm trên máy chủ (GitHub, GitLab…). Giả sử bạn đã tạo một repo trống trên GitHub và có URL của nó.",
    setup: ["git init", 'echo "<h1>Xin chào</h1>" > index.html', "git add .", 'git commit -m "Commit đầu tiên"'],
    steps: [
      [
        "Kết nối kho trên máy với repo trên GitHub",
        "<code>origin</code> là tên gọi quy ước cho remote chính.",
        "git remote add origin https://github.com/ban/du-an.git",
      ],
      [
        "Kiểm tra lại địa chỉ remote",
        "Trước khi push, luôn biết chắc mình đang đẩy code đi đâu — nhất là repo <b>public</b> hay <b>private</b>.",
        "git remote -v",
      ],
      [
        "Đẩy nhánh <code>main</code> lên lần đầu",
        "<code>-u</code> ghi nhớ liên kết main ↔ origin/main, lần sau chỉ cần <code>git push</code>.",
        "git push -u origin main",
      ],
      ["Sửa thêm một chút", "", 'echo "<p>Cập nhật mới</p>" >> index.html'],
      ["Add thay đổi", "", "git add ."],
      ["Commit", "", 'git commit -m "Cập nhật trang chủ"'],
      [
        "Xem trạng thái so với remote",
        "Git báo bạn đang “ahead by 1 commit”: commit mới chỉ ở trên máy.",
        "git status",
      ],
      ["Đẩy lên", "", "git push"],
      [
        "Lấy thay đổi mới nhất từ remote về",
        "Khi làm nhóm: <b>pull trước khi bắt đầu làm, pull trước khi push</b>.",
        "git pull",
      ],
    ],
  },
  secret: {
    title: "Chặn file bí mật bằng .gitignore",
    intro:
      "Dự án có file <code>.env</code> chứa API key và thư mục <code>node_modules/</code> rất nặng. Cả hai <b>không được</b> đưa lên Git.",
    setup: [
      "git init",
      'echo "console.log(process.env.API_KEY)" > app.js',
      "git add .",
      'git commit -m "Khởi tạo app"',
      'echo "API_KEY=sk-bi-mat-123456" > .env',
      'echo "// thư viện tải về" > node_modules/lib.js',
    ],
    steps: [
      [
        "Xem Git đang thấy những gì",
        "<code>.env</code> và <code>node_modules/</code> đang là “untracked”. Nếu gõ <code>git add .</code> lúc này, bí mật sẽ lọt vào commit!",
        "git status",
      ],
      [
        "Tạo <code>.gitignore</code> để bỏ qua <code>.env</code>",
        "<code>.gitignore</code> là danh sách những thứ Git giả vờ không nhìn thấy.",
        'echo ".env" > .gitignore',
      ],
      [
        "Bỏ qua luôn <code>node_modules/</code>",
        "<code>&gt;&gt;</code> là thêm dòng vào cuối file (còn <code>&gt;</code> là ghi đè).",
        'echo "node_modules/" >> .gitignore',
      ],
      ["Kiểm tra lại", "Hai thứ kia đã biến mất khỏi danh sách; chỉ còn <code>.gitignore</code>.", "git status"],
      ["Bây giờ <code>git add .</code> đã an toàn", "", "git add ."],
      [
        "Commit file <code>.gitignore</code>",
        "Nên commit <code>.gitignore</code> để cả nhóm cùng được bảo vệ.",
        'git commit -m "Thêm .gitignore"',
      ],
    ],
  },
  undo: {
    title: "Hoàn tác khi lỡ tay",
    intro:
      "Bạn vừa lỡ tay làm hỏng <code>index.html</code>, và trong thư mục còn có file ghi chú riêng tư <code>private-notes.txt</code>. Cùng học 3 cách “undo” an toàn.",
    setup: [
      "git init",
      'echo "<h1>Trang chủ</h1>" > index.html',
      "git add .",
      'git commit -m "Trang chủ"',
      'echo "aaaa lỡ tay xoá hết!!!" > index.html',
      'echo "Mật khẩu wifi: 12345678" > private-notes.txt',
    ],
    steps: [
      ["Xem tình hình", "", "git status"],
      [
        "Bỏ thay đổi trong <code>index.html</code>, quay về bản đã commit",
        "⚠️ Thay đổi bị bỏ sẽ mất hẳn — chỉ dùng khi bạn chắc chắn không cần nó.",
        "git restore index.html",
      ],
      ["Giả sử bạn vội vàng add tất cả…", "Ôi, file ghi chú riêng cũng bị đưa vào staging!", "git add ."],
      [
        "Gỡ file riêng tư ra khỏi staging",
        "File vẫn còn nguyên trên máy, chỉ là không nằm trong lần commit tới.",
        "git restore --staged private-notes.txt",
      ],
      ["Thêm phần chân trang", "", 'echo "<footer>2026</footer>" >> index.html'],
      [
        "Add đúng một file",
        "Add từng file theo tên là thói quen an toàn hơn <code>git add .</code>",
        "git add index.html",
      ],
      ["Commit — cố tình gõ sai chính tả", "", 'git commit -m "Thêm fotter"'],
      [
        "Sửa lời nhắn của commit vừa rồi",
        "Chỉ <code>--amend</code> commit <b>chưa push</b>. Đã push rồi thì đừng sửa lịch sử.",
        'git commit --amend -m "Thêm footer"',
      ],
    ],
  },
  conflict: {
    title: "Xử lý xung đột (conflict)",
    intro:
      "Bạn và đồng nghiệp cùng sửa một dòng trong <code>greeting.txt</code> trên hai nhánh khác nhau. Khi gộp, Git không biết chọn bản nào — đó là conflict. Chuyện rất bình thường!",
    setup: [
      "git init",
      'echo "Xin chào" > greeting.txt',
      "git add .",
      'git commit -m "Lời chào"',
      "git switch -c dong-nghiep",
      'echo "Xin chào các bạn" > greeting.txt',
      'git commit -am "Chào các bạn"',
      "git switch main",
      'echo "Xin chào thế giới" > greeting.txt',
      'git commit -am "Chào thế giới"',
    ],
    steps: [
      ["Thử gộp nhánh của đồng nghiệp", "", "git merge dong-nghiep"],
      [
        "Mở file ra xem",
        "Phần giữa <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> và <code>=======</code> là của bạn; phần từ <code>=======</code> đến <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> là của nhánh kia.",
        "cat greeting.txt",
      ],
      [
        "Sửa file thành nội dung cuối cùng bạn muốn (xoá hết các dấu đánh dấu)",
        "Bạn có thể giữ bản của mình, bản của họ, hoặc kết hợp cả hai.",
        'echo "Xin chào thế giới và các bạn" > greeting.txt',
      ],
      ["Báo cho Git: “đã giải quyết xong”", "", "git add greeting.txt"],
      [
        "Commit để hoàn tất việc gộp",
        "Nếu rối quá, bạn luôn có thể <code>git merge --abort</code> để quay về trước khi merge.",
        'git commit -m "Gộp lời chào"',
      ],
    ],
  },
  free: {
    title: "Sân chơi tự do",
    intro:
      "Không có nhiệm vụ nào — hãy thử bất cứ lệnh gì bạn muốn. Gõ <code>help</code> để xem danh sách lệnh được hỗ trợ. Nếu rối, bấm “Làm lại bài”.",
    setup: [
      "git init",
      'echo "<h1>Xin chào</h1>" > index.html',
      "git add .",
      'git commit -m "Commit đầu tiên"',
      'echo "body { margin: 0 }" > style.css',
    ],
    steps: [],
  },
};

if (typeof module !== "undefined") module.exports = { LESSON_TEXT: LESSON_TEXT };
