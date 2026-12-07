/* ============ CONSTANTS & VISUAL PROFILES ============ */
const DEFAULT_URL = 'https://djlwvmbudxlrpkjlxcxc.supabase.co';
const DEFAULT_KEY = 'sb_publishable_bRRo8Y_02E-K8QfG9M8Oxg_Ft1oI61y';
const AUTH_DOMAIN = '@f1career.local';

const TEAM_VISUALS = {
  'Red Bull': { bg: '#1e3a8a', accent: '#38bdf8' },
  'Ferrari': { bg: '#dc2626', accent: '#ef4444' },
  'Mercedes': { bg: '#0d9488', accent: '#2dd4bf' },
  'McLaren': { bg: '#ea580c', accent: '#f97316' },
  'Aston Martin': { bg: '#047857', accent: '#10b981' },
  'Alpine': { bg: '#0284c7', accent: '#ec4899' },
  'Williams': { bg: '#1d4ed8', accent: '#3b82f6' },
  'RB': { bg: '#312e81', accent: '#6366f1' },
  'Sauber': { bg: '#16a34a', accent: '#22c55e' },
  'Haas': { bg: '#475569', accent: '#94a3b8' }
};

const MGR_AVATARS = ['🏎️', '🏁', '🏆', '🔥', '⚡', '🦅', '🦁', '🐺', '🎯', '👑', '🧠', '🚀'];
const MGR_COLORS = ['#e10600', '#0284c7', '#059669', '#d97706', '#7c3aed', '#db2777', '#0d9488', '#475569'];
const MGR_NATIONS = ['Indonesia', 'Inggris', 'Italia', 'Jerman', 'Prancis', 'Spanyol', 'Belanda', 'Jepang', 'Australia', 'Brasil'];
const MGR_BGS = [
  { id: 'Mantan Insinyur', d: 'Fokus riset aerodinamika & efisiensi mesin' },
  { id: 'Mantan Pembalap', d: 'Peka terhadap psikologi pembalap & ritme balap' },
  { id: 'Ahli Strategi', d: 'Tajam membaca peluang pit stop & cuaca' },
  { id: 'Direktur Bisnis', d: 'Lihai negosiasi sponsor & kontrol cost cap' }
];
const MGR_STYLES = ['Agresif', 'Terukur', 'Pengembang Muda', 'Pragmatis'];

const BOT_FINANCE = {
  minBuffer: 2500000,
  rndRatio: 0.45,
  salaryBufferRaces: 6
};

const REGEN_FIRST_NAMES = [
  'Lucas', 'Mateo', 'Liam', 'Noah', 'Oliver', 'Leo', 'Gabriel', 'Arthur',
  'Julian', 'enzo', 'Theo', 'Hugo', 'Kimi', 'Ayrton', 'Niki', 'Sebastian',
  'Jenson', 'Mika', 'Felipe', 'Rubens', 'Nico', 'Valtteri', 'Pierre', 'Esteban',
  'Yuki', 'Alex', 'Logan', 'Oscar', 'Jack', 'Dennis', 'Frederik', 'Victor',
  'Zane', 'Isack', 'Andrea', 'Ollie', 'Franco', 'Paul', 'Gabriel', 'Kush'
];

const REGEN_LAST_NAMES = [
  'Silva', 'Rossi', 'Muller', 'Laurent', 'Lindqvist', 'Sato', 'Kowalski', 'Novak',
  'Moreau', 'Bianchi', 'Vasseur', 'Lindblad', 'Bortoleto', 'Antonelli', 'Bearman',
  'Hadjar', 'Marti', 'Aron', 'Maloney', 'Crawford', 'Colapinto', 'Doohan', 'Lawson',
  'Pourchaire', 'Drugovich', 'Vesti', 'Iwasa', 'Hauger', 'Fittipaldi', 'Verschoor'
];
