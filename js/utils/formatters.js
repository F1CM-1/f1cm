/* ============ FORMATTERS & STRING HELPERS ============ */
function fmtMoney(n) {
  const num = Number(n || 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(0)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function obEsc(str) {
  return esc(str);
}

function getTeamVisual(teamName) {
  if (!teamName) return { bg: '#e10600', accent: '#e10600' };
  const key = Object.keys(TEAM_VISUALS).find(k => teamName.toLowerCase().includes(k.toLowerCase()));
  if (key) return TEAM_VISUALS[key];
  let hash = 0;
  for (let i = 0; i < teamName.length; i++) hash = teamName.charCodeAt(i) + ((hash << 5) - hash);
  const hue = Math.abs(hash) % 360;
  return { bg: `hsl(${hue}, 68%, 38%)`, accent: `hsl(${hue}, 76%, 52%)` };
}

function contrastFg(hex) {
  if (!hex || !hex.startsWith('#') || hex.length < 7) return '#ffffff';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#0b0d12' : '#ffffff';
}

function getDriverCode(name) {
  if (!name) return 'DRV';
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1] || name;
  return last.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase().padEnd(3, 'X');
}

function getTeamShortCode(name) {
  if (!name) return 'F1';
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words.map(w => w[0]).join('').slice(0, 3).toUpperCase();
}

function generateRegenName(existingNames = []) {
  const used = new Set(existingNames.map(n => String(n).toLowerCase()));
  for (let attempt = 0; attempt < 40; attempt++) {
    const fn = REGEN_FIRST_NAMES[Math.floor(Math.random() * REGEN_FIRST_NAMES.length)];
    const ln = REGEN_LAST_NAMES[Math.floor(Math.random() * REGEN_LAST_NAMES.length)];
    const full = `${fn} ${ln}`;
    if (!used.has(full.toLowerCase())) return full;
  }
  return `Alexei Vance-${Math.floor(10 + Math.random() * 89)}`;
}

function getNormalizedAuthDomain() {
  const raw = typeof AUTH_DOMAIN === 'string' && AUTH_DOMAIN.trim()
    ? AUTH_DOMAIN.trim()
    : 'f1career.app';
  return raw.startsWith('@') ? raw.slice(1) : raw;
}

function userToEmail(username) {
  const raw = String(username || '').trim().toLowerCase();
  if (!raw) return '';
  if (raw.includes('@')) return raw;
  const clean = raw.replace(/[^a-z0-9._-]/g, '');
  if (!clean) return '';
  return `${clean}@${getNormalizedAuthDomain()}`;
}

function emailToUser(email) {
  if (!email) return '';
  const str = String(email).trim();
  const suffix = `@${getNormalizedAuthDomain()}`;
  if (str.toLowerCase().endsWith(suffix.toLowerCase())) {
    return str.slice(0, -suffix.length);
  }
  return str.split('@')[0];
}
