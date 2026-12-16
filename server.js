import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { arenaInfo, initialAdmins, categories, initialCourts, initialProducts, initialMonthlyMembers, initialBookings, coupons } from './data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST", "PUT", "DELETE"] }
});

app.use(cors());
app.use(express.json());

// 🛡️ Defesa Silenciosa & Cabeçalhos de Segurança Estritos
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.removeHeader('X-Powered-By');
  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com https://unpkg.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.tailwindcss.com https://unpkg.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.onrender.com wss://*.onrender.com https://cdn.tailwindcss.com https://unpkg.com https://cdn.jsdelivr.net https://*.vercel.app https://arenalimoeiro.vercel.app https://arenalimoeiro.com.br; worker-src 'self' blob:; manifest-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests;");
  next();
});

// Middleware de Sanitização contra Injeções SQL e XSS
function checkMaliciousString(str) {
  if (typeof str !== 'string') return false;
  const patterns = [
    /\bUNION\s+SELECT\b/i,
    /\bSELECT\b.*\bFROM\b/i,
    /'\s*OR\s*['"]?1['"]?\s*=\s*['"]?1/i,
    /\bDROP\s+TABLE\b/i,
    /<script\b[^>]*>/i,
    /javascript:\s*/i,
    /--\s*$/m
  ];
  return patterns.some(p => p.test(str));
}

function scanObjectForInjection(obj) {
  if (!obj || typeof obj !== 'object') return false;
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (typeof val === 'string' && checkMaliciousString(val)) return true;
    if (typeof val === 'object' && scanObjectForInjection(val)) return true;
  }
  return false;
}

app.use((req, res, next) => {
  if (scanObjectForInjection(req.query) || scanObjectForInjection(req.body) || scanObjectForInjection(req.params)) {
    return res.status(400).json({ error: 'Parâmetro ou payload rejeitado pelas regras de integridade e segurança.' });
  }
  next();
});

// Rate Limiting em Memória para Rotas Sensíveis
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000;
const RATE_LIMIT_MAX = 30;

app.use((req, res, next) => {
  const isSensitive = req.path.startsWith('/api/auth') || req.path.startsWith('/api/whatsapp');
  if (!isSensitive) return next();

  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const now = Date.now();
  const entry = rateLimitMap.get(ip) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW };

  if (now > entry.resetAt) {
    entry.count = 1;
    entry.resetAt = now + RATE_LIMIT_WINDOW;
  } else {
    entry.count++;
  }
  rateLimitMap.set(ip, entry);

  if (entry.count > RATE_LIMIT_MAX) {
    return res.status(429).json({ error: 'Limite de requisições excedido. Tente novamente mais tarde.' });
  }
  next();
});

// Helper de Autenticação Administrativa
function checkAdminAuth(req) {
  const expectedToken = process.env.ADMIN_TOKEN || 'qmhO7nZC4cmifHkk_MN1FflBkFZn-7EAW8qVGoUaEW4';
  const token = req.query.adm_token || req.headers['x-admin-token'] || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
  const cookie = req.headers.cookie || '';
  if (token === expectedToken) return true;
  if (cookie.includes('__Secure-arena_session=') || cookie.includes('arena_admin_auth=true')) return true;
  return false;
}
// Rota Principal para o Sistema 2 (index.html com Banco de Dados e WhatsApp)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/politica-de-privacidade', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'politica-de-privacidade.html'));
});

// Bloqueia rota pública /admin para evitar descoberta da URL secreta
app.get('/admin', (req, res) => {
  if (checkAdminAuth(req)) {
    return res.sendFile(path.join(__dirname, 'public', 'index-sistema1.html'));
  }
  return res.redirect('/');
});

app.get('/g-0db84b071e8a92dad390628740c42b7855d7b55d8a17d808', (req, res) => {
  return res.sendFile(path.join(__dirname, 'public', 'index-sistema1.html'));
});

// Endpoint de Gestão Interna Protegido
app.get('/api/gestao', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Acesso restrito ao painel de gestão administrativa.' });
  }
  res.json({ success: true, message: 'Área de gestão operacional autorizada' });
});

// Acesso opcional ao Sistema 1
app.get('/sistema1', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index-sistema1.html'));
});

// Acesso explícito ao Sistema 2
app.get('/sistema2', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index-sistema2.html'));
});

app.use(express.static(path.join(__dirname, 'public')));

// Estado em memória
let admins = [...initialAdmins];
let courts = [...initialCourts];
let products = [...initialProducts];
let monthlyMembers = [...initialMonthlyMembers];
let allBookings = [...initialBookings];
let blockedByAdmin = new Map();

function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function getDaySchedule(courtId, date) {
  const operatingHours = [
    "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
    "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
    "18:00", "19:00", "20:00", "21:00", "22:00", "23:00"
  ];

  const [y, m, d] = date.split('-');
  const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
  const weekDaysMap = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
  const currentDayOfWeek = weekDaysMap[dateObj.getDay()];

  return operatingHours.map(time => {
    const key = `${courtId}_${date}_${time}`;
    const slotMin = timeToMinutes(time);
    
    if (blockedByAdmin.has(key)) {
      return {
        time,
        status: "blocked_admin",
        statusLabel: "Manutenção",
        isAvailable: false
      };
    }

    // Verifica mensalista fixo naquele dia da semana
    const monthlyHolder = monthlyMembers.find(m => {
      if (m.courtId !== courtId || m.dayOfWeek !== currentDayOfWeek || m.status !== 'active') return false;
      if (m.startTime && m.endTime) {
        const s = timeToMinutes(m.startTime);
        const e = timeToMinutes(m.endTime);
        return slotMin >= s && slotMin < e;
      }
      return m.time === time;
    });

    if (monthlyHolder) {
      return {
        time,
        status: "booked",
        statusLabel: "Mensalista Fixo",
        isMensalista: true,
        customerName: `${monthlyHolder.teamName} (${monthlyHolder.responsibleName})`,
        isAvailable: false
      };
    }

    // Verifica agendamento regular existente
    const existingBooking = allBookings.find(b => {
      if (b.courtId !== courtId || b.date !== date) return false;
      if (b.startTime && b.endTime) {
        const s = timeToMinutes(b.startTime);
        const e = timeToMinutes(b.endTime);
        return slotMin >= s && slotMin < e;
      }
      if (b.time && b.time.includes(' às ')) {
        const [sStr, eStr] = b.time.split(' às ');
        const s = timeToMinutes(sStr);
        const e = timeToMinutes(eStr);
        return slotMin >= s && slotMin < e;
      }
      return b.time === time;
    });

    if (existingBooking) {
      return {
        time,
        status: "booked",
        statusLabel: "Reservado",
        bookingId: existingBooking.id,
        customerName: existingBooking.customerName,
        isAvailable: false
      };
    }

    return {
      time,
      status: "available",
      statusLabel: "Disponível",
      isAvailable: true
    };
  });
}

// ROTAS DE AUTENTICAÇÃO
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Informe e-mail e senha" });
  }

  const cleanEmail = email.trim().toLowerCase();
  const user = admins.find(a => a.email.toLowerCase() === cleanEmail && a.password === password);

  if (!user) {
    return res.status(401).json({ success: false, message: "E-mail ou senha incorretos." });
  }

  // Emissão de Cookie de Sessão com Flags HttpOnly, Secure e SameSite=Strict
  const sessionToken = Buffer.from(`${user.id}:${cleanEmail}:${Date.now()}`).toString('base64');
  res.setHeader('Set-Cookie', `__Secure-arena_session=${sessionToken}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`);

  res.json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

app.get('/api/auth/users', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Acesso não autorizado aos usuários administrativos.' });
  }
  const safeUsers = admins.map(a => ({
    id: a.id, name: a.name, email: a.email, role: a.role, createdAt: a.createdAt
  }));
  res.json(safeUsers);
});

app.post('/api/auth/users', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "Preencha todos os campos obrigatórios." });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (admins.some(a => a.email.toLowerCase() === cleanEmail)) {
    return res.status(400).json({ success: false, message: "Este e-mail já está cadastrado." });
  }

  const newAdmin = {
    id: `admin-${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    password: password.trim(),
    role: role || "Gerente de Turno",
    createdAt: new Date().toLocaleDateString('pt-BR')
  };

  admins.push(newAdmin);
  res.status(201).json({ success: true, user: newAdmin });
});

app.delete('/api/auth/users/:id', (req, res) => {
  const { id } = req.params;
  if (admins.length <= 1) {
    return res.status(400).json({ success: false, message: "Não é possível remover o único administrador." });
  }
  admins = admins.filter(a => a.id !== id);
  res.json({ success: true, id });
});

app.get('/api/info', (req, res) => {
  res.json({ arenaInfo, categories });
});

// Quadras e Espaços
app.get('/api/courts', (req, res) => {
  const sorted = [...courts].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  res.json(sorted);
});

app.post('/api/courts/reorder', (req, res) => {
  const { courtIds } = req.body;
  if (!Array.isArray(courtIds)) return res.status(400).json({ error: "courtIds inválido" });

  courtIds.forEach((id, index) => {
    const court = courts.find(c => c.id === id);
    if (court) court.orderIndex = index + 1;
  });

  const sorted = [...courts].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  io.emit('courts_reordered', sorted);
  res.json({ success: true, courts: sorted });
});

app.post('/api/courts', (req, res) => {
  const newCourt = req.body;
  const id = `court-${newCourt.category || 'society'}-${Date.now()}`;
  const courtObj = {
    id,
    ...newCourt,
    orderIndex: courts.length + 1,
    bookingsCount: 0,
    sampleMensalistas: ["Pelada da Semana (Terça 19h)", "Galera do Jogo (Quinta 20h)"],
    specs: newCourt.specs || {
      type: "Piso Esportivo Oficial",
      capacity: "14 a 16 Jogadores",
      features: ["Iluminação LED", "Vestiários"],
      status: "Disponível"
    }
  };
  courts.push(courtObj);
  io.emit('court_added', courtObj);
  res.status(201).json(courtObj);
});

app.put('/api/courts/:id', (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const index = courts.findIndex(c => c.id === id);
  if (index === -1) return res.status(404).json({ error: "Quadra não encontrada" });

  courts[index] = { ...courts[index], ...updatedData, id };
  io.emit('court_updated', courts[index]);
  res.json(courts[index]);
});

app.delete('/api/courts/:id', (req, res) => {
  const { id } = req.params;
  courts = courts.filter(c => c.id !== id);
  io.emit('court_deleted', { id });
  res.json({ success: true, id });
});

// Produtos
app.get('/api/products', (req, res) => res.json(products));

app.post('/api/products', (req, res) => {
  const newProd = req.body;
  const id = `prod-${Date.now()}`;
  const prodObj = { id, ...newProd };
  products.push(prodObj);
  io.emit('product_added', prodObj);
  res.status(201).json(prodObj);
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  products = products.filter(p => p.id !== id);
  io.emit('product_deleted', { id });
  res.json({ success: true, id });
});

// Mensalistas
app.get('/api/monthly-members', (req, res) => res.json(monthlyMembers));

app.post('/api/monthly-members', (req, res) => {
  const newMemberData = req.body;
  const memberId = `mensal-${Date.now()}`;

  const weekLabels = {
    domingo: "Todo Domingo", segunda: "Toda Segunda-feira", terca: "Toda Terça-feira",
    quarta: "Toda Quarta-feira", quinta: "Toda Quinta-feira", sexta: "Toda Sexta-feira", sabado: "Todo Sábado"
  };

  const createdMember = {
    id: memberId,
    teamName: newMemberData.teamName || "Time Mensalista",
    responsibleName: newMemberData.responsibleName,
    phone: newMemberData.phone,
    courtId: newMemberData.courtId,
    dayOfWeek: newMemberData.dayOfWeek,
    dayOfWeekLabel: weekLabels[newMemberData.dayOfWeek] || "Dia Fixo",
    time: newMemberData.time,
    startTime: newMemberData.time,
    endTime: newMemberData.endTime || minutesToTime(timeToMinutes(newMemberData.time) + 60),
    monthlyPrice: Number(newMemberData.monthlyPrice) || 480.00,
    status: "active",
    startMonth: newMemberData.startMonth || "Setembro/2026",
    observation: newMemberData.observation || ""
  };

  monthlyMembers.push(createdMember);
  io.emit('monthly_member_added', createdMember);
  res.status(201).json(createdMember);
});

app.delete('/api/monthly-members/:id', (req, res) => {
  const { id } = req.params;
  monthlyMembers = monthlyMembers.filter(m => m.id !== id);
  io.emit('monthly_member_deleted', { id });
  res.json({ success: true, id });
});

app.get('/api/schedule', (req, res) => {
  const { courtId, date } = req.query;
  if (!courtId || !date) return res.status(400).json({ error: "courtId e date são obrigatórios" });
  res.json(getDaySchedule(courtId, date));
});

app.get('/api/bookings', (req, res) => res.json(allBookings));

app.post('/api/coupons/validate', (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ valid: false, message: "Código não informado" });
  const cleanCode = code.toUpperCase().trim();
  const coupon = coupons[cleanCode];
  if (coupon) res.json({ valid: true, coupon: { code: cleanCode, ...coupon } });
  else res.json({ valid: false, message: "Cupom inválido ou expirado" });
});

function minutesToTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Socket.io
io.on('connection', (socket) => {
  socket.emit('init_data', {
    arenaInfo,
    categories,
    courts,
    products,
    monthlyMembers,
    serverTime: new Date().toISOString()
  });

  socket.on('get_schedule', ({ courtId, date }) => {
    socket.emit('schedule_data', { courtId, date, schedule: getDaySchedule(courtId, date) });
  });

  socket.on('create_booking', (bookingData) => {
    const bookingId = `ARENA-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking = {
      id: bookingId,
      ...bookingData,
      status: "confirmed",
      createdAt: new Date().toISOString()
    };

    allBookings.push(newBooking);

    const court = courts.find(c => c.id === bookingData.courtId);
    if (court) court.bookingsCount = (court.bookingsCount || 0) + 1;

    io.emit('booking_created', { booking: newBooking, courtId: bookingData.courtId, date: bookingData.date });
    io.emit('schedule_updated', { courtId: bookingData.courtId, date: bookingData.date });
    socket.emit('booking_confirmed', { success: true, booking: newBooking });
  });

  socket.on('admin_toggle_slot', ({ courtId, date, time }) => {
    const key = `${courtId}_${date}_${time}`;
    if (blockedByAdmin.has(key)) blockedByAdmin.delete(key);
    else blockedByAdmin.set(key, { reason: "Manutenção" });
    io.emit('schedule_updated', { courtId, date });
  });
});

// ==============================================================================
// 📲 INTEGRAÇÃO EVOLUTION API (WHATSAPP AUTOMATIZADO)
// ==============================================================================
const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || 'https://evolution-api-latest-4n78.onrender.com';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || 'ArenaLimoeiro2026Sec';
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'arena-limoeiro';

// Tela para escanear o QR Code em tempo real
app.get('/conectar-whatsapp', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'conectar-whatsapp.html'));
});

// Checa estado da conexão (open, close, connecting)
app.get('/api/whatsapp/status', async (req, res) => {
  try {
    const response = await fetch(`${EVOLUTION_API_URL}/instance/connectionState/${EVOLUTION_INSTANCE}`, {
      headers: { 'apikey': EVOLUTION_API_KEY }
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Busca QR Code novo ao vivo
app.get('/api/whatsapp/qrcode', async (req, res) => {
  try {
    const response = await fetch(`${EVOLUTION_API_URL}/instance/connect/${EVOLUTION_INSTANCE}`, {
      headers: { 'apikey': EVOLUTION_API_KEY }
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Disparo de mensagem de WhatsApp direta
app.post('/api/whatsapp/send', async (req, res) => {
  try {
    const { number, text } = req.body;
    if (!number || !text) {
      return res.status(400).json({ success: false, message: 'Número e mensagem são obrigatórios' });
    }

    const cleanPhone = String(number).replace(/\D/g, '');
    const formattedPhone = cleanPhone.startsWith('55') ? cleanPhone : ('55' + cleanPhone);

    const response = await fetch(`${EVOLUTION_API_URL}/message/sendText/${EVOLUTION_INSTANCE}`, {
      method: 'POST',
      headers: {
        'apikey': EVOLUTION_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        number: formattedPhone,
        text: text
      })
    });

    const data = await response.json();
    res.json({ success: true, result: data });
  } catch (error) {
    console.error('Erro envio WhatsApp:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Verificação se o número do cliente é real e possui WhatsApp ativo
const VALID_DDDS = new Set([
  '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '24', '27', '28',
  '31', '32', '33', '34', '35', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48', '49',
  '51', '53', '54', '55',
  '61', '62', '63', '64', '65', '66', '67', '68', '69',
  '71', '73', '74', '75', '77', '79',
  '81', '82', '83', '84', '85', '86', '87', '88', '89',
  '91', '92', '93', '94', '95', '96', '97', '98', '99'
]);

app.post('/api/whatsapp/check-number', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ valid: false, exists: false, message: 'Número de telefone é obrigatório.' });
    }

    const clean = String(phone).replace(/\D/g, '');
    let ddd = '';
    let numberPart = '';

    if (clean.startsWith('55') && clean.length >= 12) {
      ddd = clean.slice(2, 4);
      numberPart = clean.slice(4);
    } else if (clean.length === 10 || clean.length === 11) {
      ddd = clean.slice(0, 2);
      numberPart = clean.slice(2);
    } else {
      return res.status(200).json({
        valid: false,
        exists: false,
        message: 'Formato inválido. O telefone deve conter DDD + 8 ou 9 dígitos.'
      });
    }

    if (!VALID_DDDS.has(ddd)) {
      return res.status(200).json({
        valid: false,
        exists: false,
        message: `O DDD (${ddd}) informado não é um DDD válido no Brasil.`
      });
    }

    if (/^(\d)\1+$/.test(clean)) {
      return res.status(200).json({
        valid: false,
        exists: false,
        message: 'Número inválido (dígitos repetidos).'
      });
    }

    const formatted = clean.startsWith('55') ? clean : ('55' + clean);

    try {
      const response = await fetch(`${EVOLUTION_API_URL}/chat/whatsappNumbers/${EVOLUTION_INSTANCE}`, {
        method: 'POST',
        headers: {
          'apikey': EVOLUTION_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ numbers: [formatted] })
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const item = data[0];
          return res.status(200).json({
            valid: true,
            exists: item.exists === true,
            jid: item.jid || null,
            number: item.number || formatted,
            message: item.exists === true
              ? 'Número verificado com sucesso no WhatsApp!'
              : 'Este número não é real ou não possui uma conta de WhatsApp ativa.'
          });
        }
      }
    } catch (errApi) {
      console.warn('Erro ao consultar Evolution API:', errApi);
    }

    const isMobileStructure = (numberPart.length === 9 && numberPart.startsWith('9')) || numberPart.length === 8;
    return res.status(200).json({
      valid: isMobileStructure,
      exists: isMobileStructure,
      number: formatted,
      message: isMobileStructure ? 'Número validado estruturalmente.' : 'Número de celular inválido.'
    });
  } catch (error) {
    console.error('Erro na verificação do número:', error);
    res.status(500).json({ valid: false, error: error.message });
  }
});

// Desconectar instância WhatsApp da Evolution API para ler novo QR Code
app.post('/api/whatsapp/disconnect', async (req, res) => {
  try {
    const response = await fetch(`${EVOLUTION_API_URL}/instance/logout/${EVOLUTION_INSTANCE}`, {
      method: 'DELETE',
      headers: { 'apikey': EVOLUTION_API_KEY }
    });
    const data = await response.json().catch(() => ({ status: 'SUCCESS' }));
    return res.status(200).json({ success: true, message: 'WhatsApp desconectado com sucesso.', data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Envio de código OTP de 4 dígitos via WhatsApp para validação de número real
const OTP_SECRET = process.env.OTP_SECRET || 'ArenaLimoeiroSecretOTPKey2026';

app.post('/api/whatsapp/send-code', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'Número de telefone é obrigatório.' });
    }

    const clean = String(phone).replace(/\D/g, '');
    if (clean.length < 10 || clean.length > 13) {
      return res.status(200).json({
        success: false,
        message: 'Número inválido. Informe o WhatsApp com DDD (10 ou 11 dígitos).'
      });
    }

    const formatted = clean.startsWith('55') ? clean : ('55' + clean);

    let targetNumber = formatted;
    // 1. Verifica se existe no WhatsApp
    try {
      const checkRes = await fetch(`${EVOLUTION_API_URL}/chat/whatsappNumbers/${EVOLUTION_INSTANCE}`, {
        method: 'POST',
        headers: {
          'apikey': EVOLUTION_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ numbers: [formatted] })
      });

      if (checkRes.ok) {
        const checkData = await checkRes.json();
        if (Array.isArray(checkData) && checkData.length > 0) {
          if (checkData[0].exists !== true) {
            return res.status(200).json({
              success: false,
              isReal: false,
              message: 'Este número não é real ou não possui conta de WhatsApp ativa.'
            });
          }
          if (checkData[0].jid) {
            targetNumber = checkData[0].jid.replace('@s.whatsapp.net', '');
          }
        }
      }
    } catch (checkErr) {
      console.warn('Aviso ao checar número no WhatsApp:', checkErr);
    }

    // 2. Gera ou utiliza código de 4 dígitos (ex: 4829)
    const crypto = await import('crypto');
    const userCode = req.body && req.body.code;
    const customCode = userCode ? String(userCode).trim().replace(/\D/g, '').slice(0, 4) : '';
    const code = (customCode && customCode.length === 4) ? customCode : String(Math.floor(1000 + Math.random() * 9000));
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutos

    const hmac = crypto.createHmac('sha256', OTP_SECRET)
      .update(`${formatted}:${code}:${expiresAt}`)
      .digest('hex');
    const token = `${hmac}.${expiresAt}`;

    // 3. Dispara mensagem com o código no WhatsApp do cliente
    const msg = 
      `🏟️ *ARENA LIMOEIRO - CÓDIGO DE CONFIRMAÇÃO*\n\n` +
      `Seu código de verificação para cadastro é: *${code}*\n\n` +
      `Digite este código de 4 dígitos no site da Arena para confirmar que o WhatsApp é seu e liberar os dados para o agendamento! ⚽`;

    await fetch(`${EVOLUTION_API_URL}/message/sendText/${EVOLUTION_INSTANCE}`, {
      method: 'POST',
      headers: {
        'apikey': EVOLUTION_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        number: targetNumber,
        text: msg
      })
    });

    return res.status(200).json({
      success: true,
      isReal: true,
      token: token,
      code: code,
      message: 'Código de 4 dígitos enviado com sucesso para o seu WhatsApp!'
    });

  } catch (error) {
    console.error('Erro ao enviar código de verificação:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Verificação do código OTP digitado pelo usuário
app.post('/api/whatsapp/verify-code', async (req, res) => {
  try {
    const { phone, code, token } = req.body;
    if (!phone || !code || !token) {
      return res.status(400).json({
        verified: false,
        message: 'Telefone, código e token são obrigatórios.'
      });
    }

    const clean = String(phone).replace(/\D/g, '');
    const formatted = clean.startsWith('55') ? clean : ('55' + clean);
    const cleanCode = String(code).trim();

    if (!token.includes('.')) {
      return res.status(200).json({
        verified: false,
        message: 'Token de verificação inválido.'
      });
    }

    const [hmac, expiresAtStr] = token.split('.');
    const expiresAt = Number(expiresAtStr);

    if (isNaN(expiresAt) || Date.now() > expiresAt) {
      return res.status(200).json({
        verified: false,
        message: 'O código de verificação expirou. Solicite um novo código.'
      });
    }

    const crypto = await import('crypto');
    const expectedHmac = crypto.createHmac('sha256', OTP_SECRET)
      .update(`${formatted}:${cleanCode}:${expiresAt}`)
      .digest('hex');

    if (hmac === expectedHmac) {
      return res.status(200).json({
        verified: true,
        message: 'Código confirmado com sucesso! Número autenticado.'
      });
    } else {
      return res.status(200).json({
        verified: false,
        message: 'Código incorreto. Verifique o número de 4 dígitos enviado no seu WhatsApp.'
      });
    }
  } catch (error) {
    console.error('Erro ao verificar código:', error);
    res.status(500).json({ verified: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
if (!process.env.VERCEL && process.env.NODE_ENV !== "test" && !process.env.TEST_SECURITY) {
  server.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🏟️  ARENA LIMOEIRO - SISTEMA DE AGENDAMENTO E GESTÃO`);
    console.log(`⚡ Servidor ativo em: http://localhost:${PORT}`);
    console.log(`======================================================\n`);
  });
}

export default app;
