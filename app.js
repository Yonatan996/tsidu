// app.js - Tsidu Store Inventory Management (Glass Minimal UI, Field Automation & Google Sheets Storage)

// ==================== STATE MANAGEMENT ====================
let state = {
  users: [],       // { username, password, role, storeId }
  stores: [],      // { id, name }
  storeData: {}    // keyed by storeId -> { products, drivers, trips, payments }
};

let currentUser = null;
let currentStoreId = null;

// Extracted Unilever Products Catalog (Burrayu & Jimma default inventory)
const UNILEVER_CATALOG = [
  { name: "OMO FAST ACTION POWDER 40G GAIA", sku: "OMO-40G-GAIA", price: 25.5, stock: 100, minStock: 10 },
  { name: "OMO FAST ACTION POWDER 70G GAIA", sku: "OMO-70G-GAIA", price: 17.99, stock: 100, minStock: 10 },
  { name: "OMO FAST ACTION POWDER 160G GAIA", sku: "OMO-160G-GAIA", price: 42.48, stock: 100, minStock: 10 },
  { name: "OMO FAST ACTION POWDER 100G GAIA (72 pcs)", sku: "OMO-100G-72", price: 47.93, stock: 100, minStock: 10 },
  { name: "OMO FAST ACTION POWDER 100G GAIA (48 pcs)", sku: "OMO-100G-48", price: 40.47, stock: 100, minStock: 10 },
  { name: "OMO FAST ACTION POWDER 500G cheetah", sku: "OMO-500G-CH", price: 203.57, stock: 100, minStock: 10 },
  { name: "OMO FAST ACTION POWDER 1KG cheetah", sku: "OMO-1KG-CH", price: 387.61, stock: 100, minStock: 10 },
  { name: "OMO FAST ACTION POWDER 3KG GAIA", sku: "OMO-3KG-GAIA", price: 1217.38, stock: 100, minStock: 10 },
  { name: "LIFEBUOY SOAP TOTAL 70G", sku: "LB-TOT-70G", price: 52, stock: 100, minStock: 10 },
  { name: "LIFEBUOY Lemon Fresh 70G", sku: "LB-LEM-70G", price: 52, stock: 100, minStock: 10 },
  { name: "LIFEBUOY SOAP TOTAL 150G", sku: "LB-TOT-150G", price: 107.33, stock: 100, minStock: 10 },
  { name: "LIFEBUOY Lemon Fresh 150G", sku: "LB-LEM-150G", price: 107.33, stock: 100, minStock: 10 },
  { name: "LIFEBUOY SOAP TOTAL 20G", sku: "LB-TOT-20G", price: 16.66, stock: 100, minStock: 10 },
  { name: "LIFEBUOY SOAP LEMON 20G", sku: "LB-LEM-20G", price: 16.66, stock: 100, minStock: 10 },
  { name: "LUX SOAP BAR NATURAL GLOW 12X6X70G", sku: "LUX-NAT-70G", price: 59.09, stock: 100, minStock: 10 },
  { name: "LUX SOAP BAR SOFT GLOW 12X6X70G", sku: "LUX-SFT-70G", price: 59.09, stock: 100, minStock: 10 },
  { name: "LUX SA SOAP SOFT CARESS 150G", sku: "LUX-CAR-150G", price: 112.61, stock: 100, minStock: 10 },
  { name: "LUX SA SOAP SOFT TOUCH 150G", sku: "LUX-TCH-150G", price: 112.61, stock: 100, minStock: 10 },
  { name: "SIGNAL TP CAVITY FIGHTER 12X12X30G", sku: "SIG-CF-30G", price: 43, stock: 100, minStock: 10 },
  { name: "SIGNAL CAVITY FIGHTER 39ML/60G", sku: "SIG-CF-60G", price: 69.41, stock: 100, minStock: 10 },
  { name: "SIGNAL TP CAVITY FIGHTER 4X12X140G", sku: "SIG-CF-140G", price: 120, stock: 100, minStock: 10 },
  { name: "KNORR ALL IN ONE CUBES IN BOX (1440 pcs)", sku: "KNR-AIO-1440", price: 4.26, stock: 100, minStock: 10 },
  { name: "KNORR ALL IN ONE CUBES IN BOX (240 pcs)", sku: "KNR-AIO-240", price: 4.5, stock: 100, minStock: 10 },
  { name: "KNORR CHICKEN 8G", sku: "KNR-CHK-8G", price: 4.5, stock: 100, minStock: 10 },
  { name: "SUN LIGHT POWDER 500G CHEETAH", sku: "SL-500G-CH", price: 170.05, stock: 100, minStock: 10 },
  { name: "SUN LIGHT POWDER 5k CHEETAH", sku: "SL-5KG-CH", price: 1742.16, stock: 100, minStock: 10 },
  { name: "SUN LIGHT POWDER 1k CHEETAH", sku: "SL-1KG-CH", price: 339.48, stock: 100, minStock: 10 },
  { name: "SUN LIGHT POWDER 150g CHEETAH", sku: "SL-150G-CH", price: 33.98, stock: 100, minStock: 10 },
  { name: "SUN LIGHT POWDER 40g CHEETAH (100 pcs)", sku: "SL-40G-100", price: 21.78, stock: 100, minStock: 10 },
  { name: "SUN LIGHT POWDER 90g CHEETAH", sku: "SL-90G-CH", price: 34.02, stock: 100, minStock: 10 },
  { name: "SUN LIGHT POWDER 40g CHEETAH (120 pcs)", sku: "SL-40G-120", price: 10.19, stock: 100, minStock: 10 },
  { name: "SUN LIGHT YELLOW BAR SOAP 200G", sku: "SL-YEL-200G", price: 67.51, stock: 100, minStock: 10 },
  { name: "SUN LIGHT WHITE UNWRAPPED BAR SOAP 200G", sku: "SL-WHT-200G", price: 31.5, stock: 100, minStock: 10 },
  { name: "SUNSILK SHMP COCONUT SILICA 12X350ML", sku: "SS-SH-COC-350", price: 152.82, stock: 100, minStock: 10 },
  { name: "SUNSILK COND COCONUT SILICA 12X350ML", sku: "SS-CD-COC-350", price: 152.81, stock: 100, minStock: 10 },
  { name: "SUNSILK SHMP AVOCADO SELECTA 12X350ML", sku: "SS-SH-AVO-350", price: 152.81, stock: 100, minStock: 10 },
  { name: "SUNSILK CONDI AVOCADO SELECTA 12X350ML", sku: "SS-CD-AVO-350", price: 152.81, stock: 100, minStock: 10 },
  { name: "SUNSILK COND COCONUT SILICA 360X15ML", sku: "SS-CD-COC-15ML", price: 7.78, stock: 100, minStock: 10 },
  { name: "SUNSILK SHMP COCONUT SILICA 360X15ML", sku: "SS-SH-COC-15ML", price: 7.78, stock: 100, minStock: 10 },
  { name: "SUNSILK SHAMPO AVOCADO 700 ML", sku: "SS-SH-AVO-700", price: 269.5, stock: 100, minStock: 10 },
  { name: "SUNSILK CONDITIONER AVOCADO 700 ML", sku: "SS-CD-AVO-700", price: 269.5, stock: 100, minStock: 10 },
  { name: "SUNSILK SHAMPO COCUNAT 700 ML", sku: "SS-SH-COC-700", price: 269.5, stock: 100, minStock: 10 },
  { name: "SUNSILK CONDITIONER COCUNAT 700 ML", sku: "SS-CD-COC-700", price: 269.5, stock: 100, minStock: 10 },
  { name: "VASELINE PJ BABY IC 45ML", sku: "VAS-BABY-45ML", price: 78.26, stock: 100, minStock: 10 },
  { name: "VASELINE PJ ORIGINAL IC 45ML", sku: "VAS-ORIG-45ML", price: 78.27, stock: 100, minStock: 10 },
  { name: "VASELINE PJ BABY IC 240ML", sku: "VAS-BABY-240ML", price: 347.83, stock: 100, minStock: 10 },
  { name: "VASELINE PJ ORIGINAL IC 240ML", sku: "VAS-ORIG-240ML", price: 347.83, stock: 100, minStock: 10 },
  { name: "VASELINE PJ BABY IC 95ML", sku: "VAS-BABY-95ML", price: 152.18, stock: 100, minStock: 10 },
  { name: "VASELINE PJ ORIGINAL IC 95ML", sku: "VAS-ORIG-95ML", price: 152.18, stock: 100, minStock: 10 },
  { name: "VASELINE DRYSKINREP VOID 200ML", sku: "VAS-DSR-200ML", price: 260.87, stock: 100, minStock: 10 },
  { name: "VASELINE ALOESOOTHE VOID 200ML", sku: "VAS-ALOE-200ML", price: 260.87, stock: 100, minStock: 10 },
  { name: "VASELINE LOTION COCARADIANT S 200ML", sku: "VAS-COCA-200ML", price: 260.87, stock: 100, minStock: 10 },
  { name: "VASELINE LOTION COCARADIANT S 400ML", sku: "VAS-COCA-400ML", price: 478.26, stock: 100, minStock: 10 },
  { name: "VASELINE DRYSKINREP VOID 400ML", sku: "VAS-DSR-400ML", price: 478.26, stock: 100, minStock: 10 },
  { name: "VASELINE ALOESOOTHE VOID 400ML", sku: "VAS-ALOE-400ML", price: 478.26, stock: 100, minStock: 10 },
  { name: "DOVE BS BAR REGULR 48X135G", sku: "DOVE-REG-135G", price: 210, stock: 100, minStock: 10 },
  { name: "DOVE BS BR REGULAR 48X90G", sku: "DOVE-REG-90G", price: 153, stock: 100, minStock: 10 },
  { name: "SIGNAL TP KIDS FRUITY IC 24X50ml", sku: "SIG-KID-FRT-50", price: 160, stock: 100, minStock: 10 },
  { name: "SIGNAL TP KIDS MILD MINT IC 24X50ml", sku: "SIG-KID-MNT-50", price: 160, stock: 100, minStock: 10 },
  { name: "SIGNAL TP KIDS STRAWBERRY IC 24X50ml", sku: "SIG-KID-STR-50", price: 160, stock: 100, minStock: 10 },
  { name: "SIGNAL TP ALDN NAME MINT NOFDI IC 72X50ml", sku: "SIG-MINT-50ML", price: 88, stock: 100, minStock: 10 },
  { name: "SIGNAL TP ALDN NAME MISWAK NOFDI IC 72X75ml", sku: "SIG-MSWK-75ML", price: 120, stock: 100, minStock: 10 },
];

function getCatalogForStore(storeName) {
  const isBur = String(storeName || '').toLowerCase().includes('bur');
  const prefix = isBur ? 'bur' : 'jim';
  return UNILEVER_CATALOG.map((p, idx) => ({
    id: 'p_' + prefix + '_' + String(idx + 1).padStart(3, '0'),
    name: p.name,
    sku: p.sku,
    stock: p.stock !== undefined ? p.stock : 100,
    price: p.price,
    minStock: p.minStock || 10
  }));
}


// ==================== GOOGLE SHEETS STORAGE CONFIG ====================
// Integrated directly in code: Paste your Google Apps Script Web App URL below.
// The app will automatically and silently synchronize all products, drivers, trips, and payments.
const BURRAYU_STORE_ID = 'store_b_1791463064951';
const JIMMA_STORE_ID = 'store_j_1791463064951';

const GOOGLE_SHEETS_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbz6NLepRvjuFGyQbhsSuDqgJurXUpZR7iCNmAH7-ZR_K5Ec-S9iNm_LL9B1wNuTQSOHzQ/exec'; // e.g. 'https://script.google.com/macros/s/AKfycb.../exec'

const SheetsStorage = {
  getUrl() {
    return GOOGLE_SHEETS_WEBAPP_URL || localStorage.getItem('tsidu_sheets_url') || '';
  },
  setUrl(url) {
    if (url) localStorage.setItem('tsidu_sheets_url', url.trim());
    else localStorage.removeItem('tsidu_sheets_url');
    this.updateStatusBadge();
  },
  updateStatusBadge(status, text) {
    const dot = document.getElementById('sheets-status-dot');
    const label = document.getElementById('sheets-status-text');
    const syncBtn = document.getElementById('btn-sync-now');
    const url = this.getUrl();

    if (!dot || !label) return;

    if (!url) {
      dot.className = 'status-dot';
      label.textContent = 'Sheets: Local';
      if (syncBtn) syncBtn.classList.add('d-none');
      return;
    }

    if (syncBtn) syncBtn.classList.remove('d-none');

    if (status === 'syncing') {
      dot.className = 'status-dot syncing';
      label.textContent = 'Syncing...';
    } else if (status === 'synced') {
      dot.className = 'status-dot synced';
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      label.textContent = text || `Synced (${time})`;
    } else if (status === 'error') {
      dot.className = 'status-dot error';
      label.textContent = text || 'Sync Error';
    } else {
      dot.className = 'status-dot synced';
      label.textContent = 'Sheets: Connected';
    }
  },

  syncDebounceTimer: null,

  debounceSync() {
    const url = this.getUrl();
    if (!url) return;
    clearTimeout(this.syncDebounceTimer);
    this.syncDebounceTimer = setTimeout(() => {
      this.pushToSheets();
    }, 800);
  },

  async pushToSheets(showToast = false) {
    const url = this.getUrl();
    if (!url) return false;

    this.updateStatusBadge('syncing');
    try {
      // Use text/plain to avoid CORS preflight options rejection in Google Apps Script
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ state })
      });

      if (!response.ok) throw new Error('HTTP ' + response.status);
      const res = await response.json();
      if (res.status === 'success') {
        this.updateStatusBadge('synced');
        if (showToast) alert('Successfully synchronized state with Google Sheets!');
        return true;
      } else {
        throw new Error(res.message || 'Unknown error');
      }
    } catch (err) {
      console.warn('Google Sheets sync error:', err);
      this.updateStatusBadge('error', 'Offline / Sync Error');
      if (showToast) alert('Google Sheets sync failed: ' + err.message);
      return false;
    }
  },

  async pullFromSheets(showToast = false) {
    const url = this.getUrl();
    if (!url) return false;

    this.updateStatusBadge('syncing');
    try {
      const response = await fetch(url, { method: 'GET', redirect: 'follow' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const res = await response.json();
      if (res.status === 'success' && res.data) {
        let hasData = false;
        if (res.data.stores && res.data.stores.length > 0) {
          state.stores = res.data.stores;
          state.storeData = res.data.storeData || {};
          hasData = true;
        }
        if (res.data.users && Array.isArray(res.data.users) && res.data.users.length > 0) {
          state.users = res.data.users.filter(u => {
            if (!u || !u.username) return false;
            const role = (u.role || '').toLowerCase();
            const un = u.username.toLowerCase();
            return (role === 'owner' || role === 'storekeeper' || role === 'accountant') &&
                   role.indexOf('default_admin') === -1 &&
                   role.indexOf('app_name') === -1 &&
                   role.indexOf('default_currency') === -1 &&
                   role.indexOf('credential') === -1 &&
                   role.indexOf('setting') === -1 &&
                   un !== 'value' && un !== 'tsidu inventory' && un !== 'etb';
          });
          hasData = true;
        }

        if (hasData) {
          if (!state.users || !Array.isArray(state.users)) state.users = [];

          // Cache stores and products locally (never credentials for multi-device security)
          try {
            const offlineCache = {
              stores: state.stores || [],
              storeData: state.storeData || {}
            };
            localStorage.setItem('tsidu_v2_state', JSON.stringify(offlineCache));
          } catch (e) {}

          this.updateStatusBadge('synced');
          renderAll();

          // If on login view, re-initialize auth with updated state
          if (!currentUser) {
            initAuth();
          }

          if (showToast) alert('Successfully pulled latest data from Google Sheets!');
          return true;
        }
      }
      this.updateStatusBadge('synced');
      return true;
    } catch (err) {
      console.warn('Google Sheets pull error:', err);
      this.updateStatusBadge('error', 'Pull Error');
      if (showToast) alert('Failed to pull from Google Sheets: ' + err.message);
      return false;
    }
  }
};

// ==================== THEME MANAGEMENT ====================
function initTheme() {
  const theme = localStorage.getItem('tsidu_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  const btn = document.getElementById('btn-theme-toggle');
  if (btn) btn.innerHTML = theme === 'light' ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
}
initTheme();

const btnThemeToggle = document.getElementById('btn-theme-toggle');
if (btnThemeToggle) {
  btnThemeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('tsidu_theme', next);
    btnThemeToggle.innerHTML = next === 'light' ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  });
}

// ==================== STATE LOADING & PERSISTENCE ====================
function loadState() {
  // Load operational cache (stores & products), NEVER rely on localStorage for credentials
  const stored = localStorage.getItem('tsidu_v2_state');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      state.stores = Array.isArray(parsed.stores) ? parsed.stores : [];
      state.storeData = (parsed.storeData && typeof parsed.storeData === 'object') ? parsed.storeData : {};
    } catch (e) {
      console.warn('Failed parsing stored state:', e);
      state.stores = [];
      state.storeData = {};
    }
  }

  // Ensure default stores exist with FIXED persistent IDs
  const mainStore = state.stores.find(s => s.name === 'Main Store');
  if (mainStore) { mainStore.name = 'Burrayu'; }

  let burStore = state.stores.find(s => s.name.toLowerCase().includes('burrayu') || s.name.toLowerCase().includes('burayu'));
  if (!burStore) {
    burStore = { id: BURRAYU_STORE_ID, name: 'Burrayu' };
    state.stores.push(burStore);
  } else {
    // Keep ID stable and consistent with storekeeper assignments
    burStore.id = BURRAYU_STORE_ID;
  }

  let jimStore = state.stores.find(s => s.name.toLowerCase().includes('jimma'));
  if (!jimStore) {
    jimStore = { id: JIMMA_STORE_ID, name: 'Jimma' };
    state.stores.push(jimStore);
  } else {
    // Keep ID stable and consistent with storekeeper assignments
    jimStore.id = JIMMA_STORE_ID;
  }

  // Guarantee products exist for both stores
  state.stores.forEach(s => {
    if (!state.storeData[s.id]) {
      state.storeData[s.id] = { products: [], drivers: [], trips: [], payments: [] };
    }
    if (!state.storeData[s.id].products || state.storeData[s.id].products.length === 0) {
      state.storeData[s.id].products = getCatalogForStore(s.name);
    }
  });

  // Default owner in memory pending cloud pull
  if (!state.users || !Array.isArray(state.users)) {
    state.users = [];
  } else {
    state.users = state.users.filter(u => {
      if (!u || !u.username) return false;
      const role = (u.role || '').toLowerCase();
      const un = u.username.toLowerCase();
      return (role === 'owner' || role === 'storekeeper' || role === 'accountant') &&
             role.indexOf('default_admin') === -1 &&
             role.indexOf('app_name') === -1 &&
             role.indexOf('default_currency') === -1 &&
             role.indexOf('credential') === -1 &&
             role.indexOf('setting') === -1 &&
             un !== 'value' && un !== 'tsidu inventory' && un !== 'etb';
    });
  }


  // Multi-device cloud sync: authoritatively pull live users & inventory from Google Sheets
  if (SheetsStorage.getUrl()) {
    SheetsStorage.pullFromSheets();
  } else {
    SheetsStorage.updateStatusBadge();
  }
}

function saveState(pushImmediately = false) {
  // Save local cache WITHOUT credentials for security & multi-device consistency
  try {
    const offlineCache = {
      stores: state.stores || [],
      storeData: state.storeData || {}
    };
    localStorage.setItem('tsidu_v2_state', JSON.stringify(offlineCache));
  } catch (e) {
    console.warn('Failed caching state locally:', e);
  }

  if (pushImmediately) {
    SheetsStorage.pushToSheets();
  } else {
    SheetsStorage.debounceSync();
  }
}

function getStoreData() {
  if (!currentStoreId || !state.storeData[currentStoreId]) {
    if (state.stores && state.stores.length > 0) {
      currentStoreId = state.stores[0].id;
    } else if (state.storeData && Object.keys(state.storeData).length > 0) {
      currentStoreId = Object.keys(state.storeData)[0];
    }
  }
  if (currentStoreId && !state.storeData[currentStoreId]) {
    state.storeData[currentStoreId] = { products: [], drivers: [], trips: [], payments: [], restocks: [], damagedGoods: [], monthlySnapshots: [] };
  }
  if (!currentStoreId || !state.storeData[currentStoreId]) return null;
  return state.storeData[currentStoreId];
}

// ==================== DOM SELECTORS ====================
const authSection = document.getElementById('auth-section');
const loginCard = document.getElementById('login-card');
const dashboardSection = document.getElementById('dashboard-section');

const loginForm = document.getElementById('login-form');
const loginAlert = document.getElementById('login-alert');

const displayUser = document.getElementById('display-user');
const btnLogout = document.getElementById('btn-logout');
const headerStoreSelect = document.getElementById('header-store-select');
const tabAdminBtn = document.getElementById('tab-admin-btn');

const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

// Admin Tabs
const storeForm = document.getElementById('store-form');
const newStoreName = document.getElementById('new-store-name');
const storesTableBody = document.getElementById('stores-table-body');
const userForm = document.getElementById('user-form');
const newUserName = document.getElementById('new-user-name');
const newUserPass = document.getElementById('new-user-pass');
const newUserStore = document.getElementById('new-user-store');
const usersTableBody = document.getElementById('users-table-body');

// Inventory
const productForm = document.getElementById('product-form');
const productFormTitle = document.getElementById('product-form-title');
const productIdInput = document.getElementById('product-id');
const productNameInput = document.getElementById('product-name');
const productSkuInput = document.getElementById('product-sku');
const productStockInput = document.getElementById('product-stock');
const productPriceInput = document.getElementById('product-price');
const btnCancelEdit = document.getElementById('btn-cancel-edit');
const btnAutoSku = document.getElementById('btn-auto-sku');
const inventoryTableBody = document.getElementById('inventory-table-body');
const inventoryAlertContainer = document.getElementById('inventory-alert-container');
const inventorySearchInput = document.getElementById('inventory-search');

// Drivers
const driverForm = document.getElementById('driver-form');
const driverNameInput = document.getElementById('driver-name');
const driverPhoneInput = document.getElementById('driver-phone');
const driversTableBody = document.getElementById('drivers-table-body');
const driverSearchInput = document.getElementById('driver-search');

// Dispatch
const dispatchForm = document.getElementById('dispatch-form');
const dispatchDriverSelect = document.getElementById('dispatch-driver');
const dispatchDateInput = document.getElementById('dispatch-date');
const dispatchProductsList = document.getElementById('dispatch-products-list');
const dispatchTotalItems = document.getElementById('dispatch-total-items');
const dispatchTotalValue = document.getElementById('dispatch-total-value');
const dispatchAlert = document.getElementById('dispatch-alert');
const btnDispatchFillMax = document.getElementById('btn-dispatch-fill-max');
const btnDispatchClear = document.getElementById('btn-dispatch-clear');

// Returns
const activeTripsList = document.getElementById('active-trips-list');
const returnsForm = document.getElementById('returns-form');
const returnsFallback = document.getElementById('returns-fallback');
const returnTripIdInput = document.getElementById('return-trip-id');
const returnDriverName = document.getElementById('return-driver-name');
const returnTripDate = document.getElementById('return-trip-date');
const returnsItemsList = document.getElementById('returns-items-list');
const returnsAlert = document.getElementById('returns-alert');
const returnTotalRevenue = document.getElementById('return-total-revenue');
const btnReturnAllSold = document.getElementById('btn-return-all-sold');
const btnReturnAllReturned = document.getElementById('btn-return-all-returned');

// Payments
const paymentForm = document.getElementById('payment-form');
const payDateInput = document.getElementById('pay-date');
const payPartyInput = document.getElementById('pay-party');
const payPartyList = document.getElementById('pay-party-list');
const payTypeSelect = document.getElementById('pay-type');
const payAmountInput = document.getElementById('pay-amount');
const payNoteInput = document.getElementById('pay-note');
const paymentsTableBody = document.getElementById('payments-table-body');
const payTotalIn = document.getElementById('pay-total-in');
const payTotalCredit = document.getElementById('pay-total-credit');
const paymentSearchInput = document.getElementById('payment-search');

// Reports
const reportTotalRevenue = document.getElementById('report-total-revenue');
const reportCompletedTrips = document.getElementById('report-completed-trips');
const reportActiveTrips = document.getElementById('report-active-trips');
const reportTotalProducts = document.getElementById('report-total-products');
const historyTableBody = document.getElementById('history-table-body');
const historySearchInput = document.getElementById('history-search');

// Overview
const ovRevenue = document.getElementById('ov-revenue');
const ovCompleted = document.getElementById('ov-completed');
const ovActive = document.getElementById('ov-active');
const ovProducts = document.getElementById('ov-products');
const ovLowstock = document.getElementById('ov-lowstock');
const overviewRecentBody = document.getElementById('overview-recent-body');

// Google Sheets DOM
const headerSheetsBadge = document.getElementById('header-sheets-badge');
const btnSyncNow = document.getElementById('btn-sync-now');

// Change Password Modal DOM
const btnOpenChangePass = document.getElementById('btn-open-change-pass');
const changePassModal = document.getElementById('change-pass-modal');
const btnCloseChangePass = document.getElementById('btn-close-change-pass');
const btnCancelChangePass = document.getElementById('btn-cancel-change-pass');
const changePassForm = document.getElementById('change-pass-form');
const changeCurrentPass = document.getElementById('change-current-pass');
const changeNewPass = document.getElementById('change-new-pass');
const changeConfirmPass = document.getElementById('change-confirm-pass');
const changePassAlert = document.getElementById('change-pass-alert');

// Product Min Stock DOM
const productMinStockInput = document.getElementById('product-min-stock');

// Analytics Containers DOM
const chartRevenueContainer = document.getElementById('chart-revenue-container');
const topProductsList = document.getElementById('top-products-list');
const driverPerformanceBody = document.getElementById('driver-performance-body');

// Shareable Receipt Modal DOM
const receiptModal = document.getElementById('receipt-modal');
const receiptPrintableArea = document.getElementById('receipt-printable-area');
const btnCloseReceiptModal = document.getElementById('btn-close-receipt-modal');
const btnCloseReceiptBottom = document.getElementById('btn-close-receipt-bottom');
const btnShareWhatsapp = document.getElementById('btn-share-whatsapp');
const btnCopyReceiptText = document.getElementById('btn-copy-receipt-text');

// Returns Damaged Badge
const returnTotalDamagedBadge = document.getElementById('return-total-damaged-badge');

// Payments Sub-Tabs & Credit Ledger DOM
const btnSubtabTx = document.getElementById('btn-subtab-tx');
const btnSubtabLedger = document.getElementById('btn-subtab-ledger');
const subtabPaneTx = document.getElementById('subtab-pane-tx');
const subtabPaneLedger = document.getElementById('subtab-pane-ledger');
const ledgerTotalOutstanding = document.getElementById('ledger-total-outstanding');
const ledgerPartiesCount = document.getElementById('ledger-parties-count');
const ledgerTotalCollected = document.getElementById('ledger-total-collected');
const ledgerTableBody = document.getElementById('ledger-table-body');
const ledgerSearchInput = document.getElementById('ledger-search');

// Reset Password Modal DOM
const resetPassModal = document.getElementById('reset-pass-modal');
const btnCloseResetModal = document.getElementById('btn-close-reset-modal');
const btnCancelResetModal = document.getElementById('btn-cancel-reset-modal');
const resetPassForm = document.getElementById('reset-pass-form');
const resetPassUsername = document.getElementById('reset-pass-username');
const resetPassTargetUser = document.getElementById('reset-pass-target-user');
const resetNewPass = document.getElementById('reset-new-pass');
const resetConfirmPass = document.getElementById('reset-confirm-pass');
const resetPassAlert = document.getElementById('reset-pass-alert');

// ==================== AUTH ====================
function initAuth() {
  loadState();

  // Multi-device guarantee: Always display the login card
  if (loginCard) loginCard.classList.remove('d-none');

  const sessionUser = sessionStorage.getItem('tsidu_session_user');
  if (sessionUser && state.users && state.users.length > 0) {
    const u = state.users.find(x => x.username.trim().toLowerCase() === sessionUser.trim().toLowerCase());
    if (u) {
      currentUser = u;
      showDashboard();
      return;
    }
  }

  showAuth();
}

function showAuth() {
  authSection.classList.remove('d-none');
  dashboardSection.classList.add('d-none');
}

function showDashboard() {
  authSection.classList.add('d-none');
  dashboardSection.classList.remove('d-none');
  let roleLabel = 'User';
  if (currentUser.role === 'owner') roleLabel = 'Owner';
  else if (currentUser.role === 'accountant') roleLabel = 'Accountant';
  else if (currentUser.role === 'storekeeper') roleLabel = 'Storekeeper';
  displayUser.textContent = `${roleLabel}: ${currentUser.username}`;

  // Role-based permissions & tab controls
  document.body.classList.remove('role-owner', 'role-accountant', 'role-storekeeper');
  document.body.classList.add(`role-${currentUser.role}`);

  const tabDrivers = document.getElementById('tab-btn-drivers');
  const tabDispatch = document.getElementById('tab-btn-dispatch');
  const tabReturns = document.getElementById('tab-btn-returns');
  const tabPayments = document.getElementById('tab-btn-payments');
  const tabAdmin = document.getElementById('tab-admin-btn');

  if (currentUser.role === 'owner') {
    if (tabAdmin) tabAdmin.classList.remove('d-none');
    if (headerStoreSelect) headerStoreSelect.classList.remove('d-none');
    renderStoreSelector();
    currentStoreId = headerStoreSelect.value;
    if (tabDrivers) tabDrivers.classList.remove('d-none');
    if (tabDispatch) tabDispatch.classList.remove('d-none');
    if (tabReturns) tabReturns.classList.remove('d-none');
    if (tabPayments) tabPayments.classList.remove('d-none');
  } else if (currentUser.role === 'accountant') {
    if (tabAdmin) tabAdmin.classList.add('d-none');
    if (headerStoreSelect) headerStoreSelect.classList.add('d-none');
    currentStoreId = currentUser.storeId;
    if (tabDrivers) tabDrivers.classList.add('d-none');
    if (tabDispatch) tabDispatch.classList.add('d-none');
    if (tabReturns) tabReturns.classList.add('d-none');
    if (tabPayments) tabPayments.classList.remove('d-none');
  } else if (currentUser.role === 'storekeeper') {
    if (tabAdmin) tabAdmin.classList.add('d-none');
    if (headerStoreSelect) headerStoreSelect.classList.add('d-none');
    currentStoreId = currentUser.storeId;
    if (tabDrivers) tabDrivers.classList.remove('d-none');
    if (tabDispatch) tabDispatch.classList.remove('d-none');
    if (tabReturns) tabReturns.classList.remove('d-none');
    if (tabPayments) tabPayments.classList.add('d-none');
  }

  // Ensure active tab is allowed for current role
  const activeBtn = document.querySelector('.tab-btn.active');
  const activeTab = activeBtn ? activeBtn.getAttribute('data-tab') : 'overview';
  const disallowedForAccountant = ['drivers', 'dispatch', 'returns', 'admin'];
  const disallowedForKeeper = ['payments', 'admin'];
  if (currentUser.role === 'accountant' && disallowedForAccountant.includes(activeTab)) {
    (document.querySelector('.tab-btn[data-tab="payments"]') || document.querySelector('.tab-btn[data-tab="overview"]'))?.click();
  } else if (currentUser.role === 'storekeeper' && disallowedForKeeper.includes(activeTab)) {
    document.querySelector('.tab-btn[data-tab="overview"]')?.click();
  }

  if (!currentStoreId && state.stores.length > 0) {
    currentStoreId = state.stores[0].id;
    if (currentUser.role === 'owner') headerStoreSelect.value = currentStoreId;
  }
  
  // Set automatic dates on forms
  const today = new Date().toISOString().split('T')[0];
  if (dispatchDateInput) dispatchDateInput.value = today;
  if (payDateInput) payDateInput.value = today;

  renderAll();
}

function showMsg(el, msg, success = false) {
  el.textContent = msg;
  el.className = `alert ${success ? 'alert-success' : 'alert-danger'}`;
  el.classList.remove('d-none');
  setTimeout(() => el.classList.add('d-none'), 5000);
}



if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const usernameInput = document.getElementById('login-username');
    const passwordInput = document.getElementById('login-password');
    const btnLogin = document.getElementById('btn-login');
    const username = (usernameInput?.value || '').trim();
    const password = passwordInput?.value || '';
    const cleanUser = username.toLowerCase();
    const cleanPass = password.trim();

    if (!cleanUser || !cleanPass) {
      showMsg(loginAlert, 'Invalid username or password.');
      return;
    }

    const origBtnText = btnLogin ? btnLogin.textContent : 'Sign In';
    if (btnLogin) {
      btnLogin.disabled = true;
      btnLogin.textContent = 'Verifying...';
    }

    try {
      // 1. Check in-memory state first
      let u = state.users.find(x => 
        x.username.trim().toLowerCase() === cleanUser && 
        (x.password === cleanPass || x.password === password)
      );

      // 2. Multi-device verification: fetch live authoritative accounts from Google Sheets if needed
      if (!u && SheetsStorage.getUrl()) {
        await SheetsStorage.pullFromSheets();
        u = state.users.find(x => 
          x.username.trim().toLowerCase() === cleanUser && 
          (x.password === cleanPass || x.password === password)
        );
      }

      if (!u) {
        showMsg(loginAlert, 'Invalid username or password.');
        return;
      }

      // Success: Save active session user in sessionStorage (never persistent credentials in localStorage)
      sessionStorage.setItem('tsidu_session_user', u.username);
      currentUser = u;
      currentStoreId = u.role === 'owner' ? (state.stores[0]?.id || null) : u.storeId;
      showDashboard();
    } finally {
      if (btnLogin) {
        btnLogin.disabled = false;
        btnLogin.textContent = origBtnText;
      }
    }
  });
}

if (btnLogout) {
  btnLogout.addEventListener('click', () => {
    sessionStorage.removeItem('tsidu_session_user');
    currentUser = null;
    currentStoreId = null;
    document.querySelector('.tab-btn[data-tab="overview"]').click();
    initAuth();
  });
}

// ==================== TABS & NAVIGATION ====================
tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-tab');
    tabButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    tabPanes.forEach(p => {
      if (p.id === `tab-${target}`) p.classList.remove('d-none');
      else p.classList.add('d-none');
    });
    renderAll();
  });
});

function renderAll() { 
  const active = document.querySelector('.tab-btn.active')?.getAttribute('data-tab') || 'overview'; 
  switch (active) { 
    case 'overview': renderOverview(); break; 
    case 'inventory': renderInventory(); break; 
    case 'drivers': renderDrivers(); break; 
    case 'dispatch': renderDispatchForm(); break; 
    case 'returns': renderReturnsPane(); break; 
    case 'payments': 
      renderPendingSettlements();
      renderPayments(); 
      renderCreditLedger();
      break; 
    case 'history': renderHistory(); break; 
    case 'admin': renderAdmin(); break; 
  }
  updatePartyDatalist();
}

function renderStoreSelector() {
  headerStoreSelect.innerHTML = '';
  state.stores.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name;
    headerStoreSelect.appendChild(opt);
  });
  if (currentStoreId) headerStoreSelect.value = currentStoreId;
}

if (headerStoreSelect) {
  headerStoreSelect.addEventListener('change', (e) => {
    currentStoreId = e.target.value;
    renderAll();
  });
}

// ==================== FIELD AUTOMATION HELPERS ====================

// 1. Auto-generate SKU from Product Name
function generateSku(name) {
  if (!name || !name.trim()) return '';
  const words = name.trim().replace(/[^a-zA-Z0-9\s]/g, '').split(/\s+/);
  let prefix = '';
  if (words.length === 1) {
    prefix = words[0].substring(0, 3).toUpperCase();
  } else {
    prefix = words.map(w => w[0]).join('').substring(0, 4).toUpperCase();
  }
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${randomSuffix}`;
}

if (productNameInput && productSkuInput) {
  productNameInput.addEventListener('input', () => {
    // Only auto-fill if SKU is currently empty or user is creating a new product
    if (!productIdInput.value && (!productSkuInput.value || productSkuInput.dataset.autoGenerated === 'true')) {
      productSkuInput.value = generateSku(productNameInput.value);
      productSkuInput.dataset.autoGenerated = 'true';
    }
  });

  productSkuInput.addEventListener('input', () => {
    productSkuInput.dataset.autoGenerated = 'false';
  });
}

if (btnAutoSku && productNameInput && productSkuInput) {
  btnAutoSku.addEventListener('click', () => {
    const name = productNameInput.value.trim() || 'PROD';
    productSkuInput.value = generateSku(name);
    productSkuInput.dataset.autoGenerated = 'true';
  });
}

// 2. Auto-format Driver Phone
if (driverPhoneInput) {
  driverPhoneInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, ''); // strip non-digits
    if (val.length > 10) val = val.substring(0, 10);
    // Format 0911-234-567 or similar
    if (val.length > 6) {
      val = `${val.substring(0, 4)}-${val.substring(4, 7)}-${val.substring(7)}`;
    } else if (val.length > 4) {
      val = `${val.substring(0, 4)}-${val.substring(4)}`;
    }
    e.target.value = val;
  });
}

// 3. Payment Party Datalist Autocomplete
function updatePartyDatalist() {
  if (!payPartyList) return;
  payPartyList.innerHTML = '';
  const sd = getStoreData();
  const parties = new Set();

  if (sd) {
    sd.drivers.forEach(d => parties.add(d.name));
    sd.payments.forEach(p => parties.add(p.party));
  }
  state.stores.forEach(s => parties.add(s.name));

  parties.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    payPartyList.appendChild(opt);
  });
}

// ==================== SEARCH & FILTER FILTERS ====================
if (inventorySearchInput) {
  inventorySearchInput.addEventListener('input', () => renderInventory());
}
if (driverSearchInput) {
  driverSearchInput.addEventListener('input', () => renderDrivers());
}
if (paymentSearchInput) {
  paymentSearchInput.addEventListener('input', () => renderPayments());
}
if (historySearchInput) {
  historySearchInput.addEventListener('input', () => renderHistory());
}
if (ledgerSearchInput) {
  ledgerSearchInput.addEventListener('input', () => renderCreditLedger());
}

// ==================== ADMIN (OWNER ONLY) ====================
function renderAdmin() {
  if (currentUser?.role !== 'owner') return;
  storesTableBody.innerHTML = '';
  state.stores.forEach(s => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><code>${s.id}</code></td><td><strong>${s.name}</strong></td>`;
    storesTableBody.appendChild(tr);
  });
  
  usersTableBody.innerHTML = '';
  state.users.forEach(u => {
    if (u.role === 'owner') return;
    const store = state.stores.find(s => s.id === u.storeId);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${u.username}</strong></td>
      <td><span class="badge ${u.role === 'accountant' ? 'badge-accent' : 'badge-info'}">${(u.role || 'storekeeper').toUpperCase()}</span></td>
      <td>${store ? store.name : 'Unknown'}</td>
      <td class="text-center">
        <div class="action-btn-group">
          <button type="button" class="btn-icon btn-icon-reset" title="Reset Password" onclick="resetUserPassword('${u.username}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
          </button>
          <button type="button" class="btn-icon btn-icon-delete" title="Delete User" onclick="deleteUser('${u.username}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
          </button>
        </div>
      </td>
    `;
    usersTableBody.appendChild(tr);
  });
  
  newUserStore.innerHTML = '';
  state.stores.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name;
    newUserStore.appendChild(opt);
  });

  initAdminDashboardControls();
  renderAdminDailySales();
  renderAdminMonthlyReport();
}

if (storeForm) {
  storeForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = newStoreName.value.trim();
    if (!name) return;
    const id = 'store_' + Date.now();
    state.stores.push({ id, name });
    state.storeData[id] = { products: [], drivers: [], trips: [], payments: [], restocks: [], damagedGoods: [], monthlySnapshots: [] };
    saveState();
    storeForm.reset();
    renderStoreSelector();
    renderAdmin();
  });
}

if (userForm) {
  userForm.addEventListener('submit', e => {
    e.preventDefault();
    const username = newUserName.value.trim();
    const password = newUserPass.value;
    const storeId = newUserStore.value;
    const roleSelect = document.getElementById('new-user-role');
    const role = roleSelect ? roleSelect.value : 'storekeeper';
    if (!username || !password || !storeId) return;
    if (state.users.some(u => u.username.toLowerCase() === username.toLowerCase())) { alert('Username already exists'); return; }
    state.users.push({ username, password, role, storeId });
    saveState(true);
    userForm.reset();
    renderAdmin();
    alert(`Staff account for ${username} (${role}) created successfully!`);
  });
}

window.deleteUser = function(username) {
  if (confirm(`Remove storekeeper ${username}?`)) {
    state.users = state.users.filter(u => u.username !== username);
    saveState(true);
    renderAdmin();
  }
};

window.resetUserPassword = function(username) {
  openResetPassModal(username);
};

// ==================== INVENTORY ====================
const productModal = document.getElementById('product-modal');
const btnCloseProductModal = document.getElementById('btn-close-product-modal');

window.openProductModal = function() {
  resetProductForm();
  if (productModal) productModal.classList.remove('d-none');
  setTimeout(() => productNameInput?.focus(), 60);
};

window.closeProductModal = function() {
  if (productModal) productModal.classList.add('d-none');
  resetProductForm();
};

if (btnCloseProductModal) {
  btnCloseProductModal.addEventListener('click', closeProductModal);
}
if (productModal) {
  productModal.addEventListener('click', e => {
    if (e.target === productModal) closeProductModal();
  });
}

function renderInventory() { 
  const sd = getStoreData();
  if (!sd) return;
  inventoryTableBody.innerHTML = '';
  inventoryAlertContainer.innerHTML = '';
  const low = [];
  const query = (inventorySearchInput ? inventorySearchInput.value : '').toLowerCase().trim();

  // Calculate full store totals
  const allProducts = sd.products || [];
  const totalValAll = allProducts.reduce((s, p) => s + ((Number(p.stock) || 0) * (Number(p.price) || 0)), 0);
  const totalUnitsAll = allProducts.reduce((s, p) => s + (Number(p.stock) || 0), 0);

  const stockTotalValEl = document.getElementById('stock-total-value');
  const stockTotalUnitsEl = document.getElementById('stock-total-units');
  const stockTotalProdsEl = document.getElementById('stock-total-products');
  const stockTableTotalValEl = document.getElementById('stock-table-total-value');

  if (stockTotalValEl) stockTotalValEl.textContent = `ETB ${totalValAll.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (stockTotalUnitsEl) stockTotalUnitsEl.textContent = `${totalUnitsAll.toLocaleString()} Units`;
  if (stockTotalProdsEl) stockTotalProdsEl.textContent = `${allProducts.length} Products`;

  const filtered = allProducts.filter(p => {
    if (!query) return true;
    return p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query);
  });

  let filteredTotalVal = 0;

  filtered.forEach(p => { 
    const minThreshold = p.minStock || 10;
    const isLow = p.stock <= minThreshold;
    const itemStock = Number(p.stock) || 0;
    const itemPrice = Number(p.price) || 0;
    const itemTotalVal = itemStock * itemPrice;
    filteredTotalVal += itemTotalVal;

    if (isLow) low.push(`${p.name} (${p.stock}/${minThreshold})`); 
    const tr = document.createElement('tr'); 
    tr.innerHTML = `
      <td><code>${p.sku}</code></td>
      <td><strong>${p.name}</strong></td>
      <td class="text-right">ETB ${itemPrice.toFixed(2)}</td>
      <td class="text-right"><strong>${itemStock}</strong></td>
      <td class="text-right text-accent font-bold">ETB ${itemTotalVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td class="text-right text-secondary">${minThreshold}</td>
      <td><span class="badge ${isLow ? 'badge-danger' : 'badge-success'}">${isLow ? 'Low Stock (' + itemStock + ')' : 'Healthy'}</span></td>
      <td class="text-center">
        <div class="action-btn-group">
          <button type="button" class="btn-icon btn-icon-edit" title="Edit Product" onclick="editProduct('${p.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button type="button" class="btn-icon btn-icon-delete" title="Delete Product" onclick="deleteProduct('${p.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
          </button>
        </div>
      </td>
    `; 
    inventoryTableBody.appendChild(tr); 
  }); 

  if (stockTableTotalValEl) {
    stockTableTotalValEl.textContent = `ETB ${filteredTotalVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  const badgeRestocks = document.getElementById('badge-restocks-count');
  const badgeDamaged = document.getElementById('badge-damaged-count');
  const badgeSnapshots = document.getElementById('badge-snapshots-count');
  if (badgeRestocks) badgeRestocks.textContent = (sd.restocks || []).length;
  if (badgeDamaged) badgeDamaged.textContent = (sd.damagedGoods || []).length;
  if (badgeSnapshots) badgeSnapshots.textContent = (sd.monthlySnapshots || []).length;

  if (low.length && !query) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-danger';
    alertDiv.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><div><strong>Low stock alert:</strong> ${low.join(', ')} reached custom reorder point.</div>`;
    inventoryAlertContainer.appendChild(alertDiv);
  } 
}

function resetProductForm() {
  if (productForm) productForm.reset();
  if (productIdInput) productIdInput.value = '';
  if (productSkuInput) productSkuInput.dataset.autoGenerated = 'false';
  if (productMinStockInput) productMinStockInput.value = '10';
  if (productFormTitle) productFormTitle.textContent = 'Add New Product';
}

if (productForm) {
  productForm.addEventListener('submit', e => {
    e.preventDefault();
    const sd = getStoreData();
    if (!sd) return;
    const id = productIdInput.value;
    const name = productNameInput.value.trim();
    const sku = productSkuInput.value.trim().toUpperCase();
    const stock = parseInt(productStockInput.value) || 0;
    const price = parseFloat(productPriceInput.value) || 0;
    const minStock = parseInt(productMinStockInput ? productMinStockInput.value : 10) || 10;
    if (!name || !sku) return;

    if (id) {
      const idx = sd.products.findIndex(p => p.id === id);
      if (idx !== -1) sd.products[idx] = { id, name, sku, stock, price, minStock };
    } else {
      if (sd.products.some(p => p.sku === sku)) {
        alert('Product SKU already exists. Please choose a unique SKU.');
        return;
      }
      sd.products.push({ id: 'p_' + Date.now(), name, sku, stock, price, minStock });
    }
    saveState();
    closeProductModal();
    renderInventory();
  });
}

window.editProduct = function(id) {
  const sd = getStoreData();
  if (!sd) return;
  const p = sd.products.find(x => x.id === id);
  if (!p) return;
  productIdInput.value = p.id;
  productNameInput.value = p.name;
  productSkuInput.value = p.sku;
  productSkuInput.dataset.autoGenerated = 'false';
  productStockInput.value = p.stock;
  productPriceInput.value = p.price;
  if (productMinStockInput) productMinStockInput.value = p.minStock || 10;
  if (productFormTitle) productFormTitle.textContent = 'Edit Product';
  if (productModal) productModal.classList.remove('d-none');
  setTimeout(() => productNameInput?.focus(), 60);
};

if (btnCancelEdit) btnCancelEdit.addEventListener('click', closeProductModal);

window.deleteProduct = function(id) {
  const sd = getStoreData();
  if (!sd) return;
  const used = sd.trips.some(t => t.status === 'active' && t.dispatchData.some(d => d.productId === id));
  if (used) {
    alert('Cannot delete this product because it is currently part of an active dispatch trip.');
    return;
  }
  if (confirm('Are you sure you want to delete this product?')) {
    sd.products = sd.products.filter(p => p.id !== id);
    saveState();
    renderInventory();
  }
};

// ==================== DRIVERS ====================
if (driverForm) {
  driverForm.addEventListener('submit', e => {
    e.preventDefault();
    const sd = getStoreData();
    if (!sd) return;
    const name = driverNameInput.value.trim();
    const phone = driverPhoneInput.value.trim();
    if (!name) return;
    sd.drivers.push({ id: 'd_' + Date.now(), name, phone });
    saveState();
    driverForm.reset();
    renderDrivers();
    updatePartyDatalist();
  });
}

function renderDrivers() {
  const sd = getStoreData();
  if (!sd) return;
  driversTableBody.innerHTML = '';
  const query = (driverSearchInput ? driverSearchInput.value : '').toLowerCase().trim();

  const filtered = sd.drivers.filter(d => {
    if (!query) return true;
    return d.name.toLowerCase().includes(query) || (d.phone || '').includes(query);
  });

  filtered.forEach(d => {
    const active = sd.trips.filter(t => t.driverId === d.id && t.status === 'active').length;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><code>${d.id}</code></td>
      <td><strong>${d.name}</strong></td>
      <td>${d.phone || '<span class="text-secondary">—</span>'}</td>
      <td><span class="badge ${active ? 'badge-warning' : 'badge-success'}">${active ? active + ' Active Trip' : 'Available'}</span></td>
      <td class="text-center keeper-only">
        <div class="action-btn-group">
          <button type="button" class="btn-icon btn-icon-edit" title="Edit Driver" onclick="editDriver('${d.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button type="button" class="btn-icon btn-icon-delete" title="Delete Driver" onclick="deleteDriver('${d.id}')" ${active ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
          </button>
        </div>
      </td>
    `;
    driversTableBody.appendChild(tr);
  });
}

window.editDriver = function(id) {
  const sd = getStoreData();
  if (!sd) return;
  const d = sd.drivers.find(x => x.id === id);
  if (!d) return;
  const newName = prompt('Edit sales person full name:', d.name);
  if (newName === null) return;
  const trimmedName = newName.trim();
  if (!trimmedName) return;
  const newPhone = prompt('Edit sales person phone:', d.phone || '');
  if (newPhone === null) return;
  d.name = trimmedName;
  d.phone = newPhone.trim();
  saveState();
  renderDrivers();
  updatePartyDatalist();
};

window.deleteDriver = function(id) {
  const sd = getStoreData();
  if (!sd) return;
  const active = sd.trips.filter(t => t.driverId === id && t.status === 'active').length;
  if (active) {
    alert('This sales person currently has active dispatches.');
    return;
  }
  if (confirm('Delete sales person?')) {
    sd.drivers = sd.drivers.filter(d => d.id !== id);
    saveState();
    renderDrivers();
    updatePartyDatalist();
  }
};

// ==================== DISPATCH ====================
function renderDispatchForm() {
  const sd = getStoreData();
  if (!sd) return;
  
  // Auto-set today's date if empty
  if (dispatchDateInput && !dispatchDateInput.value) {
    dispatchDateInput.value = new Date().toISOString().split('T')[0];
  }

  dispatchDriverSelect.innerHTML = '<option value="">-- Select a Driver --</option>';
  sd.drivers.forEach(d => {
    const hasActive = sd.trips.some(t => t.driverId === d.id && t.status === 'active');
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.textContent = d.name + (hasActive ? ' (Active Trip Ongoing)' : '');
    dispatchDriverSelect.appendChild(opt);
  });

  dispatchProductsList.innerHTML = '';
  if (!sd.products.length) {
    dispatchProductsList.innerHTML = '<p class="text-center text-secondary" style="padding:16px 0;">No products in inventory.</p>';
    updateDispatchCalculations();
    return;
  }

  sd.products.forEach(p => {
    const div = document.createElement('div');
    div.className = 'dispatch-list-item';
    div.innerHTML = `
      <div>
        <strong>${p.name}</strong>
        <span class="text-secondary" style="font-size:0.8rem"> (${p.sku} | In stock: ${p.stock})</span>
      </div>
      <div>ETB ${p.price.toFixed(2)}</div>
      <div class="text-right">
        <input type="number" class="input-control text-right dispatch-qty-input" style="width:90px;" min="0" max="${p.stock}" data-id="${p.id}" data-price="${p.price}" data-max="${p.stock}" placeholder="0" oninput="updateDispatchCalculations()">
      </div>
    `;
    dispatchProductsList.appendChild(div);
  });

  updateDispatchCalculations();
}

function updateDispatchCalculations() {
  const inputs = document.querySelectorAll('.dispatch-qty-input');
  let totalCount = 0;
  let totalVal = 0;

  inputs.forEach(i => {
    const qty = parseInt(i.value) || 0;
    const price = parseFloat(i.dataset.price) || 0;
    if (qty > 0) {
      totalCount += qty;
      totalVal += qty * price;
    }
  });

  if (dispatchTotalItems) dispatchTotalItems.textContent = `Total: ${totalCount} items`;
  if (dispatchTotalValue) dispatchTotalValue.textContent = `Value: ETB ${totalVal.toFixed(2)}`;
}

// Quick dispatch action buttons
if (btnDispatchFillMax) {
  btnDispatchFillMax.addEventListener('click', () => {
    const inputs = document.querySelectorAll('.dispatch-qty-input');
    inputs.forEach(i => {
      const max = parseInt(i.dataset.max) || 0;
      i.value = max;
    });
    updateDispatchCalculations();
  });
}

if (btnDispatchClear) {
  btnDispatchClear.addEventListener('click', () => {
    const inputs = document.querySelectorAll('.dispatch-qty-input');
    inputs.forEach(i => i.value = '');
    updateDispatchCalculations();
  });
}

if (dispatchForm) {
  dispatchForm.addEventListener('submit', e => {
    e.preventDefault();
    const sd = getStoreData();
    if (!sd) return;
    const driverId = dispatchDriverSelect.value;
    const date = dispatchDateInput.value;
    if (!driverId) { showMsg(dispatchAlert, 'Please select a sales person.'); return; }
    const driver = sd.drivers.find(d => d.id === driverId);
    if (!driver) return;

    const qtyInputs = document.querySelectorAll('.dispatch-qty-input');
    const dispatchData = [];
    let exceed = false;

    qtyInputs.forEach(inp => {
      const qty = parseInt(inp.value) || 0;
      if (qty > 0) {
        const prod = sd.products.find(p => p.id === inp.dataset.id);
        if (prod) {
          if (qty > prod.stock) exceed = true;
          dispatchData.push({ productId: prod.id, productName: prod.name, quantity: qty, price: prod.price });
        }
      }
    });

    if (!dispatchData.length) {
      showMsg(dispatchAlert, 'Please specify quantity for at least one product.');
      return;
    }
    if (exceed) {
      showMsg(dispatchAlert, 'Entered quantity exceeds current available stock.');
      return;
    }

    // Deduct stock
    dispatchData.forEach(d => {
      const prod = sd.products.find(p => p.id === d.productId);
      if (prod) prod.stock -= d.quantity;
    });

    const newTrip = {
      id: 't_' + Date.now(),
      driverId: driver.id,
      driverName: driver.name,
      date,
      status: 'active',
      dispatchData,
      returnData: []
    };

    sd.trips.push(newTrip);
    saveState();
    dispatchForm.reset();
    dispatchDateInput.value = new Date().toISOString().split('T')[0];
    alert(`Morning dispatch for ${driver.name} confirmed! Switched to Returns pane.`);
    document.querySelector('.tab-btn[data-tab="returns"]').click();
  });
}

// ==================== RETURNS & DAMAGED GOODS ====================
function renderReturnsPane() {
  const sd = getStoreData();
  if (!sd) return;
  activeTripsList.innerHTML = '';
  const activeTrips = sd.trips.filter(t => t.status === 'active');

  if (!activeTrips.length) {
    activeTripsList.innerHTML = '<p class="text-center text-secondary" style="padding:24px 0;">No active dispatches currently on the road.</p>';
    returnsForm.classList.add('d-none');
    returnsFallback.classList.remove('d-none');
    return;
  }

  activeTrips.forEach(trip => {
    const card = document.createElement('div');
    card.className = 'trip-select-card';
    const totalItems = trip.dispatchData.reduce((a, c) => a + c.quantity, 0);
    const estVal = trip.dispatchData.reduce((a, c) => a + (c.quantity * c.price), 0);

    card.innerHTML = `
      <div class="flex justify-between align-center" style="margin-bottom:6px;">
        <strong>Sales Person: ${trip.salesPersonName || trip.driverName}</strong>
        <span class="badge badge-info">${totalItems} units</span>
      </div>
      <div class="flex justify-between align-center text-secondary" style="font-size:0.82rem; margin-bottom:8px;">
        <span>Date: ${trip.date}</span>
        <span>ETB ${estVal.toFixed(2)}</span>
      </div>
      <div class="flex gap-2">
        <button class="btn btn-secondary btn-sm" style="flex:1" onclick="selectTripForReturn('${trip.id}')">Process Evening Return</button>
        <button class="btn btn-glass btn-sm" title="Share Morning Dispatch Waybill" onclick="openReceiptModal('${trip.id}', 'waybill')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg> Share Waybill</button>
      </div>
    `;
    activeTripsList.appendChild(card);
  });
}

window.selectTripForReturn = function(tripId) {
  const sd = getStoreData();
  if (!sd) return;
  const trip = sd.trips.find(t => t.id === tripId);
  if (!trip) return;

  returnsFallback.classList.add('d-none');
  returnsForm.classList.remove('d-none');
  returnTripIdInput.value = trip.id;
  returnDriverName.textContent = `Sales Person: ${trip.salesPersonName || trip.driverName}`;
  returnTripDate.textContent = `Dispatch Date: ${trip.date}`;
  returnsItemsList.innerHTML = '';

  trip.dispatchData.forEach(item => {
    const div = document.createElement('div');
    div.className = 'returns-list-item';
    div.innerHTML = `
      <div>
        <strong>${item.productName}</strong>
        <div class="item-total-info">ETB ${item.price.toFixed(2)} each</div>
      </div>
      <div class="text-center font-bold" id="disp-qty-${item.productId}">${item.quantity}</div>
      <div>
        <input type="number" id="sold-qty-${item.productId}" class="input-control text-center return-sold-input" min="0" max="${item.quantity}" data-id="${item.productId}" data-price="${item.price}" data-disp="${item.quantity}" placeholder="0" oninput="handleReturnCalculation('${item.productId}','sold')">
      </div>
      <div>
        <input type="number" id="ret-qty-${item.productId}" class="input-control text-center return-ret-input" min="0" max="${item.quantity}" data-id="${item.productId}" data-disp="${item.quantity}" placeholder="0" oninput="handleReturnCalculation('${item.productId}','returned')">
      </div>
      <div>
        <input type="number" id="dmg-qty-${item.productId}" class="input-control text-center return-dmg-input" min="0" max="${item.quantity}" data-id="${item.productId}" data-disp="${item.quantity}" placeholder="0" oninput="handleReturnCalculation('${item.productId}','damaged')">
      </div>
    `;
    returnsItemsList.appendChild(div);
  });

  calculateReturnsSummary();
};

// Automated Returns presets
if (btnReturnAllSold) {
  btnReturnAllSold.addEventListener('click', () => {
    const soldInputs = document.querySelectorAll('.return-sold-input');
    soldInputs.forEach(inp => {
      const disp = parseInt(inp.dataset.disp) || 0;
      inp.value = disp;
      const pid = inp.dataset.id;
      const retInput = document.getElementById(`ret-qty-${pid}`);
      const dmgInput = document.getElementById(`dmg-qty-${pid}`);
      if (retInput) retInput.value = 0;
      if (dmgInput) dmgInput.value = 0;
    });
    calculateReturnsSummary();
  });
}

if (btnReturnAllReturned) {
  btnReturnAllReturned.addEventListener('click', () => {
    const retInputs = document.querySelectorAll('.return-ret-input');
    retInputs.forEach(inp => {
      const disp = parseInt(inp.dataset.disp) || 0;
      inp.value = disp;
      const pid = inp.dataset.id;
      const soldInput = document.getElementById(`sold-qty-${pid}`);
      const dmgInput = document.getElementById(`dmg-qty-${pid}`);
      if (soldInput) soldInput.value = 0;
      if (dmgInput) dmgInput.value = 0;
    });
    calculateReturnsSummary();
  });
}

// 3-Way Smart Calculation for Returns: Dispatched = Sold + Returned + Damaged
window.handleReturnCalculation = function(productId, field) {
  const dispEl = document.getElementById(`disp-qty-${productId}`);
  if (!dispEl) return;
  const disp = parseInt(dispEl.textContent) || 0;
  const soldInput = document.getElementById(`sold-qty-${productId}`);
  const retInput = document.getElementById(`ret-qty-${productId}`);
  const dmgInput = document.getElementById(`dmg-qty-${productId}`);
  if (!soldInput || !retInput || !dmgInput) return;

  let sold = parseInt(soldInput.value) || 0;
  let ret = parseInt(retInput.value) || 0;
  let dmg = parseInt(dmgInput.value) || 0;

  if (field === 'sold') {
    if (sold > disp) { sold = disp; soldInput.value = disp; }
    if (sold < 0) { sold = 0; soldInput.value = 0; }
    if (sold + dmg > disp) { dmg = disp - sold; dmgInput.value = dmg; }
    ret = Math.max(0, disp - sold - dmg);
    retInput.value = ret;
  } else if (field === 'returned') {
    if (ret > disp) { ret = disp; retInput.value = disp; }
    if (ret < 0) { ret = 0; retInput.value = 0; }
    if (ret + dmg > disp) { dmg = disp - ret; dmgInput.value = dmg; }
    sold = Math.max(0, disp - ret - dmg);
    soldInput.value = sold;
  } else if (field === 'damaged') {
    if (dmg > disp) { dmg = disp; dmgInput.value = disp; }
    if (dmg < 0) { dmg = 0; dmgInput.value = 0; }
    if (sold + dmg > disp) { sold = disp - dmg; soldInput.value = sold; }
    ret = Math.max(0, disp - sold - dmg);
    retInput.value = ret;
  }
  calculateReturnsSummary();
};

window.calculateReturnsSummary = function() {
  let revenue = 0;
  let totalDamaged = 0;
  let hasError = false;
  const soldInputs = document.querySelectorAll('.return-sold-input');

  soldInputs.forEach(inp => {
    const pid = inp.dataset.id;
    const price = parseFloat(inp.dataset.price) || 0;
    const disp = parseInt(inp.dataset.disp) || 0;
    const sold = parseInt(inp.value) || 0;
    const retInput = document.getElementById(`ret-qty-${pid}`);
    const dmgInput = document.getElementById(`dmg-qty-${pid}`);
    const ret = parseInt(retInput ? retInput.value : 0) || 0;
    const dmg = parseInt(dmgInput ? dmgInput.value : 0) || 0;

    if (sold + ret + dmg !== disp) {
      hasError = true;
    }
    revenue += sold * price;
    totalDamaged += dmg;
  });

  returnTotalRevenue.textContent = `ETB ${revenue.toFixed(2)}`;
  if (returnTotalDamagedBadge) {
    if (totalDamaged > 0) {
      returnTotalDamagedBadge.textContent = `${totalDamaged} Damaged/Loss`;
      returnTotalDamagedBadge.classList.remove('d-none');
    } else {
      returnTotalDamagedBadge.classList.add('d-none');
    }
  }

  const btn = document.getElementById('btn-complete-trip');
  if (hasError) {
    returnsAlert.textContent = 'Notice: Dispatched quantity must equal Sold + Returned + Damaged.';
    returnsAlert.classList.remove('d-none');
    if (btn) btn.disabled = true;
  } else {
    returnsAlert.classList.add('d-none');
    if (btn) btn.disabled = false;
  }
};

if (returnsForm) {
  returnsForm.addEventListener('submit', e => {
    e.preventDefault();
    const sd = getStoreData();
    if (!sd) return;
    const tripId = returnTripIdInput.value;
    const idx = sd.trips.findIndex(t => t.id === tripId);
    if (idx === -1) return;

    const trip = sd.trips[idx];
    const returnData = [];
    let mismatch = false;

    trip.dispatchData.forEach(item => {
      const sold = parseInt(document.getElementById(`sold-qty-${item.productId}`)?.value) || 0;
      const returned = parseInt(document.getElementById(`ret-qty-${item.productId}`)?.value) || 0;
      const damaged = parseInt(document.getElementById(`dmg-qty-${item.productId}`)?.value) || 0;
      if (sold + returned + damaged !== item.quantity) mismatch = true;
      returnData.push({ productId: item.productId, sold, returned, damaged });
    });

    if (mismatch) {
      showMsg(returnsAlert, 'Sold + Returned + Damaged quantities must equal dispatched quantity for every item.');
      return;
    }

    // RESTOCK LOGIC: ONLY 'returned' goods are added back into inventory!
    // 'damaged' goods are logged as losses/shrinkage and NOT restocked.
    returnData.forEach(r => {
      const prod = sd.products.find(p => p.id === r.productId);
      if (prod) prod.stock += r.returned;
    });

    sd.trips[idx].returnData = returnData;
    sd.trips[idx].status = 'completed';
    saveState();

    returnsForm.reset();
    returnsForm.classList.add('d-none');
    returnsFallback.classList.remove('d-none');
    
    const tripRev = trip.dispatchData.reduce((sum, d) => {
      const r = returnData.find(x => x.productId === d.productId) || { sold: 0 };
      return sum + (r.sold * d.price);
    }, 0);

    alert(`Returns recorded successfully! Sold items (ETB ${tripRev.toFixed(2)}) sent to the Accountant page for payment collection and settlement.`);
    renderPendingSettlements();
    openReceiptModal(trip.id, 'settlement');
  });
}

// ==================== PAYMENTS ====================
function renderPayments() {
  const sd = getStoreData();
  if (!sd) return;
  const totalIn = sd.payments.reduce((s, p) => s + (p.type === 'credit' ? 0 : p.amount), 0);
  const totalCredit = sd.payments.reduce((s, p) => s + (p.type === 'credit' ? p.amount : 0), 0);

  payTotalIn.textContent = `ETB ${totalIn.toFixed(2)}`;
  payTotalCredit.textContent = `ETB ${totalCredit.toFixed(2)}`;
  paymentsTableBody.innerHTML = '';

  const query = (paymentSearchInput ? paymentSearchInput.value : '').toLowerCase().trim();

  const filtered = sd.payments.filter(p => {
    if (!query) return true;
    return p.party.toLowerCase().includes(query) ||
           p.type.toLowerCase().includes(query) ||
           (p.note || '').toLowerCase().includes(query) ||
           p.date.includes(query);
  });

  filtered.forEach(p => {
    const isCredit = p.type === 'credit';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${p.date}</td>
      <td><strong>${p.party}</strong></td>
      <td><span class="badge ${isCredit ? 'badge-danger' : 'badge-success'}">${p.type.toUpperCase()}</span></td>
      <td class="text-right"><strong>ETB ${p.amount.toFixed(2)}</strong></td>
      <td>${p.note || '<span class="text-secondary">—</span>'}</td>
      <td class="text-center keeper-only">
        <div class="action-btn-group">
          <button type="button" class="btn-icon btn-icon-delete" title="Delete Payment" onclick="deletePayment('${p.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
          </button>
        </div>
      </td>
    `;
    paymentsTableBody.appendChild(tr);
  });
}

if (paymentForm) {
  paymentForm.addEventListener('submit', e => {
    e.preventDefault();
    const sd = getStoreData();
    if (!sd) return;
    const date = payDateInput.value;
    const party = payPartyInput.value.trim();
    const type = payTypeSelect.value;
    const amount = parseFloat(payAmountInput.value) || 0;
    const note = payNoteInput.value.trim();

    if (!date || !party || amount <= 0) {
      alert('Please fill out all required fields.');
      return;
    }

    sd.payments.push({ id: 'pay_' + Date.now(), date, party, type, amount, note });
    saveState();
    paymentForm.reset();
    payDateInput.value = new Date().toISOString().split('T')[0];
    renderPayments();
    updatePartyDatalist();
  });
}

window.deletePayment = function(id) {
  const sd = getStoreData();
  if (!sd) return;
  if (confirm('Delete this payment record?')) {
    sd.payments = sd.payments.filter(p => p.id !== id);
    saveState();
    renderPayments();
  }
};

window.exportPaymentsCSV = function() {
  const sd = getStoreData();
  if (!sd) return;
  const header = ['Date', 'Party', 'Type', 'Amount (ETB)', 'Note'];
  const rows = sd.payments.map(p => [p.date, p.party, p.type, p.amount.toFixed(2), p.note || '']);
  const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `payments_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// ==================== HISTORY & REPORTS ====================
function renderHistory() {
  const sd = getStoreData();
  if (!sd) return;
  historyTableBody.innerHTML = '';
  let revenue = 0, completed = 0, active = 0;
  const query = (historySearchInput ? historySearchInput.value : '').toLowerCase().trim();

  sd.trips.forEach(t => {
    if (t.status === 'active') {
      active++;
    } else {
      completed++;
      t.dispatchData.forEach(d => {
        const r = t.returnData.find(r => r.productId === d.productId) || { sold: 0 };
        revenue += r.sold * d.price;
      });
    }
  });

  const filtered = sd.trips.filter(t => {
    if (!query) return true;
    return t.driverName.toLowerCase().includes(query) ||
           t.date.includes(query) ||
           t.status.toLowerCase().includes(query);
  });

  filtered.forEach(t => {
    let tripRev = 0;
    t.dispatchData.forEach(d => {
      const r = t.returnData.find(r => r.productId === d.productId) || { sold: 0, returned: d.quantity };
      tripRev += r.sold * d.price;
    });

    const dispatchedStr = t.dispatchData.map(d => `${d.quantity}x ${d.productName}`).join(', ');
    const soldStr = t.returnData.map(r => `${r.sold}x ${(sd.products.find(p => p.id === r.productId) || {}).name || ''}`).join(', ');
    const retDmgStr = t.returnData.map(r => {
      const pName = (sd.products.find(p => p.id === r.productId) || {}).name || '';
      let s = `${r.returned} ret`;
      if (r.damaged > 0) s += ` (${r.damaged} dmg)`;
      return `${s} ${pName}`;
    }).join(' | ');

    // Calculate Payments Settled for this Trip
    const paidForTrip = sd.payments
      .filter(p => p.tripId === t.id || (p.note && p.note.includes(t.id)))
      .reduce((sum, p) => sum + (p.type === 'credit' ? 0 : p.amount), 0);
    const balanceDue = Math.max(0, tripRev - paidForTrip);

    let settlementBadge = '<span class="badge badge-secondary">On-Road</span>';
    if (t.status === 'completed') {
      if (balanceDue === 0) {
        settlementBadge = '<span class="badge badge-success">Settled</span>';
      } else if (paidForTrip > 0) {
        settlementBadge = `<span class="badge badge-warning" title="ETB ${paidForTrip.toFixed(2)} paid">Partial (-${balanceDue.toFixed(0)})</span>`;
      } else {
        settlementBadge = `<span class="badge badge-danger">Unpaid (${balanceDue.toFixed(0)})</span>`;
      }
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${t.date}</td>
      <td><strong>${t.driverName}</strong></td>
      <td>${dispatchedStr}</td>
      <td>${t.status === 'completed' ? (soldStr || '—') : '<span class="text-secondary">—</span>'}</td>
      <td>${t.status === 'completed' ? (retDmgStr || '—') : '<span class="text-secondary">—</span>'}</td>
      <td class="text-right"><strong>ETB ${tripRev.toFixed(2)}</strong></td>
      <td>${settlementBadge}</td>
      <td class="text-center">
        <div class="action-btn-group">
          <button type="button" class="btn-icon btn-icon-edit" title="View & Share Receipt" onclick="openReceiptModal('${t.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          </button>
          ${t.status === 'completed' && balanceDue > 0 ? `<button type="button" class="btn-icon btn-icon-settle keeper-only" title="Settle Driver Payment" onclick="settleTripPayment('${t.id}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></button>` : ''}
        </div>
      </td>
    `;
    historyTableBody.appendChild(tr);
  });

  reportTotalRevenue.textContent = `ETB ${revenue.toFixed(2)}`;
  reportCompletedTrips.textContent = completed;
  reportActiveTrips.textContent = active;
  reportTotalProducts.textContent = sd.products.length;
}

window.exportTripsCSV = function() {
  const sd = getStoreData();
  if (!sd) return;
  const header = ['Date', 'Driver', 'Dispatched', 'Sold', 'Returned', 'Revenue (ETB)', 'Status'];
  const rows = sd.trips.map(t => {
    const dispatched = t.dispatchData.map(d => `${d.quantity}x ${d.productName}`).join(' | ');
    const sold = t.returnData.map(r => `${r.sold}x ${(sd.products.find(p => p.id === r.productId) || {}).name || ''}`).join(' | ');
    const returned = t.returnData.map(r => `${r.returned}x ${(sd.products.find(p => p.id === r.productId) || {}).name || ''}`).join(' | ');
    const rev = t.dispatchData.reduce((sum, d) => {
      const r = t.returnData.find(r => r.productId === d.productId) || { sold: 0 };
      return sum + (r.sold * d.price);
    }, 0);
    return [t.date, t.driverName, dispatched, sold, returned, rev.toFixed(2), t.status];
  });
  const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `trips_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// ==================== OVERVIEW & GLASS ANALYTICS ====================
function renderOverview() {
  const sd = getStoreData();
  if (!sd) return;
  let totalRev = 0, completed = 0, active = 0, lowStock = 0;

  sd.trips.forEach(t => {
    if (t.status === 'active') {
      active++;
    } else {
      completed++;
      const rev = t.dispatchData.reduce((sum, d) => {
        const r = t.returnData.find(r => r.productId === d.productId) || { sold: 0 };
        return sum + (r.sold * d.price);
      }, 0);
      totalRev += rev;
    }
  });

  // Evaluate low stock based on custom per-product threshold (defaults to 10)
  lowStock = sd.products.filter(p => p.stock <= (p.minStock || 10)).length;
  ovRevenue.textContent = `ETB ${totalRev.toFixed(2)}`;
  ovCompleted.textContent = completed;
  ovActive.textContent = active;
  ovProducts.textContent = sd.products.length;
  ovLowstock.textContent = lowStock;

  // Render Visual Glass Analytics
  renderRevenueTrendChart(sd);
  renderTopProductsChart(sd);
  renderDriverPerformanceTable(sd);

  // Recent 5 trips
  overviewRecentBody.innerHTML = '';
  const recent = sd.trips.slice(-5).reverse();
  if (!recent.length) {
    overviewRecentBody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary" style="padding:20px;">No trips recorded yet.</td></tr>';
    return;
  }

  recent.forEach(t => {
    const tr = document.createElement('tr');
    const rev = t.dispatchData.reduce((sum, d) => {
      const r = t.returnData.find(r => r.productId === d.productId) || { sold: 0 };
      return sum + (r.sold * d.price);
    }, 0);
    tr.innerHTML = `
      <td>${t.date}</td>
      <td><strong>${t.driverName}</strong></td>
      <td>${t.dispatchData.map(d => `${d.quantity}x ${d.productName}`).join(', ')}</td>
      <td class="text-right"><strong>ETB ${rev.toFixed(2)}</strong></td>
      <td>${t.status === 'active' ? '<span class="badge badge-warning">Active</span>' : '<span class="badge badge-success">Completed</span>'}</td>
    `;
    overviewRecentBody.appendChild(tr);
  });
}

// ==================== GOOGLE SHEETS STORAGE INTERACTIONS ====================
if (headerSheetsBadge) {
  headerSheetsBadge.addEventListener('click', async () => {
    // Clicking badge triggers manual sync if URL configured
    if (SheetsStorage.getUrl()) {
      btnSyncNow?.classList.add('syncing');
      await SheetsStorage.pushToSheets(true);
      btnSyncNow?.classList.remove('syncing');
    } else {
      alert('Google Sheets cloud storage is configured directly in code.\nSet GOOGLE_SHEETS_WEBAPP_URL at the top of app.js to enable auto-sync.');
    }
  });
}

if (btnSyncNow) {
  btnSyncNow.addEventListener('click', async () => {
    btnSyncNow.classList.add('syncing');
    await SheetsStorage.pushToSheets(true);
    btnSyncNow.classList.remove('syncing');
  });
}

// ==================== PASSWORD SHOW / HIDE TOGGLE ====================
document.addEventListener('click', (e) => {
  const toggleBtn = e.target.closest('.btn-toggle-password');
  if (!toggleBtn) return;
  const wrapper = toggleBtn.closest('.password-wrapper');
  if (!wrapper) return;
  const input = wrapper.querySelector('input');
  if (!input) return;

  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';

  const eyeOpen = toggleBtn.querySelector('.eye-open');
  const eyeClosed = toggleBtn.querySelector('.eye-closed');
  if (eyeOpen && eyeClosed) {
    if (isPassword) {
      eyeOpen.classList.add('d-none');
      eyeClosed.classList.remove('d-none');
    } else {
      eyeOpen.classList.remove('d-none');
      eyeClosed.classList.add('d-none');
    }
  }
});

// ==================== CHANGE PASSWORD MODAL FEATURE ====================
function openChangePassModal() {
  if (!changePassModal) return;
  if (changePassForm) changePassForm.reset();
  if (changePassAlert) changePassAlert.classList.add('d-none');
  changePassModal.classList.remove('d-none');
  setTimeout(() => changeCurrentPass?.focus(), 50);
}

function closeChangePassModal() {
  if (changePassModal) {
    changePassModal.classList.add('d-none');
    if (changePassForm) changePassForm.reset();
  }
}

if (btnOpenChangePass) {
  btnOpenChangePass.addEventListener('click', openChangePassModal);
}
if (btnCloseChangePass) btnCloseChangePass.addEventListener('click', closeChangePassModal);
if (btnCancelChangePass) btnCancelChangePass.addEventListener('click', closeChangePassModal);

if (changePassModal) {
  changePassModal.addEventListener('click', (e) => {
    if (e.target === changePassModal) closeChangePassModal();
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (changePassModal && !changePassModal.classList.contains('d-none')) {
      closeChangePassModal();
    }

    if (receiptModal && !receiptModal.classList.contains('d-none')) {
      closeReceiptModal();
    }
  }
});

if (changePassForm) {
  changePassForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const currentP = changeCurrentPass.value;
    const newP = changeNewPass.value;
    const confirmP = changeConfirmPass.value;

    if (currentUser.password !== currentP) {
      showMsg(changePassAlert, 'Current password is incorrect.');
      return;
    }
    if (newP.length < 4) {
      showMsg(changePassAlert, 'New password must be at least 4 characters.');
      return;
    }
    if (newP !== confirmP) {
      showMsg(changePassAlert, 'New passwords do not match.');
      return;
    }

    // Update in state
    const user = state.users.find(u => u.username === currentUser.username);
    if (user) user.password = newP;
    currentUser.password = newP;
    saveState(true);

    showMsg(changePassAlert, 'Password updated successfully!', true);
    setTimeout(() => {
      closeChangePassModal();
    }, 1200);
  });
}

// ==================== RESET PASSWORD MODAL (ADMIN) ====================
function openResetPassModal(username) {
  if (!resetPassModal) return;
  resetPassUsername.value = username;
  resetPassTargetUser.textContent = username;
  if (resetPassForm) resetPassForm.reset();
  if (resetPassAlert) resetPassAlert.classList.add('d-none');
  resetPassModal.classList.remove('d-none');
  setTimeout(() => resetNewPass?.focus(), 50);
}

function closeResetPassModal() {
  if (resetPassModal) {
    resetPassModal.classList.add('d-none');
    if (resetPassForm) resetPassForm.reset();
  }
}

if (btnCloseResetModal) btnCloseResetModal.addEventListener('click', closeResetPassModal);
if (btnCancelResetModal) btnCancelResetModal.addEventListener('click', closeResetPassModal);

if (resetPassModal) {
  resetPassModal.addEventListener('click', (e) => {
    if (e.target === resetPassModal) {
      closeResetPassModal();
    }
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (resetPassModal && !resetPassModal.classList.contains('d-none')) {
      closeResetPassModal();
    }
  }
});

if (resetPassForm) {
  resetPassForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = resetPassUsername.value;
    const newP = resetNewPass.value;
    const confirmP = resetConfirmPass.value;

    if (!newP || newP.length < 4) {
      showMsg(resetPassAlert, 'New password must be at least 4 characters.');
      return;
    }
    if (newP !== confirmP) {
      showMsg(resetPassAlert, 'Passwords do not match.');
      return;
    }

    const u = state.users.find(user => user.username === username);
    if (!u) {
      showMsg(resetPassAlert, 'Storekeeper account not found.');
      return;
    }

    u.password = newP;
    saveState(true);

    showMsg(resetPassAlert, `Password for "${username}" updated successfully!`, true);
    setTimeout(() => {
      closeResetPassModal();
    }, 1200);
  });
}


// ==================== VISUAL GLASS ANALYTICS & DASHBOARDS ====================
function renderRevenueTrendChart(sd) {
  if (!chartRevenueContainer) return;
  const completedTrips = sd.trips.filter(t => t.status === 'completed');

  if (!completedTrips.length) {
    chartRevenueContainer.innerHTML = '<p class="text-center text-secondary" style="padding:40px 0;font-size:0.85rem;">No completed trips yet to render revenue trends.</p>';
    return;
  }

  // Aggregate revenue by date
  const dateMap = {};
  completedTrips.forEach(t => {
    const rev = t.dispatchData.reduce((sum, d) => {
      const r = t.returnData.find(x => x.productId === d.productId) || { sold: 0 };
      return sum + (r.sold * d.price);
    }, 0);
    dateMap[t.date] = (dateMap[t.date] || 0) + rev;
  });

  // Sort dates and take the most recent 7 dates
  const sortedDates = Object.keys(dateMap).sort().slice(-7);
  const maxRev = Math.max(...sortedDates.map(d => dateMap[d]), 1);

  let barsHtml = '<div class="chart-bars-wrap">';
  sortedDates.forEach(date => {
    const val = dateMap[date];
    const heightPercent = Math.max(8, Math.round((val / maxRev) * 100));
    const shortDate = date.length >= 10 ? date.substring(5) : date;

    barsHtml += `
      <div class="chart-bar-group" title="${date}: ETB ${val.toFixed(2)}">
        <span class="chart-bar-val">${val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val.toFixed(0)}</span>
        <div class="chart-bar-pillar" style="height:${heightPercent}%"></div>
        <span class="chart-bar-label">${shortDate}</span>
      </div>
    `;
  });
  barsHtml += '</div>';

  chartRevenueContainer.innerHTML = barsHtml;
}

function renderTopProductsChart(sd) {
  if (!topProductsList) return;
  const prodStats = {};

  // Aggregate sold units & revenue from completed trips
  sd.trips.filter(t => t.status === 'completed').forEach(t => {
    t.dispatchData.forEach(d => {
      const r = t.returnData.find(x => x.productId === d.productId) || { sold: 0 };
      if (!prodStats[d.productId]) {
        prodStats[d.productId] = { name: d.productName, sold: 0, revenue: 0 };
      }
      prodStats[d.productId].sold += r.sold;
      prodStats[d.productId].revenue += r.sold * d.price;
    });
  });

  const sortedProds = Object.values(prodStats).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  if (!sortedProds.length) {
    topProductsList.innerHTML = '<p class="text-center text-secondary" style="padding:30px 0;font-size:0.85rem;">No product sales recorded yet.</p>';
    return;
  }

  const maxProdRev = Math.max(...sortedProds.map(p => p.revenue), 1);

  topProductsList.innerHTML = sortedProds.map((p, idx) => {
    const pct = Math.max(6, Math.round((p.revenue / maxProdRev) * 100));
    const rankClass = idx === 0 ? 'top-1' : idx === 1 ? 'top-2' : idx === 2 ? 'top-3' : '';
    return `
      <div class="rank-item">
        <div class="rank-header">
          <div class="rank-title">
            <span class="rank-badge ${rankClass}">#${idx + 1}</span>
            <span>${p.name}</span>
          </div>
          <div class="flex gap-2 align-center">
            <span class="text-secondary" style="font-size:0.78rem;">${p.sold} units</span>
            <strong style="color:var(--text-primary);font-size:0.85rem;">ETB ${p.revenue.toFixed(2)}</strong>
          </div>
        </div>
        <div class="rank-progress-bg">
          <div class="rank-progress-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderDriverPerformanceTable(sd) {
  if (!driverPerformanceBody) return;
  const driverStats = {};

  sd.trips.filter(t => t.status === 'completed').forEach(t => {
    const name = t.driverName.trim();
    if (!driverStats[name]) {
      driverStats[name] = { name, trips: 0, dispatched: 0, sold: 0, returned: 0, damaged: 0, revenue: 0 };
    }
    driverStats[name].trips += 1;
    t.dispatchData.forEach(d => {
      const r = t.returnData.find(x => x.productId === d.productId) || { sold: 0, returned: 0, damaged: 0 };
      driverStats[name].dispatched += d.quantity;
      driverStats[name].sold += r.sold;
      driverStats[name].returned += r.returned;
      driverStats[name].damaged += r.damaged || 0;
      driverStats[name].revenue += r.sold * d.price;
    });
  });

  const drivers = Object.values(driverStats).sort((a, b) => b.revenue - a.revenue);

  if (!drivers.length) {
    driverPerformanceBody.innerHTML = '<tr><td colspan="6" class="text-center text-secondary" style="padding:24px;">No completed trips recorded yet.</td></tr>';
    return;
  }

  driverPerformanceBody.innerHTML = drivers.map(d => {
    const totalProcessed = d.sold + d.returned + d.damaged;
    const returnRate = totalProcessed > 0 ? ((d.returned / totalProcessed) * 100).toFixed(1) : '0.0';
    const isTop = d.revenue >= 5000 || d.trips >= 5;
    const badgeHtml = isTop 
      ? '<span class="badge badge-success">Top Performer</span>' 
      : '<span class="badge badge-info">Active</span>';

    return `
      <tr>
        <td><strong>${d.name}</strong></td>
        <td>${d.trips} trips</td>
        <td class="text-right"><strong>${d.sold}</strong> units</td>
        <td class="text-right" style="color:var(--accent);font-weight:700;">ETB ${d.revenue.toFixed(2)}</td>
        <td class="text-right text-secondary">${returnRate}%</td>
        <td>${badgeHtml}</td>
      </tr>
    `;
  }).join('');
}

// ==================== SHAREABLE DIGITAL RECEIPTS ====================
let currentReceiptTrip = null;
let currentReceiptType = 'settlement';

window.openReceiptModal = function(tripId, forceType = null) {
  const sd = getStoreData();
  if (!sd) return;
  const trip = sd.trips.find(t => t.id === tripId);
  if (!trip) return;

  currentReceiptTrip = trip;
  currentReceiptType = forceType || (trip.status === 'active' ? 'waybill' : 'settlement');

  const currentStore = state.stores.find(s => s.id === currentStoreId) || { name: 'Main Depot' };
  const driver = sd.drivers.find(d => d.id === trip.driverId) || { name: trip.driverName, phone: '—' };
  const isWaybill = currentReceiptType === 'waybill';

  let totalDispatchedItems = 0;
  let totalDispatchedValue = 0;
  let totalSoldItems = 0;
  let totalReturnedItems = 0;
  let totalDamagedItems = 0;
  let totalRevenue = 0;
  let totalLossValue = 0;

  // Build items rows
  const itemsHtml = trip.dispatchData.map((d, i) => {
    totalDispatchedItems += d.quantity;
    totalDispatchedValue += d.quantity * d.price;

    const r = trip.returnData.find(x => x.productId === d.productId) || { sold: 0, returned: 0, damaged: 0 };
    totalSoldItems += r.sold;
    totalReturnedItems += r.returned;
    totalDamagedItems += r.damaged || 0;
    const itemRev = r.sold * d.price;
    totalRevenue += itemRev;
    totalLossValue += (r.damaged || 0) * d.price;

    if (isWaybill) {
      return `
        <tr>
          <td>${i + 1}</td>
          <td><strong>${d.productName}</strong></td>
          <td class="text-right">ETB ${d.price.toFixed(2)}</td>
          <td class="text-center"><strong>${d.quantity}</strong></td>
          <td class="text-right"><strong>ETB ${(d.quantity * d.price).toFixed(2)}</strong></td>
        </tr>
      `;
    } else {
      return `
        <tr>
          <td>${i + 1}</td>
          <td><strong>${d.productName}</strong></td>
          <td class="text-right">ETB ${d.price.toFixed(2)}</td>
          <td class="text-center">${d.quantity}</td>
          <td class="text-center font-bold" style="color:#059669">${r.sold}</td>
          <td class="text-center">${r.returned}</td>
          <td class="text-center font-bold" style="color:#dc2626">${r.damaged || 0}</td>
          <td class="text-right"><strong>ETB ${itemRev.toFixed(2)}</strong></td>
        </tr>
      `;
    }
  }).join('');

  // Payments & Balance
  const paid = sd.payments
    .filter(p => p.tripId === trip.id || (p.note && p.note.includes(trip.id)))
    .reduce((sum, p) => sum + (p.type === 'credit' ? 0 : p.amount), 0);
  const balance = Math.max(0, totalRevenue - paid);

  const documentHtml = `
    <div class="receipt-header">
      <div class="receipt-company">TSIDU DISTRIBUTION</div>
      <div class="receipt-store-sub">Store: ${currentStore.name} Depot</div>
      <div class="receipt-badge">${isWaybill ? 'Morning Dispatch Waybill' : 'Evening Settlement & Sales Receipt'}</div>
    </div>

    <div class="receipt-meta-grid">
      <div class="receipt-meta-item"><strong>Document No:</strong> ${trip.id.toUpperCase()}</div>
      <div class="receipt-meta-item"><strong>Date:</strong> ${trip.date}</div>
      <div class="receipt-meta-item"><strong>Assigned Sales Person:</strong> ${trip.driverName}</div>
      <div class="receipt-meta-item"><strong>Sales Person Phone:</strong> ${driver.phone || '—'}</div>
      <div class="receipt-meta-item"><strong>Storekeeper:</strong> ${currentUser ? currentUser.username : 'Staff'}</div>
      <div class="receipt-meta-item"><strong>Status:</strong> ${trip.status === 'active' ? 'On Road (Active)' : 'Completed'}</div>
    </div>

    <table class="receipt-table">
      <thead>
        <tr>
          <th style="width:24px">#</th>
          <th>Product Name</th>
          <th class="text-right">Price</th>
          <th class="text-center">Disp</th>
          ${!isWaybill ? '<th class="text-center">Sold</th><th class="text-center">Ret</th><th class="text-center">Dmg</th>' : ''}
          <th class="text-right">Total (ETB)</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>

    <div class="receipt-totals-box">
      <div class="receipt-totals-row">
        <span>Total Dispatched Quantity:</span>
        <strong>${totalDispatchedItems} units</strong>
      </div>
      <div class="receipt-totals-row">
        <span>Total Dispatched Stock Value:</span>
        <strong>ETB ${totalDispatchedValue.toFixed(2)}</strong>
      </div>
      ${!isWaybill ? `
        <div class="receipt-totals-row">
          <span>Total Units Sold:</span>
          <strong style="color:#059669">${totalSoldItems} units</strong>
        </div>
        <div class="receipt-totals-row">
          <span>Total Units Returned to Stock:</span>
          <strong>${totalReturnedItems} units</strong>
        </div>
        ${totalDamagedItems > 0 ? `
          <div class="receipt-totals-row" style="color:#dc2626">
            <span>Damaged / Loss Write-Off (${totalDamagedItems} units):</span>
            <strong>- ETB ${totalLossValue.toFixed(2)}</strong>
          </div>
        ` : ''}
        <div class="receipt-totals-row grand-total">
          <span>Net Sales Revenue Generated:</span>
          <span>ETB ${totalRevenue.toFixed(2)}</span>
        </div>
        <div class="receipt-totals-row" style="margin-top:6px;">
          <span>Payments Received / Reconciled:</span>
          <strong>ETB ${paid.toFixed(2)}</strong>
        </div>
        <div class="receipt-totals-row" style="color:${balance > 0 ? '#dc2626' : '#059669'}; font-weight:700;">
          <span>Outstanding Balance Due:</span>
          <span>ETB ${balance.toFixed(2)} (${balance === 0 ? 'Fully Settled' : 'Unpaid'})</span>
        </div>
      ` : ''}
    </div>

    <div class="receipt-signatures-block">
      <div>
        <div class="receipt-sign-line">Storekeeper Signature & Stamp</div>
      </div>
      <div>
        <div class="receipt-sign-line">Sales Person Acknowledgement Signature</div>
      </div>
    </div>

    <div class="receipt-footer-notes">
      Official verification document generated by Tsidu Inventory System • ${new Date().toLocaleString()}
    </div>
  `;

  if (receiptPrintableArea) receiptPrintableArea.innerHTML = documentHtml;
  if (receiptModal) receiptModal.classList.remove('d-none');
};

function closeReceiptModal() {
  if (receiptModal) receiptModal.classList.add('d-none');
}

if (btnCloseReceiptModal) btnCloseReceiptModal.addEventListener('click', closeReceiptModal);
if (btnCloseReceiptBottom) btnCloseReceiptBottom.addEventListener('click', closeReceiptModal);
if (receiptModal) {
  receiptModal.addEventListener('click', (e) => {
    if (e.target === receiptModal) closeReceiptModal();
  });
}

// Text Manifest Generator for WhatsApp / Copy
function generateReceiptTextManifest(trip, type = 'settlement') {
  const currentStore = state.stores.find(s => s.id === currentStoreId) || { name: 'Main Depot' };
  const isWaybill = type === 'waybill';
  let text = `*TSIDU - ${isWaybill ? 'MORNING WAYBILL' : 'SALES SETTLEMENT'}*\n`;
  text += `Depot: ${currentStore.name}\n`;
  text += `Doc: ${trip.id.toUpperCase()} | Date: ${trip.date}\n`;
  text += `Sales Person: ${trip.salesPersonName || trip.driverName}\n`;
  text += `--------------------------------\n`;

  let totalRev = 0;
  trip.dispatchData.forEach(d => {
    const r = trip.returnData.find(x => x.productId === d.productId) || { sold: 0, returned: 0, damaged: 0 };
    const rev = r.sold * d.price;
    totalRev += rev;
    if (isWaybill) {
      text += `• ${d.productName}: ${d.quantity} units @ ETB ${d.price}\n`;
    } else {
      text += `• ${d.productName}: ${d.quantity} disp | ${r.sold} sold | ${r.returned} ret`;
      if (r.damaged > 0) text += ` | ${r.damaged} dmg`;
      text += ` (ETB ${rev.toFixed(2)})\n`;
    }
  });

  text += `--------------------------------\n`;
  if (!isWaybill) {
    text += `*TOTAL REVENUE: ETB ${totalRev.toFixed(2)}*\n`;
  }
  text += `Verified by Tsidu Enterprise.`;
  return text;
}

if (btnCopyReceiptText) {
  btnCopyReceiptText.addEventListener('click', () => {
    if (!currentReceiptTrip) return;
    const text = generateReceiptTextManifest(currentReceiptTrip, currentReceiptType).replace(/\\n/g, '\n');
    navigator.clipboard.writeText(text).then(() => {
      alert('Receipt summary copied to clipboard!');
    });
  });
}

if (btnShareWhatsapp) {
  btnShareWhatsapp.addEventListener('click', () => {
    if (!currentReceiptTrip) return;
    const text = generateReceiptTextManifest(currentReceiptTrip, currentReceiptType).replace(/\\n/g, '\n');
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  });
}

// ==================== TRIP SETTLEMENT LINKING ====================
window.settleTripPayment = function(tripId) {
  const sd = getStoreData();
  if (!sd) return;
  const trip = sd.trips.find(t => t.id === tripId);
  if (!trip) return;

  const rev = trip.dispatchData.reduce((sum, d) => {
    const r = trip.returnData.find(x => x.productId === d.productId) || { sold: 0 };
    return sum + (r.sold * d.price);
  }, 0);

  const paid = sd.payments
    .filter(p => p.tripId === trip.id || (p.note && p.note.includes(trip.id)))
    .reduce((sum, p) => sum + (p.type === 'credit' ? 0 : p.amount), 0);

  const balance = Math.max(0, rev - paid);

  // Switch to payments tab & sub-tab tx
  document.querySelector('.tab-btn[data-tab="payments"]').click();
  btnSubtabTx?.click();

  // Pre-fill payment form
  if (payDateInput) payDateInput.value = new Date().toISOString().split('T')[0];
  if (payPartyInput) payPartyInput.value = trip.driverName;
  if (payTypeSelect) payTypeSelect.value = 'cash';
  if (payAmountInput) payAmountInput.value = balance.toFixed(2);
  if (payNoteInput) payNoteInput.value = `Settlement for Trip ${trip.id}`;

  payAmountInput?.focus();
};

// ==================== CREDIT & RECEIVABLES LEDGER ====================
window.switchPaymentSubtab = function(tab) {
  const btnTx = document.getElementById('btn-subtab-tx');
  const btnLedger = document.getElementById('btn-subtab-ledger');
  const paneTx = document.getElementById('subtab-pane-tx');
  const paneLedger = document.getElementById('subtab-pane-ledger');

  if (tab === 'ledger') {
    if (btnLedger) btnLedger.classList.add('active');
    if (btnTx) btnTx.classList.remove('active');
    if (paneLedger) paneLedger.classList.remove('d-none');
    if (paneTx) paneTx.classList.add('d-none');
    renderCreditLedger();
  } else {
    if (btnTx) btnTx.classList.add('active');
    if (btnLedger) btnLedger.classList.remove('active');
    if (paneTx) paneTx.classList.remove('d-none');
    if (paneLedger) paneLedger.classList.add('d-none');
    renderPayments();
  }
};

if (btnSubtabTx) {
  btnSubtabTx.addEventListener('click', () => window.switchPaymentSubtab('tx'));
}
if (btnSubtabLedger) {
  btnSubtabLedger.addEventListener('click', () => window.switchPaymentSubtab('ledger'));
}

function renderCreditLedger() {
  const sd = getStoreData();
  const tbody = document.getElementById('ledger-table-body');
  if (!sd || !tbody) return;

  try {
    const ledgerMap = {};

    // 1. Incurred from completed trips
    (sd.trips || []).forEach(t => {
      if (t && t.status === 'completed') {
        const party = ((t.driverName || '') + '').trim() || 'Driver';
        if (!ledgerMap[party]) {
          ledgerMap[party] = { party, role: 'Driver', incurred: 0, paid: 0, trips: 0 };
        }
        const tripRev = (t.dispatchData || []).reduce((sum, d) => {
          if (!d) return sum;
          const r = (t.returnData || []).find(x => x && x.productId === d.productId) || { sold: 0 };
          return sum + ((Number(r.sold) || 0) * (Number(d.price) || 0));
        }, 0);
        ledgerMap[party].incurred += tripRev;
        ledgerMap[party].trips += 1;
      }
    });

    // 2. Incurred from credit payments + Paid from cash/transfer
    (sd.payments || []).forEach(p => {
      if (!p) return;
      const party = ((p.party || '') + '').trim() || 'Customer';
      if (!ledgerMap[party]) {
        const isDriver = (sd.drivers || []).some(d => d && d.name && d.name.toLowerCase() === party.toLowerCase());
        ledgerMap[party] = { party, role: isDriver ? 'Driver' : 'Customer', incurred: 0, paid: 0, trips: 0 };
      }
      const amt = Number(p.amount) || 0;
      if (p.type === 'credit') {
        ledgerMap[party].incurred += amt;
      } else {
        ledgerMap[party].paid += amt;
      }
    });

    const parties = Object.values(ledgerMap);
    const searchInput = document.getElementById('ledger-search');
    const query = (searchInput ? searchInput.value : '').toLowerCase().trim();

    let totalOutstanding = 0;
    let openCreditCount = 0;
    let totalCollected = 0;

    tbody.innerHTML = '';

    if (parties.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center text-secondary" style="padding:28px;">No credit accounts or completed driver trips recorded yet.</td></tr>`;
    }

    parties.forEach(entry => {
      const balance = Math.max(0, entry.incurred - entry.paid);
      totalCollected += entry.paid;
      if (balance > 0) {
        totalOutstanding += balance;
        openCreditCount += 1;
      }

      if (query && !entry.party.toLowerCase().includes(query) && !entry.role.toLowerCase().includes(query)) {
        return;
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${entry.party}</strong></td>
        <td><span class="badge ${entry.role === 'Driver' ? 'badge-info' : 'badge-secondary'}">${entry.role}</span></td>
        <td class="text-right">ETB ${entry.incurred.toFixed(2)}</td>
        <td class="text-right">ETB ${entry.paid.toFixed(2)}</td>
        <td class="text-right" style="color:${balance > 0 ? 'var(--danger)' : 'var(--accent)'}; font-weight:700;">
          ETB ${balance.toFixed(2)}
        </td>
        <td>
          ${balance > 0 
            ? `<span class="badge badge-danger">Due: ETB ${balance.toFixed(0)}</span>`
            : `<span class="badge badge-success">Clear</span>`
          }
        </td>
        <td class="text-center keeper-only">
          ${balance > 0 ? `
            <button class="btn btn-primary btn-xs" onclick="collectPartyPayment('${entry.party.replace(/'/g, "\\'")}', ${balance})">Collect Payment</button>
          ` : `<span class="text-secondary" style="font-size:0.8rem">All Clear</span>`}
        </td>
      `;
      tbody.appendChild(tr);
    });

    const outEl = document.getElementById('ledger-total-outstanding');
    const countEl = document.getElementById('ledger-parties-count');
    const collEl = document.getElementById('ledger-total-collected');
    if (outEl) outEl.textContent = `ETB ${totalOutstanding.toFixed(2)}`;
    if (countEl) countEl.textContent = openCreditCount;
    if (collEl) collEl.textContent = `ETB ${totalCollected.toFixed(2)}`;
  } catch (err) {
    console.error('Error rendering credit ledger:', err);
  }
}

window.collectPartyPayment = function(party, balance) {
  window.switchPaymentSubtab('tx');
  if (payDateInput) payDateInput.value = new Date().toISOString().split('T')[0];
  if (payPartyInput) payPartyInput.value = party;
  if (payTypeSelect) payTypeSelect.value = 'cash';
  if (payAmountInput) payAmountInput.value = balance.toFixed(2);
  if (payNoteInput) payNoteInput.value = `Credit collection payment for ${party}`;
  payAmountInput?.focus();
};

window.exportLedgerCSV = function() {
  const sd = getStoreData();
  if (!sd) return;
  const ledgerMap = {};
  (sd.trips || []).forEach(t => {
    if (t && t.status === 'completed') {
      const party = ((t.driverName || '') + '').trim() || 'Driver';
      if (!ledgerMap[party]) ledgerMap[party] = { party, role: 'Driver', incurred: 0, paid: 0 };
      const rev = (t.dispatchData || []).reduce((sum, d) => {
        if (!d) return sum;
        const r = (t.returnData || []).find(x => x && x.productId === d.productId) || { sold: 0 };
        return sum + ((Number(r.sold) || 0) * (Number(d.price) || 0));
      }, 0);
      ledgerMap[party].incurred += rev;
    }
  });
  (sd.payments || []).forEach(p => {
    if (!p) return;
    const party = ((p.party || '') + '').trim() || 'Customer';
    if (!ledgerMap[party]) ledgerMap[party] = { party, role: 'Customer', incurred: 0, paid: 0 };
    const amt = Number(p.amount) || 0;
    if (p.type === 'credit') ledgerMap[party].incurred += amt;
    else ledgerMap[party].paid += amt;
  });

  const header = ['Party', 'Role', 'Total Incurred (ETB)', 'Total Paid (ETB)', 'Balance Due (ETB)', 'Status'];
  const rows = Object.values(ledgerMap).map(e => {
    const bal = Math.max(0, e.incurred - e.paid);
    return [e.party, e.role, e.incurred.toFixed(2), e.paid.toFixed(2), bal.toFixed(2), bal > 0 ? 'Due' : 'Clear'];
  });
  const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `credit_ledger_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', initAuth);



// ==================== ACCOUNTANT PENDING SETTLEMENTS & SETTLE MODAL ====================

window.switchPaymentSubtab = function(tab) {
  const btnPending = document.getElementById('btn-subtab-pending');
  const btnTx = document.getElementById('btn-subtab-tx');
  const btnLedger = document.getElementById('btn-subtab-ledger');
  const panePending = document.getElementById('subtab-pane-pending');
  const paneTx = document.getElementById('subtab-pane-tx');
  const paneLedger = document.getElementById('subtab-pane-ledger');

  [btnPending, btnTx, btnLedger].forEach(b => b?.classList.remove('active'));
  [panePending, paneTx, paneLedger].forEach(p => p?.classList.add('d-none'));

  if (tab === 'pending') {
    btnPending?.classList.add('active');
    panePending?.classList.remove('d-none');
    renderPendingSettlements();
  } else if (tab === 'ledger') {
    btnLedger?.classList.add('active');
    paneLedger?.classList.remove('d-none');
    renderCreditLedger();
  } else {
    btnTx?.classList.add('active');
    paneTx?.classList.remove('d-none');
    renderPayments();
  }
};

function renderPendingSettlements() {
  const sd = getStoreData();
  const tbody = document.getElementById('pending-settlements-table-body');
  const badgeEl = document.getElementById('pending-settlements-badge');
  const tripsCountEl = document.getElementById('accountant-pending-trips-count');
  const revCountEl = document.getElementById('accountant-pending-revenue');
  const settledTotalEl = document.getElementById('accountant-settled-total');
  const searchInput = document.getElementById('pending-settlements-search');

  if (!sd || !tbody) return;

  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();

  let pendingCount = 0;
  let totalPendingRevenue = 0;
  let totalSettledRevenue = 0;

  const completedTrips = (sd.trips || []).filter(t => t.status === 'completed');
  const pendingTripsData = [];

  completedTrips.forEach(t => {
    const spName = t.salesPersonName || t.driverName || 'Sales Person';
    const rev = (t.dispatchData || []).reduce((sum, d) => {
      const r = (t.returnData || []).find(x => x.productId === d.productId) || { sold: 0 };
      return sum + (r.sold * (d.price || 0));
    }, 0);

    const paid = (sd.payments || [])
      .filter(p => p.tripId === t.id || (p.note && p.note.includes(t.id)))
      .reduce((sum, p) => sum + (p.type === 'credit' ? 0 : (p.amount || 0)), 0);

    const bal = Math.max(0, rev - paid);

    if (bal > 0) {
      pendingCount++;
      totalPendingRevenue += bal;
      pendingTripsData.push({ trip: t, spName, rev, paid, bal });
    } else {
      totalSettledRevenue += rev;
    }
  });

  if (badgeEl) {
    badgeEl.textContent = pendingCount;
    badgeEl.className = `badge ${pendingCount > 0 ? 'badge-warning' : 'badge-success'}`;
  }
  if (tripsCountEl) tripsCountEl.textContent = `${pendingCount}`;
  if (revCountEl) revCountEl.textContent = `ETB ${totalPendingRevenue.toFixed(2)}`;
  if (settledTotalEl) settledTotalEl.textContent = `ETB ${totalSettledRevenue.toFixed(2)}`;

  tbody.innerHTML = '';

  const filtered = pendingTripsData.filter(item => {
    if (!query) return true;
    return item.spName.toLowerCase().includes(query) || item.trip.id.toLowerCase().includes(query);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-secondary" style="padding:28px;">
      ${query ? 'No matching pending settlements found.' : '✓ All completed sales dispatches have been collected & settled! No pending payments.'}
    </td></tr>`;
    return;
  }

  filtered.forEach(({ trip, spName, rev, paid, bal }) => {
    const soldItems = (trip.returnData || [])
      .filter(r => r.sold > 0)
      .map(r => {
        const prod = (sd.products || []).find(p => p.id === r.productId);
        const name = prod ? prod.name : r.productId;
        return `${r.sold}x ${name}`;
      })
      .join(', ');

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${trip.date}</td>
      <td><strong>${spName}</strong></td>
      <td style="max-width:240px; font-size:0.82rem;" title="${soldItems}">
        ${soldItems || '<span class="text-secondary">No items sold</span>'}
      </td>
      <td class="text-right"><strong>ETB ${rev.toFixed(2)}</strong></td>
      <td class="text-right text-secondary">ETB ${paid.toFixed(2)}</td>
      <td class="text-right text-accent font-bold">ETB ${bal.toFixed(2)}</td>
      <td>
        <span class="badge ${paid > 0 ? 'badge-warning' : 'badge-danger'}">
          ${paid > 0 ? 'Partial (-' + bal.toFixed(0) + ')' : 'Awaiting Collection'}
        </span>
      </td>
      <td class="text-center">
        <button type="button" class="btn btn-primary btn-sm" onclick="openSettlePaymentModal('${trip.id}')" style="white-space:nowrap; padding:4px 10px; font-size:0.78rem;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Collect & Settle
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

const pendingSettlementsSearchInput = document.getElementById('pending-settlements-search');
if (pendingSettlementsSearchInput) {
  pendingSettlementsSearchInput.addEventListener('input', () => renderPendingSettlements());
}

window.openSettlePaymentModal = function(tripId) {
  const sd = getStoreData();
  if (!sd) return;
  const trip = sd.trips.find(t => t.id === tripId);
  if (!trip) return;

  const spName = trip.salesPersonName || trip.driverName || 'Sales Person';
  const rev = (trip.dispatchData || []).reduce((sum, d) => {
    const r = (trip.returnData || []).find(x => x.productId === d.productId) || { sold: 0 };
    return sum + (r.sold * (d.price || 0));
  }, 0);

  const paid = (sd.payments || [])
    .filter(p => p.tripId === trip.id || (p.note && p.note.includes(trip.id)))
    .reduce((sum, p) => sum + (p.type === 'credit' ? 0 : (p.amount || 0)), 0);

  const bal = Math.max(0, rev - paid);

  document.getElementById('settle-modal-trip-id').value = trip.id;
  document.getElementById('settle-modal-salesperson').textContent = spName;
  document.getElementById('settle-modal-date').textContent = `Route Date: ${trip.date} • Trip #${trip.id}`;
  document.getElementById('settle-modal-total-rev').textContent = `ETB ${rev.toFixed(2)}`;
  document.getElementById('settle-modal-already-paid').textContent = `ETB ${paid.toFixed(2)}`;
  document.getElementById('settle-modal-balance-due').textContent = `ETB ${bal.toFixed(2)}`;
  document.getElementById('settle-modal-amount').value = bal.toFixed(2);
  document.getElementById('settle-modal-amount').max = bal.toFixed(2);
  document.getElementById('settle-modal-pay-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('settle-modal-note').value = `Settlement for route ${trip.id}`;

  const statusBadge = document.getElementById('settle-modal-status-badge');
  if (statusBadge) {
    statusBadge.textContent = paid > 0 ? 'Partial Payment' : 'Awaiting Collection';
    statusBadge.className = `badge ${paid > 0 ? 'badge-warning' : 'badge-danger'}`;
  }

  // Sold items list breakdown
  const breakdownEl = document.getElementById('settle-modal-items-breakdown');
  if (breakdownEl) {
    const soldRows = (trip.returnData || [])
      .filter(r => r.sold > 0)
      .map(r => {
        const d = (trip.dispatchData || []).find(x => x.productId === r.productId) || {};
        const pName = d.productName || r.productId;
        const price = d.price || 0;
        const lineTotal = r.sold * price;
        return `
          <div class="settle-item-row">
            <div>
              <strong>${r.sold}x ${pName}</strong>
              <div class="text-secondary" style="font-size:0.75rem;">@ ETB ${price.toFixed(2)}</div>
            </div>
            <strong class="text-accent">ETB ${lineTotal.toFixed(2)}</strong>
          </div>
        `;
      });
    breakdownEl.innerHTML = soldRows.length > 0 ? soldRows.join('') : '<div class="text-secondary">No sold items recorded.</div>';
  }

  const modal = document.getElementById('settle-payment-modal');
  if (modal) modal.classList.remove('d-none');
};

window.closeSettlePaymentModal = function() {
  const modal = document.getElementById('settle-payment-modal');
  if (modal) modal.classList.add('d-none');
};

const btnCloseSettleModal = document.getElementById('btn-close-settle-modal');
const btnCancelSettleModal = document.getElementById('btn-cancel-settle-modal');
if (btnCloseSettleModal) btnCloseSettleModal.addEventListener('click', window.closeSettlePaymentModal);
if (btnCancelSettleModal) btnCancelSettleModal.addEventListener('click', window.closeSettlePaymentModal);

const settleModalForm = document.getElementById('settle-modal-form');
if (settleModalForm) {
  settleModalForm.addEventListener('submit', e => {
    e.preventDefault();
    const sd = getStoreData();
    if (!sd) return;

    const tripId = document.getElementById('settle-modal-trip-id').value;
    const trip = sd.trips.find(t => t.id === tripId);
    if (!trip) return;

    const date = document.getElementById('settle-modal-pay-date').value;
    const type = document.getElementById('settle-modal-pay-type').value;
    const amount = parseFloat(document.getElementById('settle-modal-amount').value) || 0;
    const note = document.getElementById('settle-modal-note').value.trim();
    const party = trip.salesPersonName || trip.driverName || 'Sales Person';

    if (!date || amount <= 0) {
      alert('Please enter a valid payment amount.');
      return;
    }

    // Add payment linked to this trip
    sd.payments.push({
      id: 'pay_' + Date.now(),
      date,
      party,
      type,
      amount,
      tripId: trip.id,
      note: note || `Payment collection for route ${trip.id}`
    });

    saveState();
    window.closeSettlePaymentModal();
    renderPendingSettlements();
    renderPayments();
    renderCreditLedger();
    renderOverview();
    renderHistory();

    alert(`Payment of ETB ${amount.toFixed(2)} recorded successfully for ${party}!`);

    // Prompt with settlement receipt preview
    openReceiptModal(trip.id, 'settlement');
  });
}


// ==================== INVENTORY ENHANCEMENTS: RESTOCKING, DAMAGED GOODS, MONTHLY SNAPSHOTS ====================

// --- SUBTAB NAVIGATION FOR STOCK ---
window.switchStockSubtab = function(tab) {
  const btnCurrent = document.getElementById('btn-stock-subtab-current');
  const btnRestocks = document.getElementById('btn-stock-subtab-restocks');
  const btnDamaged = document.getElementById('btn-stock-subtab-damaged');
  const btnSnapshots = document.getElementById('btn-stock-subtab-snapshots');

  const paneCurrent = document.getElementById('stock-pane-current');
  const paneRestocks = document.getElementById('stock-pane-restocks');
  const paneDamaged = document.getElementById('stock-pane-damaged');
  const paneSnapshots = document.getElementById('stock-pane-snapshots');

  [btnCurrent, btnRestocks, btnDamaged, btnSnapshots].forEach(b => b?.classList.remove('active'));
  [paneCurrent, paneRestocks, paneDamaged, paneSnapshots].forEach(p => p?.classList.add('d-none'));

  if (tab === 'restocks') {
    btnRestocks?.classList.add('active');
    paneRestocks?.classList.remove('d-none');
    renderRestockLog();
  } else if (tab === 'damaged') {
    btnDamaged?.classList.add('active');
    paneDamaged?.classList.remove('d-none');
    renderDamagedGoodsLog();
  } else if (tab === 'snapshots') {
    btnSnapshots?.classList.add('active');
    paneSnapshots?.classList.remove('d-none');
    renderMonthlySnapshots();
  } else {
    btnCurrent?.classList.add('active');
    paneCurrent?.classList.remove('d-none');
    renderInventory();
  }
};

// --- HELPER: CURRENT YEAR-MONTH FORMAT (YYYY-MM) ---
function getCurrentYearMonth() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatYearMonthDisplay(ym) {
  if (!ym) return '';
  const parts = ym.split('-');
  if (parts.length < 2) return ym;
  const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, 1);
  return d.toLocaleString('default', { month: 'long', year: 'numeric' });
}

// --- FACTORY RESTOCKING ---
window.openRestockModal = function() {
  const sd = getStoreData();
  if (!sd) return;
  sd.restocks = sd.restocks || [];
  sd.monthlySnapshots = sd.monthlySnapshots || [];

  const modal = document.getElementById('restock-modal');
  const dateInput = document.getElementById('restock-date');
  const currentYm = getCurrentYearMonth();
  const hasSnapshot = sd.monthlySnapshots.some(s => s.month === currentYm);

  if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

  // Monthly snapshot auto-prompt check
  const banner = document.getElementById('restock-snapshot-banner');
  const monthLabel = document.getElementById('restock-current-month-label');
  const snapshotCheck = document.getElementById('restock-auto-snapshot-check');

  if (monthLabel) monthLabel.textContent = formatYearMonthDisplay(currentYm);
  if (banner) {
    if (hasSnapshot) {
      banner.classList.add('d-none');
      if (snapshotCheck) snapshotCheck.checked = false;
    } else {
      banner.classList.remove('d-none');
      if (snapshotCheck) snapshotCheck.checked = true;
    }
  }

  renderRestockProductsList();
  calculateRestockTotals();
  if (modal) modal.classList.remove('d-none');
};

window.closeRestockModal = function() {
  const modal = document.getElementById('restock-modal');
  if (modal) modal.classList.add('d-none');
};

const btnCloseRestockModal = document.getElementById('btn-close-restock-modal');
const btnCancelRestock = document.getElementById('btn-cancel-restock');
if (btnCloseRestockModal) btnCloseRestockModal.addEventListener('click', window.closeRestockModal);
if (btnCancelRestock) btnCancelRestock.addEventListener('click', window.closeRestockModal);

function renderRestockProductsList() {
  const sd = getStoreData();
  const tbody = document.getElementById('restock-products-table-body');
  const filterInput = document.getElementById('restock-product-filter');
  if (!sd || !tbody) return;

  const query = (filterInput ? filterInput.value : '').toLowerCase().trim();
  const filtered = (sd.products || []).filter(p => {
    if (!query) return true;
    return p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query);
  });

  tbody.innerHTML = '';
  filtered.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <strong>${p.name}</strong>
        <div><code>${p.sku}</code> • ETB ${Number(p.price || 0).toFixed(2)}</div>
      </td>
      <td class="text-right"><strong id="restock-cur-${p.id}">${p.stock}</strong></td>
      <td class="text-right">
        <input type="number" id="restock-qty-${p.id}" class="input-control restock-row-input" min="0" step="1" placeholder="0" data-id="${p.id}" data-cur="${p.stock}" data-price="${p.price || 0}" oninput="handleRestockRowInput('${p.id}')">
      </td>
      <td class="text-right text-accent font-bold" id="restock-new-${p.id}">${p.stock}</td>
    `;
    tbody.appendChild(tr);
  });
}

window.handleRestockRowInput = function(pid) {
  const inp = document.getElementById(`restock-qty-${pid}`);
  const newEl = document.getElementById(`restock-new-${pid}`);
  if (!inp || !newEl) return;

  const cur = parseInt(inp.dataset.cur) || 0;
  const arrived = Math.max(0, parseInt(inp.value) || 0);
  newEl.textContent = cur + arrived;
  calculateRestockTotals();
};

function calculateRestockTotals() {
  const inputs = document.querySelectorAll('.restock-row-input');
  let totalUnits = 0;
  let totalValue = 0;

  inputs.forEach(inp => {
    const qty = parseInt(inp.value) || 0;
    const price = parseFloat(inp.dataset.price) || 0;
    if (qty > 0) {
      totalUnits += qty;
      totalValue += qty * price;
    }
  });

  const unitsEl = document.getElementById('restock-summary-units');
  const valEl = document.getElementById('restock-summary-val');
  if (unitsEl) unitsEl.textContent = `${totalUnits.toLocaleString()} Units Arrived`;
  if (valEl) valEl.textContent = `ETB ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const restockProductFilter = document.getElementById('restock-product-filter');
if (restockProductFilter) {
  restockProductFilter.addEventListener('input', () => renderRestockProductsList());
}

const btnRestockClear = document.getElementById('btn-restock-clear');
if (btnRestockClear) {
  btnRestockClear.addEventListener('click', () => {
    const inputs = document.querySelectorAll('.restock-row-input');
    inputs.forEach(inp => {
      inp.value = '';
      const pid = inp.dataset.id;
      const cur = inp.dataset.cur;
      const newEl = document.getElementById(`restock-new-${pid}`);
      if (newEl) newEl.textContent = cur;
    });
    calculateRestockTotals();
  });
}

// Restock Form Submit
const restockForm = document.getElementById('restock-form');
if (restockForm) {
  restockForm.addEventListener('submit', e => {
    e.preventDefault();
    const sd = getStoreData();
    if (!sd) return;
    sd.restocks = sd.restocks || [];
    sd.monthlySnapshots = sd.monthlySnapshots || [];

    const date = document.getElementById('restock-date').value;
    const invoiceNo = document.getElementById('restock-invoice').value.trim();
    const supplier = document.getElementById('restock-supplier').value.trim();
    const note = (document.getElementById('restock-note')?.value || '').trim();
    const snapshotCheck = document.getElementById('restock-auto-snapshot-check');

    // 1. Check if user opted to snapshot initial stock before restocking
    if (snapshotCheck && snapshotCheck.checked) {
      const currentYm = getCurrentYearMonth();
      if (!sd.monthlySnapshots.some(s => s.month === currentYm)) {
        recordInitialStockSnapshotInternal(currentYm, date, `Auto-snapshot before factory restock ${invoiceNo}`);
      }
    }

    // 2. Gather received products
    const inputs = document.querySelectorAll('.restock-row-input');
    const itemsReceived = [];
    let totalUnits = 0;
    let totalValue = 0;

    inputs.forEach(inp => {
      const qty = parseInt(inp.value) || 0;
      if (qty > 0) {
        const pid = inp.dataset.id;
        const prod = sd.products.find(p => p.id === pid);
        if (prod) {
          prod.stock += qty;
          const lineVal = qty * (prod.price || 0);
          totalUnits += qty;
          totalValue += lineVal;
          itemsReceived.push({
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            quantity: qty,
            price: prod.price || 0,
            value: lineVal
          });
        }
      }
    });

    if (itemsReceived.length === 0) {
      alert('Please enter arriving quantity for at least one product.');
      return;
    }

    const restockRecord = {
      id: 'rst_' + Date.now(),
      date,
      invoiceNo,
      supplier,
      note,
      items: itemsReceived,
      totalUnits,
      totalValue,
      receivedBy: currentUser?.username || 'Staff'
    };

    sd.restocks.unshift(restockRecord);
    saveState(true);
    window.closeRestockModal();
    renderInventory();
    renderRestockLog();
    renderMonthlySnapshots();

    alert(`Factory arrival confirmed! ${totalUnits} units (ETB ${totalValue.toFixed(2)}) successfully added to inventory.`);
  });
}

function renderRestockLog() {
  const sd = getStoreData();
  const tbody = document.getElementById('restock-table-body');
  const badge = document.getElementById('badge-restocks-count');
  const searchInput = document.getElementById('restock-search');
  if (!sd || !tbody) return;
  sd.restocks = sd.restocks || [];

  if (badge) badge.textContent = sd.restocks.length;

  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
  const filtered = sd.restocks.filter(r => {
    if (!query) return true;
    return (r.invoiceNo || '').toLowerCase().includes(query) ||
           (r.supplier || '').toLowerCase().includes(query) ||
           (r.date || '').includes(query);
  });

  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-secondary" style="padding:28px;">
      ${query ? 'No matching factory deliveries found.' : 'No factory shipments recorded yet. Click "New Factory Arrival" above.'}
    </td></tr>`;
    return;
  }

  filtered.forEach(r => {
    const summary = (r.items || []).map(i => `${i.quantity}x ${i.productName}`).join(', ');
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.date}</td>
      <td><strong>${r.invoiceNo}</strong></td>
      <td>${r.supplier}</td>
      <td class="text-right"><strong>${(r.totalUnits || 0).toLocaleString()}</strong></td>
      <td class="text-right text-accent font-bold">ETB ${Number(r.totalValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td style="max-width:260px; font-size:0.82rem;" title="${summary}">${summary}</td>
      <td class="text-center">
        <button type="button" class="btn btn-glass btn-xs" onclick="viewRestockDetails('${r.id}')" title="View Shipment Manifest">
          View
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

const restockSearchInput = document.getElementById('restock-search');
if (restockSearchInput) {
  restockSearchInput.addEventListener('input', () => renderRestockLog());
}

window.viewRestockDetails = function(id) {
  const sd = getStoreData();
  if (!sd) return;
  const record = (sd.restocks || []).find(r => r.id === id);
  if (!record) return;

  const titleEl = document.getElementById('details-modal-title');
  const bodyEl = document.getElementById('details-modal-body');
  if (titleEl) titleEl.textContent = `Factory Delivery Manifest • ${record.invoiceNo}`;

  let itemsHtml = (record.items || []).map(i => `
    <div class="settle-item-row">
      <div>
        <strong>${i.quantity}x ${i.productName}</strong>
        <div class="text-secondary" style="font-size:0.75rem;"><code>${i.sku}</code> • @ ETB ${Number(i.price).toFixed(2)}</div>
      </div>
      <strong class="text-accent">ETB ${Number(i.value).toFixed(2)}</strong>
    </div>
  `).join('');

  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="dashed-card" style="padding:14px; margin-bottom:14px;">
        <div class="flex justify-between align-center" style="margin-bottom:6px;">
          <span><strong>Factory / Plant:</strong> ${record.supplier}</span>
          <span class="badge badge-success">Received</span>
        </div>
        <div class="flex justify-between align-center" style="margin-bottom:6px;">
          <span><strong>Arrival Date:</strong> ${record.date}</span>
          <span><strong>Received By:</strong> ${record.receivedBy || 'Staff'}</span>
        </div>
        ${record.note ? `<div style="font-size:0.8rem; color:var(--text-secondary); margin-top:4px;"><strong>Note:</strong> ${record.note}</div>` : ''}
      </div>

      <div style="font-size:0.8rem; font-weight:700; text-transform:uppercase; color:var(--text-muted); margin-bottom:8px;">Delivered Products:</div>
      <div style="max-height:220px; overflow-y:auto; margin-bottom:14px;">${itemsHtml}</div>

      <div class="flex justify-between align-center" style="border-top:1px solid var(--border); padding-top:10px;">
        <strong>Total Units Received:</strong>
        <strong class="text-accent">${(record.totalUnits || 0).toLocaleString()} Units</strong>
      </div>
      <div class="flex justify-between align-center" style="padding-top:4px;">
        <strong>Total Delivery Valuation:</strong>
        <strong class="text-accent" style="font-size:1.15rem;">ETB ${Number(record.totalValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
      </div>
    `;
  }

  const modal = document.getElementById('details-modal');
  if (modal) modal.classList.remove('d-none');
};

// --- DAMAGED GOODS RECORDING ---
window.openDamageModal = function() {
  const sd = getStoreData();
  if (!sd) return;
  const modal = document.getElementById('damage-modal');
  const dateInput = document.getElementById('damage-date');
  const select = document.getElementById('damage-product-select');
  const qtyInput = document.getElementById('damage-quantity');
  const previewEl = document.getElementById('damage-loss-preview');

  if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
  if (qtyInput) qtyInput.value = '';
  if (previewEl) previewEl.textContent = 'ETB 0.00';

  if (select) {
    select.innerHTML = '<option value="">-- Choose Damaged Product --</option>';
    (sd.products || []).forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (Stock: ${p.stock} • ETB ${p.price.toFixed(2)})`;
      select.appendChild(opt);
    });
  }

  if (modal) modal.classList.remove('d-none');
};

window.closeDamageModal = function() {
  const modal = document.getElementById('damage-modal');
  if (modal) modal.classList.add('d-none');
};

const btnCloseDamageModal = document.getElementById('btn-close-damage-modal');
const btnCancelDamage = document.getElementById('btn-cancel-damage');
if (btnCloseDamageModal) btnCloseDamageModal.addEventListener('click', window.closeDamageModal);
if (btnCancelDamage) btnCancelDamage.addEventListener('click', window.closeDamageModal);

// Live damage loss calculation
function updateDamageLossPreview() {
  const sd = getStoreData();
  const select = document.getElementById('damage-product-select');
  const qtyInput = document.getElementById('damage-quantity');
  const previewEl = document.getElementById('damage-loss-preview');
  if (!sd || !select || !qtyInput || !previewEl) return;

  const prod = sd.products.find(p => p.id === select.value);
  const qty = parseInt(qtyInput.value) || 0;
  if (!prod || qty <= 0) {
    previewEl.textContent = 'ETB 0.00';
    return;
  }
  const loss = qty * (prod.price || 0);
  previewEl.textContent = `ETB ${loss.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const damageProductSelect = document.getElementById('damage-product-select');
const damageQtyInput = document.getElementById('damage-quantity');
if (damageProductSelect) damageProductSelect.addEventListener('change', updateDamageLossPreview);
if (damageQtyInput) damageQtyInput.addEventListener('input', updateDamageLossPreview);

// Damage Form Submit
const damageForm = document.getElementById('damage-form');
if (damageForm) {
  damageForm.addEventListener('submit', e => {
    e.preventDefault();
    const sd = getStoreData();
    if (!sd) return;
    sd.damagedGoods = sd.damagedGoods || [];

    const date = document.getElementById('damage-date').value;
    const productId = document.getElementById('damage-product-select').value;
    const quantity = parseInt(document.getElementById('damage-quantity').value) || 0;
    const reason = document.getElementById('damage-reason').value;
    const note = (document.getElementById('damage-note')?.value || '').trim();

    const prod = (sd.products || []).find(p => p.id === productId);
    if (!prod) {
      alert('Please select a valid product.');
      return;
    }

    if (quantity <= 0) {
      alert('Please enter a damaged quantity greater than 0.');
      return;
    }

    if (quantity > prod.stock) {
      alert(`Cannot record ${quantity} damaged units. Current stock is only ${prod.stock} units.`);
      return;
    }

    // Deduct damaged quantity from active stock
    prod.stock -= quantity;
    const lossValue = quantity * (prod.price || 0);

    const damageRecord = {
      id: 'dmg_' + Date.now(),
      date,
      productId: prod.id,
      productName: prod.name,
      sku: prod.sku,
      quantity,
      unitPrice: prod.price || 0,
      lossValue,
      reason,
      note,
      reportedBy: currentUser?.username || 'Staff'
    };

    sd.damagedGoods.unshift(damageRecord);
    saveState(true);
    window.closeDamageModal();
    renderInventory();
    renderDamagedGoodsLog();

    alert(`Damaged goods recorded! ${quantity} units of ${prod.name} deducted from active stock (Loss: ETB ${lossValue.toFixed(2)}).`);
  });
}

function renderDamagedGoodsLog() {
  const sd = getStoreData();
  const tbody = document.getElementById('damaged-table-body');
  const badge = document.getElementById('badge-damaged-count');
  const searchInput = document.getElementById('damaged-search');

  const totalUnitsEl = document.getElementById('damaged-total-units');
  const totalLossEl = document.getElementById('damaged-total-loss');
  const totalIncidentsEl = document.getElementById('damaged-total-incidents');

  if (!sd || !tbody) return;
  sd.damagedGoods = sd.damagedGoods || [];

  const totalUnits = sd.damagedGoods.reduce((s, d) => s + (d.quantity || 0), 0);
  const totalLoss = sd.damagedGoods.reduce((s, d) => s + (d.lossValue || 0), 0);

  if (badge) badge.textContent = sd.damagedGoods.length;
  if (totalUnitsEl) totalUnitsEl.textContent = `${totalUnits.toLocaleString()} Units`;
  if (totalLossEl) totalLossEl.textContent = `ETB ${totalLoss.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (totalIncidentsEl) totalIncidentsEl.textContent = `${sd.damagedGoods.length}`;

  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
  const filtered = sd.damagedGoods.filter(d => {
    if (!query) return true;
    return (d.productName || '').toLowerCase().includes(query) ||
           (d.sku || '').toLowerCase().includes(query) ||
           (d.reason || '').toLowerCase().includes(query) ||
           (d.date || '').includes(query);
  });

  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-secondary" style="padding:28px;">
      ${query ? 'No matching damaged goods found.' : '✓ No warehouse damaged goods recorded.'}
    </td></tr>`;
    return;
  }

  filtered.forEach(d => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${d.date}</td>
      <td>
        <strong>${d.productName}</strong>
        <div><code>${d.sku}</code></div>
      </td>
      <td class="text-right font-bold text-danger">${d.quantity}</td>
      <td class="text-right">ETB ${Number(d.unitPrice || 0).toFixed(2)}</td>
      <td class="text-right text-danger font-bold">ETB ${Number(d.lossValue || 0).toFixed(2)}</td>
      <td><span class="badge badge-danger">${d.reason}</span></td>
      <td>${d.note || '<span class="text-secondary">—</span>'}</td>
      <td class="text-center keeper-only">
        <button type="button" class="btn-icon btn-icon-delete" title="Delete record & restore stock" onclick="deleteDamageRecord('${d.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

const damagedSearchInput = document.getElementById('damaged-search');
if (damagedSearchInput) {
  damagedSearchInput.addEventListener('input', () => renderDamagedGoodsLog());
}

window.deleteDamageRecord = function(id) {
  const sd = getStoreData();
  if (!sd) return;
  const record = (sd.damagedGoods || []).find(d => d.id === id);
  if (!record) return;

  if (confirm(`Delete this record and restore ${record.quantity} units of ${record.productName} back to active inventory?`)) {
    const prod = (sd.products || []).find(p => p.id === record.productId);
    if (prod) prod.stock += record.quantity;
    sd.damagedGoods = sd.damagedGoods.filter(d => d.id !== id);
    saveState();
    renderInventory();
    renderDamagedGoodsLog();
  }
};

// --- MONTHLY INITIAL STOCK SNAPSHOTS ---
function recordInitialStockSnapshotInternal(month, date, note) {
  const sd = getStoreData();
  if (!sd) return null;
  sd.monthlySnapshots = sd.monthlySnapshots || [];

  const items = (sd.products || []).map(p => ({
    productId: p.id,
    productName: p.name,
    sku: p.sku,
    stock: p.stock,
    price: p.price || 0,
    value: (p.stock || 0) * (p.price || 0)
  }));

  const totalUnits = items.reduce((s, i) => s + i.stock, 0);
  const totalValuation = items.reduce((s, i) => s + i.value, 0);

  const snapshot = {
    id: 'snp_' + Date.now(),
    month,
    date: date || new Date().toISOString().split('T')[0],
    note: note || `Initial stock left from previous month for ${formatYearMonthDisplay(month)}`,
    items,
    totalUnits,
    totalValuation,
    recordedBy: currentUser?.username || 'Staff'
  };

  // Replace existing snapshot for this month if already present, or unshift
  const existingIdx = sd.monthlySnapshots.findIndex(s => s.month === month);
  if (existingIdx !== -1) {
    sd.monthlySnapshots[existingIdx] = snapshot;
  } else {
    sd.monthlySnapshots.unshift(snapshot);
  }

  return snapshot;
}

window.openSnapshotModal = function() {
  const sd = getStoreData();
  if (!sd) return;
  const modal = document.getElementById('snapshot-modal');
  const monthInput = document.getElementById('snapshot-month-input');
  const dateInput = document.getElementById('snapshot-date-input');
  const noteInput = document.getElementById('snapshot-note-input');

  const prodsEl = document.getElementById('snapshot-preview-prods');
  const unitsEl = document.getElementById('snapshot-preview-units');
  const valEl = document.getElementById('snapshot-preview-valuation');

  const currentYm = getCurrentYearMonth();
  if (monthInput) monthInput.value = currentYm;
  if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
  if (noteInput) noteInput.value = `Initial stock left from previous month for ${formatYearMonthDisplay(currentYm)}`;

  const prods = sd.products || [];
  const totalUnits = prods.reduce((s, p) => s + (p.stock || 0), 0);
  const totalValuation = prods.reduce((s, p) => s + ((p.stock || 0) * (p.price || 0)), 0);

  if (prodsEl) prodsEl.textContent = `${prods.length} Products`;
  if (unitsEl) unitsEl.textContent = `${totalUnits.toLocaleString()} Units`;
  if (valEl) valEl.textContent = `ETB ${totalValuation.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  if (modal) modal.classList.remove('d-none');
};

window.closeSnapshotModal = function() {
  const modal = document.getElementById('snapshot-modal');
  if (modal) modal.classList.add('d-none');
};

const btnCloseSnapshotModal = document.getElementById('btn-close-snapshot-modal');
const btnCancelSnapshot = document.getElementById('btn-cancel-snapshot');
if (btnCloseSnapshotModal) btnCloseSnapshotModal.addEventListener('click', window.closeSnapshotModal);
if (btnCancelSnapshot) btnCancelSnapshot.addEventListener('click', window.closeSnapshotModal);

// Snapshot Form Submit
const snapshotForm = document.getElementById('snapshot-form');
if (snapshotForm) {
  snapshotForm.addEventListener('submit', e => {
    e.preventDefault();
    const sd = getStoreData();
    if (!sd) return;

    const month = document.getElementById('snapshot-month-input').value;
    const date = document.getElementById('snapshot-date-input').value;
    const note = document.getElementById('snapshot-note-input').value.trim();

    if (!month) {
      alert('Please select an operating month.');
      return;
    }

    const snap = recordInitialStockSnapshotInternal(month, date, note);
    saveState(true);
    window.closeSnapshotModal();
    renderMonthlySnapshots();

    alert(`Initial stock left from previous month for ${formatYearMonthDisplay(month)} recorded successfully! Total: ${snap.totalUnits} units (ETB ${snap.totalValuation.toFixed(2)}).`);
  });
}

function renderMonthlySnapshots() {
  const sd = getStoreData();
  const tbody = document.getElementById('snapshots-table-body');
  const badge = document.getElementById('badge-snapshots-count');
  if (!sd || !tbody) return;
  sd.monthlySnapshots = sd.monthlySnapshots || [];

  if (badge) badge.textContent = sd.monthlySnapshots.length;

  tbody.innerHTML = '';
  if (sd.monthlySnapshots.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-secondary" style="padding:28px;">
      No monthly snapshots recorded yet. Capture previous month's remaining stock before restocking!
    </td></tr>`;
    return;
  }

  sd.monthlySnapshots.forEach(s => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${formatYearMonthDisplay(s.month)}</strong> <code>(${s.month})</code></td>
      <td>${s.date}</td>
      <td class="text-right"><strong>${(s.totalUnits || 0).toLocaleString()}</strong></td>
      <td class="text-right text-accent font-bold">ETB ${Number(s.totalValuation || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td>${s.recordedBy || 'Staff'}</td>
      <td class="text-center">
        <button type="button" class="btn btn-glass btn-xs" onclick="viewSnapshotDetails('${s.id}')" title="View Initial Stock Breakdown">
          View Breakdown
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.viewSnapshotDetails = function(id) {
  const sd = getStoreData();
  if (!sd) return;
  const snapshot = (sd.monthlySnapshots || []).find(s => s.id === id);
  if (!snapshot) return;

  const titleEl = document.getElementById('details-modal-title');
  const bodyEl = document.getElementById('details-modal-body');
  if (titleEl) titleEl.textContent = `Initial Stock Baseline • ${formatYearMonthDisplay(snapshot.month)}`;

  let itemsHtml = (snapshot.items || []).map(i => `
    <div class="settle-item-row">
      <div>
        <strong>${i.productName}</strong>
        <div class="text-secondary" style="font-size:0.75rem;"><code>${i.sku}</code> • @ ETB ${Number(i.price).toFixed(2)}</div>
      </div>
      <div class="text-right">
        <div><strong>${i.stock} units</strong></div>
        <div class="text-accent" style="font-size:0.8rem;">ETB ${Number(i.value).toFixed(2)}</div>
      </div>
    </div>
  `).join('');

  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="dashed-card" style="padding:14px; margin-bottom:14px;">
        <div class="flex justify-between align-center" style="margin-bottom:6px;">
          <span><strong>Period:</strong> ${formatYearMonthDisplay(snapshot.month)}</span>
          <span class="badge badge-success">Baseline Locked</span>
        </div>
        <div class="flex justify-between align-center" style="margin-bottom:6px;">
          <span><strong>Recorded Date:</strong> ${snapshot.date}</span>
          <span><strong>Recorded By:</strong> ${snapshot.recordedBy || 'Staff'}</span>
        </div>
        ${snapshot.note ? `<div style="font-size:0.8rem; color:var(--text-secondary); margin-top:4px;"><strong>Note:</strong> ${snapshot.note}</div>` : ''}
      </div>

      <div style="font-size:0.8rem; font-weight:700; text-transform:uppercase; color:var(--text-muted); margin-bottom:8px;">Initial Stock by Product:</div>
      <div style="max-height:240px; overflow-y:auto; margin-bottom:14px;">${itemsHtml}</div>

      <div class="flex justify-between align-center" style="border-top:1px solid var(--border); padding-top:10px;">
        <strong>Total Starting Units:</strong>
        <strong class="text-accent">${(snapshot.totalUnits || 0).toLocaleString()} Units</strong>
      </div>
      <div class="flex justify-between align-center" style="padding-top:4px;">
        <strong>Total Initial Valuation:</strong>
        <strong class="text-accent" style="font-size:1.15rem;">ETB ${Number(snapshot.totalValuation || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
      </div>
    `;
  }

  const modal = document.getElementById('details-modal');
  if (modal) modal.classList.remove('d-none');
};

const btnCloseDetailsModal = document.getElementById('btn-close-details-modal');
const btnCloseDetailsModalBottom = document.getElementById('btn-close-details-modal-bottom');
if (btnCloseDetailsModal) btnCloseDetailsModal.addEventListener('click', () => document.getElementById('details-modal')?.classList.add('d-none'));
if (btnCloseDetailsModalBottom) btnCloseDetailsModalBottom.addEventListener('click', () => document.getElementById('details-modal')?.classList.add('d-none'));


// ==================== ADMIN DASHBOARD: DAILY SALES & MONTHLY REPORT ====================

window.switchAdminSubtab = function(tab) {
  const btnDaily = document.getElementById('btn-admin-subtab-daily');
  const btnMonthly = document.getElementById('btn-admin-subtab-monthly');
  const btnManage = document.getElementById('btn-admin-subtab-manage');

  const paneDaily = document.getElementById('admin-pane-daily');
  const paneMonthly = document.getElementById('admin-pane-monthly');
  const paneManage = document.getElementById('admin-pane-manage');

  [btnDaily, btnMonthly, btnManage].forEach(b => b?.classList.remove('active'));
  [paneDaily, paneMonthly, paneManage].forEach(p => p?.classList.add('d-none'));

  if (tab === 'monthly') {
    btnMonthly?.classList.add('active');
    paneMonthly?.classList.remove('d-none');
    renderAdminMonthlyReport();
  } else if (tab === 'manage') {
    btnManage?.classList.add('active');
    paneManage?.classList.remove('d-none');
  } else {
    btnDaily?.classList.add('active');
    paneDaily?.classList.remove('d-none');
    renderAdminDailySales();
  }
};

let adminControlsInitialized = false;
function initAdminDashboardControls() {
  const dailyDateEl = document.getElementById('admin-daily-date');
  const dailyStoreEl = document.getElementById('admin-daily-store');
  const dailySearchEl = document.getElementById('admin-daily-search');

  const reportMonthEl = document.getElementById('admin-report-month');
  const reportStoreEl = document.getElementById('admin-report-store');
  const mrProdSearchEl = document.getElementById('mr-product-search');

  const today = new Date().toISOString().split('T')[0];
  const currentYm = getCurrentYearMonth();

  if (dailyDateEl && !dailyDateEl.value) dailyDateEl.value = today;
  if (reportMonthEl && !reportMonthEl.value) reportMonthEl.value = currentYm;

  // Populate store dropdowns preserving selection
  if (dailyStoreEl) {
    const prevDailyStore = dailyStoreEl.value || 'all';
    dailyStoreEl.innerHTML = '<option value="all">All Stores</option>';
    (state.stores || []).forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name;
      dailyStoreEl.appendChild(opt);
    });
    dailyStoreEl.value = [...dailyStoreEl.options].some(o => o.value === prevDailyStore) ? prevDailyStore : 'all';
  }

  if (reportStoreEl) {
    const prevRepStore = reportStoreEl.value || currentStoreId || 'all';
    reportStoreEl.innerHTML = '<option value="all">All Stores</option>';
    (state.stores || []).forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name;
      reportStoreEl.appendChild(opt);
    });
    reportStoreEl.value = [...reportStoreEl.options].some(o => o.value === prevRepStore) ? prevRepStore : 'all';
  }

  if (!adminControlsInitialized) {
    adminControlsInitialized = true;
    dailyDateEl?.addEventListener('change', () => renderAdminDailySales());
    dailyStoreEl?.addEventListener('change', () => renderAdminDailySales());
    dailySearchEl?.addEventListener('input', () => renderAdminDailySales());

    reportMonthEl?.addEventListener('change', () => renderAdminMonthlyReport());
    reportStoreEl?.addEventListener('change', () => renderAdminMonthlyReport());
    mrProdSearchEl?.addEventListener('input', () => renderAdminMonthlyReport());
  }
}

function getTargetStores(storeFilter) {
  const stores = state.stores || [];
  if (!storeFilter || storeFilter === 'all') return stores;
  return stores.filter(s => s.id === storeFilter);
}

// --- DAILY SALES DASHBOARD ---
window.renderAdminDailySales = function() {
  if (currentUser?.role !== 'owner') return;
  const dateEl = document.getElementById('admin-daily-date');
  const storeEl = document.getElementById('admin-daily-store');
  const searchEl = document.getElementById('admin-daily-search');
  const summaryBody = document.getElementById('admin-daily-summary-body');
  const detailBody = document.getElementById('admin-daily-detail-body');
  const subtitleEl = document.getElementById('admin-daily-summary-subtitle');

  if (!summaryBody || !detailBody) return;

  const targetDate = dateEl?.value || new Date().toISOString().split('T')[0];
  const storeFilter = storeEl?.value || 'all';
  const query = (searchEl?.value || '').toLowerCase().trim();
  const stores = getTargetStores(storeFilter);

  if (subtitleEl) subtitleEl.textContent = `Date: ${targetDate}`;

  let totalRevenue = 0;
  let totalUnitsSold = 0;
  let totalDamageLoss = 0;

  const summaryMap = {}; // key: storeId::sellerName
  const detailRows = [];

  stores.forEach(store => {
    const sd = (state.storeData && state.storeData[store.id]) || { products: [], trips: [], payments: [], damagedGoods: [] };

    // Warehouse damage on targetDate
    (sd.damagedGoods || []).forEach(d => {
      if (d.date === targetDate) {
        totalDamageLoss += Number(d.lossValue) || 0;
      }
    });

    (sd.trips || []).forEach(t => {
      if (t.date !== targetDate) return;
      const seller = (t.salesPersonName || t.driverName || 'Sales Person').trim();
      const sKey = `${store.id}::${seller}`;
      if (!summaryMap[sKey]) {
        summaryMap[sKey] = {
          storeName: store.name,
          seller,
          routes: 0,
          dispatched: 0,
          sold: 0,
          returned: 0,
          damaged: 0,
          revenue: 0,
          paid: 0
        };
      }
      summaryMap[sKey].routes += 1;

      const tripPaid = (sd.payments || [])
        .filter(p => p.tripId === t.id || (p.note && p.note.includes(t.id)))
        .reduce((sum, p) => sum + (p.type === 'credit' ? 0 : (Number(p.amount) || 0)), 0);
      summaryMap[sKey].paid += tripPaid;

      (t.dispatchData || []).forEach(d => {
        const dispQty = Number(d.quantity) || 0;
        const unitPrice = Number(d.price) || 0;
        let soldQty = 0;
        let retQty = 0;
        let dmgQty = 0;

        if (t.status === 'completed') {
          const r = (t.returnData || []).find(x => x.productId === d.productId) || { sold: 0, returned: 0, damaged: 0 };
          soldQty = Number(r.sold) || 0;
          retQty = Number(r.returned) || 0;
          dmgQty = Number(r.damaged) || 0;
        }

        const lineRev = soldQty * unitPrice;
        const lineDmgLoss = dmgQty * unitPrice;

        summaryMap[sKey].dispatched += dispQty;
        summaryMap[sKey].sold += soldQty;
        summaryMap[sKey].returned += retQty;
        summaryMap[sKey].damaged += dmgQty;
        summaryMap[sKey].revenue += lineRev;

        totalRevenue += lineRev;
        totalUnitsSold += soldQty;
        totalDamageLoss += lineDmgLoss;

        detailRows.push({
          storeName: store.name,
          seller,
          productName: d.productName || d.productId,
          status: t.status,
          dispatched: dispQty,
          sold: soldQty,
          returned: retQty,
          damaged: dmgQty,
          unitPrice,
          revenue: lineRev
        });
      });
    });
  });

  const summaryList = Object.values(summaryMap).sort((a, b) => b.revenue - a.revenue);

  const revEl = document.getElementById('admin-daily-revenue');
  const unitsEl = document.getElementById('admin-daily-units');
  const sellersEl = document.getElementById('admin-daily-sellers');
  const dmgEl = document.getElementById('admin-daily-damage');

  if (revEl) revEl.textContent = `ETB ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (unitsEl) unitsEl.textContent = totalUnitsSold.toLocaleString();
  if (sellersEl) sellersEl.textContent = summaryList.length;
  if (dmgEl) dmgEl.textContent = `ETB ${totalDamageLoss.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // Render Summary Table
  summaryBody.innerHTML = '';
  if (summaryList.length === 0) {
    summaryBody.innerHTML = `<tr><td colspan="9" class="text-center text-secondary" style="padding:24px;">No sales or dispatches recorded for ${targetDate}.</td></tr>`;
  } else {
    summaryList.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="badge badge-primary">${s.storeName}</span></td>
        <td><strong>${s.seller}</strong></td>
        <td class="text-center">${s.routes}</td>
        <td class="text-right">${s.dispatched}</td>
        <td class="text-right font-bold text-accent">${s.sold}</td>
        <td class="text-right text-secondary">${s.returned}</td>
        <td class="text-right ${s.damaged > 0 ? 'text-danger font-bold' : 'text-secondary'}">${s.damaged}</td>
        <td class="text-right font-bold">ETB ${s.revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td class="text-right text-accent">ETB ${s.paid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      `;
      summaryBody.appendChild(tr);
    });
  }

  // Render Detail Table ("Who Sold What")
  const filteredDetails = detailRows.filter(row => {
    if (!query) return true;
    return row.seller.toLowerCase().includes(query) ||
           row.productName.toLowerCase().includes(query) ||
           row.storeName.toLowerCase().includes(query);
  });

  detailBody.innerHTML = '';
  if (filteredDetails.length === 0) {
    detailBody.innerHTML = `<tr><td colspan="9" class="text-center text-secondary" style="padding:24px;">${query ? 'No matching sales lines found.' : 'No item sales details for this date.'}</td></tr>`;
  } else {
    filteredDetails.forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="badge badge-primary">${r.storeName}</span></td>
        <td><strong>${r.seller}</strong></td>
        <td>${r.productName} ${r.status === 'active' ? '<span class="badge badge-warning" style="margin-left:4px;">On Road</span>' : ''}</td>
        <td class="text-right">${r.dispatched}</td>
        <td class="text-right font-bold text-accent">${r.sold}</td>
        <td class="text-right text-secondary">${r.returned}</td>
        <td class="text-right ${r.damaged > 0 ? 'text-danger font-bold' : 'text-secondary'}">${r.damaged}</td>
        <td class="text-right">ETB ${r.unitPrice.toFixed(2)}</td>
        <td class="text-right font-bold">ETB ${r.revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      `;
      detailBody.appendChild(tr);
    });
  }
};

window.exportAdminDailyCSV = function() {
  const targetDate = document.getElementById('admin-daily-date')?.value || new Date().toISOString().split('T')[0];
  const storeFilter = document.getElementById('admin-daily-store')?.value || 'all';
  const stores = getTargetStores(storeFilter);

  const header = ['Date', 'Store', 'Sales Person', 'Product', 'Dispatched', 'Sold', 'Returned', 'Damaged', 'Unit Price (ETB)', 'Total Sales (ETB)'];
  const rows = [];

  stores.forEach(store => {
    const sd = (state.storeData && state.storeData[store.id]) || { trips: [] };
    (sd.trips || []).forEach(t => {
      if (t.date !== targetDate) return;
      const seller = (t.salesPersonName || t.driverName || 'Sales Person').trim();
      (t.dispatchData || []).forEach(d => {
        const r = t.status === 'completed'
          ? ((t.returnData || []).find(x => x.productId === d.productId) || { sold: 0, returned: 0, damaged: 0 })
          : { sold: 0, returned: 0, damaged: 0 };
        const rev = (Number(r.sold) || 0) * (Number(d.price) || 0);
        rows.push([targetDate, store.name, seller, d.productName, d.quantity, r.sold, r.returned, r.damaged || 0, Number(d.price).toFixed(2), rev.toFixed(2)]);
      });
    });
  });

  if (rows.length === 0) { alert('No daily sales data to export for ' + targetDate); return; }
  const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `daily_sales_${targetDate}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// --- MONTHLY REPORT ---
window.renderAdminMonthlyReport = function() {
  if (currentUser?.role !== 'owner') return;
  const monthEl = document.getElementById('admin-report-month');
  const storeEl = document.getElementById('admin-report-store');
  const searchEl = document.getElementById('mr-product-search');

  const movementBody = document.getElementById('mr-movement-body');
  const sellersSumBody = document.getElementById('mr-sellers-summary-body');
  const sellersDetBody = document.getElementById('mr-sellers-detail-body');
  const restocksBody = document.getElementById('mr-restocks-body');
  const damagedBody = document.getElementById('mr-damaged-body');
  const noticeEl = document.getElementById('admin-monthly-snapshot-notice');

  if (!movementBody) return;

  const targetMonth = monthEl?.value || getCurrentYearMonth();
  const storeFilter = storeEl?.value || 'all';
  const prodQuery = (searchEl?.value || '').toLowerCase().trim();
  const stores = getTargetStores(storeFilter);
  const isCurrentMonth = targetMonth === getCurrentYearMonth();

  let totalInitialUnits = 0, totalInitialVal = 0;
  let totalRestockUnits = 0, totalRestockVal = 0;
  let totalDamagedUnits = 0, totalDamagedVal = 0;
  let totalSoldUnits = 0, totalSoldVal = 0;
  let totalLeftUnits = 0, totalLeftVal = 0;

  const missingSnapshots = [];
  const productMap = {}; // keyed by sku || productId for cross-store aggregation when 'all'
  const sellerSummaryMap = {}; // keyed by store::seller
  const sellerDetailMap = {};  // keyed by store::seller::product
  const restockRows = [];
  const damageRows = [];

  function ensureProdEntry(key, sku, name, price) {
    if (!productMap[key]) {
      productMap[key] = {
        sku: sku || key,
        name: name || key,
        price: Number(price) || 0,
        initial: 0,
        hasInitial: false,
        restocked: 0,
        sold: 0,
        damaged: 0,
        liveStock: 0
      };
    }
    return productMap[key];
  }

  stores.forEach(store => {
    const sd = (state.storeData && state.storeData[store.id]) || { products: [], trips: [], restocks: [], damagedGoods: [], monthlySnapshots: [] };
    const prodKeyById = {};

    (sd.products || []).forEach(p => {
      const key = (p.sku || p.id).toUpperCase();
      prodKeyById[p.id] = key;
      const entry = ensureProdEntry(key, p.sku, p.name, p.price);
      entry.liveStock += Number(p.stock) || 0;
    });

    // 1. Initial Stock Snapshot for targetMonth
    const snap = (sd.monthlySnapshots || []).find(s => s.month === targetMonth);
    if (!snap) {
      missingSnapshots.push(store.name);
    } else {
      (snap.items || []).forEach(item => {
        const key = prodKeyById[item.productId] || (item.sku || item.productId).toUpperCase();
        const entry = ensureProdEntry(key, item.sku, item.productName, item.price);
        const qty = Number(item.stock) || 0;
        const val = Number(item.value) || (qty * entry.price);
        entry.initial += qty;
        entry.hasInitial = true;
        totalInitialUnits += qty;
        totalInitialVal += val;
      });
    }

    // 2. Factory Restocks in targetMonth
    (sd.restocks || []).forEach(r => {
      if (!(r.date || '').startsWith(targetMonth)) return;
      totalRestockUnits += Number(r.totalUnits) || 0;
      totalRestockVal += Number(r.totalValue) || 0;
      restockRows.push({
        storeName: store.name,
        date: r.date,
        invoiceNo: r.invoiceNo || '—',
        supplier: r.supplier || 'Factory',
        units: Number(r.totalUnits) || 0,
        value: Number(r.totalValue) || 0
      });

      (r.items || []).forEach(item => {
        const key = prodKeyById[item.productId] || (item.sku || item.productId).toUpperCase();
        const entry = ensureProdEntry(key, item.sku, item.productName, item.price);
        entry.restocked += Number(item.quantity) || 0;
      });
    });

    // 3. Warehouse Damaged Goods in targetMonth
    (sd.damagedGoods || []).forEach(d => {
      if (!(d.date || '').startsWith(targetMonth)) return;
      const qty = Number(d.quantity) || 0;
      const loss = Number(d.lossValue) || (qty * (Number(d.unitPrice) || 0));
      totalDamagedUnits += qty;
      totalDamagedVal += loss;

      const key = prodKeyById[d.productId] || (d.sku || d.productId).toUpperCase();
      const entry = ensureProdEntry(key, d.sku, d.productName, d.unitPrice);
      entry.damaged += qty;

      damageRows.push({
        date: d.date,
        source: `Warehouse (${store.name})`,
        product: d.productName || d.productId,
        qty,
        loss
      });
    });

    // 4. Sales & Route Return Damages in targetMonth
    (sd.trips || []).forEach(t => {
      if (t.status !== 'completed' || !(t.date || '').startsWith(targetMonth)) return;
      const seller = (t.salesPersonName || t.driverName || 'Sales Person').trim();
      const sKey = `${store.id}::${seller}`;
      if (!sellerSummaryMap[sKey]) {
        sellerSummaryMap[sKey] = { storeName: store.name, seller, routes: 0, units: 0, revenue: 0 };
      }
      sellerSummaryMap[sKey].routes += 1;

      (t.dispatchData || []).forEach(d => {
        const r = (t.returnData || []).find(x => x.productId === d.productId) || { sold: 0, damaged: 0 };
        const soldQty = Number(r.sold) || 0;
        const dmgQty = Number(r.damaged) || 0;
        const price = Number(d.price) || 0;
        const lineRev = soldQty * price;
        const lineDmgLoss = dmgQty * price;

        const prod = (sd.products || []).find(p => p.id === d.productId);
        const key = prodKeyById[d.productId] || (prod?.sku || d.productId).toUpperCase();
        const entry = ensureProdEntry(key, prod?.sku || '', d.productName, price);

        entry.sold += soldQty;
        entry.damaged += dmgQty;

        totalSoldUnits += soldQty;
        totalSoldVal += lineRev;

        if (dmgQty > 0) {
          totalDamagedUnits += dmgQty;
          totalDamagedVal += lineDmgLoss;
          damageRows.push({
            date: t.date,
            source: `Route: ${seller} (${store.name})`,
            product: d.productName || d.productId,
            qty: dmgQty,
            loss: lineDmgLoss
          });
        }

        if (soldQty > 0) {
          sellerSummaryMap[sKey].units += soldQty;
          sellerSummaryMap[sKey].revenue += lineRev;

          const detKey = `${sKey}::${key}`;
          if (!sellerDetailMap[detKey]) {
            sellerDetailMap[detKey] = { storeName: store.name, seller, product: d.productName || key, qty: 0, revenue: 0 };
          }
          sellerDetailMap[detKey].qty += soldQty;
          sellerDetailMap[detKey].revenue += lineRev;
        }
      });
    });
  });

  // Compute Left Stock for each product
  const movementList = Object.values(productMap).map(item => {
    let leftStock = item.liveStock;
    if (!isCurrentMonth && item.hasInitial) {
      leftStock = Math.max(0, item.initial + item.restocked - item.sold - item.damaged);
    }
    const leftVal = leftStock * item.price;
    totalLeftUnits += leftStock;
    totalLeftVal += leftVal;
    return { ...item, leftStock, leftVal };
  });

  // Snapshot Notice
  if (noticeEl) {
    if (missingSnapshots.length > 0) {
      noticeEl.textContent = `Note: No Initial Stock Snapshot recorded for ${formatYearMonthDisplay(targetMonth)} in: ${missingSnapshots.join(', ')}. Record it in Stock → Monthly Initial Stock to lock opening balances.`;
      noticeEl.classList.remove('d-none');
    } else {
      noticeEl.classList.add('d-none');
    }
  }

  // Update 5 Metric Cards
  const fmtMoney = v => `ETB ${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  document.getElementById('mr-initial-units').textContent = totalInitialUnits.toLocaleString();
  document.getElementById('mr-initial-val').textContent = fmtMoney(totalInitialVal);
  document.getElementById('mr-restock-units').textContent = totalRestockUnits.toLocaleString();
  document.getElementById('mr-restock-val').textContent = fmtMoney(totalRestockVal);
  document.getElementById('mr-damaged-units').textContent = totalDamagedUnits.toLocaleString();
  document.getElementById('mr-damaged-val').textContent = fmtMoney(totalDamagedVal);
  document.getElementById('mr-sold-units').textContent = totalSoldUnits.toLocaleString();
  document.getElementById('mr-sold-val').textContent = fmtMoney(totalSoldVal);
  document.getElementById('mr-left-units').textContent = totalLeftUnits.toLocaleString();
  document.getElementById('mr-left-val').textContent = fmtMoney(totalLeftVal);

  // Render A. Movement Table
  const filteredMove = movementList.filter(m => {
    if (!prodQuery) return true;
    return m.name.toLowerCase().includes(prodQuery) || m.sku.toLowerCase().includes(prodQuery);
  });

  movementBody.innerHTML = '';
  if (filteredMove.length === 0) {
    movementBody.innerHTML = '<tr><td colspan="8" class="text-center text-secondary" style="padding:24px;">No product records found.</td></tr>';
  } else {
    filteredMove.forEach(m => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><code>${m.sku}</code></td>
        <td><strong>${m.name}</strong></td>
        <td class="text-right">${m.hasInitial ? m.initial.toLocaleString() : '<span class="text-secondary">—</span>'}</td>
        <td class="text-right ${m.restocked > 0 ? 'text-accent font-bold' : 'text-secondary'}">${m.restocked > 0 ? '+' + m.restocked.toLocaleString() : '0'}</td>
        <td class="text-right ${m.sold > 0 ? 'font-bold' : 'text-secondary'}">${m.sold.toLocaleString()}</td>
        <td class="text-right ${m.damaged > 0 ? 'text-danger font-bold' : 'text-secondary'}">${m.damaged.toLocaleString()}</td>
        <td class="text-right font-bold">${m.leftStock.toLocaleString()}</td>
        <td class="text-right text-accent font-bold">${fmtMoney(m.leftVal)}</td>
      `;
      movementBody.appendChild(tr);
    });
  }

  // Render B1. Sellers Summary
  const sellersSum = Object.values(sellerSummaryMap).sort((a, b) => b.revenue - a.revenue);
  sellersSumBody.innerHTML = '';
  if (sellersSum.length === 0) {
    sellersSumBody.innerHTML = '<tr><td colspan="4" class="text-center text-secondary" style="padding:20px;">No completed sales in this month.</td></tr>';
  } else {
    sellersSum.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${s.seller}</strong> <span class="text-secondary" style="font-size:0.75rem;">(${s.storeName})</span></td>
        <td class="text-center">${s.routes}</td>
        <td class="text-right font-bold">${s.units.toLocaleString()}</td>
        <td class="text-right text-accent font-bold">${fmtMoney(s.revenue)}</td>
      `;
      sellersSumBody.appendChild(tr);
    });
  }

  // Render B2. Who Sold What Detail
  const sellersDet = Object.values(sellerDetailMap).sort((a, b) => b.revenue - a.revenue);
  sellersDetBody.innerHTML = '';
  if (sellersDet.length === 0) {
    sellersDetBody.innerHTML = '<tr><td colspan="4" class="text-center text-secondary" style="padding:20px;">No product sales in this month.</td></tr>';
  } else {
    sellersDet.forEach(d => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${d.seller}</strong></td>
        <td>${d.product}</td>
        <td class="text-right font-bold">${d.qty.toLocaleString()}</td>
        <td class="text-right text-accent font-bold">${fmtMoney(d.revenue)}</td>
      `;
      sellersDetBody.appendChild(tr);
    });
  }

  // Render C. Restocks in Month
  restocksBody.innerHTML = '';
  if (restockRows.length === 0) {
    restocksBody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary" style="padding:20px;">No factory restocks in this month.</td></tr>';
  } else {
    restockRows.forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${r.date}</td>
        <td><strong>${r.invoiceNo}</strong></td>
        <td>${r.supplier} <span class="text-secondary" style="font-size:0.75rem;">(${r.storeName})</span></td>
        <td class="text-right font-bold">${r.units.toLocaleString()}</td>
        <td class="text-right text-accent font-bold">${fmtMoney(r.value)}</td>
      `;
      restocksBody.appendChild(tr);
    });
  }

  // Render D. Damaged Goods in Month
  damagedBody.innerHTML = '';
  if (damageRows.length === 0) {
    damagedBody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary" style="padding:20px;">No damaged goods in this month.</td></tr>';
  } else {
    damageRows.forEach(d => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${d.date}</td>
        <td><span class="badge badge-warning">${d.source}</span></td>
        <td>${d.product}</td>
        <td class="text-right text-danger font-bold">${d.qty}</td>
        <td class="text-right text-danger font-bold">${fmtMoney(d.loss)}</td>
      `;
      damagedBody.appendChild(tr);
    });
  }
};

window.exportAdminMonthlyCSV = function() {
  const targetMonth = document.getElementById('admin-report-month')?.value || getCurrentYearMonth();
  const tbody = document.getElementById('mr-movement-body');
  if (!tbody) return;
  const trs = [...tbody.querySelectorAll('tr')];
  if (trs.length === 0 || trs[0].children.length < 8) {
    alert('No monthly report rows to export.');
    return;
  }
  const header = ['Month', 'SKU', 'Product Name', 'Initial Stock', 'Restocked', 'Sold', 'Damaged', 'Left Stock', 'Left Value (ETB)'];
  const rows = trs.map(tr => {
    const cells = [...tr.children].map(td => td.textContent.trim());
    return [targetMonth, ...cells];
  });
  const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `monthly_report_${targetMonth}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
