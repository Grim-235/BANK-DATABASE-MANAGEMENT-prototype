const fs = require('fs');
const files = ['accounts.ts', 'customers.ts', 'employees.ts', 'loans.ts', 'transactions.ts'];
files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  content = content.replace(/,\s*authorize\([^)]*\)/g, '');
  content = content.replace(/authorize\([^)]*\),\s*/g, '');
  content = content.replace(/authorize\([^)]*\)/g, ''); // fallback
  fs.writeFileSync(f, content);
});
console.log('Removed authorize restrictions');
