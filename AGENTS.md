# Quy ước dự án: Thư viện câu lạc bộ Đọc sách

## Lệnh
- `npm test`: chạy bộ test hợp đồng (`test/contract.test.js`, 18 ca).
- `node scripts/try.js books`: chạy thử lệnh `books` trên bản sao dữ liệu với hôm nay là 2026-12-18 (không đổi `data/`).
- `node scripts/try.js borrow S03 BD05`: chạy thử tạo phiếu mượn trên bản sao dữ liệu.
- `node scripts/try.js return PM004`: chạy thử trả sách trên bản sao dữ liệu.
- `node scripts/try.js overdue`: chạy thử xem phiếu quá hạn trên bản sao dữ liệu.
- `node scripts/try.js search mang`: chạy thử tìm kiếm sách theo tên hoặc tác giả (không dấu).
- Cú pháp chạy trực tiếp: `node src/app.js <lệnh> [tham số]`.

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }` và mảng `USAGE`.
- `src/store.js`: hàm `readData(name)` và `writeData(name, data)` đọc ghi JSON theo biến `APP_DATA` hoặc `data/`.
- `src/dates.js`: các hàm ngày UTC `today()`, `isDate()`, `addDays()`, `daysBetween()`, `formatDate()`, `weekday()`.
- `data/`: dữ liệu thật của thư viện gồm `data/books.json`, `data/readers.json`, `data/loans.json`.
- `docs/contract.md`: hợp đồng cố định cho 4 lệnh `books`, `borrow`, `return`, `overdue`.
- `scripts/try.js`: chạy thử app trên bản sao tạm của `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js`: bộ test hợp đồng gốc (18 ca).

## Quy ước code
- Dùng Node thuần, CommonJS (`require` / `module.exports`), không dùng gói ngoài.
- Chỉ đọc, ghi dữ liệu qua `readData` và `writeData` trong `src/store.js`; không đọc ghi thẳng đường dẫn `data/`.
- Chỉ lấy ngày hiện tại qua `today()` và tính, định dạng ngày qua các hàm trong `src/dates.js`.
- Câu in ra, câu lỗi, thứ tự kiểm lỗi và mã thoát (`0` khi thành công, `1` khi lỗi) phải đúng từng chữ theo `docs/contract.md`.
- Mã sách, mã bạn đọc, mã phiếu nhập vào bỏ khoảng trắng hai đầu và không phân biệt hoa thường; kết quả in mã viết hoa theo dữ liệu, câu lỗi `Không có ...` in lại đúng chữ người dùng gõ (đã bỏ khoảng trắng hai đầu).
- Khi báo lỗi chỉ in đúng một dòng bằng `console.error` (trả `{ code: 1, errors: [...] }`), không in ra `console.log` và giữ nguyên dữ liệu.

## Không được làm
- Không sửa tay các tệp trong `data/` (`data/books.json`, `data/readers.json`, `data/loans.json`); luôn thử lệnh ghi dữ liệu bằng `node scripts/try.js`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json` hay tệp spec đã duyệt.
- Không cài gói npm (`npm install`), không thêm `node_modules/`.
- Không tự chạy `git add` hoặc `git commit`; làm xong dừng lại để người làm kiểm tra diff.
