/* ============ GLOBAL APPLICATION STATE ============ */
let sb = null;
let currentSeason = null;
let allTeams = [];
let allDrivers = [];
let allRaces = [];
let allSeasons = [];
let allTransfers = [];
let allNews = [];
let allFinance = [];
let allOffers = [];
let myTeamId = null;

// Session Tap-to-Order State
let currentSessionRace = null;
let currentSessionType = null;
let sessionOrder = [];
let expandedRowIdx = -1;

// Filter & Navigation State
let marketFilter = 'all';
let inboxFilter = 'all';
let inboxItemsCache = [];
let activeSubpanelId = null;

// Auth, Career & Onboarding State
let currentUser = null;
let managerProfile = null;
let careerSaveActive = false;
let obDraft = {
  teamId: null, years: 2, avatar: '🏎️', color: '#e10600',
  nation: 'Indonesia', age: 30, bg: 'Mantan Insinyur', style: 'Agresif', motto: ''
};
