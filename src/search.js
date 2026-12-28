// Lệnh search: tìm sách theo tên sách hoặc tên tác giả (không phân biệt dấu, hoa thường).
const { readData } = require('./store');
const { normalizeText, availableCopies } = require('./helpers');

function handleSearch(params) {
  const rawKeyword = params.slice(1).join(' ').trim();
  if (!rawKeyword) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const keyword = normalizeText(rawKeyword);
  const books = readData('books');
  const loans = readData('loans');

  const matches = books.filter(
    b => normalizeText(b.name).includes(keyword) || normalizeText(b.author).includes(keyword)
  );

  if (matches.length === 0) {
    return { code: 0, lines: [`Không tìm thấy sách nào khớp "${rawKeyword}"`] };
  }

  const lines = matches.map(b => {
    const remaining = availableCopies(b, loans);
    const status = remaining > 0 ? `còn ${remaining}/${b.copies}` : `hết (0/${b.copies})`;
    return `${b.code} | ${b.name} | ${b.author} | ${status}`;
  });
  return { code: 0, lines };
}

module.exports = { handleSearch };
