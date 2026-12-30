# Spec: Quản lý mượn trả và tìm kiếm sách thư viện câu lạc bộ

Người duyệt: Phạm Huỳnh Tiến Đạt · Trạng thái: đã duyệt

## User story

Là chị Ngọc (thủ thư câu lạc bộ Đọc sách), mình muốn có chương trình dòng lệnh quản lý mượn, trả, theo dõi sách quá hạn và tìm kiếm nhanh sách theo tên hoặc tác giả, để thay thế sổ tay, trả lời ngay sách còn hay hết bản và kiểm soát phiếu quá hạn chính xác.

## Tiêu chí chấp nhận

1. Danh sách sách theo thứ tự dữ liệu: `node scripts/try.js books` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ khi bạn đọc có phiếu hạn đúng hôm nay: `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách chấp nhận mã viết thường và giảm số bản còn của sách: `node scripts/try.js borrow s03 bd05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Mượn sách thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Mượn sách không tồn tại, câu lỗi giữ đúng chữ người dùng gõ: `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.
6. Mượn sách khi không có bạn đọc, câu lỗi giữ đúng chữ người dùng gõ: `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1.
7. Mượn sách khi bạn đọc có phiếu quá hạn, kiểm trước điều kiện hết bản: `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Mượn sách khi bạn đọc đang giữ 3 cuốn, kiểm trước điều kiện hết bản: `node scripts/try.js borrow S02 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Mượn sách khi sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
10. Mượn sách báo lỗi thì dữ liệu giữ nguyên: `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
11. Trả sách đúng hạn chấp nhận mã phiếu viết thường: `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
12. Trả sách đúng ngày hạn không bị tính trễ: `node scripts/try.js return PM008` → `Đã trả phiếu PM008: S01 của BD05` → mã thoát 0.
13. Trả sách trễ hạn kèm số ngày trễ: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
14. Trả sách thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
15. Trả sách không có phiếu, câu lỗi giữ đúng chữ người dùng gõ: `node scripts/try.js return pm999` → `Không có phiếu pm999` → mã thoát 1.
16. Trả phiếu đã trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
17. Liệt kê phiếu quá hạn theo thứ tự hạn sớm trước: `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
18. Không còn phiếu quá hạn sau khi trả hết: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.
19. Gõ lệnh không hợp lệ in khối cách dùng: `node scripts/try.js unknown` → `Cách dùng:` → mã thoát 1.
20. Tìm sách theo tên không dấu, chữ thường khi còn bản: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
21. Tìm sách theo tên tác giả không dấu: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
22. Tìm nhiều sách cùng từ khóa, phân biệt rõ còn bản và hết bản: `node scripts/try.js search du lieu` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
23. Tìm sách không khớp đầu sách nào: `node scripts/try.js search python` → `Không tìm thấy sách nào khớp "python"` → mã thoát 0.
24. Tìm sách thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không xây dựng lệnh thêm, sửa hoặc xóa sách trong `data/books.json` (chị Ngọc tự chỉnh tệp khi có sách mới).
- Không xây dựng lệnh quản lý danh sách bạn đọc hay gia hạn phiếu mượn.
- Không phân trang, sắp xếp tùy chỉnh hay lọc riêng sách còn bản ở lệnh `search` (giữ nguyên thứ tự trong `books.json`).
- Không tìm theo mã sách trong lệnh `search` (chỉ khớp theo tên sách và tên tác giả).
- Không xây dựng giao diện web, đồ họa hay gửi thông báo tự động qua tin nhắn hoặc email.
