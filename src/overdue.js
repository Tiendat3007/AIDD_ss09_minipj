// Lệnh overdue: liệt kê các phiếu chưa trả đã quá hạn theo thứ tự hạn sớm trước.
const { readData } = require('./store');
const { today, daysBetween, formatDate } = require('./dates');

function handleOverdue() {
  const loans = readData('loans');
  const currentDate = today();

  const overdueLoans = loans
    .filter(l => l.return_date === null && daysBetween(l.due_date, currentDate) > 0)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (overdueLoans.length === 0) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  const lines = overdueLoans.map(l => {
    const lateDays = daysBetween(l.due_date, currentDate);
    return `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

module.exports = { handleOverdue };
