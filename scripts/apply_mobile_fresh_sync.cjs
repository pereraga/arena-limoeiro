const fs = require('fs');

const adminPath = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/public/admin.html';
let html = fs.readFileSync(adminPath, 'utf8');

// 1. In fetchFast, add cache: 'no-store' and Pragma/Cache-Control headers:
const targetFetch = "const fetchFast = async (url, key) => {\r\n        const ctrl = new AbortController();\r\n        const timer = setTimeout(() => ctrl.abort(), 9000);\r\n        try {\r\n          const res = await fetch(url, {\r\n            headers: { apikey: key, Authorization: 'Bearer ' + key, 'Accept': 'application/json' },\r\n            signal: ctrl.signal\r\n          });\r\n          clearTimeout(timer);\r\n          if (res.ok) return await res.json();\r\n        } catch(e) {\r\n          clearTimeout(timer);\r\n        }\r\n        return null;\r\n      };";

const replFetch = "const fetchFast = async (url, key) => {\r\n        const ctrl = new AbortController();\r\n        const timer = setTimeout(() => ctrl.abort(), 9000);\r\n        try {\r\n          const sep = url.includes('?') ? '&' : '?';\r\n          const freshUrl = url + sep + '_t=' + Date.now();\r\n          const res = await fetch(freshUrl, {\r\n            cache: 'no-store',\r\n            headers: {\r\n              apikey: key,\r\n              Authorization: 'Bearer ' + key,\r\n              'Accept': 'application/json',\r\n              'Cache-Control': 'no-cache, no-store, must-revalidate',\r\n              'Pragma': 'no-cache'\r\n            },\r\n            signal: ctrl.signal\r\n          });\r\n          clearTimeout(timer);\r\n          if (res.ok) return await res.json();\r\n        } catch(e) {\r\n          clearTimeout(timer);\r\n        }\r\n        return null;\r\n      };";

console.log('Includes targetFetch:', html.includes(targetFetch));
if (html.includes(targetFetch)) {
  html = html.replace(targetFetch, replFetch);
  console.log('Updated fetchFast with fresh cache-busting and no-store headers');
}

// 2. Add quick refresh button right next to movementFeedCount in the feed header:
const targetFeedHeader = '<span id="movementFeedCount" class="text-[11px] sm:text-xs text-slate-700 bg-slate-100 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full font-bold self-start sm:self-center shrink-0">\r\n            <span class="animate-pulse">Sincronizando...</span>\r\n          </span>';

const replFeedHeader = '<div class="flex items-center gap-1.5 self-start sm:self-center shrink-0">\r\n            <button onclick="window.pullDataFromCloudDatabases();" title="Sincronizar dados em tempo real" class="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-[11px] font-bold flex items-center gap-1 transition cursor-pointer active:scale-95 shadow-2xs">\r\n              <i data-lucide="refresh-cw" class="w-3 h-3 text-emerald-600"></i>\r\n              <span>Atualizar</span>\r\n            </button>\r\n            <span id="movementFeedCount" class="text-[11px] sm:text-xs text-slate-700 bg-slate-100 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full font-bold">\r\n              <span class="animate-pulse">Sincronizando...</span>\r\n            </span>\r\n          </div>';

console.log('Includes targetFeedHeader:', html.includes(targetFeedHeader));
if (html.includes(targetFeedHeader)) {
  html = html.replace(targetFeedHeader, replFeedHeader);
  console.log('Added quick refresh button to mobile/desktop feed header');
}

fs.writeFileSync(adminPath, html, 'utf8');
