const fs = require('fs');
let code = fs.readFileSync('src/lib/api.ts', 'utf8');
code = code.replace(/const query = new URLSearchParams\(params as any\)\.toString\(\);/g, `const cleanParams = Object.fromEntries(Object.entries(params || {}).filter(([_, v]) => v !== undefined && v !== ''));\n      const query = new URLSearchParams(cleanParams).toString();`);
fs.writeFileSync('src/lib/api.ts', code);
console.log('Fixed api params!');
