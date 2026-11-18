const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const scriptRegex = /<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi;
let match;
let count = 0;
while ((match = scriptRegex.exec(html)) !== null) {
  count++;
  if (count === 9) {
    const code = match[1];
    const scriptStartOffset = match.index;
    
    // Let's pinpoint where the syntax error is
    const lines = code.split('\n');
    console.log('Script tag 9 has', lines.length, 'lines. Finding error...');
    
    // Binary search or line-by-line check
    // Since it's a template literal error, let's look around renderMatchCardHtml
    const pos = code.indexOf('renderMatchCardHtml');
    console.log('renderMatchCardHtml pos in script 9:', pos);
    
    // Let's inspect code from pos to pos + 6000
    const funcEnd = code.indexOf('function renderMovementMatches', pos);
    console.log('funcEnd:', funcEnd);
    const funcCode = code.substring(pos, funcEnd !== -1 ? funcEnd : pos + 12000);
    
    try {
      new Function('return (' + funcCode + ')');
      console.log('renderMatchCardHtml itself is OK');
    } catch(err) {
      console.error('Syntax error IN renderMatchCardHtml:', err.message);
      
      // Let's test chunks
      for (let i = 100; i < funcCode.length; i += 200) {
        try {
          new Function('`' + funcCode.substring(funcCode.indexOf('return `') + 8, i) + '`');
        } catch(e) {
          // Check if it's unterminated template
          if (e.message.includes('Missing }')) {
            console.log('Error triggered at char', i);
            console.log(funcCode.substring(i - 200, i + 200));
            break;
          }
        }
      }
    }
  }
}
