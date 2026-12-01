(() => {
  'use strict';

  // ==================== Constants & Storage Keys ====================
  const STORAGE_KEYS = {
    CONFIG: 'pet_config_v1',
    TRANSACTIONS: 'pet_transactions_v1',
    LAST_SYNC: 'pet_last_sync_v1',
    PENDING_QUEUE: 'pet_pending_queue_v1',
    FIRST_PROMPT_SEEN: 'pet_first_prompt_seen_v1',
  };

  const API_TIMEOUT_MS = 15000;
  const DEFAULT_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbzA_55E3GDlMoNwNX2NojUjrTz_GY1ykoQqMjPKnIYXNeffoMyHqt6usuV8XeOlf88f/exec';

  const THAI_MONTHS_FULL = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
  ];

  const THAI_MONTHS_SHORT = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ];

  const THAI_WEEKDAYS_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

  const CATEGORIES = {
    expense: [
      { id: 'อาหาร', label: 'อาหาร', icon: '🍜', bg: 'bg-orange-100 text-orange-700', color: '#f97316' },
      { id: 'กาแฟ/เครื่องดื่ม', label: 'กาแฟ/น้ำ', icon: '☕', bg: 'bg-amber-100 text-amber-700', color: '#f59e0b' },
      { id: 'เดินทาง', label: 'เดินทาง', icon: '🚆', bg: 'bg-sky-100 text-sky-700', color: '#0ea5e9' },
      { id: 'น้ำมัน/รถ', label: 'น้ำมัน/รถ', icon: '⛽', bg: 'bg-blue-100 text-blue-700', color: '#3b82f6' },
      { id: 'ช้อปปิ้ง', label: 'ช้อปปิ้ง', icon: '🛍️', bg: 'bg-pink-100 text-pink-700', color: '#ec4899' },
      { id: 'ของใช้ในบ้าน', label: 'ของใช้บ้าน', icon: '🧴', bg: 'bg-cyan-100 text-cyan-700', color: '#06b6d4' },
      { id: 'บิล/ค่าน้ำไฟ', label: 'บิล/น้ำไฟ', icon: '💡', bg: 'bg-yellow-100 text-yellow-700', color: '#eab308' },
      { id: 'เน็ต/มือถือ', label: 'เน็ต/มือถือ', icon: '📱', bg: 'bg-indigo-100 text-indigo-700', color: '#6366f1' },
      { id: 'ที่พัก', label: 'ที่พัก', icon: '🏠', bg: 'bg-violet-100 text-violet-700', color: '#8b5cf6' },
      { id: 'สุขภาพ', label: 'สุขภาพ', icon: '💊', bg: 'bg-emerald-100 text-emerald-700', color: '#10b981' },
      { id: 'ความงาม', label: 'ความงาม', icon: '💇', bg: 'bg-fuchsia-100 text-fuchsia-700', color: '#d946ef' },
      { id: 'บันเทิง', label: 'บันเทิง', icon: '🎬', bg: 'bg-purple-100 text-purple-700', color: '#a855f7' },
      { id: 'ท่องเที่ยว', label: 'ท่องเที่ยว', icon: '✈️', bg: 'bg-teal-100 text-teal-700', color: '#14b8a6' },
      { id: 'การศึกษา', label: 'การศึกษา', icon: '📚', bg: 'bg-lime-100 text-lime-700', color: '#84cc16' },
      { id: 'สัตว์เลี้ยง', label: 'สัตว์เลี้ยง', icon: '🐾', bg: 'bg-rose-100 text-rose-700', color: '#f43f5e' },
      { id: 'อื่นๆ', label: 'อื่นๆ', icon: '📦', bg: 'bg-slate-100 text-slate-700', color: '#64748b' },
    ],
    income: [
      { id: 'เงินเดือน', label: 'เงินเดือน', icon: '💼', bg: 'bg-emerald-100 text-emerald-700', color: '#10b981' },
      { id: 'โบนัส', label: 'โบนัส', icon: '🎁', bg: 'bg-teal-100 text-teal-700', color: '#14b8a6' },
      { id: 'ฟรีแลนซ์/เสริม', label: 'ฟรีแลนซ์', icon: '💻', bg: 'bg-sky-100 text-sky-700', color: '#0ea5e9' },
      { id: 'ขายของ', label: 'ขายของ', icon: '🛒', bg: 'bg-lime-100 text-lime-700', color: '#84cc16' },
      { id: 'ลงทุน/ปันผล', label: 'ลงทุน/ปันผล', icon: '📈', bg: 'bg-cyan-100 text-cyan-700', color: '#06b6d4' },
      { id: 'ดอกเบี้ย', label: 'ดอกเบี้ย', icon: '🏦', bg: 'bg-indigo-100 text-indigo-700', color: '#6366f1' },
      { id: 'ค่าเช่า', label: 'ค่าเช่า', icon: '🔑', bg: 'bg-violet-100 text-violet-700', color: '#8b5cf6' },
      { id: 'คืนเงิน', label: 'คืนเงิน', icon: '💸', bg: 'bg-blue-100 text-blue-700', color: '#3b82f6' },
      { id: 'ของขวัญ/ได้มา', label: 'ของขวัญ', icon: '🧧', bg: 'bg-amber-100 text-amber-700', color: '#f59e0b' },
      { id: 'อื่นๆ', label: 'อื่นๆ', icon: '✨', bg: 'bg-slate-100 text-slate-700', color: '#64748b' },
    ],
  };

  const currencyFormatter = new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // ==================== App State ====================
  const now = new Date();
  const state = {
    config: { webAppUrl: '', pin: '' },
    transactions: [],
    pendingQueue: [],
    lastSync: null,
    selectedYear: now.getFullYear(),
    selectedMonth: now.getMonth(), // 0-11
    activeTab: 'history', // 'history' | 'dashboard'
    dashboardType: 'expense', // 'expense' | 'income'
    filterType: 'all', // 'all' | 'expense' | 'income'
    filterCategory: 'all',
    isSyncing: false,
    editingId: null,
    pendingDeleteId: null,
  };

  let toastTimer = null;

  // ==================== DOM References ====================
  const els = {
    syncDot: document.getElementById('syncDot'),
    syncText: document.getElementById('syncText'),
    refreshBtn: document.getElementById('refreshBtn'),
    refreshIcon: document.getElementById('refreshIcon'),
    settingsBtn: document.getElementById('settingsBtn'),
    setupBanner: document.getElementById('setupBanner'),
    bannerSetupBtn: document.getElementById('bannerSetupBtn'),

    prevMonthBtn: document.getElementById('prevMonthBtn'),
    nextMonthBtn: document.getElementById('nextMonthBtn'),
    monthSelect: document.getElementById('monthSelect'),
    yearSelect: document.getElementById('yearSelect'),
    todayMonthBtn: document.getElementById('todayMonthBtn'),

    summaryCount: document.getElementById('summaryCount'),
    netBalance: document.getElementById('netBalance'),
    carryOverAmount: document.getElementById('carryOverAmount'),
    totalIncome: document.getElementById('totalIncome'),
    totalExpense: document.getElementById('totalExpense'),
    ratioWrap: document.getElementById('ratioWrap'),
    ratioLabel: document.getElementById('ratioLabel'),
    ratioBar: document.getElementById('ratioBar'),

    tabHistory: document.getElementById('tabHistory'),
    tabDashboard: document.getElementById('tabDashboard'),
    panelHistory: document.getElementById('panelHistory'),
    panelDashboard: document.getElementById('panelDashboard'),

    dashTypeBtns: Array.from(document.querySelectorAll('.dash-type-btn')),
    dashChartCard: document.getElementById('dashChartCard'),
    dashDonutSvg: document.getElementById('dashDonutSvg'),
    dashCenterLabel: document.getElementById('dashCenterLabel'),
    dashCenterAmount: document.getElementById('dashCenterAmount'),
    dashCenterSub: document.getElementById('dashCenterSub'),
    dashDailyAvg: document.getElementById('dashDailyAvg'),
    dashTopCategory: document.getElementById('dashTopCategory'),
    dashBreakdownSection: document.getElementById('dashBreakdownSection'),
    dashCategoryList: document.getElementById('dashCategoryList'),
    dashEmptyState: document.getElementById('dashEmptyState'),

    filterBtns: Array.from(document.querySelectorAll('.filter-btn')),
    categoryFilterRow: document.getElementById('categoryFilterRow'),
    txList: document.getElementById('txList'),
    emptyState: document.getElementById('emptyState'),
    fabAddBtn: document.getElementById('fabAddBtn'),
    toast: document.getElementById('toast'),

    // Bottom Sheet (Add / Edit)
    txDialog: document.getElementById('txDialog'),
    txDialogTitle: document.getElementById('txDialogTitle'),
    closeTxDialogBtn: document.getElementById('closeTxDialogBtn'),
    txForm: document.getElementById('txForm'),
    txId: document.getElementById('txId'),
    typeExpense: document.getElementById('typeExpense'),
    typeIncome: document.getElementById('typeIncome'),
    txAmount: document.getElementById('txAmount'),
    quickAmountRow: document.getElementById('quickAmountRow'),
    txAmountError: document.getElementById('txAmountError'),
    categoryGrid: document.getElementById('categoryGrid'),
    txCategoryError: document.getElementById('txCategoryError'),
    txDate: document.getElementById('txDate'),
    dateTodayBtn: document.getElementById('dateTodayBtn'),
    dateYesterdayBtn: document.getElementById('dateYesterdayBtn'),
    txDateError: document.getElementById('txDateError'),
    txNote: document.getElementById('txNote'),
    txSubmitBtn: document.getElementById('txSubmitBtn'),
    txDeleteBtn: document.getElementById('txDeleteBtn'),

    // Settings Modal
    settingsDialog: document.getElementById('settingsDialog'),
    closeSettingsBtn: document.getElementById('closeSettingsBtn'),
    settingsForm: document.getElementById('settingsForm'),
    cfgUrl: document.getElementById('cfgUrl'),
    cfgUrlError: document.getElementById('cfgUrlError'),
    cfgPin: document.getElementById('cfgPin'),
    cfgPinError: document.getElementById('cfgPinError'),
    togglePinBtn: document.getElementById('togglePinBtn'),
    eyeShowIcon: document.getElementById('eyeShowIcon'),
    eyeHideIcon: document.getElementById('eyeHideIcon'),
    settingsFeedback: document.getElementById('settingsFeedback'),
    saveSettingsBtn: document.getElementById('saveSettingsBtn'),
    testConnectionBtn: document.getElementById('testConnectionBtn'),
    clearCacheBtn: document.getElementById('clearCacheBtn'),

    // Confirm Delete Modal
    confirmDialog: document.getElementById('confirmDialog'),
    confirmSummary: document.getElementById('confirmSummary'),
    confirmCancelBtn: document.getElementById('confirmCancelBtn'),
    confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
  };

  // ==================== Modern Top-Layer Dialog Helpers ====================
  let supportsDisplayTransitionCache;

  function canTransitionDisplay() {
    if (supportsDisplayTransitionCache !== undefined) return supportsDisplayTransitionCache;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransitionCache;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
  }

  function openDialog(dialog) {
    dialog.removeAttribute('data-closing');
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  async function closeDialog(dialog) {
    if (!dialog.open) return;

    if (!supportsTopLayerExit()) {
      if (dialog.hasAttribute('data-closing')) return;
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 600)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    dialog.close();
  }

  function setupDialog(dialog) {
    // Route Esc / closedby cancel through animated exit helper
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeDialog(dialog);
    });

    // Fallback light-dismiss for browsers without <dialog closedby> (e.g., Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;

        if (!isInside) {
          closeDialog(dialog);
        }
      });
    }
  }

  // ==================== Storage & Cache Helpers ====================
  function readStorageJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeStorageJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn('LocalStorage write failed:', err);
    }
  }

  function loadLocalState() {
    const savedConfig = readStorageJson(STORAGE_KEYS.CONFIG, null);
    state.config = {
      webAppUrl: String(savedConfig?.webAppUrl || DEFAULT_WEB_APP_URL).trim(),
      pin: String(savedConfig?.pin || '').trim(),
    };

    const savedTx = readStorageJson(STORAGE_KEYS.TRANSACTIONS, []);
    state.transactions = Array.isArray(savedTx) ? savedTx : [];

    const savedQueue = readStorageJson(STORAGE_KEYS.PENDING_QUEUE, []);
    state.pendingQueue = Array.isArray(savedQueue) ? savedQueue : [];

    state.lastSync = localStorage.getItem(STORAGE_KEYS.LAST_SYNC) || null;
  }

  function saveTransactionsCache() {
    writeStorageJson(STORAGE_KEYS.TRANSACTIONS, state.transactions);
  }

  function savePendingQueue() {
    writeStorageJson(STORAGE_KEYS.PENDING_QUEUE, state.pendingQueue);
  }

  function saveConfig(webAppUrl, pin) {
    state.config = { webAppUrl: webAppUrl.trim(), pin: pin.trim() };
    writeStorageJson(STORAGE_KEYS.CONFIG, state.config);
  }

  function isConfigured() {
    return Boolean(state.config.webAppUrl && state.config.pin);
  }

  // ==================== Date & Formatting Helpers ====================
  function getTodayLocalISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getOffsetLocalISO(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatBaht(amount, { showSign = false } = {}) {
    const num = Number(amount) || 0;
    const absText = currencyFormatter.format(Math.abs(num));
    if (showSign) {
      if (num > 0) return `+฿${absText}`;
      if (num < 0) return `-฿${absText}`;
    } else if (num < 0) {
      return `-฿${absText}`;
    }
    return `฿${absText}`;
  }

  function formatThaiDateHeading(isoDate) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ''));
    if (!match) return isoDate || 'ไม่ระบุวันที่';

    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);
    const beYear = year + 543;
    const datePart = `${day} ${THAI_MONTHS_SHORT[monthIndex] || ''} ${beYear}`;

    const today = getTodayLocalISO();
    const yesterday = getOffsetLocalISO(-1);

    if (isoDate === today) return `วันนี้ · ${datePart}`;
    if (isoDate === yesterday) return `เมื่อวาน · ${datePart}`;

    const localDate = new Date(year, monthIndex, day);
    const weekday = THAI_WEEKDAYS_SHORT[localDate.getDay()] || '';
    return `${weekday} ${datePart}`;
  }

  function formatSyncTime(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  }

  function generateId() {
    if (window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }
    return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function getCategoryMeta(type, categoryName) {
    const list = CATEGORIES[type] || CATEGORIES.expense;
    const normalizedName = type === 'income' && categoryName === 'ลงทุน' ? 'ลงทุน/ปันผล' : categoryName;
    const found = list.find((c) => c.id === normalizedName);
    if (found) return found;
    return {
      id: categoryName || 'อื่นๆ',
      label: categoryName || 'อื่นๆ',
      icon: type === 'income' ? '💰' : '🏷️',
      bg: type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700',
      color: '#64748b',
    };
  }

  // ==================== Sync Status & Toast ====================
  function updateSyncBadge(status, customMessage) {
    const dotColors = {
      idle: 'bg-slate-400',
      syncing: 'bg-sky-500 animate-pulse',
      synced: 'bg-emerald-500',
      pending: 'bg-amber-500',
      error: 'bg-rose-500',
      unconfigured: 'bg-amber-400',
    };

    els.syncDot.className = `h-2 w-2 rounded-full shrink-0 ${dotColors[status] || dotColors.idle}`;
    els.refreshIcon.classList.toggle('is-spinning', status === 'syncing');
    els.refreshBtn.disabled = status === 'syncing';

    if (customMessage) {
      els.syncText.textContent = customMessage;
      return;
    }

    switch (status) {
      case 'unconfigured':
        els.syncText.textContent = 'โหมดในเครื่อง (ยังไม่เชื่อมต่อ)';
        break;
      case 'syncing':
        els.syncText.textContent = 'กำลังซิงก์ข้อมูล...';
        break;
      case 'synced': {
        const timeStr = formatSyncTime(state.lastSync);
        els.syncText.textContent = timeStr ? `ซิงก์แล้ว ${timeStr}` : 'ซิงก์ข้อมูลแล้ว';
        break;
      }
      case 'pending':
        els.syncText.textContent = `รอซิงก์ ${state.pendingQueue.length} รายการ`;
        break;
      case 'error':
        els.syncText.textContent = 'ซิงก์ไม่สำเร็จ (แสดงข้อมูลแคช)';
        break;
      default:
        els.syncText.textContent = 'พร้อมใช้งาน';
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2800);
  }

  // ==================== Apps Script API Client ====================
  async function callApi(action, payload = {}, overrideConfig = null) {
    const cfg = overrideConfig || state.config;
    if (!cfg.webAppUrl || !cfg.pin) {
      const err = new Error('ยังไม่ได้ตั้งค่า Web App URL หรือ PIN');
      err.code = 'NOT_CONFIGURED';
      throw err;
    }

    const body = JSON.stringify({
      action,
      pin: cfg.pin,
      ...payload,
    });

    try {
      const signal = typeof AbortSignal?.timeout === 'function'
        ? AbortSignal.timeout(API_TIMEOUT_MS)
        : undefined;

      // ใช้ text/plain เพื่อเป็น CORS Simple Request และเลี่ยง preflight OPTIONS ของ Apps Script
      const response = await fetch(cfg.webAppUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body,
        signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ไม่สามารถติดต่อ Google Apps Script ได้`);
      }

      const rawText = await response.text();
      let result;
      try {
        result = JSON.parse(rawText);
      } catch (parseErr) {
        throw new Error('เซิร์ฟเวอร์ตอบกลับไม่ใช่ JSON กรุณาตรวจสอบสิทธิ์ Web App (Who has access: Anyone)', {
          cause: parseErr,
        });
      }

      if (!result || result.ok !== true) {
        const apiErr = new Error(result?.message || 'คำขอไม่สำเร็จ');
        apiErr.code = result?.error || 'API_ERROR';
        throw apiErr;
      }

      return result;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'TimeoutError') {
        const timeoutErr = new Error('การเชื่อมต่อใช้เวลานานเกินไป กรุณาลองใหม่อีกครั้ง', { cause: err });
        timeoutErr.code = 'TIMEOUT';
        throw timeoutErr;
      }
      throw err;
    }
  }

  // ==================== Sync Engine ====================
  async function flushPendingQueue() {
    if (!isConfigured() || state.pendingQueue.length === 0) return true;

    const remaining = [];
    for (let i = 0; i < state.pendingQueue.length; i++) {
      const item = state.pendingQueue[i];
      try {
        if (item.action === 'add') {
          await callApi('add', { data: item.data });
        } else if (item.action === 'update') {
          await callApi('update', { data: item.data });
        } else if (item.action === 'delete') {
          await callApi('delete', { id: item.id });
        }
      } catch (err) {
        // ถ้า PIN ผิด ให้หยุดและแจ้งผู้ใช้ทันที
        if (err.code === 'UNAUTHORIZED') {
          remaining.push(...state.pendingQueue.slice(i));
          state.pendingQueue = remaining;
          savePendingQueue();
          throw err;
        }
        // ถ้าไม่พบรายการขณะลบ ถือว่าถูกลบไปแล้ว
        if (item.action === 'delete' && err.code === 'NOT_FOUND') {
          continue;
        }
        // กรณีเครือข่ายล่ม ให้เก็บรายการที่เหลือไว้ซิงก์รอบถัดไป
        remaining.push(...state.pendingQueue.slice(i));
        state.pendingQueue = remaining;
        savePendingQueue();
        return false;
      }
    }

    state.pendingQueue = remaining;
    savePendingQueue();
    return true;
  }

  async function syncFromServer({ manual = false } = {}) {
    if (!isConfigured()) {
      updateSyncBadge('unconfigured');
      if (manual) {
        showToast('กรุณาตั้งค่า Web App URL และ PIN ก่อนซิงก์');
        openSettingsModal();
      }
      return;
    }

    if (state.isSyncing) return;
    state.isSyncing = true;
    updateSyncBadge('syncing');

    try {
      const flushed = await flushPendingQueue();
      if (!flushed) {
        updateSyncBadge('pending');
        if (manual) showToast('ไม่สามารถเชื่อมต่อได้ ยังมีรายการรอซิงก์');
        return;
      }

      const res = await callApi('getAll');
      if (Array.isArray(res.data)) {
        state.transactions = res.data;
        saveTransactionsCache();
      }

      state.lastSync = res.serverTime || new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, state.lastSync);

      renderApp();
      updateSyncBadge('synced');
      if (manual) showToast('ซิงก์ข้อมูลล่าสุดเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Sync failed:', err);
      if (err.code === 'UNAUTHORIZED') {
        updateSyncBadge('error', 'รหัส PIN ไม่ถูกต้อง');
        showToast('รหัส PIN ไม่ถูกต้อง กรุณาตรวจสอบในหน้าตั้งค่า');
      } else if (state.pendingQueue.length > 0) {
        updateSyncBadge('pending');
        if (manual) showToast('ออฟไลน์: แสดงข้อมูลจากแคชในเครื่อง');
      } else {
        updateSyncBadge('error');
        if (manual) showToast(err.message || 'ซิงก์ข้อมูลไม่สำเร็จ');
      }
    } finally {
      state.isSyncing = false;
    }
  }

  async function pushMutation(action, payload) {
    if (!isConfigured()) {
      updateSyncBadge('unconfigured');
      return;
    }

    updateSyncBadge('syncing');
    try {
      const res = await callApi(action, payload);
      if ((action === 'add' || action === 'update') && res.data?.id) {
        const idx = state.transactions.findIndex((t) => t.id === res.data.id);
        if (idx !== -1) {
          state.transactions[idx] = res.data;
          saveTransactionsCache();
          renderApp();
        }
      }
      state.lastSync = res.serverTime || new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, state.lastSync);
      updateSyncBadge(state.pendingQueue.length > 0 ? 'pending' : 'synced');
    } catch (err) {
      console.error(`Mutation "${action}" failed:`, err);
      if (err.code === 'UNAUTHORIZED') {
        updateSyncBadge('error', 'รหัส PIN ไม่ถูกต้อง');
        showToast('ซิงก์ไม่สำเร็จ: รหัส PIN ไม่ถูกต้อง');
        return;
      }
      // เก็บลงคิวรอซิงก์เมื่อออนไลน์
      state.pendingQueue.push({
        opId: generateId(),
        action,
        data: payload.data,
        id: payload.id,
        createdAt: new Date().toISOString(),
      });
      savePendingQueue();
      updateSyncBadge('pending');
      showToast('บันทึกในเครื่องแล้ว จะซิงก์เมื่อออนไลน์');
    }
  }

  // ==================== Month/Year Picker & Filtering ====================
  function populateMonthYearSelectors() {
    const monthOptions = THAI_MONTHS_FULL.map((name, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = name;
      return opt;
    });
    els.monthSelect.replaceChildren(...monthOptions);

    // สร้างช่วงปีครอบคลุมปีปัจจุบันและปีที่มีในรายการ
    const yearsSet = new Set([now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1, state.selectedYear]);
    for (const tx of state.transactions) {
      const y = Number(String(tx.date || '').slice(0, 4));
      if (y >= 2000 && y <= 2100) yearsSet.add(y);
    }

    const sortedYears = Array.from(yearsSet).toSorted((a, b) => b - a);
    const yearOptions = sortedYears.map((y) => {
      const opt = document.createElement('option');
      opt.value = String(y);
      opt.textContent = `พ.ศ. ${y + 543}`;
      return opt;
    });
    els.yearSelect.replaceChildren(...yearOptions);

    els.monthSelect.value = String(state.selectedMonth);
    els.yearSelect.value = String(state.selectedYear);

    const isCurrentMonth =
      state.selectedYear === now.getFullYear() && state.selectedMonth === now.getMonth();
    els.todayMonthBtn.hidden = isCurrentMonth;
  }

  function shiftMonth(delta) {
    const d = new Date(state.selectedYear, state.selectedMonth + delta, 1);
    state.selectedYear = d.getFullYear();
    state.selectedMonth = d.getMonth();
    state.filterCategory = 'all';
    renderApp();
  }

  function getSelectedMonthPrefix() {
    return `${state.selectedYear}-${String(state.selectedMonth + 1).padStart(2, '0')}`;
  }

  function getMonthTransactions() {
    const prefix = getSelectedMonthPrefix();
    return state.transactions.filter((tx) => String(tx.date || '').startsWith(prefix));
  }

  function getCarryOverBalance() {
    const prefix = getSelectedMonthPrefix();
    let carryOver = 0;
    for (const tx of state.transactions) {
      const dateStr = String(tx.date || '').trim();
      if (!/^\d{4}-\d{2}/.test(dateStr)) continue;
      if (dateStr.slice(0, 7) < prefix) {
        const amt = Number(tx.amount) || 0;
        carryOver += tx.type === 'income' ? amt : -amt;
      }
    }
    return Math.round(carryOver * 100) / 100;
  }

  // ==================== Rendering ====================
  function renderSummary(monthItems) {
    const carryOver = getCarryOverBalance();
    let income = 0;
    let expense = 0;

    for (const tx of monthItems) {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') income += amt;
      else expense += amt;
    }

    const net = Math.round((carryOver + income - expense) * 100) / 100;
    const availableFunds = Math.round((carryOver + income) * 100) / 100;

    els.summaryCount.textContent = `${monthItems.length} รายการ`;
    els.netBalance.textContent = formatBaht(net);
    els.netBalance.classList.toggle('text-rose-300', net < 0);
    els.netBalance.classList.toggle('text-white', net >= 0);

    els.carryOverAmount.textContent = formatBaht(carryOver, { showSign: carryOver !== 0 });
    els.carryOverAmount.className = `font-semibold tabular-nums shrink-0 ${
      carryOver > 0 ? 'text-sky-300' : carryOver < 0 ? 'text-rose-300' : 'text-slate-200'
    }`;

    els.totalIncome.textContent = formatBaht(income);
    els.totalExpense.textContent = formatBaht(expense);

    if (availableFunds > 0) {
      const pct = Math.round((expense / availableFunds) * 100);
      els.ratioWrap.hidden = false;
      els.ratioLabel.textContent = `${pct}%`;
      els.ratioBar.style.width = `${Math.min(pct, 100)}%`;
      els.ratioBar.className = `h-full rounded-full transition-all duration-300 ${
        pct > 100 ? 'bg-rose-400' : pct > 80 ? 'bg-amber-400' : 'bg-emerald-400'
      }`;
    } else if (expense > 0) {
      els.ratioWrap.hidden = false;
      els.ratioLabel.textContent = 'ใช้เกินงบที่มี';
      els.ratioBar.style.width = '100%';
      els.ratioBar.className = 'h-full rounded-full transition-all duration-300 bg-rose-400';
    } else {
      els.ratioWrap.hidden = true;
    }
  }

  function groupByDate(items) {
    if (typeof Object.groupBy === 'function') {
      return Object.groupBy(items, (tx) => tx.date || 'unknown');
    }
    const groups = Object.create(null);
    for (const tx of items) {
      const key = tx.date || 'unknown';
      if (!groups[key]) groups[key] = [];
      groups[key].push(tx);
    }
    return groups;
  }

  function renderCategoryFilterChips(monthItems) {
    const typeFiltered =
      state.filterType === 'all'
        ? monthItems
        : monthItems.filter((tx) => tx.type === state.filterType);

    const byCategory =
      typeof Object.groupBy === 'function'
        ? Object.groupBy(typeFiltered, (tx) => tx.category || 'อื่นๆ')
        : groupByDateFallback(typeFiltered, (tx) => tx.category || 'อื่นๆ');

    const entries = Object.keys(byCategory)
      .map((catName) => {
        const list = byCategory[catName] ?? [];
        let total = 0;
        for (const item of list) {
          total += Number(item.amount) || 0;
        }
        const sampleType = list[0]?.type || 'expense';
        return {
          name: catName,
          total: Math.round(total * 100) / 100,
          meta: getCategoryMeta(sampleType, catName),
        };
      })
      .toSorted((a, b) => b.total - a.total);

    if (state.filterCategory !== 'all' && !entries.some((e) => e.name === state.filterCategory)) {
      state.filterCategory = 'all';
    }

    if (entries.length <= 1 && state.filterCategory === 'all') {
      els.categoryFilterRow.hidden = true;
      els.categoryFilterRow.replaceChildren();
      return;
    }

    els.categoryFilterRow.hidden = false;

    const compactFmt = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 0 });
    const buildChip = (id, labelText, isActive) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(isActive));
      btn.className = isActive
        ? 'inline-flex items-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xs min-h-[36px] tabular-nums'
        : 'inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[36px] tabular-nums';
      btn.textContent = labelText;
      btn.addEventListener('click', () => {
        state.filterCategory = state.filterCategory === id && id !== 'all' ? 'all' : id;
        renderApp();
      });
      return btn;
    };

    const chips = [
      buildChip('all', 'ทุกหมวด', state.filterCategory === 'all'),
      ...entries.map((e) =>
        buildChip(
          e.name,
          `${e.meta.icon} ${e.name} ฿${compactFmt.format(e.total)}`,
          state.filterCategory === e.name,
        )
      ),
    ];

    els.categoryFilterRow.replaceChildren(...chips);
  }

  function groupByDateFallback(items, getKey) {
    const groups = Object.create(null);
    for (const item of items) {
      const key = getKey(item);
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    }
    return groups;
  }

  function renderTransactionList(monthItems) {
    const byType =
      state.filterType === 'all'
        ? monthItems
        : monthItems.filter((tx) => tx.type === state.filterType);

    const filtered =
      state.filterCategory === 'all'
        ? byType
        : byType.filter((tx) => (tx.category || 'อื่นๆ') === state.filterCategory);

    if (filtered.length === 0) {
      els.txList.replaceChildren();
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;

    const sorted = filtered.toSorted((a, b) => {
      const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
      if (dateCmp !== 0) return dateCmp;
      return String(b.updated_at || '').localeCompare(String(a.updated_at || ''));
    });

    const grouped = groupByDate(sorted);
    const dateKeys = Object.keys(grouped).toSorted((a, b) => b.localeCompare(a));

    const fragments = dateKeys.map((dateKey, groupIndex) => {
      const dayItems = grouped[dateKey] ?? [];
      let dayNet = 0;
      for (const item of dayItems) {
        dayNet += item.type === 'income' ? Number(item.amount) || 0 : -(Number(item.amount) || 0);
      }

      const section = document.createElement('section');
      section.className = 'space-y-2 tx-group-enter';
      section.style.animationDelay = `${Math.min(groupIndex * 35, 180)}ms`;

      // Date Header
      const header = document.createElement('div');
      header.className = 'flex items-center justify-between px-1';

      const dateHeading = document.createElement('h3');
      dateHeading.className = 'text-xs font-semibold text-slate-500';
      dateHeading.textContent = formatThaiDateHeading(dateKey);

      const subtotal = document.createElement('span');
      subtotal.className = `text-xs font-semibold tabular-nums ${
        dayNet > 0 ? 'text-emerald-600' : dayNet < 0 ? 'text-rose-600' : 'text-slate-500'
      }`;
      subtotal.textContent = formatBaht(dayNet, { showSign: true });

      header.append(dateHeading, subtotal);

      // Day Card
      const card = document.createElement('div');
      card.className = 'overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs divide-y divide-slate-100';

      const rows = dayItems.map((tx) => {
        const meta = getCategoryMeta(tx.type, tx.category);
        const isIncome = tx.type === 'income';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left hover:bg-slate-50 active:bg-slate-100 transition min-h-[60px]';
        btn.dataset.txId = tx.id;

        const left = document.createElement('div');
        left.className = 'flex items-center gap-3 min-w-0';

        const iconBox = document.createElement('span');
        iconBox.className = `flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg ${meta.bg}`;
        iconBox.setAttribute('aria-hidden', 'true');
        iconBox.textContent = meta.icon;

        const textWrap = document.createElement('div');
        textWrap.className = 'min-w-0';

        const catTitle = document.createElement('p');
        catTitle.className = 'text-sm font-semibold text-slate-900 truncate';
        catTitle.textContent = tx.category || meta.label;

        textWrap.appendChild(catTitle);

        if (tx.note) {
          const noteEl = document.createElement('p');
          noteEl.className = 'text-xs text-slate-500 truncate mt-0.5';
          noteEl.textContent = tx.note;
          textWrap.appendChild(noteEl);
        }

        left.append(iconBox, textWrap);

        const amountEl = document.createElement('span');
        amountEl.className = `shrink-0 text-sm font-bold tabular-nums ${
          isIncome ? 'text-emerald-600' : 'text-rose-600'
        }`;
        amountEl.textContent = formatBaht(isIncome ? tx.amount : -tx.amount, { showSign: true });

        btn.append(left, amountEl);
        btn.addEventListener('click', () => openEditTransaction(tx.id));
        return btn;
      });

      card.replaceChildren(...rows);
      section.append(header, card);
      return section;
    });

    els.txList.replaceChildren(...fragments);
  }

  function renderFilterButtons() {
    for (const btn of els.filterBtns) {
      const isActive = btn.dataset.filter === state.filterType;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.className = isActive
        ? 'filter-btn flex-1 rounded-xl py-2 text-xs font-semibold transition min-h-[40px] bg-white text-slate-900 shadow-xs'
        : 'filter-btn flex-1 rounded-xl py-2 text-xs font-semibold transition min-h-[40px] text-slate-600 hover:text-slate-900';
    }
  }

  function setActiveTab(tabName) {
    state.activeTab = tabName === 'dashboard' ? 'dashboard' : 'history';
    const isDash = state.activeTab === 'dashboard';

    els.tabHistory.setAttribute('aria-selected', String(!isDash));
    els.tabDashboard.setAttribute('aria-selected', String(isDash));
    els.tabHistory.tabIndex = isDash ? -1 : 0;
    els.tabDashboard.tabIndex = isDash ? 0 : -1;

    els.panelHistory.hidden = isDash;
    els.panelDashboard.hidden = !isDash;
  }

  function renderDashboard(monthItems) {
    const type = state.dashboardType === 'income' ? 'income' : 'expense';
    const isIncome = type === 'income';

    for (const btn of els.dashTypeBtns) {
      const active = btn.dataset.dashType === type;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'dash-type-btn flex-1 rounded-xl py-2 text-xs font-semibold transition min-h-[40px] bg-white text-slate-900 shadow-xs'
        : 'dash-type-btn flex-1 rounded-xl py-2 text-xs font-semibold transition min-h-[40px] text-slate-600 hover:text-slate-900';
    }

    const filtered = monthItems.filter((tx) => tx.type === type);
    if (filtered.length === 0) {
      els.dashChartCard.hidden = true;
      els.dashBreakdownSection.hidden = true;
      els.dashEmptyState.hidden = false;
      els.dashDonutSvg.replaceChildren();
      els.dashCategoryList.replaceChildren();
      return;
    }

    els.dashChartCard.hidden = false;
    els.dashBreakdownSection.hidden = false;
    els.dashEmptyState.hidden = true;

    const byCategory =
      typeof Object.groupBy === 'function'
        ? Object.groupBy(filtered, (tx) => tx.category || 'อื่นๆ')
        : groupByDateFallback(filtered, (tx) => tx.category || 'อื่นๆ');

    let grandTotal = 0;
    const entries = Object.keys(byCategory)
      .map((catName) => {
        const list = byCategory[catName] ?? [];
        let sum = 0;
        for (const item of list) {
          sum += Number(item.amount) || 0;
        }
        sum = Math.round(sum * 100) / 100;
        grandTotal += sum;
        return {
          name: catName,
          amount: sum,
          count: list.length,
          meta: getCategoryMeta(type, catName),
        };
      })
      .toSorted((a, b) => b.amount - a.amount);

    grandTotal = Math.round(grandTotal * 100) / 100;
    for (const entry of entries) {
      entry.pct = grandTotal > 0 ? (entry.amount / grandTotal) * 100 : 0;
    }

    // Center summary defaults
    const defaultLabel = isIncome ? 'รายรับเดือนนี้' : 'รายจ่ายเดือนนี้';
    const defaultAmount = formatBaht(grandTotal);
    const defaultSub = `${entries.length} หมวด · ${filtered.length} รายการ`;

    const setCenterText = (label, amountText, subText) => {
      els.dashCenterLabel.textContent = label;
      els.dashCenterAmount.textContent = amountText;
      els.dashCenterSub.textContent = subText;
    };
    setCenterText(defaultLabel, defaultAmount, defaultSub);

    // Daily average (elapsed days if current month, else days in selected month)
    const today = new Date();
    const isCurrentMonth =
      state.selectedYear === today.getFullYear() && state.selectedMonth === today.getMonth();
    const daysDivisor = isCurrentMonth
      ? Math.max(today.getDate(), 1)
      : new Date(state.selectedYear, state.selectedMonth + 1, 0).getDate();
    els.dashDailyAvg.textContent = formatBaht(grandTotal / daysDivisor);

    const top = entries[0];
    els.dashTopCategory.textContent = `${top.meta.icon} ${top.name} (${Math.round(top.pct)}%)`;

    // Build SVG Donut Chart
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const radius = 64;
    const circumference = 2 * Math.PI * radius;

    const track = document.createElementNS(SVG_NS, 'circle');
    track.setAttribute('cx', '90');
    track.setAttribute('cy', '90');
    track.setAttribute('r', String(radius));
    track.setAttribute('fill', 'none');
    track.setAttribute('stroke', '#f1f5f9');
    track.setAttribute('stroke-width', '22');

    const group = document.createElementNS(SVG_NS, 'g');
    group.setAttribute('transform', 'rotate(-90 90 90)');

    let offset = 0;
    for (const entry of entries) {
      const segLen = (entry.pct / 100) * circumference;
      const slice = document.createElementNS(SVG_NS, 'circle');
      slice.setAttribute('cx', '90');
      slice.setAttribute('cy', '90');
      slice.setAttribute('r', String(radius));
      slice.setAttribute('fill', 'none');
      slice.setAttribute('stroke', entry.meta.color || '#64748b');
      slice.setAttribute('stroke-width', '22');
      slice.setAttribute('stroke-dasharray', `${segLen} ${circumference}`);
      slice.setAttribute('stroke-dashoffset', String(-offset));
      slice.setAttribute('class', 'donut-slice');
      slice.setAttribute('tabindex', '0');
      slice.setAttribute('role', 'button');
      slice.setAttribute('aria-label', `${entry.name} ${formatBaht(entry.amount)} (${entry.pct.toFixed(1)}%)`);

      const highlightSlice = () =>
        setCenterText(`${entry.meta.icon} ${entry.name}`, formatBaht(entry.amount), `${entry.pct.toFixed(1)}% · ${entry.count} รายการ`);
      const resetSlice = () => setCenterText(defaultLabel, defaultAmount, defaultSub);
      const drillDown = () => {
        state.filterType = type;
        state.filterCategory = entry.name;
        setActiveTab('history');
        renderApp();
      };

      slice.addEventListener('mouseenter', highlightSlice);
      slice.addEventListener('focus', highlightSlice);
      slice.addEventListener('mouseleave', resetSlice);
      slice.addEventListener('blur', resetSlice);
      slice.addEventListener('click', drillDown);
      slice.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          drillDown();
        }
      });

      group.appendChild(slice);
      offset += segLen;
    }

    els.dashDonutSvg.replaceChildren(track, group);

    // Build Ranked Category Cards
    const cards = entries.map((entry) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-xs hover:bg-slate-50 transition';

      const topRow = document.createElement('div');
      topRow.className = 'flex items-center justify-between gap-3';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-3 min-w-0';

      const iconBox = document.createElement('span');
      iconBox.className = `flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${entry.meta.bg}`;
      iconBox.setAttribute('aria-hidden', 'true');
      iconBox.textContent = entry.meta.icon;

      const nameWrap = document.createElement('div');
      nameWrap.className = 'min-w-0';

      const nameEl = document.createElement('p');
      nameEl.className = 'text-sm font-semibold text-slate-900 truncate';
      nameEl.textContent = entry.name;

      const countEl = document.createElement('p');
      countEl.className = 'text-[11px] text-slate-500 tabular-nums';
      countEl.textContent = `${entry.count} รายการ`;

      nameWrap.append(nameEl, countEl);
      left.append(iconBox, nameWrap);

      const right = document.createElement('div');
      right.className = 'text-right shrink-0';

      const amtEl = document.createElement('p');
      amtEl.className = `text-sm font-bold tabular-nums ${isIncome ? 'text-emerald-600' : 'text-slate-900'}`;
      amtEl.textContent = formatBaht(entry.amount);

      const pctEl = document.createElement('p');
      pctEl.className = 'text-[11px] font-semibold text-slate-500 tabular-nums';
      pctEl.textContent = `${entry.pct.toFixed(1)}%`;

      right.append(amtEl, pctEl);
      topRow.append(left, right);

      const trackBar = document.createElement('div');
      trackBar.className = 'mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100';

      const fillBar = document.createElement('div');
      fillBar.className = 'h-full rounded-full transition-all duration-300';
      fillBar.style.width = `${Math.max(entry.pct, 2)}%`;
      fillBar.style.backgroundColor = entry.meta.color || '#64748b';

      trackBar.appendChild(fillBar);
      btn.append(topRow, trackBar);

      btn.addEventListener('click', () => {
        state.filterType = type;
        state.filterCategory = entry.name;
        setActiveTab('history');
        renderApp();
      });

      return btn;
    });

    els.dashCategoryList.replaceChildren(...cards);
  }

  function renderApp() {
    els.setupBanner.hidden = isConfigured();
    populateMonthYearSelectors();
    renderFilterButtons();
    const monthItems = getMonthTransactions();
    renderSummary(monthItems);
    renderCategoryFilterChips(monthItems);
    renderTransactionList(monthItems);
    renderDashboard(monthItems);
  }

  // ==================== Bottom Sheet: Add / Edit Transaction ====================
  function renderCategoryGrid(type, selectedCategory = '') {
    const list = CATEGORIES[type] || CATEGORIES.expense;
    const defaultCat = selectedCategory && list.some((c) => c.id === selectedCategory)
      ? selectedCategory
      : list[0].id;

    // กรณีข้อมูลเดิมใน Sheet มีหมวดหมู่ที่ไม่ได้อยู่ในลิสต์มาตรฐาน ให้เพิ่มเข้าไปด้วยเพื่อไม่ให้ค่าหายตอนแก้ไข
    const items = list.some((c) => c.id === selectedCategory) || !selectedCategory
      ? list
      : [...list, { id: selectedCategory, label: selectedCategory, icon: '🏷️', bg: 'bg-slate-100 text-slate-700' }];

    const nodes = items.map((cat, idx) => {
      const wrap = document.createElement('div');
      const inputId = `cat-${type}-${idx}`;

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'category';
      input.id = inputId;
      input.value = cat.id;
      input.dataset.type = type;
      input.className = 'visually-hidden radio-card-input cat-radio';
      input.checked = (selectedCategory || defaultCat) === cat.id;
      input.addEventListener('change', () => clearFieldError(null, els.txCategoryError));

      const label = document.createElement('label');
      label.htmlFor = inputId;
      label.className = 'radio-card-label cat-card flex min-h-[64px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-slate-200 bg-white px-1 py-2 text-center transition hover:bg-slate-50';

      const iconSpan = document.createElement('span');
      iconSpan.className = 'text-xl leading-none';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = cat.icon;

      const textSpan = document.createElement('span');
      textSpan.className = 'text-[11px] font-semibold text-slate-700 leading-tight line-clamp-1';
      textSpan.textContent = cat.label;

      label.append(iconSpan, textSpan);
      wrap.append(input, label);
      return wrap;
    });

    els.categoryGrid.replaceChildren(...nodes);
  }

  function clearFieldError(inputEl, errorEl) {
    if (inputEl) {
      inputEl.removeAttribute('aria-invalid');
      inputEl.setCustomValidity('');
    }
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function setFieldError(inputEl, errorEl, message) {
    if (inputEl) {
      inputEl.setAttribute('aria-invalid', 'true');
      inputEl.setCustomValidity(message);
    }
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
  }

  function parseAmountInput(raw) {
    const normalized = String(raw || '').replace(/,/g, '').trim();
    if (!/^\d+(\.\d{0,2})?$/.test(normalized)) return NaN;
    return Number(normalized);
  }

  function validateAmountField() {
    const val = parseAmountInput(els.txAmount.value);
    if (!els.txAmount.value.trim()) {
      setFieldError(els.txAmount, els.txAmountError, 'กรุณากรอกจำนวนเงิน');
      return false;
    }
    if (!Number.isFinite(val) || val <= 0) {
      setFieldError(els.txAmount, els.txAmountError, 'กรุณากรอกจำนวนเงินที่มากกว่า 0 (ทศนิยมไม่เกิน 2 ตำแหน่ง)');
      return false;
    }
    clearFieldError(els.txAmount, els.txAmountError);
    return true;
  }

  function validateDateField() {
    const dateVal = els.txDate.value.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
      setFieldError(els.txDate, els.txDateError, 'กรุณาเลือกวันที่ให้ถูกต้อง');
      return false;
    }
    clearFieldError(els.txDate, els.txDateError);
    return true;
  }

  function syncQuickDateButtons() {
    const today = getTodayLocalISO();
    const yesterday = getOffsetLocalISO(-1);
    const current = els.txDate.value;

    const activeCls = 'rounded-lg border border-slate-900 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white min-h-[32px]';
    const idleCls = 'rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 min-h-[32px]';

    els.dateTodayBtn.className = current === today ? activeCls : idleCls;
    els.dateYesterdayBtn.className = current === yesterday ? activeCls : idleCls;
    els.dateTodayBtn.setAttribute('aria-pressed', String(current === today));
    els.dateYesterdayBtn.setAttribute('aria-pressed', String(current === yesterday));
  }

  function openAddTransaction() {
    state.editingId = null;
    els.txForm.reset();
    els.txId.value = '';
    els.txDialogTitle.textContent = 'จดรายการใหม่';
    els.txSubmitBtn.textContent = 'บันทึกรายการ';
    els.txDeleteBtn.hidden = true;

    els.typeExpense.checked = true;
    els.txDate.value = getTodayLocalISO();
    syncQuickDateButtons();
    renderCategoryGrid('expense');

    clearFieldError(els.txAmount, els.txAmountError);
    clearFieldError(els.txDate, els.txDateError);
    clearFieldError(null, els.txCategoryError);

    openDialog(els.txDialog);
    requestAnimationFrame(() => els.txAmount.focus());
  }

  function openEditTransaction(id) {
    const tx = state.transactions.find((item) => item.id === id);
    if (!tx) return;

    state.editingId = tx.id;
    els.txId.value = tx.id;
    els.txDialogTitle.textContent = 'แก้ไขรายการ';
    els.txSubmitBtn.textContent = 'บันทึกการแก้ไข';
    els.txDeleteBtn.hidden = false;

    const type = tx.type === 'income' ? 'income' : 'expense';
    els.typeIncome.checked = type === 'income';
    els.typeExpense.checked = type === 'expense';

    els.txAmount.value = String(Number(tx.amount) || '');
    els.txDate.value = tx.date || getTodayLocalISO();
    syncQuickDateButtons();
    els.txNote.value = tx.note || '';
    renderCategoryGrid(type, tx.category);

    clearFieldError(els.txAmount, els.txAmountError);
    clearFieldError(els.txDate, els.txDateError);
    clearFieldError(null, els.txCategoryError);

    openDialog(els.txDialog);
  }

  async function handleTransactionSubmit(event) {
    event.preventDefault();

    const isAmountValid = validateAmountField();
    const isDateValid = validateDateField();
    const selectedCategoryEl = els.txForm.querySelector('input[name="category"]:checked');

    if (!selectedCategoryEl) {
      setFieldError(null, els.txCategoryError, 'กรุณาเลือกหมวดหมู่');
    } else {
      clearFieldError(null, els.txCategoryError);
    }

    if (!isAmountValid) {
      els.txAmount.focus();
      return;
    }
    if (!selectedCategoryEl) {
      els.categoryGrid.querySelector('input')?.focus();
      return;
    }
    if (!isDateValid) {
      els.txDate.focus();
      return;
    }

    els.txSubmitBtn.disabled = true;

    try {
      const formData = new FormData(els.txForm);
      const type = formData.get('type') === 'income' ? 'income' : 'expense';
      const amount = Math.round(parseAmountInput(formData.get('amount')) * 100) / 100;
      const category = String(formData.get('category') || '').trim();
      const date = String(formData.get('date') || '').trim();
      const note = String(formData.get('note') || '').trim();
      const nowIso = new Date().toISOString();

      const isEdit = Boolean(state.editingId);
      const record = {
        id: isEdit ? state.editingId : generateId(),
        date,
        type,
        category,
        amount,
        note,
        updated_at: nowIso,
      };

      // ปรับเดือนที่แสดงให้ตรงกับวันที่ของรายการที่เพิ่งบันทึก เพื่อเห็นผลทันที
      const [recYear, recMonth] = date.split('-').map(Number);
      if (recYear && recMonth) {
        state.selectedYear = recYear;
        state.selectedMonth = recMonth - 1;
      }

      if (isEdit) {
        const idx = state.transactions.findIndex((t) => t.id === record.id);
        if (idx !== -1) {
          state.transactions = state.transactions.with(idx, structuredClone(record));
        }
      } else {
        state.transactions = [structuredClone(record), ...state.transactions];
      }

      saveTransactionsCache();
      renderApp();
      await closeDialog(els.txDialog);

      showToast(isEdit ? 'แก้ไขรายการแล้ว' : 'บันทึกรายการแล้ว');
      pushMutation(isEdit ? 'update' : 'add', { data: record });
    } finally {
      els.txSubmitBtn.disabled = false;
    }
  }

  // ==================== Confirm Delete Flow ====================
  function openConfirmDelete(id) {
    const tx = state.transactions.find((item) => item.id === id);
    if (!tx) return;

    state.pendingDeleteId = tx.id;
    const signAmt = formatBaht(tx.type === 'income' ? tx.amount : -tx.amount, { showSign: true });
    const notePart = tx.note ? ` (${tx.note})` : '';
    els.confirmSummary.textContent = `${tx.category}${notePart} · ${signAmt} · วันที่ ${formatThaiDateHeading(tx.date)}`;

    openDialog(els.confirmDialog);
  }

  async function executeDelete() {
    const id = state.pendingDeleteId;
    if (!id) return;

    state.pendingDeleteId = null;
    state.transactions = state.transactions.filter((tx) => tx.id !== id);
    saveTransactionsCache();
    renderApp();

    await closeDialog(els.confirmDialog);
    await closeDialog(els.txDialog);

    showToast('ลบรายการเรียบร้อยแล้ว');
    pushMutation('delete', { id });
  }

  // ==================== Settings Modal ====================
  function showSettingsFeedback(type, message) {
    const styles = {
      success: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
      error: 'bg-rose-50 text-rose-800 border border-rose-200',
      info: 'bg-sky-50 text-sky-800 border border-sky-200',
    };
    els.settingsFeedback.className = `rounded-xl px-3.5 py-2.5 text-xs font-medium ${styles[type] || styles.info}`;
    els.settingsFeedback.textContent = message;
    els.settingsFeedback.hidden = false;
  }

  function hideSettingsFeedback() {
    els.settingsFeedback.hidden = true;
    els.settingsFeedback.textContent = '';
  }

  function validateSettingsUrl() {
    const raw = els.cfgUrl.value.trim();
    if (!raw) {
      setFieldError(els.cfgUrl, els.cfgUrlError, 'กรุณากรอก Web App URL');
      return false;
    }
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'https:') {
        setFieldError(els.cfgUrl, els.cfgUrlError, 'URL ต้องขึ้นต้นด้วย https://');
        return false;
      }
    } catch {
      setFieldError(els.cfgUrl, els.cfgUrlError, 'รูปแบบ URL ไม่ถูกต้อง');
      return false;
    }
    clearFieldError(els.cfgUrl, els.cfgUrlError);
    return true;
  }

  function validateSettingsPin() {
    const raw = els.cfgPin.value.trim();
    if (!raw) {
      setFieldError(els.cfgPin, els.cfgPinError, 'กรุณากรอกรหัส PIN / Secret Token');
      return false;
    }
    clearFieldError(els.cfgPin, els.cfgPinError);
    return true;
  }

  function openSettingsModal() {
    els.cfgUrl.value = state.config.webAppUrl || DEFAULT_WEB_APP_URL;
    els.cfgPin.value = state.config.pin;
    els.cfgPin.type = 'password';
    els.togglePinBtn.setAttribute('aria-pressed', 'false');
    els.togglePinBtn.setAttribute('aria-label', 'แสดงรหัส PIN');
    els.eyeShowIcon.classList.remove('hidden');
    els.eyeHideIcon.classList.add('hidden');

    clearFieldError(els.cfgUrl, els.cfgUrlError);
    clearFieldError(els.cfgPin, els.cfgPinError);
    hideSettingsFeedback();

    openDialog(els.settingsDialog);
    if (els.cfgUrl.value && !els.cfgPin.value) {
      requestAnimationFrame(() => els.cfgPin.focus());
    }
  }

  async function handleTestConnection() {
    hideSettingsFeedback();
    const urlOk = validateSettingsUrl();
    const pinOk = validateSettingsPin();
    if (!urlOk) {
      els.cfgUrl.focus();
      return;
    }
    if (!pinOk) {
      els.cfgPin.focus();
      return;
    }

    els.testConnectionBtn.disabled = true;
    showSettingsFeedback('info', 'กำลังทดสอบการเชื่อมต่อกับ Google Sheets...');

    try {
      const res = await callApi('ping', {}, {
        webAppUrl: els.cfgUrl.value.trim(),
        pin: els.cfgPin.value.trim(),
      });
      showSettingsFeedback('success', res.message || 'เชื่อมต่อ Google Sheets สำเร็จ!');
    } catch (err) {
      showSettingsFeedback('error', err.message || 'เชื่อมต่อไม่สำเร็จ กรุณาตรวจสอบ URL และ PIN');
    } finally {
      els.testConnectionBtn.disabled = false;
    }
  }

  async function handleSettingsSubmit(event) {
    event.preventDefault();
    hideSettingsFeedback();

    const urlOk = validateSettingsUrl();
    const pinOk = validateSettingsPin();
    if (!urlOk) {
      els.cfgUrl.focus();
      return;
    }
    if (!pinOk) {
      els.cfgPin.focus();
      return;
    }

    els.saveSettingsBtn.disabled = true;
    showSettingsFeedback('info', 'กำลังตรวจสอบการเชื่อมต่อและบันทึก...');

    const candidateUrl = els.cfgUrl.value.trim();
    const candidatePin = els.cfgPin.value.trim();

    try {
      await callApi('ping', {}, { webAppUrl: candidateUrl, pin: candidatePin });
      saveConfig(candidateUrl, candidatePin);
      localStorage.setItem(STORAGE_KEYS.FIRST_PROMPT_SEEN, '1');
      await closeDialog(els.settingsDialog);
      renderApp();
      showToast('บันทึกการตั้งค่าแล้ว กำลังซิงก์ข้อมูล...');
      syncFromServer({ manual: false });
    } catch (err) {
      showSettingsFeedback('error', err.message || 'เชื่อมต่อไม่สำเร็จ กรุณาตรวจสอบ URL และ PIN');
    } finally {
      els.saveSettingsBtn.disabled = false;
    }
  }

  function handleClearCache() {
    state.transactions = [];
    state.pendingQueue = [];
    state.lastSync = null;
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.PENDING_QUEUE);
    localStorage.removeItem(STORAGE_KEYS.LAST_SYNC);
    renderApp();
    showSettingsFeedback('info', 'ล้างข้อมูลแคชในเครื่องเรียบร้อยแล้ว');
    if (isConfigured()) {
      syncFromServer({ manual: false });
    } else {
      updateSyncBadge('unconfigured');
    }
  }

  // ==================== Event Wiring ====================
  function bindEvents() {
    setupDialog(els.txDialog);
    setupDialog(els.settingsDialog);
    setupDialog(els.confirmDialog);

    // Header actions
    els.refreshBtn.addEventListener('click', () => syncFromServer({ manual: true }));
    els.settingsBtn.addEventListener('click', openSettingsModal);
    els.bannerSetupBtn.addEventListener('click', openSettingsModal);

    // Month/Year navigation
    els.prevMonthBtn.addEventListener('click', () => shiftMonth(-1));
    els.nextMonthBtn.addEventListener('click', () => shiftMonth(1));
    els.monthSelect.addEventListener('change', () => {
      state.selectedMonth = Number(els.monthSelect.value);
      state.filterCategory = 'all';
      renderApp();
    });
    els.yearSelect.addEventListener('change', () => {
      state.selectedYear = Number(els.yearSelect.value);
      state.filterCategory = 'all';
      renderApp();
    });
    els.todayMonthBtn.addEventListener('click', () => {
      const today = new Date();
      state.selectedYear = today.getFullYear();
      state.selectedMonth = today.getMonth();
      state.filterCategory = 'all';
      renderApp();
    });

    // View Tabs (History / Dashboard) + Arrow key navigation
    const tabs = [els.tabHistory, els.tabDashboard];
    const tabNames = ['history', 'dashboard'];
    tabs.forEach((tabEl, idx) => {
      tabEl.addEventListener('click', () => setActiveTab(tabNames[idx]));
      tabEl.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          nextIdx = (idx + 1) % tabs.length;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = tabs.length - 1;
        }
        if (nextIdx !== null) {
          e.preventDefault();
          setActiveTab(tabNames[nextIdx]);
          tabs[nextIdx].focus();
        }
      });
    });

    // Dashboard Type Toggle
    for (const btn of els.dashTypeBtns) {
      btn.addEventListener('click', () => {
        state.dashboardType = btn.dataset.dashType || 'expense';
        renderDashboard(getMonthTransactions());
      });
    }

    // Filter pills
    for (const btn of els.filterBtns) {
      btn.addEventListener('click', () => {
        state.filterType = btn.dataset.filter || 'all';
        state.filterCategory = 'all';
        renderApp();
      });
    }

    // FAB & Transaction Bottom Sheet
    els.fabAddBtn.addEventListener('click', openAddTransaction);
    els.closeTxDialogBtn.addEventListener('click', () => closeDialog(els.txDialog));

    els.typeExpense.addEventListener('change', () => {
      if (els.typeExpense.checked) renderCategoryGrid('expense');
    });
    els.typeIncome.addEventListener('change', () => {
      if (els.typeIncome.checked) renderCategoryGrid('income');
    });

    // Quick amount preset chips
    els.quickAmountRow.addEventListener('click', (event) => {
      const btn = event.target.closest('button');
      if (!btn) return;
      if (btn.dataset.clearAmount === 'true') {
        els.txAmount.value = '';
        clearFieldError(els.txAmount, els.txAmountError);
        els.txAmount.focus();
        return;
      }
      const delta = Number(btn.dataset.addAmount);
      if (!Number.isFinite(delta) || delta <= 0) return;
      const current = parseAmountInput(els.txAmount.value);
      const next = (Number.isFinite(current) ? current : 0) + delta;
      const rounded = Math.round(next * 100) / 100;
      els.txAmount.value = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
      clearFieldError(els.txAmount, els.txAmountError);
    });

    // Quick date shortcuts
    els.dateTodayBtn.addEventListener('click', () => {
      els.txDate.value = getTodayLocalISO();
      clearFieldError(els.txDate, els.txDateError);
      syncQuickDateButtons();
    });
    els.dateYesterdayBtn.addEventListener('click', () => {
      els.txDate.value = getOffsetLocalISO(-1);
      clearFieldError(els.txDate, els.txDateError);
      syncQuickDateButtons();
    });

    // Validate on blur, clear on input
    els.txAmount.addEventListener('input', () => {
      // กรองอักขระที่ไม่ใช่ตัวเลข จุดทศนิยม หรือลูกน้ำ
      const cleaned = els.txAmount.value.replace(/[^\d.,]/g, '');
      if (cleaned !== els.txAmount.value) {
        els.txAmount.value = cleaned;
      }
      if (els.txAmount.getAttribute('aria-invalid') === 'true') {
        validateAmountField();
      }
    });
    els.txAmount.addEventListener('blur', () => {
      if (els.txAmount.value.trim()) validateAmountField();
    });

    els.txDate.addEventListener('input', () => {
      if (els.txDate.getAttribute('aria-invalid') === 'true') validateDateField();
      syncQuickDateButtons();
    });
    els.txDate.addEventListener('blur', validateDateField);

    els.txForm.addEventListener('submit', handleTransactionSubmit);
    els.txDeleteBtn.addEventListener('click', () => {
      if (state.editingId) openConfirmDelete(state.editingId);
    });

    // Confirm Delete Modal
    els.confirmCancelBtn.addEventListener('click', () => closeDialog(els.confirmDialog));
    els.confirmDeleteBtn.addEventListener('click', executeDelete);

    // Settings Modal
    els.closeSettingsBtn.addEventListener('click', () => {
      localStorage.setItem(STORAGE_KEYS.FIRST_PROMPT_SEEN, '1');
      closeDialog(els.settingsDialog);
    });
    els.cfgUrl.addEventListener('input', () => {
      if (els.cfgUrl.getAttribute('aria-invalid') === 'true') validateSettingsUrl();
    });
    els.cfgUrl.addEventListener('blur', () => {
      if (els.cfgUrl.value.trim()) validateSettingsUrl();
    });
    els.cfgPin.addEventListener('input', () => {
      if (els.cfgPin.getAttribute('aria-invalid') === 'true') validateSettingsPin();
    });
    els.cfgPin.addEventListener('blur', () => {
      if (els.cfgPin.value.trim()) validateSettingsPin();
    });

    els.togglePinBtn.addEventListener('click', () => {
      const showing = els.cfgPin.type === 'text';
      els.cfgPin.type = showing ? 'password' : 'text';
      els.togglePinBtn.setAttribute('aria-pressed', String(!showing));
      els.togglePinBtn.setAttribute('aria-label', showing ? 'แสดงรหัส PIN' : 'ซ่อนรหัส PIN');
      els.eyeShowIcon.classList.toggle('hidden', !showing);
      els.eyeHideIcon.classList.toggle('hidden', showing);
    });

    els.testConnectionBtn.addEventListener('click', handleTestConnection);
    els.settingsForm.addEventListener('submit', handleSettingsSubmit);
    els.clearCacheBtn.addEventListener('click', handleClearCache);

    // Online reconnect auto-sync
    window.addEventListener('online', () => {
      if (isConfigured()) {
        syncFromServer({ manual: false });
      }
    });
  }

  // ==================== PWA Service Worker ====================
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch((err) => {
          console.warn('Service Worker registration failed:', err);
        });
      });
    }
  }

  // ==================== Quick Setup via URL Hash ====================
  function applySetupFromHash() {
    if (!window.location.hash || window.location.hash.length <= 1) {
      return false;
    }

    const params = new URLSearchParams(window.location.hash.slice(1));
    const rawUrl = params.get('url')?.trim();
    if (!rawUrl) {
      return false;
    }

    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return false;
    }
    if (parsed.protocol !== 'https:') {
      return false;
    }

    history.replaceState(null, '', window.location.pathname + window.location.search);
    openSettingsModal();
    els.cfgUrl.value = rawUrl;
    clearFieldError(els.cfgUrl, els.cfgUrlError);
    showSettingsFeedback('info', 'กรอก Web App URL ให้อัตโนมัติแล้ว กรุณาใส่รหัส PIN แล้วกดบันทึก');
    requestAnimationFrame(() => els.cfgPin.focus());
    return true;
  }

  // ==================== Bootstrap ====================
  function init() {
    loadLocalState();
    bindEvents();

    // 1. แสดงข้อมูลจาก LocalStorage ทันที (Instant Load)
    renderApp();

    // 2. ตรวจสอบการตั้งค่าและซิงก์เบื้องหลัง
    if (isConfigured()) {
      if (state.pendingQueue.length > 0) {
        updateSyncBadge('pending');
      } else if (state.lastSync) {
        updateSyncBadge('synced');
      }
      syncFromServer({ manual: false });
    } else {
      updateSyncBadge('unconfigured');
    }

    const handledHash = applySetupFromHash();
    if (!handledHash && !isConfigured() && !localStorage.getItem(STORAGE_KEYS.FIRST_PROMPT_SEEN)) {
      openSettingsModal();
    }

    registerServiceWorker();
  }

  init();
})();
