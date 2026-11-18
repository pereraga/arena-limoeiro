const fs = require('fs');

const adminPath = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/public/admin.html';
let html = fs.readFileSync(adminPath, 'utf8');

const target1 = "function getLoadedBookings() {\r\n    // Não carrega nada do localStorage local para evitar fantasmas ou dados dessincronizados\r\n    return [];\r\n  }";
const repl1 = "function getLoadedBookings() {\r\n    try {\r\n      const cached = localStorage.getItem('arena_cached_cloud_bookings_v1');\r\n      if (cached) {\r\n        const parsed = JSON.parse(cached);\r\n        if (Array.isArray(parsed) && parsed.length > 0) return parsed;\r\n      }\r\n    } catch(e) {}\r\n    return [];\r\n  }";

console.log('Found target1:', html.includes(target1));
if (html.includes(target1)) {
  html = html.replace(target1, repl1);
}

fs.writeFileSync(adminPath, html, 'utf8');
console.log('Saved admin.html with updated getLoadedBookings');
