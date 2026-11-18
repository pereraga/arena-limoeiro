const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const pos = html.indexOf('${i+ Iniciar Jogo) -->');
if (pos === -1) {
  const p2 = html.indexOf('eft lg:text-right');
  console.log('p2:', p2);
  console.log(html.substring(p2 - 200, p2 + 400));
} else {
  console.log('pos:', pos);
  console.log(html.substring(pos - 200, pos + 400));
}
