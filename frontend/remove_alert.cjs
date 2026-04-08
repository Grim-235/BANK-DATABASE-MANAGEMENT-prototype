const fs = require('fs');

const pages = ['Accounts.tsx', 'Customers.tsx', 'Employees.tsx', 'Loans.tsx', 'Transactions.tsx'];

pages.forEach(file => {
  const path = 'src/pages/' + file;
  if (!fs.existsSync(path)) return;
  let content = fs.readFileSync(path, 'utf8');
  content = content.replace(/alert\([^)]+\);\n\s*/g, '');
  fs.writeFileSync(path, content);
});
console.log("Removed alerts");
