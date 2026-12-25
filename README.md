# Git cho người mới bắt đầu · Git for beginners

**https://pha96.github.io/git-beginners** (Tiếng Việt) · **https://pha96.github.io/git-beginners/en/** (English)

A free, interactive Git tutorial for complete beginners: a simulated terminal with guided lessons, the most common real-world situations, a "say it → Git command" finder, and a safety guide for publishing code. Static site, no build step, no dependencies, no tracking.

Trang học Git tương tác, miễn phí: terminal mô phỏng với bài học từng bước, các tình huống thường gặp, tra lệnh Git bằng ngôn ngữ tự nhiên và hướng dẫn an toàn khi đưa code lên. Trang tĩnh, không cần build, không phụ thuộc thư viện nào, không theo dõi người dùng.

## Cấu trúc

```
index.html              Trang tiếng Việt (khung + văn bản tĩnh + thẻ SEO)
en/index.html           Trang tiếng Anh (cùng khung, khác văn bản)
404.html  sitemap.xml  assets/   SEO và hình ảnh
css/styles.css          Giao diện
js/sim.js               Bộ mô phỏng Git + shell (không đụng DOM)
js/lessons.js           Logic bài học dùng chung: thứ tự bài, hàm chấm từng bước
js/content/<vi|en>/     NỘI DUNG theo ngôn ngữ
  ui.js                   chuỗi giao diện (T) và lời giải thích của mô phỏng (SIM_MSG)
  lessons.js              văn bản bài học (LESSON_TEXT)
  cases.js                tình huống thường gặp
  commands.js             yêu cầu → lệnh Git, từ khoá tìm kiếm
  safety.js               checklist, trò chơi, lệnh nguy hiểm
js/ui/                  GIAO DIỆN: utils, store (tiến độ), tabs, learn, cases, translate, safety
js/main.js              Khởi động
tests/sim.test.js       Kiểm thử mô phỏng + mọi bài học ở cả hai ngôn ngữ
```

Hai file HTML dùng script thường (không ES module) để trang vẫn chạy khi mở trực tiếp từ ổ đĩa. Thứ tự thẻ `<script>` có ý nghĩa: nội dung → logic bài học → mô phỏng → giao diện → khởi động.

## Việc thường làm

- **Sửa/thêm nội dung**: sửa file tương ứng trong `js/content/vi/` **và** `js/content/en/`. Kiểm thử sẽ báo nếu hai ngôn ngữ lệch khoá hoặc lệch số bước.
- **Thêm bài học**: thêm id vào `LESSON_ORDER` và các hàm chấm vào `LESSON_CHECKS` (`js/lessons.js`), rồi thêm văn bản vào `lessons.js` của từng ngôn ngữ. Tên file dùng trong bài phải giống nhau giữa các ngôn ngữ.
- **Sửa khung trang hoặc thẻ SEO**: sửa cả `index.html` lẫn `en/index.html`.
- **Thêm ngôn ngữ**: sao chép `js/content/en/` và `en/index.html`, dịch, thêm `hreflang` vào mọi trang và `sitemap.xml`, thêm mã ngôn ngữ vào `LANGS` trong `tests/sim.test.js`.
- **Mô phỏng thêm lệnh git**: viết hàm `gTenLenh` trong `js/sim.js`, thêm vào `switch` của hàm `git`; lời giải thích cho người học đặt trong `SIM_MSG`.

## Kiểm thử và chạy thử

```
npm test                      # chỉ cần Node, không cài gói nào
python3 -m http.server 8000   # rồi mở http://localhost:8000
```

## Quyền riêng tư

- Tiến độ học chỉ nằm trong `localStorage` của trình duyệt (khoá `gitlearn`): danh sách bài đã xong và ô checklist đã tích. Không lưu lệnh người dùng gõ, không có thông tin cá nhân.
- Không tài khoản, cookie, analytics, phông chữ hay script bên ngoài. Chính sách CSP trong mỗi trang (`default-src 'none'`, chỉ cho phép script/CSS/ảnh cùng nguồn) khiến trình duyệt chặn mọi yêu cầu tới máy chủ khác — đừng nới lỏng nó nếu không thật cần.
- Dữ liệu đọc lại từ bộ nhớ hoặc từ file nhập đều đi qua `cleanStore()` (`js/ui/store.js`), chỉ giữ các khoá đã biết với giá trị `true`.

## Giấy phép

- Mã nguồn: [MIT](LICENSE).
- Nội dung bài học và hình ảnh: [CC BY 4.0](LICENSE-CONTENT.md).
- Git và GitHub là nhãn hiệu của chủ sở hữu tương ứng; dự án này độc lập, không liên kết với họ. Chi tiết trong `LICENSE-CONTENT.md`.
