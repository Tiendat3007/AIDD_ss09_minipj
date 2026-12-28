# Plan: Ứng dụng quản lý thư viện câu lạc bộ

**Spec:** `docs/specs/library.md`

### Task 1: Tiện ích dùng chung và lệnh books

**Files:**
- Create: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `USAGE` (`src/app.js`)
- Produces: `normalizeCode`, `normalizeText`, `countUnreturned`, `availableCopies`, `formatBookLine`, `nextLoanCode`, `run`

**Các bước:**
1. Tạo `src/helpers.js` xuất các hàm tiện ích CommonJS:
   - `normalizeCode(raw)`: bỏ khoảng trắng hai đầu và chuyển chữ hoa.
   - `normalizeText(text)`: bỏ khoảng trắng hai đầu, bỏ dấu tiếng Việt (kể cả `đ`/`Đ`), chữ thường, gộp nhiều khoảng trắng thành một.
   - `countUnreturned(loans, bookCode)`: đếm phiếu có `book === bookCode` và `return_date === null`.
   - `availableCopies(book, loans)`: trả `book.copies - countUnreturned(loans, book.code)`.
   - `formatBookLine(book, loans)`: trả `<mã> | <tên> | <tác giả> | còn <còn>/<tổng>`.
   - `nextLoanCode(loans)`: lấy số lớn nhất từ mã phiếu hiện có cộng 1, định dạng `PM` kèm 3 chữ số.
2. Cập nhật `src/app.js`: thêm `handleBooks()` đọc `books` và `loans` qua `readData`, trả `{ code: 0, lines }` theo thứ tự trong `books.json`; trong `run(params)` điều hướng lệnh `books` tới `handleBooks()`, các lệnh khác giữ nguyên trả `{ code: 1, errors: USAGE }`.
3. Chạy lệnh kiểm bên dưới và dừng lại để người làm đọc diff (không commit).

- Run: `node scripts/try.js books`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, ..., `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`
- Run: `node scripts/try.js unknown`
- Expected: dòng đầu `Cách dùng:`, `mã thoát 1`
- Run: `npm test`
- Expected: `# pass 3`, `# fail 15`

### Task 2: Lệnh borrow và sáu quy định mượn sách

**Files:**
- Create: `src/borrow.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`), `today`, `addDays`, `formatDate` (`src/dates.js`), `normalizeCode`, `availableCopies`, `nextLoanCode` (Task 1, `src/helpers.js`)
- Produces: `handleBorrow`

**Các bước:**
1. Tạo `src/borrow.js` xuất `handleBorrow(params)` kiểm lỗi theo đúng thứ tự 1→6 trong `docs/contract.md`:
   - Thiếu mã sách hoặc mã bạn đọc → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` (mã thoát 1).
   - Không có sách (so không phân biệt hoa thường) → `Không có sách <chữ đã gõ>` (mã thoát 1).
   - Không có bạn đọc (so không phân biệt hoa thường) → `Không có bạn đọc <chữ đã gõ>` (mã thoát 1).
   - Bạn đọc đang có phiếu chưa trả với `daysBetween(due_date, today()) > 0` → `<mã BD> có sách quá hạn, cần trả trước khi mượn` (mã thoát 1).
   - Bạn đọc đang giữ từ 3 cuốn chưa trả → `<mã BD> đang mượn 3 cuốn, không mượn thêm được` (mã thoát 1).
   - Sách hết bản (`availableCopies <= 0`) → `Sách <mã sách> đã hết bản` (mã thoát 1).
2. Hợp lệ: tạo phiếu mới với `code: nextLoanCode(loans)`, `borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`, ghi qua `writeData('loans', loans)`, trả `Đã tạo phiếu <mã phiếu>: <mã sách> cho <mã BD>, hạn trả <dd/mm/yyyy>`.
3. Cập nhật `src/app.js` điều hướng lệnh `borrow` tới `handleBorrow(params)`.
4. Chạy lệnh kiểm bên dưới và dừng lại để người làm đọc diff (không commit).

- Run: `node scripts/try.js borrow S03 BD05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `mã thoát 0`
- Run: `node scripts/try.js borrow s03 bd05 + books`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, `mã thoát 0`
- Run: `node scripts/try.js borrow S01`
- Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, `mã thoát 1`
- Run: `node scripts/try.js borrow s99 BD01`
- Expected: `Không có sách s99`, `mã thoát 1`
- Run: `node scripts/try.js borrow S01 bd09`
- Expected: `Không có bạn đọc bd09`, `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD03`
- Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05`
- Expected: `Sách S02 đã hết bản`, `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05 + books`
- Expected: `Sách S02 đã hết bản`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `mã thoát 0`
- Run: `npm test`
- Expected: `# pass 12`, `# fail 6`

### Task 3: Lệnh return trả sách và tính ngày trễ

**Files:**
- Create: `src/return.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`), `today`, `daysBetween`, `formatDate` (`src/dates.js`), `normalizeCode` (Task 1, `src/helpers.js`)
- Produces: `handleReturn`

**Các bước:**
1. Tạo `src/return.js` xuất `handleReturn(params)` kiểm lỗi theo đúng thứ tự 1→3 trong `docs/contract.md`:
   - Thiếu mã phiếu → `Cách dùng: node src/app.js return <mã phiếu>` (mã thoát 1).
   - Không có phiếu → `Không có phiếu <chữ đã gõ>` (mã thoát 1).
   - Phiếu đã có `return_date` → `Phiếu <mã phiếu> đã trả ngày <dd/mm/yyyy>` (mã thoát 1).
2. Hợp lệ: cập nhật `return_date = today()`, ghi qua `writeData('loans', loans)`, tính `lateDays = daysBetween(loan.due_date, loan.return_date)`. Nếu `lateDays > 0` in thêm ` (trễ <lateDays> ngày)`.
3. Cập nhật `src/app.js` điều hướng lệnh `return` tới `handleReturn(params)`.
4. Chạy lệnh kiểm bên dưới và dừng lại để người làm đọc diff (không commit).

- Run: `node scripts/try.js return pm004`
- Expected: `Đã trả phiếu PM004: S03 của BD03`, `mã thoát 0`
- Run: `node scripts/try.js return PM008`
- Expected: `Đã trả phiếu PM008: S01 của BD05`, `mã thoát 0`
- Run: `node scripts/try.js return PM003`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `mã thoát 0`
- Run: `node scripts/try.js return`
- Expected: `Cách dùng: node src/app.js return <mã phiếu>`, `mã thoát 1`
- Run: `node scripts/try.js return pm999`
- Expected: `Không có phiếu pm999`, `mã thoát 1`
- Run: `node scripts/try.js return PM001`
- Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, `mã thoát 1`
- Run: `npm test`
- Expected: `# pass 16`, `# fail 2`

### Task 4: Lệnh overdue liệt kê phiếu quá hạn

**Files:**
- Create: `src/overdue.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today`, `daysBetween`, `formatDate` (`src/dates.js`)
- Produces: `handleOverdue`

**Các bước:**
1. Tạo `src/overdue.js` xuất `handleOverdue()`:
   - Đọc `loans` qua `readData`, lấy `currentDate = today()`.
   - Lọc phiếu `return_date === null` và `daysBetween(due_date, currentDate) > 0`.
   - Sắp xếp tăng dần theo `due_date`, cùng ngày hạn thì theo `code`.
   - Không có phiếu nào trả `Không có phiếu quá hạn`; có phiếu trả `<mã phiếu> | <mã sách> | <mã BD> | hạn <dd/mm/yyyy> | trễ <n> ngày`.
2. Cập nhật `src/app.js` điều hướng lệnh `overdue` tới `handleOverdue()`.
3. Chạy lệnh kiểm bên dưới và dừng lại để người làm đọc diff (không commit).

- Run: `node scripts/try.js overdue`
- Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, `mã thoát 0`
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
- Expected: `Không có phiếu quá hạn`, `mã thoát 0`
- Run: `npm test`
- Expected: `# pass 18`, `# fail 0`

### Task 5: Lệnh search tìm sách theo tên và tác giả

**Files:**
- Create: `src/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `normalizeText`, `availableCopies` (Task 1, `src/helpers.js`)
- Produces: `handleSearch`

**Các bước:**
1. Tạo `src/search.js` xuất `handleSearch(params)`:
   - Ghép `params.slice(1).join(' ').trim()`; nếu rỗng trả `Cách dùng: node src/app.js search <từ khóa>` (mã thoát 1).
   - Chuẩn hóa từ khóa bằng `normalizeText`, lọc `books` giữ nguyên thứ tự gốc khi tên sách hoặc tên tác giả chứa từ khóa.
   - Không khớp trả `Không tìm thấy sách nào khớp "<từ khóa đã gõ>"` (mã thoát 0).
   - Có khớp thì mỗi dòng in `<mã> | <tên> | <tác giả> | còn <còn>/<tổng>` (nếu `còn > 0`) hoặc `<mã> | <tên> | <tác giả> | hết (0/<tổng>)` (nếu `còn === 0`).
2. Cập nhật `src/app.js`: thêm dòng hướng dẫn `search` vào `USAGE` và điều hướng lệnh `search` tới `handleSearch(params)`.
3. Cập nhật `AGENTS.md`: thêm dòng lệnh `node scripts/try.js search mang` vào mục `## Lệnh`.
4. Chạy lệnh kiểm bên dưới và dừng lại để người làm đọc diff (không commit).

- Run: `node scripts/try.js search mang`
- Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `mã thoát 0`
- Run: `node scripts/try.js search hung`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `mã thoát 0`
- Run: `node scripts/try.js search du lieu`
- Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `mã thoát 0`
- Run: `node scripts/try.js search python`
- Expected: `Không tìm thấy sách nào khớp "python"`, `mã thoát 0`
- Run: `node scripts/try.js search`
- Expected: `Cách dùng: node src/app.js search <từ khóa>`, `mã thoát 1`
- Run: `npm test`
- Expected: `# pass 18`, `# fail 0`
