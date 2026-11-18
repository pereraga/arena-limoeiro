const fs = require('fs');
const filePath = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/public/admin.html';
let html = fs.readFileSync(filePath, 'utf8');

// 1. Define cloudDbs globalmente no boot
const targetBoot = `    window.ARENA_CLOUD_DBS = {
      db1Url: 'https://brmclyukjfijommbxhks.supabase.co',
      db1Key: 'sb_publishable__bNeBgn98phx-HCEAF1WLA_2L6XD-F7',
      db2Url: 'https://aukrcnhuyultkjqsgvea.supabase.co',
      db2Key: 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi',
      syncEndpoint: '/api/sync'
    };`;

const replacementBoot = `    window.ARENA_CLOUD_DBS = {
      db1Url: 'https://brmclyukjfijommbxhks.supabase.co',
      db1Key: 'sb_publishable__bNeBgn98phx-HCEAF1WLA_2L6XD-F7',
      db2Url: 'https://aukrcnhuyultkjqsgvea.supabase.co',
      db2Key: 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi',
      syncEndpoint: '/api/sync'
    };
    window.cloudDbs = window.ARENA_CLOUD_DBS;
    var cloudDbs = window.ARENA_CLOUD_DBS;`;

if (html.includes(targetBoot)) {
  html = html.replace(targetBoot, replacementBoot);
  console.log('1. cloudDbs definido globalmente no boot');
} else {
  console.log('1. targetBoot não encontrado exato, verificando...');
}

// 2. Garante cloudDbs no início de purgeExpiredCloudBookings
const targetPurge = 'window.purgeExpiredCloudBookings = async function() {\r\n    try {';
const targetPurgeLF = 'window.purgeExpiredCloudBookings = async function() {\n    try {';
const replPurge = 'window.purgeExpiredCloudBookings = async function() {\r\n    const cloudDbs = window.ARENA_CLOUD_DBS || window.cloudDbs;\r\n    try {';

if (html.includes(targetPurge)) {
  html = html.replace(targetPurge, replPurge);
  console.log('2. cloudDbs injetado em purgeExpiredCloudBookings (CRLF)');
} else if (html.includes(targetPurgeLF)) {
  html = html.replace(targetPurgeLF, replPurge.replace(/\r\n/g, '\n'));
  console.log('2. cloudDbs injetado em purgeExpiredCloudBookings (LF)');
}

// 3. Garante cloudDbs no início de pullDataFromCloudDatabases
const targetPull = 'window.pullDataFromCloudDatabases = async function() {\r\n    // Evita sobreposição';
const targetPullLF = 'window.pullDataFromCloudDatabases = async function() {\n    // Evita sobreposição';
const replPull = 'window.pullDataFromCloudDatabases = async function() {\r\n    const cloudDbs = window.ARENA_CLOUD_DBS || window.cloudDbs;\r\n    // Evita sobreposição';

if (html.includes(targetPull)) {
  html = html.replace(targetPull, replPull);
  console.log('3. cloudDbs injetado em pullDataFromCloudDatabases (CRLF)');
} else if (html.includes(targetPullLF)) {
  html = html.replace(targetPullLF, replPull.replace(/\r\n/g, '\n'));
  console.log('3. cloudDbs injetado em pullDataFromCloudDatabases (LF)');
}

// 4. Garante que o botão de Atualizar zere debounce e force pull
const targetBtnAtualizar = 'onclick="window.pullDataFromCloudDatabases && window.pullDataFromCloudDatabases()"';
if (html.includes(targetBtnAtualizar)) {
  const replBtnAtualizar = 'onclick="window.__lastBookingsSig=null;window.__lastPullSuccessTs=0;window.__pullInProgress=false;if(typeof window.pullDataFromCloudDatabases===\'function\'){window.pullDataFromCloudDatabases();if(typeof arenaToast===\'function\')arenaToast(\'Atualizando dados em tempo real...\');}"';
  html = html.replace(targetBtnAtualizar, replBtnAtualizar);
  console.log('4. Botão Atualizar configurado para forçar atualização total');
}

fs.writeFileSync(filePath, html, 'utf8');
console.log('Arquivo salvo com sucesso!');
