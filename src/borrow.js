// Lệnh borrow: tạo phiếu mượn sách mới theo sáu quy định của câu lạc bộ.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');
const { normalizeCode, availableCopies, nextLoanCode } = require('./helpers');

function handleBorrow(params) {
  const rawBook = String(params[1] || '').trim();
  const rawReader = String(params[2] || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find(b => b.code === normalizeCode(rawBook));
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = readers.find(r => r.code === normalizeCode(rawReader));
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const currentDate = today();
  const activeLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);
  if (activeLoans.some(l => daysBetween(l.due_date, currentDate) > 0)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const loan = {
    code: nextLoanCode(loans),
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: addDays(currentDate, 14),
    return_date: null,
  };
  loans.push(loan);
  writeData('loans', loans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${loan.code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(loan.due_date)}`],
  };
}

module.exports = { handleBorrow };
