const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
let adminHtml = fs.readFileSync(adminPath, 'utf8');

// 1. In public/admin.html: add syncBookingToCloud in finishGame (first occurrence)
const targetFinish1 = `  window.finishGame = function(id) {
    const g = getGame(id);
    if (!g) return;
    g.status = 'finished';
    g.finishedAt = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    addMatchLog(g, 'Jogo encerrado', 'Partida encerrada às ' + g.finishedAt);
    saveAdminGameState();
    arenaToast('Partida finalizada com sucesso.');
  };`;

const replacementFinish1 = `  window.finishGame = function(id) {
    const g = getGame(id);
    if (!g) return;
    g.status = 'finished';
    g.finishedAt = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    addMatchLog(g, 'Jogo encerrado', 'Partida encerrada às ' + g.finishedAt);
    saveAdminGameState();
    if (typeof window.syncBookingToCloud === 'function') {
      window.syncBookingToCloud(g, 'upsert');
    }
    arenaToast('Partida finalizada com sucesso.');
  };`;

const targetFinish1CRLF = targetFinish1.replace(/\n/g, '\r\n');
if (adminHtml.includes(targetFinish1CRLF)) {
  adminHtml = adminHtml.replace(targetFinish1CRLF, replacementFinish1.replace(/\n/g, '\r\n'));
  console.log('Updated finishGame 1 (CRLF) in admin.html');
} else if (adminHtml.includes(targetFinish1)) {
  adminHtml = adminHtml.replace(targetFinish1, replacementFinish1);
  console.log('Updated finishGame 1 (LF) in admin.html');
} else {
  console.log('targetFinish1 not found via exact string, checking pos...');
}

// 2. In public/admin.html: add syncBookingToCloud in finishGame (second occurrence)
const targetFinish2 = `  window.finishGame = function(id) {
    const g = getGame(id);
    if (!g) return;

    const now = new Date();
    const timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    g.status = 'finished';
    g.attendance = 'Finalizada';
    g.finishedAt = timeStr;
    addMatchLog(g, 'Partida encerrada', 'Jogo finalizado às ' + timeStr);
    saveAdminGameState();
    renderMovementMatches();
    renderCadastrosBookingsList();
    arenaToast('Partida finalizada com sucesso!');
  };`;

const replacementFinish2 = `  window.finishGame = function(id) {
    const g = getGame(id);
    if (!g) return;

    const now = new Date();
    const timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    g.status = 'finished';
    g.attendance = 'Finalizada';
    g.finishedAt = timeStr;
    addMatchLog(g, 'Partida encerrada', 'Jogo finalizado às ' + timeStr);
    saveAdminGameState();
    if (typeof window.syncBookingToCloud === 'function') {
      window.syncBookingToCloud(g, 'upsert');
    }
    renderMovementMatches();
    renderCadastrosBookingsList();
    arenaToast('Partida finalizada com sucesso!');
  };`;

const targetFinish2CRLF = targetFinish2.replace(/\n/g, '\r\n');
if (adminHtml.includes(targetFinish2CRLF)) {
  adminHtml = adminHtml.replace(targetFinish2CRLF, replacementFinish2.replace(/\n/g, '\r\n'));
  console.log('Updated finishGame 2 (CRLF) in admin.html');
} else if (adminHtml.includes(targetFinish2)) {
  adminHtml = adminHtml.replace(targetFinish2, replacementFinish2);
  console.log('Updated finishGame 2 (LF) in admin.html');
}

fs.writeFileSync(adminPath, adminHtml, 'utf8');
console.log('Saved admin.html successfully');
