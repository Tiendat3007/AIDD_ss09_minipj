// Các hàm tiện ích dùng chung cho thư viện câu lạc bộ đọc sách.

function normalizeCode(raw) {
  return String(raw || '').trim().toUpperCase();
}

function normalizeText(text) {
  return String(text || '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function countUnreturned(loans, bookCode) {
  return loans.filter(l => l.book === bookCode && l.return_date === null).length;
}

function availableCopies(book, loans) {
  return book.copies - countUnreturned(loans, book.code);
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

function nextLoanCode(loans) {
  const max = loans.reduce((best, l) => {
    const num = parseInt(String(l.code).replace(/^\D+/, ''), 10) || 0;
    return num > best ? num : best;
  }, 0);
  return `PM${String(max + 1).padStart(3, '0')}`;
}

module.exports = {
  normalizeCode,
  normalizeText,
  countUnreturned,
  availableCopies,
  formatBookLine,
  nextLoanCode,
};
