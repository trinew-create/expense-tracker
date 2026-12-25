(() => {
  'use strict';

  // ==================== Constants & Storage Keys ====================
  const STORAGE_KEYS = {
    CONFIG: 'pet_config_v1',
    TRANSACTIONS: 'pet_transactions_v1',
    SETTINGS: 'pet_settings_v1',
    LAST_SYNC: 'pet_last_sync_v1',
    PENDING_QUEUE: 'pet_pending_queue_v1',
    FIRST_PROMPT_SEEN: 'pet_first_prompt_seen_v1',
    COLOR_SCHEME: 'pet_color_scheme',
    ACCENT: 'pet_accent',
  };

  const API_TIMEOUT_MS = 15000;
  const DEFAULT_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbzA_55E3GDlMoNwNX2NojUjrTz_GY1ykoQqMjPKnIYXNeffoMyHqt6usuV8XeOlf88f/exec';
  const DEFAULT_ACCOUNT_NAME = 'บัญชีธนาคาร';

  const DEFAULT_WALLETS = [
    { id: 'w-bank', name: 'บัญชีธนาคาร', icon: '🏦', initialBalance: 0 },
    { id: 'w-cash', name: 'เงินสด', icon: '💵', initialBalance: 0 },
    { id: 'w-card', name: 'บัตรเครดิต', icon: '💳', initialBalance: 0 },
  ];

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
      { id: 'อาหาร', label: 'อาหาร', icon: '🍜', bg: 'bg-orange-500/15 text-orange-600', color: '#f97316' },
      { id: 'มินิมาร์ท', label: 'มินิมาร์ท', icon: '🏪', bg: 'bg-orange-500/15 text-orange-600', color: '#ea580c' },
      { id: 'กาแฟ/เครื่องดื่ม', label: 'กาแฟ/น้ำ', icon: '☕', bg: 'bg-amber-500/15 text-amber-600', color: '#f59e0b' },
      { id: 'เดินทาง', label: 'เดินทาง', icon: '🚆', bg: 'bg-sky-500/15 text-sky-600', color: '#0ea5e9' },
      { id: 'รถ', label: 'รถ', icon: '🚗', bg: 'bg-blue-500/15 text-blue-600', color: '#3b82f6' },
      { id: 'ช้อปปิ้ง', label: 'ช้อปปิ้ง', icon: '🛍️', bg: 'bg-pink-500/15 text-pink-600', color: '#ec4899' },
      { id: 'ของใช้ในบ้าน', label: 'ของใช้บ้าน', icon: '🧴', bg: 'bg-cyan-500/15 text-cyan-600', color: '#06b6d4' },
      { id: 'บิล', label: 'บิล', icon: '💡', bg: 'bg-yellow-500/15 text-yellow-600', color: '#eab308' },
      { id: 'เน็ต', label: 'เน็ต', icon: '📱', bg: 'bg-indigo-500/15 text-indigo-600', color: '#6366f1' },
      { id: 'ที่พัก', label: 'ที่พัก', icon: '🏠', bg: 'bg-violet-500/15 text-violet-600', color: '#8b5cf6' },
      { id: 'สุขภาพ', label: 'สุขภาพ', icon: '💊', bg: 'bg-emerald-500/15 text-emerald-600', color: '#10b981' },
      { id: 'ความงาม', label: 'ความงาม', icon: '💇', bg: 'bg-fuchsia-500/15 text-fuchsia-600', color: '#d946ef' },
      { id: 'บันเทิง', label: 'บันเทิง', icon: '🎬', bg: 'bg-purple-500/15 text-purple-600', color: '#a855f7' },
      { id: 'ท่องเที่ยว', label: 'ท่องเที่ยว', icon: '✈️', bg: 'bg-teal-500/15 text-teal-600', color: '#14b8a6' },
      { id: 'การศึกษา', label: 'การศึกษา', icon: '📚', bg: 'bg-lime-500/15 text-lime-600', color: '#84cc16' },
      { id: 'สัตว์เลี้ยง', label: 'สัตว์เลี้ยง', icon: '🐾', bg: 'bg-rose-500/15 text-rose-600', color: '#f43f5e' },
      { id: 'อื่นๆ', label: 'อื่นๆ', icon: '📦', bg: 'bg-slate-500/15 text-slate-500', color: '#64748b' },
    ],
    income: [
      { id: 'เงินเดือน', label: 'เงินเดือน', icon: '💼', bg: 'bg-emerald-500/15 text-emerald-600', color: '#10b981' },
      { id: 'โบนัส', label: 'โบนัส', icon: '🎁', bg: 'bg-teal-500/15 text-teal-600', color: '#14b8a6' },
      { id: 'ฟรีแลนซ์', label: 'ฟรีแลนซ์', icon: '💻', bg: 'bg-sky-500/15 text-sky-600', color: '#0ea5e9' },
      { id: 'ขายของ', label: 'ขายของ', icon: '🛒', bg: 'bg-lime-500/15 text-lime-600', color: '#84cc16' },
      { id: 'การลงทุน', label: 'การลงทุน', icon: '📈', bg: 'bg-cyan-500/15 text-cyan-600', color: '#06b6d4' },
      { id: 'ดอกเบี้ย', label: 'ดอกเบี้ย', icon: '🏦', bg: 'bg-indigo-500/15 text-indigo-600', color: '#6366f1' },
      { id: 'ค่าเช่า', label: 'ค่าเช่า', icon: '🔑', bg: 'bg-violet-500/15 text-violet-600', color: '#8b5cf6' },
      { id: 'คืนเงิน', label: 'คืนเงิน', icon: '💸', bg: 'bg-blue-500/15 text-blue-600', color: '#3b82f6' },
      { id: 'ของขวัญ', label: 'ของขวัญ', icon: '🧧', bg: 'bg-amber-500/15 text-amber-600', color: '#f59e0b' },
      { id: 'อื่นๆ', label: 'อื่นๆ', icon: '✨', bg: 'bg-slate-500/15 text-slate-500', color: '#64748b' },
    ],
  };

  const DEFAULT_SUBCATEGORIES = {
    expense: {
      'อาหาร': ['ร้านอาหาร', 'ของสด', 'ขนม', 'ของหวาน', 'เดลิเวอรี'],
      'มินิมาร์ท': ['เซเว่น', 'โลตัสโกเฟรช', 'บิ๊กซีมินิ', 'ซีเจ', 'ร้านชำ'],
      'กาแฟ/เครื่องดื่ม': ['กาแฟ', 'ชา', 'น้ำดื่ม', 'น้ำแข็ง', 'เครื่องดื่มอื่นๆ'],
      'เดินทาง': ['BTS', 'MRT', 'วินมอเตอร์ไซค์', 'แท็กซี่', 'แกร็บ', 'ไลน์แมน', 'ที่จอดรถ', 'ทางด่วน', 'รถทัวร์', 'เครื่องบิน'],
      'รถ': ['เติมน้ำมัน', 'ล้างรถ', 'ดูแลรถ', 'ประกันรถ', 'พ.ร.บ.รถ', 'ซ่อม', 'อะไหล่'],
      'ช้อปปิ้ง': ['เสื้อผ้า', 'รองเท้า', 'แกดเจ็ต'],
      'ของใช้ในบ้าน': ['ของใช้ส่วนตัว', 'ทำความสะอาดบ้าน', 'ของแต่งบ้าน'],
      'บิล': ['ค่าไฟ', 'ค่าน้ำ'],
      'เน็ต': ['เน็ตบ้าน', 'เน็ตมือถือ'],
      'ที่พัก': ['ค่าเช่าบ้าน', 'ค่าผ่อนบ้าน', 'ซ่อมแซมบ้าน'],
      'สุขภาพ': ['ประกันสุขภาพ', 'หาหมอ', 'ยา', 'อาหารเสริม'],
      'ความงาม': ['ตัดผม', 'สกินแคร์', 'เครื่องสำอาง'],
      'บันเทิง': ['สมาชิก', 'สตรีมมิง', 'ดูหนัง', 'คอนเสิร์ต', 'เกม', 'แอป'],
      'ท่องเที่ยว': ['ที่พัก', 'ตั๋ว', 'ของฝาก', 'ซื้อตอนเที่ยว'],
      'การศึกษา': ['คอร์สเรียน', 'หนังสือ', 'เครื่องเขียน'],
      'สัตว์เลี้ยง': ['อาหารสัตว์', 'หาหมอ', 'อาบน้ำ'],
      'ชำระหนี้': ['ผ่อน', 'จ่ายหนี้', 'บัตรเครดิต'],
      'การลงทุน': ['สมาชิก', 'กองทุน/หุ้น'],
      'สังคม': ['ทำบุญ', 'ซองงาน'],
      'ของขวัญ': ['ของขวัญ', 'ของฝาก'],
    },
    income: {
      'เงินเดือน': ['เงินเดือนหลัก', 'โอที/เบี้ยขยัน'],
      'โบนัส': ['โบนัสประจำปี', 'เงินรางวัล', 'เบี้ยประชุม'],
      'ฟรีแลนซ์': ['รับจ้าง'],
      'ขายของ': ['ขายของออนไลน์', 'ขายของมือสอง'],
      'การลงทุน': ['เงินปันผล', 'กำไรขายสินทรัพย์'],
      'ดอกเบี้ย': ['ดอกเบี้ยเงินฝาก'],
      'ค่าเช่า': ['ค่าเช่าที่พัก'],
      'คืนเงิน': ['แชร์ค่าใช้จ่าย', 'คืนเงินทั่วไป'],
      'ของขวัญ': ['แต๊ะเอีย', 'เงินช่วยเหลือ'],
      'ยอดตั้งต้น': ['เงินเริ่มต้น', 'เงินสดยกมา'],
    },
  };

  const currencyFormatter = new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const compactFormatter = new Intl.NumberFormat('th-TH', {
    maximumFractionDigits: 0,
  });

  function createDefaultSettings() {
    return {
      wallets: structuredClone(DEFAULT_WALLETS),
      budgets: { overall: 0, categories: {} },
      recurring: [],
      customCategories: { expense: [], income: [] },
      customSubcategories: { expense: {}, income: {} },
      savingsGoals: [],
      sharedDebts: [],
      theme: { mode: 'light dark', accent: 'emerald' },
      skippedRecurring: {},
    };
  }

  // ==================== App State ====================
  const now = new Date();
  const state = {
    config: { webAppUrl: DEFAULT_WEB_APP_URL, pin: '' },
    transactions: [],
    settings: createDefaultSettings(),
    pendingQueue: [],
    lastSync: null,
    selectedYear: now.getFullYear(),
    selectedMonth: now.getMonth(), // 0-11
    periodMode: 'month', // 'month' | 'year' | 'all' | 'custom'
    periodMenuOpen: false,
    filterDrawerOpen: false,
    customStartDate: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`,
    customEndDate: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
    activeTab: 'history', // 'history' | 'dashboard' | 'wallets' | 'manage'
    walletSubtab: 'wallets', // 'wallets' | 'goals' | 'debts'
    debtFilter: 'open', // 'open' | 'all'
    dashboardType: 'expense', // 'expense' | 'income'
    expandedDashCategory: null,
    selectedCalDate: null,
    filterType: 'all', // 'all' | 'expense' | 'income' | 'transfer'
    filterCategory: 'all',
    filterWallet: 'all',
    filterTag: 'all',
    sortOrder: 'latest', // 'latest' | 'amount_desc' | 'amount_asc'
    searchQuery: '',
    selectedSubcategory: '',
    isSyncing: false,
    editingId: null,
    pendingDeleteId: null,
    activeDepositGoalId: null,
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
    manageConnSummary: document.getElementById('manageConnSummary'),

    monthPickerBar: document.getElementById('monthPickerBar'),
    togglePeriodModeBtn: document.getElementById('togglePeriodModeBtn'),
    periodModeGroup: document.getElementById('periodModeGroup'),
    periodModeBtns: Array.from(document.querySelectorAll('.period-mode-btn')),
    monthNavRow: document.getElementById('monthNavRow'),
    allTimeLabel: document.getElementById('allTimeLabel'),
    customRangeRow: document.getElementById('customRangeRow'),
    customStartDate: document.getElementById('customStartDate'),
    customEndDate: document.getElementById('customEndDate'),
    prevMonthBtn: document.getElementById('prevMonthBtn'),
    nextMonthBtn: document.getElementById('nextMonthBtn'),
    monthSelect: document.getElementById('monthSelect'),
    yearSelect: document.getElementById('yearSelect'),
    todayMonthBtn: document.getElementById('todayMonthBtn'),

    // Tabs & Panels
    navTabs: [
      document.getElementById('tabHistory'),
      document.getElementById('tabDashboard'),
      document.getElementById('tabWallets'),
      document.getElementById('tabManage'),
    ],
    panels: {
      history: document.getElementById('panelHistory'),
      dashboard: document.getElementById('panelDashboard'),
      wallets: document.getElementById('panelWallets'),
      manage: document.getElementById('panelManage'),
    },

    // History Summary & List
    summaryBalanceLabel: document.getElementById('summaryBalanceLabel'),
    summaryIncomeLabel: document.getElementById('summaryIncomeLabel'),
    summaryExpenseLabel: document.getElementById('summaryExpenseLabel'),
    summaryCount: document.getElementById('summaryCount'),
    netBalance: document.getElementById('netBalance'),
    carryOverBar: document.getElementById('carryOverBar'),
    carryOverAmount: document.getElementById('carryOverAmount'),
    totalIncome: document.getElementById('totalIncome'),
    totalExpense: document.getElementById('totalExpense'),
    ratioWrap: document.getElementById('ratioWrap'),
    ratioLabel: document.getElementById('ratioLabel'),
    ratioBar: document.getElementById('ratioBar'),
    summaryBudgetWrap: document.getElementById('summaryBudgetWrap'),
    summaryBudgetLabel: document.getElementById('summaryBudgetLabel'),
    summaryBudgetDaily: document.getElementById('summaryBudgetDaily'),
    summaryBudgetBar: document.getElementById('summaryBudgetBar'),

    dueRecurringCard: document.getElementById('dueRecurringCard'),
    dueRecurringCount: document.getElementById('dueRecurringCount'),
    dueRecurringList: document.getElementById('dueRecurringList'),

    quickAddSection: document.getElementById('quickAddSection'),
    quickAddRow: document.getElementById('quickAddRow'),
    txSearchForm: document.getElementById('txSearchForm'),
    txSearchInput: document.getElementById('txSearchInput'),
    txSearchClearBtn: document.getElementById('txSearchClearBtn'),
    toggleFilterDrawerBtn: document.getElementById('toggleFilterDrawerBtn'),
    filterActiveCount: document.getElementById('filterActiveCount'),
    filterDrawer: document.getElementById('filterDrawer'),
    filterBtns: Array.from(document.querySelectorAll('.filter-btn')),
    sortBtns: Array.from(document.querySelectorAll('.sort-btn')),
    walletFilterBadge: document.getElementById('walletFilterBadge'),
    walletFilterText: document.getElementById('walletFilterText'),
    clearWalletFilterBtn: document.getElementById('clearWalletFilterBtn'),
    categoryFilterRow: document.getElementById('categoryFilterRow'),
    tagFilterRow: document.getElementById('tagFilterRow'),
    filteredSummaryCard: document.getElementById('filteredSummaryCard'),
    filteredSummaryTitle: document.getElementById('filteredSummaryTitle'),
    clearAllFiltersBtn: document.getElementById('clearAllFiltersBtn'),
    filteredIncome: document.getElementById('filteredIncome'),
    filteredExpense: document.getElementById('filteredExpense'),
    filteredAvg: document.getElementById('filteredAvg'),
    txList: document.getElementById('txList'),
    emptyState: document.getElementById('emptyState'),
    emptyStateTitle: document.getElementById('emptyStateTitle'),
    emptyStateDesc: document.getElementById('emptyStateDesc'),

    // Dashboard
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
    dashTagCard: document.getElementById('dashTagCard'),
    dashTagList: document.getElementById('dashTagList'),
    dashCalendarCard: document.getElementById('dashCalendarCard'),
    dashNoSpendBadge: document.getElementById('dashNoSpendBadge'),
    dashCalendarGrid: document.getElementById('dashCalendarGrid'),
    dashCalendarDayDetail: document.getElementById('dashCalendarDayDetail'),
    dashMomBadge: document.getElementById('dashMomBadge'),
    dashTrendSvg: document.getElementById('dashTrendSvg'),
    dashAnnualTitle: document.getElementById('dashAnnualTitle'),
    dashAnnualRate: document.getElementById('dashAnnualRate'),
    dashAnnualIncome: document.getElementById('dashAnnualIncome'),
    dashAnnualExpense: document.getElementById('dashAnnualExpense'),
    dashAnnualNet: document.getElementById('dashAnnualNet'),

    // Wallets, Budgets, Goals & Debts
    walletSubtabBtns: Array.from(document.querySelectorAll('.wallet-subtab-btn')),
    subpanelWallets: document.getElementById('subpanelWallets'),
    subpanelGoals: document.getElementById('subpanelGoals'),
    subpanelDebts: document.getElementById('subpanelDebts'),
    walletTotalAssets: document.getElementById('walletTotalAssets'),
    walletList: document.getElementById('walletList'),
    addWalletBtn: document.getElementById('addWalletBtn'),
    quickTransferBtn: document.getElementById('quickTransferBtn'),
    budgetMonthSubtitle: document.getElementById('budgetMonthSubtitle'),
    overallBudgetBox: document.getElementById('overallBudgetBox'),
    categoryBudgetList: document.getElementById('categoryBudgetList'),
    editBudgetsBtn: document.getElementById('editBudgetsBtn'),

    goalsTotalSaved: document.getElementById('goalsTotalSaved'),
    goalsTotalTarget: document.getElementById('goalsTotalTarget'),
    goalsOverallPct: document.getElementById('goalsOverallPct'),
    addGoalBtn: document.getElementById('addGoalBtn'),
    goalsList: document.getElementById('goalsList'),
    goalsEmptyState: document.getElementById('goalsEmptyState'),

    addDebtBtn: document.getElementById('addDebtBtn'),
    debtsOwedToMe: document.getElementById('debtsOwedToMe'),
    debtsIOwe: document.getElementById('debtsIOwe'),
    debtFilterBtns: Array.from(document.querySelectorAll('.debt-filter-btn')),
    debtsList: document.getElementById('debtsList'),
    debtsEmptyState: document.getElementById('debtsEmptyState'),

    // Manage Tab
    themeModeBtns: Array.from(document.querySelectorAll('.theme-mode-btn')),
    accentBtns: Array.from(document.querySelectorAll('.accent-btn')),
    addRecurringBtn: document.getElementById('addRecurringBtn'),
    recurringManageList: document.getElementById('recurringManageList'),
    addCustomCatBtn: document.getElementById('addCustomCatBtn'),
    customCatList: document.getElementById('customCatList'),
    addCustomSubcatBtn: document.getElementById('addCustomSubcatBtn'),
    customSubcatList: document.getElementById('customSubcatList'),

    fabAddBtn: document.getElementById('fabAddBtn'),
    toast: document.getElementById('toast'),

    // Transaction Bottom Sheet
    txDialog: document.getElementById('txDialog'),
    txDialogTitle: document.getElementById('txDialogTitle'),
    closeTxDialogBtn: document.getElementById('closeTxDialogBtn'),
    txForm: document.getElementById('txForm'),
    txId: document.getElementById('txId'),
    typeExpense: document.getElementById('typeExpense'),
    typeIncome: document.getElementById('typeIncome'),
    typeTransfer: document.getElementById('typeTransfer'),
    txTemplateWrap: document.getElementById('txTemplateWrap'),
    txTemplateRow: document.getElementById('txTemplateRow'),
    txAmount: document.getElementById('txAmount'),
    txAmountCalcPreview: document.getElementById('txAmountCalcPreview'),
    quickAmountRow: document.getElementById('quickAmountRow'),
    toggleCalcOpsBtn: document.getElementById('toggleCalcOpsBtn'),
    calcOpsRow: document.getElementById('calcOpsRow'),
    txAmountError: document.getElementById('txAmountError'),
    txAccountLabel: document.getElementById('txAccountLabel'),
    txAccount: document.getElementById('txAccount'),
    txAccountPills: document.getElementById('txAccountPills'),
    txToAccountWrap: document.getElementById('txToAccountWrap'),
    txToAccount: document.getElementById('txToAccount'),
    txToAccountPills: document.getElementById('txToAccountPills'),
    txAccountError: document.getElementById('txAccountError'),
    txCategoryFieldset: document.getElementById('txCategoryFieldset'),
    categoryGrid: document.getElementById('categoryGrid'),
    txSubcategoryWrap: document.getElementById('txSubcategoryWrap'),
    txSubcategoryChips: document.getElementById('txSubcategoryChips'),
    txCategoryError: document.getElementById('txCategoryError'),
    txDate: document.getElementById('txDate'),
    dateTodayBtn: document.getElementById('dateTodayBtn'),
    dateYesterdayBtn: document.getElementById('dateYesterdayBtn'),
    txDateError: document.getElementById('txDateError'),
    txNote: document.getElementById('txNote'),
    txNoteDatalist: document.getElementById('txNoteDatalist'),
    txNoteSuggestBtn: document.getElementById('txNoteSuggestBtn'),
    txTagWrap: document.getElementById('txTagWrap'),
    txTagChips: document.getElementById('txTagChips'),
    txSubmitBtn: document.getElementById('txSubmitBtn'),
    txEditActionsRow: document.getElementById('txEditActionsRow'),
    txDuplicateBtn: document.getElementById('txDuplicateBtn'),
    txDeleteBtn: document.getElementById('txDeleteBtn'),

    // Goal & Debt Modals
    goalDialog: document.getElementById('goalDialog'),
    goalDialogTitle: document.getElementById('goalDialogTitle'),
    goalForm: document.getElementById('goalForm'),
    goalEditId: document.getElementById('goalEditId'),
    goalIcon: document.getElementById('goalIcon'),
    goalName: document.getElementById('goalName'),
    goalTarget: document.getElementById('goalTarget'),
    goalSaved: document.getElementById('goalSaved'),
    goalTargetDate: document.getElementById('goalTargetDate'),
    goalDeleteBtn: document.getElementById('goalDeleteBtn'),

    goalDepositDialog: document.getElementById('goalDepositDialog'),
    goalDepositTitle: document.getElementById('goalDepositTitle'),
    goalDepositForm: document.getElementById('goalDepositForm'),
    goalDepositAmount: document.getElementById('goalDepositAmount'),

    debtDialog: document.getElementById('debtDialog'),
    debtDialogTitle: document.getElementById('debtDialogTitle'),
    debtForm: document.getElementById('debtForm'),
    debtEditId: document.getElementById('debtEditId'),
    debtDirection: document.getElementById('debtDirection'),
    debtPerson: document.getElementById('debtPerson'),
    debtAmount: document.getElementById('debtAmount'),
    debtNote: document.getElementById('debtNote'),
    debtDate: document.getElementById('debtDate'),
    debtDeleteBtn: document.getElementById('debtDeleteBtn'),

    // Wallet Modal
    walletDialog: document.getElementById('walletDialog'),
    walletDialogTitle: document.getElementById('walletDialogTitle'),
    walletForm: document.getElementById('walletForm'),
    walletEditId: document.getElementById('walletEditId'),
    walletIcon: document.getElementById('walletIcon'),
    walletName: document.getElementById('walletName'),
    walletInitial: document.getElementById('walletInitial'),
    walletDeleteBtn: document.getElementById('walletDeleteBtn'),

    // Budget Modal
    budgetDialog: document.getElementById('budgetDialog'),
    budgetForm: document.getElementById('budgetForm'),
    budgetOverallInput: document.getElementById('budgetOverallInput'),
    budgetCategoryInputs: document.getElementById('budgetCategoryInputs'),

    // Recurring Modal
    recurringDialog: document.getElementById('recurringDialog'),
    recurringDialogTitle: document.getElementById('recurringDialogTitle'),
    recurringForm: document.getElementById('recurringForm'),
    recEditId: document.getElementById('recEditId'),
    recType: document.getElementById('recType'),
    recDay: document.getElementById('recDay'),
    recCategory: document.getElementById('recCategory'),
    recAccount: document.getElementById('recAccount'),
    recAmount: document.getElementById('recAmount'),
    recNote: document.getElementById('recNote'),
    recDeleteBtn: document.getElementById('recDeleteBtn'),

    // Custom Category Modal
    customCatDialog: document.getElementById('customCatDialog'),
    customCatForm: document.getElementById('customCatForm'),
    customCatType: document.getElementById('customCatType'),
    customCatIcon: document.getElementById('customCatIcon'),
    customCatName: document.getElementById('customCatName'),
    customCatColor: document.getElementById('customCatColor'),

    // Custom Subcategory Modal
    customSubcatDialog: document.getElementById('customSubcatDialog'),
    customSubcatForm: document.getElementById('customSubcatForm'),
    customSubcatType: document.getElementById('customSubcatType'),
    customSubcatParent: document.getElementById('customSubcatParent'),
    customSubcatName: document.getElementById('customSubcatName'),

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
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeDialog(dialog);
    });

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

  // ==================== Storage, Settings & Theme ====================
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

  function normalizeSettings(raw) {
    const def = createDefaultSettings();
    if (!raw || typeof raw !== 'object') return def;

    const wallets = Array.isArray(raw.wallets) && raw.wallets.length > 0
      ? raw.wallets.map((w) => ({
          id: String(w.id || generateId()),
          name: String(w.name || DEFAULT_ACCOUNT_NAME).trim(),
          icon: String(w.icon || '💳').trim(),
          initialBalance: Number(w.initialBalance) || 0,
        }))
      : def.wallets;

    const budgets = {
      overall: Math.max(0, Number(raw.budgets?.overall) || 0),
      categories: raw.budgets?.categories && typeof raw.budgets.categories === 'object'
        ? raw.budgets.categories
        : {},
    };

    const recurring = Array.isArray(raw.recurring) ? raw.recurring : [];

    const customCategories = {
      expense: Array.isArray(raw.customCategories?.expense) ? raw.customCategories.expense : [],
      income: Array.isArray(raw.customCategories?.income) ? raw.customCategories.income : [],
    };

    const customSubcategories = {
      expense: raw.customSubcategories?.expense && typeof raw.customSubcategories.expense === 'object'
        ? raw.customSubcategories.expense
        : {},
      income: raw.customSubcategories?.income && typeof raw.customSubcategories.income === 'object'
        ? raw.customSubcategories.income
        : {},
    };

    const mode = ['light dark', 'light', 'dark'].includes(raw.theme?.mode)
      ? raw.theme.mode
      : 'light dark';
    const accent = ['emerald', 'indigo', 'violet', 'rose'].includes(raw.theme?.accent)
      ? raw.theme.accent
      : 'emerald';

    const skippedRecurring = raw.skippedRecurring && typeof raw.skippedRecurring === 'object'
      ? raw.skippedRecurring
      : {};

    const savingsGoals = Array.isArray(raw.savingsGoals) ? raw.savingsGoals : [];
    const sharedDebts = Array.isArray(raw.sharedDebts) ? raw.sharedDebts : [];

    return { wallets, budgets, recurring, customCategories, customSubcategories, savingsGoals, sharedDebts, theme: { mode, accent }, skippedRecurring };
  }

  function applyTheme(mode, accent) {
    const safeMode = ['light dark', 'light', 'dark'].includes(mode) ? mode : 'light dark';
    const safeAccent = ['emerald', 'indigo', 'violet', 'rose'].includes(accent) ? accent : 'emerald';

    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', safeMode);
    document.documentElement.dataset.accent = safeAccent;

    try {
      if (safeMode === 'light dark') {
        localStorage.removeItem(STORAGE_KEYS.COLOR_SCHEME);
      } else {
        localStorage.setItem(STORAGE_KEYS.COLOR_SCHEME, safeMode);
      }
      localStorage.setItem(STORAGE_KEYS.ACCENT, safeAccent);
    } catch {}
  }

  function loadLocalState() {
    const savedConfig = readStorageJson(STORAGE_KEYS.CONFIG, null);
    state.config = {
      webAppUrl: String(savedConfig?.webAppUrl || DEFAULT_WEB_APP_URL).trim(),
      pin: String(savedConfig?.pin || '').trim(),
    };

    const savedTx = readStorageJson(STORAGE_KEYS.TRANSACTIONS, []);
    state.transactions = Array.isArray(savedTx) ? savedTx : [];

    const savedSettings = readStorageJson(STORAGE_KEYS.SETTINGS, null);
    state.settings = normalizeSettings(savedSettings);

    // Local override if stored directly
    try {
      const localMode = localStorage.getItem(STORAGE_KEYS.COLOR_SCHEME);
      if (localMode === 'light' || localMode === 'dark') {
        state.settings.theme.mode = localMode;
      }
      const localAccent = localStorage.getItem(STORAGE_KEYS.ACCENT);
      if (['emerald', 'indigo', 'violet', 'rose'].includes(localAccent)) {
        state.settings.theme.accent = localAccent;
      }
    } catch {}

    applyTheme(state.settings.theme.mode, state.settings.theme.accent);

    const savedQueue = readStorageJson(STORAGE_KEYS.PENDING_QUEUE, []);
    state.pendingQueue = Array.isArray(savedQueue) ? savedQueue : [];
    state.lastSync = localStorage.getItem(STORAGE_KEYS.LAST_SYNC) || null;
  }

  function saveTransactionsCache() {
    writeStorageJson(STORAGE_KEYS.TRANSACTIONS, state.transactions);
  }

  function saveSettingsCache() {
    writeStorageJson(STORAGE_KEYS.SETTINGS, state.settings);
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

  function formatBaht(amount, { showSign = false, compact = false } = {}) {
    const num = Number(amount) || 0;
    const text = compact
      ? compactFormatter.format(Math.abs(Math.round(num)))
      : currencyFormatter.format(Math.abs(num));
    if (showSign) {
      if (num > 0) return `+฿${text}`;
      if (num < 0) return `-฿${text}`;
    } else if (num < 0) {
      return `-฿${text}`;
    }
    return `฿${text}`;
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

  function parseCategoryPath(raw) {
    const str = String(raw || '').trim();
    if (!str) return { main: 'อื่นๆ', sub: '', full: 'อื่นๆ' };
    const idx = str.indexOf(' > ');
    if (idx === -1) return { main: str, sub: '', full: str };
    const main = str.slice(0, idx).trim() || 'อื่นๆ';
    const sub = str.slice(idx + 3).trim();
    return { main, sub, full: sub ? `${main} > ${sub}` : main };
  }

  function formatCategoryPath(main, sub) {
    const m = String(main || '').trim() || 'อื่นๆ';
    const s = String(sub || '').trim();
    return s ? `${m} > ${s}` : m;
  }

  function getCategoriesForType(type) {
    const base = CATEGORIES[type] || CATEGORIES.expense;
    const custom = Array.isArray(state.settings.customCategories?.[type])
      ? state.settings.customCategories[type]
      : [];
    return [...base, ...custom];
  }

  function getSubcategoriesFor(type, mainCategory) {
    const defaults = DEFAULT_SUBCATEGORIES[type]?.[mainCategory] || [];
    const custom = Array.isArray(state.settings.customSubcategories?.[type]?.[mainCategory])
      ? state.settings.customSubcategories[type][mainCategory]
      : [];
    const merged = [...defaults];
    for (const s of custom) {
      if (!merged.includes(s)) merged.push(s);
    }
    return merged;
  }

  function getCategoryMeta(type, categoryName) {
    if (type === 'transfer') {
      return {
        id: 'โอนย้าย',
        label: 'โอนย้าย',
        icon: '⇄',
        bg: 'bg-blue-500/15 text-blue-600',
        color: '#2563eb',
      };
    }
    const { main } = parseCategoryPath(categoryName);
    const list = getCategoriesForType(type);
    const normalizedName = type === 'income' && main === 'ลงทุน' ? 'การลงทุน' : main;
    const found = list.find((c) => c.id === normalizedName);
    if (found) return found;
    return {
      id: main || 'อื่นๆ',
      label: main || 'อื่นๆ',
      icon: type === 'income' ? '💰' : '🏷️',
      bg: type === 'income' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-slate-500/15 text-slate-500',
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

      const response = await fetch(cfg.webAppUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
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
        } else if (item.action === 'saveSettings') {
          await callApi('saveSettings', { data: item.data });
        }
      } catch (err) {
        if (err.code === 'UNAUTHORIZED') {
          remaining.push(...state.pendingQueue.slice(i));
          state.pendingQueue = remaining;
          savePendingQueue();
          throw err;
        }
        if (item.action === 'delete' && err.code === 'NOT_FOUND') {
          continue;
        }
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
      if (res.settings && typeof res.settings === 'object' && Object.keys(res.settings).length > 0) {
        state.settings = normalizeSettings({ ...state.settings, ...res.settings });
        saveSettingsCache();
        applyTheme(state.settings.theme.mode, state.settings.theme.accent);
      } else {
        // Seed Settings sheet on first sync if empty
        callApi('saveSettings', { data: state.settings }).catch(() => {});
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

  function persistSettings({ sync = true } = {}) {
    saveSettingsCache();
    renderApp();
    if (sync && isConfigured()) {
      pushMutation('saveSettings', { data: state.settings });
    }
  }

  function extractTags(note) {
    const text = String(note || '');
    const matches = text.match(/#([^\s#.,!?;:()\[\]{}"'`]+)/gu) || [];
    const seen = new Set();
    const out = [];
    for (const m of matches) {
      const clean = m.trim();
      const key = clean.toLowerCase();
      if (clean.length <= 1 || seen.has(key)) continue;
      seen.add(key);
      out.push(clean);
    }
    return out;
  }

  function getAllKnownTags() {
    const counts = new Map();
    const canonical = new Map();
    for (const tx of state.transactions) {
      for (const tag of extractTags(tx.note)) {
        const key = tag.toLowerCase();
        counts.set(key, (counts.get(key) || 0) + 1);
        if (!canonical.has(key)) canonical.set(key, tag);
      }
    }
    return Array.from(counts.entries())
      .toSorted((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([key]) => canonical.get(key));
  }

  function syncPeriodControls() {
    const mode = state.periodMode;
    for (const btn of els.periodModeBtns) {
      const active = (btn.dataset.periodMode || 'month') === mode;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'period-mode-btn rounded-lg py-2 text-xs font-semibold min-h-[42px] truncate surface-card shadow-xs text-main'
        : 'period-mode-btn rounded-lg py-2 text-xs font-semibold min-h-[42px] truncate text-muted';
    }

    const modeLabels = {
      month: 'รายเดือน',
      year: 'ทั้งปี',
      all: 'ทั้งหมด',
      custom: 'กำหนดเอง',
    };
    els.togglePeriodModeBtn.textContent = `${modeLabels[mode] || 'รายเดือน'} ${state.periodMenuOpen ? '▴' : '▾'}`;
    els.togglePeriodModeBtn.setAttribute('aria-expanded', String(state.periodMenuOpen));
    els.periodModeGroup.hidden = !state.periodMenuOpen;

    els.monthNavRow.hidden = false;
    els.customRangeRow.hidden = mode !== 'custom';
    els.prevMonthBtn.hidden = mode === 'all' || mode === 'custom';
    els.nextMonthBtn.hidden = mode === 'all' || mode === 'custom';
    els.monthSelect.hidden = mode !== 'month';
    els.yearSelect.hidden = mode === 'all' || mode === 'custom';
    els.allTimeLabel.hidden = mode !== 'all' && mode !== 'custom';
    if (mode === 'custom') {
      els.allTimeLabel.textContent = 'ช่วงวันที่กำหนดเอง';
    } else if (mode === 'all') {
      els.allTimeLabel.textContent = 'แสดงทั้งหมด';
    }

    if (mode === 'month') {
      const isCurrentMonth =
        state.selectedYear === now.getFullYear() && state.selectedMonth === now.getMonth();
      els.todayMonthBtn.hidden = isCurrentMonth;
      els.todayMonthBtn.textContent = 'เดือนนี้';
    } else if (mode === 'year') {
      els.todayMonthBtn.hidden = state.selectedYear === now.getFullYear();
      els.todayMonthBtn.textContent = 'ปีนี้';
    } else {
      els.todayMonthBtn.hidden = true;
    }

    if (els.customStartDate.value !== state.customStartDate) {
      els.customStartDate.value = state.customStartDate;
    }
    if (els.customEndDate.value !== state.customEndDate) {
      els.customEndDate.value = state.customEndDate;
    }
  }

  // ==================== Month/Year & Calculations ====================
  function populateMonthYearSelectors() {
    const monthOptions = THAI_MONTHS_FULL.map((name, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = name;
      return opt;
    });
    els.monthSelect.replaceChildren(...monthOptions);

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

    syncPeriodControls();
  }

  function shiftMonth(delta) {
    if (state.periodMode === 'year') {
      state.selectedYear += delta;
    } else {
      const d = new Date(state.selectedYear, state.selectedMonth + delta, 1);
      state.selectedYear = d.getFullYear();
      state.selectedMonth = d.getMonth();
    }
    state.filterCategory = 'all';
    state.filterTag = 'all';
    renderApp();
  }

  function getSelectedMonthPrefix() {
    return `${state.selectedYear}-${String(state.selectedMonth + 1).padStart(2, '0')}`;
  }

  function getMonthTransactions() {
    const prefix = getSelectedMonthPrefix();
    return state.transactions.filter((tx) => String(tx.date || '').startsWith(prefix));
  }

  function getPeriodTransactions() {
    if (state.periodMode === 'year') {
      const prefix = `${state.selectedYear}-`;
      return state.transactions.filter((tx) => String(tx.date || '').startsWith(prefix));
    }
    if (state.periodMode === 'all') {
      return [...state.transactions];
    }
    if (state.periodMode === 'custom') {
      let start = state.customStartDate || '0000-01-01';
      let end = state.customEndDate || '9999-12-31';
      if (start > end) [start, end] = [end, start];
      return state.transactions.filter((tx) => {
        const d = String(tx.date || '').slice(0, 10);
        return d >= start && d <= end;
      });
    }
    return getMonthTransactions();
  }

  function getCarryOverBalance() {
    const prefix = getSelectedMonthPrefix();
    let carryOver = 0;
    for (const tx of state.transactions) {
      if (tx.type === 'transfer') continue;
      const dateStr = String(tx.date || '').trim();
      if (!/^\d{4}-\d{2}/.test(dateStr)) continue;
      if (dateStr.slice(0, 7) < prefix) {
        const amt = Number(tx.amount) || 0;
        carryOver += tx.type === 'income' ? amt : -amt;
      }
    }
    return Math.round(carryOver * 100) / 100;
  }

  function computeWalletBalances() {
    const balances = new Map();
    for (const w of state.settings.wallets) {
      balances.set(w.name, Number(w.initialBalance) || 0);
    }

    for (const tx of state.transactions) {
      const amt = Number(tx.amount) || 0;
      const acc = String(tx.account || '').trim() || DEFAULT_ACCOUNT_NAME;
      if (!balances.has(acc)) balances.set(acc, 0);

      if (tx.type === 'income') {
        balances.set(acc, balances.get(acc) + amt);
      } else if (tx.type === 'expense') {
        balances.set(acc, balances.get(acc) - amt);
      } else if (tx.type === 'transfer') {
        const toAcc = String(tx.to_account || '').trim();
        balances.set(acc, balances.get(acc) - amt);
        if (toAcc) {
          if (!balances.has(toAcc)) balances.set(toAcc, 0);
          balances.set(toAcc, balances.get(toAcc) + amt);
        }
      }
    }
    return balances;
  }

  function getRemainingDaysInSelectedMonth() {
    const today = new Date();
    const daysInMonth = new Date(state.selectedYear, state.selectedMonth + 1, 0).getDate();
    if (state.selectedYear === today.getFullYear() && state.selectedMonth === today.getMonth()) {
      return Math.max(1, daysInMonth - today.getDate() + 1);
    }
    if (
      state.selectedYear > today.getFullYear() ||
      (state.selectedYear === today.getFullYear() && state.selectedMonth > today.getMonth())
    ) {
      return daysInMonth;
    }
    return 0;
  }

  // ==================== Tab Switching ====================
  function setActiveTab(tabName) {
    const validTabs = ['history', 'dashboard', 'wallets', 'manage'];
    state.activeTab = validTabs.includes(tabName) ? tabName : 'history';

    const tabMap = {
      history: els.navTabs[0],
      dashboard: els.navTabs[1],
      wallets: els.navTabs[2],
      manage: els.navTabs[3],
    };

    for (const key of validTabs) {
      const isSelected = state.activeTab === key;
      const btn = tabMap[key];
      btn.setAttribute('aria-selected', String(isSelected));
      btn.tabIndex = isSelected ? 0 : -1;
      const panel = els.panels[key];
      panel.hidden = !isSelected;
      if (isSelected) {
        panel.classList.remove('panel-enter');
        void panel.offsetWidth;
        panel.classList.add('panel-enter');
      }
    }

    els.monthPickerBar.hidden = state.activeTab === 'manage';
  }

  // ==================== Rendering: History Tab ====================
  function renderSummary(periodItems) {
    const isMonthMode = state.periodMode === 'month';
    const carryOver = isMonthMode ? getCarryOverBalance() : 0;
    let income = 0;
    let expense = 0;
    let nonTransferCount = 0;

    for (const tx of periodItems) {
      if (tx.type === 'transfer') continue;
      nonTransferCount += 1;
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') income += amt;
      else expense += amt;
    }

    const net = Math.round((carryOver + income - expense) * 100) / 100;
    const availableFunds = Math.round((carryOver + income) * 100) / 100;

    const periodTitle = state.periodMode === 'year'
      ? `ปี ${state.selectedYear + 543}`
      : state.periodMode === 'all'
        ? 'ทั้งหมด'
        : state.periodMode === 'custom'
          ? 'ช่วงที่เลือก'
          : 'เดือนนี้';

    els.summaryBalanceLabel.textContent = isMonthMode
      ? 'ยอดคงเหลือสุทธิ (รวมยอดยกมา)'
      : `ยอดสุทธิ (${periodTitle})`;
    els.summaryIncomeLabel.textContent = `รายรับ${periodTitle}`;
    els.summaryExpenseLabel.textContent = `รายจ่าย${periodTitle}`;
    els.carryOverBar.hidden = !isMonthMode;

    els.summaryCount.textContent = `${periodItems.length} รายการ`;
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
    } else if (expense > 0 && nonTransferCount > 0) {
      els.ratioWrap.hidden = false;
      els.ratioLabel.textContent = 'ใช้เกินงบที่มี';
      els.ratioBar.style.width = '100%';
      els.ratioBar.className = 'h-full rounded-full transition-all duration-300 bg-rose-400';
    } else {
      els.ratioWrap.hidden = true;
    }

    // Overall Budget mini-bar in Summary Card
    const overallBudget = Number(state.settings.budgets?.overall) || 0;
    if (isMonthMode && overallBudget > 0) {
      els.summaryBudgetWrap.hidden = false;
      const pct = Math.round((expense / overallBudget) * 100);
      const remaining = Math.round((overallBudget - expense) * 100) / 100;
      const remDays = getRemainingDaysInSelectedMonth();

      els.summaryBudgetLabel.textContent = `งบเดือนนี้ ${formatBaht(expense, { compact: true })} / ${formatBaht(overallBudget, { compact: true })} (${pct}%)`;
      if (remaining < 0) {
        els.summaryBudgetDaily.textContent = `เกินงบ ${formatBaht(Math.abs(remaining), { compact: true })}`;
        els.summaryBudgetDaily.className = 'font-semibold text-rose-300 tabular-nums shrink-0';
      } else if (remDays > 0) {
        els.summaryBudgetDaily.textContent = `ใช้ได้วันละ ${formatBaht(remaining / remDays, { compact: true })}`;
        els.summaryBudgetDaily.className = `font-semibold tabular-nums shrink-0 ${pct >= 80 ? 'text-amber-300' : 'text-emerald-300'}`;
      } else {
        els.summaryBudgetDaily.textContent = `เหลือ ${formatBaht(remaining, { compact: true })}`;
        els.summaryBudgetDaily.className = 'font-semibold text-emerald-300 tabular-nums shrink-0';
      }

      els.summaryBudgetBar.style.width = `${Math.min(pct, 100)}%`;
      els.summaryBudgetBar.className = `h-full rounded-full transition-all duration-300 ${
        pct > 100 ? 'bg-rose-400' : pct >= 80 ? 'bg-amber-400' : 'bg-emerald-400'
      }`;
    } else {
      els.summaryBudgetWrap.hidden = true;
    }
  }

  function renderDueRecurring(monthItems) {
    const templates = Array.isArray(state.settings.recurring) ? state.settings.recurring : [];
    const prefix = getSelectedMonthPrefix();
    const today = new Date();
    const isCurrentMonth =
      state.selectedYear === today.getFullYear() && state.selectedMonth === today.getMonth();
    const isPastMonth =
      state.selectedYear < today.getFullYear() ||
      (state.selectedYear === today.getFullYear() && state.selectedMonth < today.getMonth());

    if (templates.length === 0 || (!isCurrentMonth && !isPastMonth)) {
      els.dueRecurringCard.hidden = true;
      return;
    }

    const skippedForMonth = state.settings.skippedRecurring?.[prefix] || [];
    const maxDay = isCurrentMonth ? today.getDate() : 31;

    const dueItems = templates.filter((rec) => {
      if (Number(rec.dayOfMonth) > maxDay) return false;
      if (skippedForMonth.includes(rec.id)) return false;

      // Check if already logged this month (matching note & type & category, or tagged note)
      const alreadyLogged = monthItems.some(
        (tx) =>
          tx.type === rec.type &&
          tx.category === rec.category &&
          (tx.note || '').trim() === (rec.note || '').trim(),
      );
      return !alreadyLogged;
    });

    if (dueItems.length === 0) {
      els.dueRecurringCard.hidden = true;
      return;
    }

    els.dueRecurringCard.hidden = false;
    els.dueRecurringCount.textContent = `${dueItems.length} รายการ`;

    const rows = dueItems.map((rec) => {
      const meta = getCategoryMeta(rec.type, rec.category);
      const wrap = document.createElement('div');
      wrap.className = 'flex items-center justify-between gap-2 rounded-xl surface-card border px-3 py-2';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-2.5 min-w-0';

      const icon = document.createElement('span');
      icon.className = `flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${meta.bg}`;
      icon.textContent = meta.icon;

      const info = document.createElement('div');
      info.className = 'min-w-0';
      const title = document.createElement('p');
      title.className = 'text-xs font-semibold text-main truncate';
      title.textContent = rec.note || rec.category;
      const sub = document.createElement('p');
      sub.className = 'text-[11px] text-muted tabular-nums truncate';
      sub.textContent = `วันที่ ${rec.dayOfMonth} · ${formatBaht(rec.amount)} · ${rec.account || DEFAULT_ACCOUNT_NAME}`;
      info.append(title, sub);
      left.append(icon, info);

      const actions = document.createElement('div');
      actions.className = 'flex items-center gap-1 shrink-0';

      const logBtn = document.createElement('button');
      logBtn.type = 'button';
      logBtn.className = 'rounded-lg btn-accent px-2.5 py-1.5 text-[11px] font-semibold min-h-[32px]';
      logBtn.textContent = 'บันทึก';
      logBtn.addEventListener('click', () => quickLogRecurring(rec));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'rounded-lg border surface-subtle px-2 py-1.5 text-[11px] font-semibold text-main min-h-[32px]';
      editBtn.textContent = 'แก้ยอด';
      editBtn.addEventListener('click', () => openAddFromTemplate(rec));

      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'rounded-lg px-2 py-1.5 text-[11px] font-semibold text-muted min-h-[32px]';
      skipBtn.textContent = 'ข้าม';
      skipBtn.addEventListener('click', () => skipRecurringForMonth(rec.id, prefix));

      actions.append(logBtn, editBtn, skipBtn);
      wrap.append(left, actions);
      return wrap;
    });

    els.dueRecurringList.replaceChildren(...rows);
  }

  function quickLogRecurring(rec) {
    const daysInMonth = new Date(state.selectedYear, state.selectedMonth + 1, 0).getDate();
    const clampedDay = Math.min(Math.max(1, Number(rec.dayOfMonth) || 1), daysInMonth);
    const dateIso = `${getSelectedMonthPrefix()}-${String(clampedDay).padStart(2, '0')}`;

    const record = {
      id: generateId(),
      date: dateIso,
      type: rec.type === 'income' ? 'income' : 'expense',
      category: rec.category,
      amount: Math.round((Number(rec.amount) || 0) * 100) / 100,
      note: rec.note || '',
      account: rec.account || DEFAULT_ACCOUNT_NAME,
      to_account: '',
      updated_at: new Date().toISOString(),
    };

    state.transactions = [record, ...state.transactions];
    saveTransactionsCache();
    renderApp();
    showToast(`บันทึกรายการประจำ "${record.note || record.category}" แล้ว`);
    pushMutation('add', { data: record });
  }

  function skipRecurringForMonth(recId, monthPrefix) {
    const map = { ...(state.settings.skippedRecurring || {}) };
    const list = Array.isArray(map[monthPrefix]) ? [...map[monthPrefix]] : [];
    if (!list.includes(recId)) list.push(recId);
    map[monthPrefix] = list;
    state.settings.skippedRecurring = map;
    persistSettings();
    showToast('ข้ามรายการประจำเดือนนี้แล้ว');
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

  function getSearchAndTypeFiltered(periodItems) {
    const q = state.searchQuery.trim().toLowerCase();
    return periodItems.filter((tx) => {
      if (state.filterType !== 'all' && tx.type !== state.filterType) return false;
      if (state.filterWallet !== 'all') {
        const acc = tx.account || DEFAULT_ACCOUNT_NAME;
        const toAcc = tx.to_account || '';
        if (acc !== state.filterWallet && toAcc !== state.filterWallet) return false;
      }
      if (state.filterTag !== 'all') {
        const txTags = extractTags(tx.note).map((t) => t.toLowerCase());
        if (!txTags.includes(state.filterTag.toLowerCase())) return false;
      }
      if (q) {
        const haystack = [
          tx.category,
          tx.note,
          tx.account || DEFAULT_ACCOUNT_NAME,
          tx.to_account || '',
          String(tx.amount),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function matchesCategoryFilter(txCategory, filterValue) {
    if (filterValue === 'all') return true;
    const { main, full } = parseCategoryPath(txCategory);
    if (filterValue.includes(' > ')) return full === filterValue;
    return main === filterValue;
  }

  function renderCategoryFilterChips(monthItems) {
    const baseItems = getSearchAndTypeFiltered(monthItems).filter((tx) => tx.type !== 'transfer');
    const byCategory =
      typeof Object.groupBy === 'function'
        ? Object.groupBy(baseItems, (tx) => parseCategoryPath(tx.category).main)
        : groupByDateFallback(baseItems, (tx) => parseCategoryPath(tx.category).main);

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

    if (
      state.filterCategory !== 'all' &&
      !state.filterCategory.includes(' > ') &&
      !entries.some((e) => e.name === state.filterCategory)
    ) {
      state.filterCategory = 'all';
    }

    if (entries.length <= 1 && state.filterCategory === 'all') {
      els.categoryFilterRow.hidden = true;
      els.categoryFilterRow.replaceChildren();
      return;
    }

    els.categoryFilterRow.hidden = false;

    const buildChip = (id, labelText, isActive) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(isActive));
      btn.className = isActive
        ? 'inline-flex items-center gap-1.5 rounded-xl btn-accent px-3 py-1.5 text-xs font-semibold shadow-xs min-h-[36px] tabular-nums'
        : 'inline-flex items-center gap-1.5 rounded-xl border surface-card px-3 py-1.5 text-xs font-semibold text-main min-h-[36px] tabular-nums';
      btn.textContent = labelText;
      btn.addEventListener('click', () => {
        state.filterCategory = state.filterCategory === id && id !== 'all' ? 'all' : id;
        renderApp();
      });
      return btn;
    };

    const chips = [buildChip('all', 'ทุกหมวด', state.filterCategory === 'all')];
    if (state.filterCategory.includes(' > ')) {
      const parsed = parseCategoryPath(state.filterCategory);
      const mMeta = getCategoryMeta('expense', parsed.main);
      chips.push(buildChip(state.filterCategory, `${mMeta.icon} ${parsed.main} · ${parsed.sub} ✕`, true));
    }
    for (const e of entries) {
      chips.push(
        buildChip(
          e.name,
          `${e.meta.icon} ${e.name} ฿${compactFormatter.format(e.total)}`,
          state.filterCategory === e.name,
        )
      );
    }

    els.categoryFilterRow.replaceChildren(...chips);
  }

  function renderTagFilterChips(periodItems) {
    const counts = new Map();
    const canonical = new Map();
    for (const tx of periodItems) {
      for (const tag of extractTags(tx.note)) {
        const key = tag.toLowerCase();
        counts.set(key, (counts.get(key) || 0) + 1);
        if (!canonical.has(key)) canonical.set(key, tag);
      }
    }
    const tags = Array.from(counts.entries())
      .toSorted((a, b) => b[1] - a[1])
      .map(([key, count]) => ({ tag: canonical.get(key), count }));

    if (tags.length === 0 && state.filterTag === 'all') {
      els.tagFilterRow.hidden = true;
      els.tagFilterRow.replaceChildren();
      return;
    }

    els.tagFilterRow.hidden = false;
    const makeChip = (val, label, active) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'rounded-xl btn-accent px-3.5 py-2 text-xs font-semibold min-h-[42px] shadow-xs whitespace-nowrap'
        : 'rounded-xl border surface-card px-3.5 py-2 text-xs font-semibold text-main min-h-[42px] whitespace-nowrap';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        state.filterTag = state.filterTag === val && val !== 'all' ? 'all' : val;
        renderApp();
      });
      return btn;
    };

    const chips = [makeChip('all', 'ทุกแท็ก', state.filterTag === 'all')];
    for (const t of tags) {
      chips.push(makeChip(t.tag, `${t.tag} (${t.count})`, state.filterTag.toLowerCase() === t.tag.toLowerCase()));
    }
    els.tagFilterRow.replaceChildren(...chips);
  }

  function renderTransactionList(periodItems) {
    for (const btn of els.sortBtns) {
      const active = (btn.dataset.sort || 'latest') === state.sortOrder;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'sort-btn flex-1 rounded-lg py-2 text-xs font-semibold min-h-[42px] truncate surface-card shadow-xs text-main'
        : 'sort-btn flex-1 rounded-lg py-2 text-xs font-semibold min-h-[42px] truncate text-muted';
    }

    if (state.filterWallet !== 'all') {
      els.walletFilterBadge.hidden = false;
      els.walletFilterText.textContent = `กำลังกรองเฉพาะกระเป๋า: ${state.filterWallet}`;
    } else {
      els.walletFilterBadge.hidden = true;
    }

    const baseFiltered = getSearchAndTypeFiltered(periodItems);
    const filtered =
      state.filterCategory === 'all'
        ? baseFiltered
        : baseFiltered.filter((tx) => tx.type !== 'transfer' && matchesCategoryFilter(tx.category, state.filterCategory));

    const hasSearchOrFilter =
      Boolean(state.searchQuery.trim()) ||
      state.filterType !== 'all' ||
      state.filterCategory !== 'all' ||
      state.filterWallet !== 'all' ||
      state.filterTag !== 'all';

    if (hasSearchOrFilter) {
      let fInc = 0;
      let fExp = 0;
      let fNonTransfer = 0;
      for (const tx of filtered) {
        if (tx.type === 'transfer') continue;
        fNonTransfer += 1;
        const amt = Number(tx.amount) || 0;
        if (tx.type === 'income') fInc += amt;
        else fExp += amt;
      }
      const totalForAvg = fExp > 0 ? fExp : fInc;
      const avg = fNonTransfer > 0 ? totalForAvg / fNonTransfer : 0;
      els.filteredSummaryCard.hidden = false;
      els.filteredSummaryTitle.textContent = `ผลลัพธ์ที่กรอง (${filtered.length} รายการ)`;
      els.filteredIncome.textContent = formatBaht(fInc, { compact: true });
      els.filteredExpense.textContent = formatBaht(fExp, { compact: true });
      els.filteredAvg.textContent = formatBaht(avg, { compact: true });
    } else {
      els.filteredSummaryCard.hidden = true;
    }

    if (filtered.length === 0) {
      els.txList.replaceChildren();
      els.emptyState.hidden = false;
      els.emptyStateTitle.textContent = hasSearchOrFilter ? 'ไม่พบรายการที่ตรงกับตัวกรอง' : 'ยังไม่มีรายการในช่วงเวลานี้';
      els.emptyStateDesc.textContent = hasSearchOrFilter
        ? 'ลองล้างคำค้นหาหรือเปลี่ยนตัวกรองด้านบนดูนะครับ'
        : 'แตะปุ่ม + ด้านล่างขวาเพื่อเริ่มจดรายรับหรือรายจ่ายได้เลย';
      return;
    }

    els.emptyState.hidden = true;

    const buildTxRow = (tx, showDateTag = false) => {
      const isTransfer = tx.type === 'transfer';
      const isIncome = tx.type === 'income';
      const meta = getCategoryMeta(tx.type, tx.category);
      const accName = tx.account || DEFAULT_ACCOUNT_NAME;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left hover:opacity-90 transition min-h-[60px]';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-3 min-w-0';

      const iconBox = document.createElement('span');
      iconBox.className = `flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg ${meta.bg}`;
      iconBox.setAttribute('aria-hidden', 'true');
      iconBox.textContent = meta.icon;

      const textWrap = document.createElement('div');
      textWrap.className = 'min-w-0';

      const catTitle = document.createElement('p');
      catTitle.className = 'text-sm font-semibold text-main truncate';
      const parsedCat = parseCategoryPath(tx.category);
      catTitle.textContent = isTransfer
        ? `โอน: ${accName} → ${tx.to_account || ''}`
        : (parsedCat.sub ? `${parsedCat.main} · ${parsedCat.sub}` : (parsedCat.main || meta.label));

      const dateTag = showDateTag && tx.date ? `${Number(tx.date.split('-')[2])} ${THAI_MONTHS_SHORT[Number(tx.date.split('-')[1]) - 1] || ''}` : '';
      const baseSub = isTransfer
        ? (tx.note || 'โอนย้ายระหว่างกระเป๋า')
        : (tx.note ? `${accName} · ${tx.note}` : accName);

      const subLine = document.createElement('p');
      subLine.className = 'text-xs text-muted truncate mt-0.5';
      subLine.textContent = dateTag ? `${dateTag} · ${baseSub}` : baseSub;

      textWrap.append(catTitle, subLine);
      left.append(iconBox, textWrap);

      const amountEl = document.createElement('span');
      amountEl.className = `shrink-0 text-sm font-bold tabular-nums ${
        isTransfer ? 'text-blue-500' : isIncome ? 'text-emerald-500' : 'text-rose-500'
      }`;
      amountEl.textContent = isTransfer
        ? formatBaht(tx.amount)
        : formatBaht(isIncome ? tx.amount : -tx.amount, { showSign: true });

      btn.append(left, amountEl);
      btn.addEventListener('click', () => openEditTransaction(tx.id));
      return btn;
    };

    if (state.sortOrder !== 'latest') {
      const sorted = filtered.toSorted((a, b) => {
        const diff = (Number(a.amount) || 0) - (Number(b.amount) || 0);
        return state.sortOrder === 'amount_desc' ? -diff : diff;
      });
      const section = document.createElement('section');
      section.className = 'space-y-2 tx-group-enter';
      const header = document.createElement('div');
      header.className = 'flex items-center justify-between px-1';
      const title = document.createElement('h3');
      title.className = 'text-xs font-semibold text-muted';
      title.textContent = `${state.sortOrder === 'amount_desc' ? 'เรียงจากมาก → น้อย' : 'เรียงจากน้อย → มาก'} (${sorted.length} รายการ)`;
      header.appendChild(title);

      const card = document.createElement('div');
      card.className = 'overflow-hidden rounded-2xl border surface-card shadow-xs divider-soft';
      card.replaceChildren(...sorted.map((tx) => buildTxRow(tx, true)));
      section.append(header, card);
      els.txList.replaceChildren(section);
      return;
    }

    const sorted = filtered.toSorted((a, b) => {
      const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
      if (dateCmp !== 0) return dateCmp;
      return String(b.updated_at || '').localeCompare(String(a.updated_at || ''));
    });

    const grouped =
      typeof Object.groupBy === 'function'
        ? Object.groupBy(sorted, (tx) => tx.date || 'unknown')
        : groupByDateFallback(sorted, (tx) => tx.date || 'unknown');
    const dateKeys = Object.keys(grouped).toSorted((a, b) => b.localeCompare(a));

    const fragments = dateKeys.map((dateKey, groupIndex) => {
      const dayItems = grouped[dateKey] ?? [];
      let dayNet = 0;
      for (const item of dayItems) {
        if (item.type === 'transfer') continue;
        dayNet += item.type === 'income' ? Number(item.amount) || 0 : -(Number(item.amount) || 0);
      }

      const section = document.createElement('section');
      section.className = 'space-y-2 tx-group-enter';
      section.style.animationDelay = `${Math.min(groupIndex * 35, 180)}ms`;

      const header = document.createElement('div');
      header.className = 'flex items-center justify-between px-1';

      const dateHeading = document.createElement('h3');
      dateHeading.className = 'text-xs font-semibold text-muted';
      dateHeading.textContent = formatThaiDateHeading(dateKey);

      const subtotal = document.createElement('span');
      subtotal.className = `text-xs font-semibold tabular-nums ${
        dayNet > 0 ? 'text-emerald-500' : dayNet < 0 ? 'text-rose-500' : 'text-muted'
      }`;
      subtotal.textContent = formatBaht(dayNet, { showSign: true });

      header.append(dateHeading, subtotal);

      const card = document.createElement('div');
      card.className = 'overflow-hidden rounded-2xl border surface-card shadow-xs divider-soft';

      const rows = dayItems.map((tx) => buildTxRow(tx, false));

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
        ? 'filter-btn flex-1 rounded-xl py-2 text-xs font-semibold min-h-[44px] surface-card shadow-xs text-main'
        : 'filter-btn flex-1 rounded-xl py-2 text-xs font-semibold min-h-[44px] text-muted';
    }
  }

  // ==================== Rendering: Dashboard & Trends ====================
  function renderDashboard(monthItems) {
    const type = state.dashboardType === 'income' ? 'income' : 'expense';
    const isIncome = type === 'income';

    for (const btn of els.dashTypeBtns) {
      const active = btn.dataset.dashType === type;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'dash-type-btn flex-1 rounded-xl py-2 text-xs font-semibold min-h-[40px] surface-card shadow-xs text-main'
        : 'dash-type-btn flex-1 rounded-xl py-2 text-xs font-semibold min-h-[40px] text-muted';
    }

    const filtered = monthItems.filter((tx) => tx.type === type);
    if (filtered.length === 0) {
      els.dashChartCard.hidden = true;
      els.dashBreakdownSection.hidden = true;
      els.dashEmptyState.hidden = false;
      els.dashDonutSvg.replaceChildren();
      els.dashCategoryList.replaceChildren();
    } else {
      els.dashChartCard.hidden = false;
      els.dashBreakdownSection.hidden = false;
      els.dashEmptyState.hidden = true;

      const byCategory =
        typeof Object.groupBy === 'function'
          ? Object.groupBy(filtered, (tx) => parseCategoryPath(tx.category).main)
          : groupByDateFallback(filtered, (tx) => parseCategoryPath(tx.category).main);

      let grandTotal = 0;
      const entries = Object.keys(byCategory)
        .map((catName) => {
          const list = byCategory[catName] ?? [];
          let sum = 0;
          const subMap = new Map();
          for (const item of list) {
            const amt = Number(item.amount) || 0;
            sum += amt;
            const parsed = parseCategoryPath(item.category);
            const subKey = parsed.sub || '(ไม่ระบุหมวดย่อย)';
            const prev = subMap.get(subKey) || { name: subKey, hasSub: Boolean(parsed.sub), amount: 0, count: 0 };
            prev.amount += amt;
            prev.count += 1;
            subMap.set(subKey, prev);
          }
          sum = Math.round(sum * 100) / 100;
          grandTotal += sum;
          const subs = Array.from(subMap.values())
            .map((s) => ({
              ...s,
              amount: Math.round(s.amount * 100) / 100,
              pctOfMain: sum > 0 ? (s.amount / sum) * 100 : 0,
            }))
            .toSorted((a, b) => b.amount - a.amount);

          return {
            name: catName,
            amount: sum,
            count: list.length,
            subs,
            meta: getCategoryMeta(type, catName),
          };
        })
        .toSorted((a, b) => b.amount - a.amount);

      grandTotal = Math.round(grandTotal * 100) / 100;
      for (const entry of entries) {
        entry.pct = grandTotal > 0 ? (entry.amount / grandTotal) * 100 : 0;
      }

      const periodWord = state.periodMode === 'year'
        ? `ปี ${state.selectedYear + 543}`
        : state.periodMode === 'all'
          ? 'ทั้งหมด'
          : state.periodMode === 'custom'
            ? 'ช่วงที่เลือก'
            : 'เดือนนี้';
      const defaultLabel = isIncome ? `รายรับ${periodWord}` : `รายจ่าย${periodWord}`;
      const defaultAmount = formatBaht(grandTotal);
      const defaultSub = `${entries.length} หมวด · ${filtered.length} รายการ`;
      const setCenterText = (l, a, s) => {
        els.dashCenterLabel.textContent = l;
        els.dashCenterAmount.textContent = a;
        els.dashCenterSub.textContent = s;
      };
      setCenterText(defaultLabel, defaultAmount, defaultSub);

      const today = new Date();
      let daysDivisor = 1;
      if (state.periodMode === 'month') {
        const isCurrentMonth =
          state.selectedYear === today.getFullYear() && state.selectedMonth === today.getMonth();
        daysDivisor = isCurrentMonth
          ? Math.max(today.getDate(), 1)
          : new Date(state.selectedYear, state.selectedMonth + 1, 0).getDate();
      } else {
        const uniqueDates = new Set(filtered.map((tx) => tx.date).filter(Boolean));
        daysDivisor = Math.max(uniqueDates.size, 1);
      }
      els.dashDailyAvg.textContent = formatBaht(grandTotal / daysDivisor);

      const top = entries[0];
      els.dashTopCategory.textContent = `${top.meta.icon} ${top.name} (${Math.round(top.pct)}%)`;

      const SVG_NS = 'http://www.w3.org/2000/svg';
      const radius = 64;
      const circumference = 2 * Math.PI * radius;

      const track = document.createElementNS(SVG_NS, 'circle');
      track.setAttribute('cx', '90');
      track.setAttribute('cy', '90');
      track.setAttribute('r', String(radius));
      track.setAttribute('fill', 'none');
      track.setAttribute('stroke', 'currentColor');
      track.setAttribute('stroke-opacity', '0.09');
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

        const highlight = () =>
          setCenterText(`${entry.meta.icon} ${entry.name}`, formatBaht(entry.amount), `${entry.pct.toFixed(1)}% · ${entry.count} รายการ`);
        const reset = () => setCenterText(defaultLabel, defaultAmount, defaultSub);
        const drillDown = () => {
          state.filterType = type;
          state.filterCategory = entry.name;
          setActiveTab('history');
          renderApp();
        };

        slice.addEventListener('mouseenter', highlight);
        slice.addEventListener('focus', highlight);
        slice.addEventListener('mouseleave', reset);
        slice.addEventListener('blur', reset);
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

      const prevTotals = new Map();
      if (state.periodMode === 'month') {
        const prevDate = new Date(state.selectedYear, state.selectedMonth - 1, 1);
        const prevYear = prevDate.getFullYear();
        const prevMonth = prevDate.getMonth();
        for (const tx of state.transactions) {
          if (tx.type !== type || !tx.date) continue;
          const [y, m] = tx.date.split('-').map(Number);
          if (y === prevYear && m - 1 === prevMonth) {
            const mainCat = parseCategoryPath(tx.category).main;
            prevTotals.set(mainCat, (prevTotals.get(mainCat) || 0) + (Number(tx.amount) || 0));
          }
        }
      }

      const catBudgets = state.settings.budgets?.categories || {};
      const cards = entries.map((entry) => {
        const isExpanded = state.expandedDashCategory === entry.name;
        const wrap = document.createElement('div');
        wrap.className = 'rounded-2xl border surface-card shadow-xs overflow-hidden';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-expanded', String(isExpanded));
        btn.className = 'w-full p-3.5 text-left';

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
        nameEl.className = 'text-sm font-semibold text-main truncate';
        nameEl.textContent = `${entry.name} ${isExpanded ? '▾' : '▸'}`;

        const catBudgetLimit = !isIncome ? (Number(catBudgets[entry.name]) || 0) : 0;
        const countEl = document.createElement('p');
        countEl.className = 'text-[11px] text-muted tabular-nums';
        const subHint = entry.subs.length > 1 || entry.subs[0]?.hasSub ? `${entry.subs.length} หมวดย่อย · ` : '';
        countEl.textContent = catBudgetLimit > 0
          ? `${subHint}${entry.count} รายการ · งบ ${formatBaht(catBudgetLimit, { compact: true })}`
          : `${subHint}${entry.count} รายการ`;

        nameWrap.append(nameEl, countEl);
        left.append(iconBox, nameWrap);

        const right = document.createElement('div');
        right.className = 'text-right shrink-0';

        const amtEl = document.createElement('p');
        amtEl.className = `text-sm font-bold tabular-nums ${isIncome ? 'text-emerald-500' : 'text-main'}`;
        amtEl.textContent = formatBaht(entry.amount);

        const pctEl = document.createElement('p');
        pctEl.className = 'text-[11px] font-semibold text-muted tabular-nums flex items-center justify-end gap-1';
        const prevAmt = prevTotals.get(entry.name) || 0;
        let momHtml = '';
        if (prevAmt > 0) {
          const diffPct = Math.round(((entry.amount - prevAmt) / prevAmt) * 100);
          if (diffPct > 0) {
            momHtml = `<span class="${isIncome ? 'text-emerald-500' : 'text-rose-500'}">▲ +${diffPct}%</span> · `;
          } else if (diffPct < 0) {
            momHtml = `<span class="${isIncome ? 'text-rose-500' : 'text-emerald-500'}">▼ ${diffPct}%</span> · `;
          } else {
            momHtml = `<span>= 0%</span> · `;
          }
        } else if (prevTotals.size > 0) {
          momHtml = `<span class="text-sky-500">ใหม่</span> · `;
        }
        pctEl.innerHTML = `${momHtml}<span>${entry.pct.toFixed(1)}%</span>`;

        right.append(amtEl, pctEl);
        topRow.append(left, right);

        const trackBar = document.createElement('div');
        trackBar.className = 'mt-2.5 h-1.5 w-full overflow-hidden rounded-full surface-subtle';

        const fillBar = document.createElement('div');
        fillBar.className = 'h-full rounded-full transition-all duration-300';
        fillBar.style.width = `${Math.max(entry.pct, 2)}%`;
        fillBar.style.backgroundColor = entry.meta.color || '#64748b';

        trackBar.appendChild(fillBar);
        btn.append(topRow, trackBar);

        btn.addEventListener('click', () => {
          state.expandedDashCategory = isExpanded ? null : entry.name;
          renderDashboard(monthItems);
        });

        wrap.appendChild(btn);

        if (isExpanded) {
          const subPanel = document.createElement('div');
          subPanel.className = 'border-t border-theme surface-subtle px-3.5 py-2.5 space-y-2';

          for (const sub of entry.subs) {
            const subBtn = document.createElement('button');
            subBtn.type = 'button';
            subBtn.className = 'w-full rounded-xl surface-card border px-3 py-2 text-left space-y-1';

            const sRow = document.createElement('div');
            sRow.className = 'flex items-center justify-between gap-2 text-xs';
            const sLeft = document.createElement('span');
            sLeft.className = 'font-semibold text-main truncate';
            sLeft.textContent = `${sub.name} (${sub.count})`;
            const sRight = document.createElement('span');
            sRight.className = 'font-bold tabular-nums text-main shrink-0';
            sRight.textContent = `${formatBaht(sub.amount)} · ${sub.pctOfMain.toFixed(0)}%`;
            sRow.append(sLeft, sRight);

            const sTrack = document.createElement('div');
            sTrack.className = 'h-1 w-full overflow-hidden rounded-full surface-subtle';
            const sFill = document.createElement('div');
            sFill.className = 'h-full rounded-full';
            sFill.style.width = `${Math.max(sub.pctOfMain, 3)}%`;
            sFill.style.backgroundColor = entry.meta.color || '#64748b';
            sTrack.appendChild(sFill);

            subBtn.append(sRow, sTrack);
            subBtn.addEventListener('click', () => {
              state.filterType = type;
              state.filterCategory = sub.hasSub ? formatCategoryPath(entry.name, sub.name) : entry.name;
              setActiveTab('history');
              renderApp();
            });
            subPanel.appendChild(subBtn);
          }

          const allBtn = document.createElement('button');
          allBtn.type = 'button';
          allBtn.className = 'w-full rounded-xl py-1.5 text-center text-xs font-semibold text-[var(--accent)]';
          allBtn.textContent = `ดูรายการทั้งหมดในหมวด "${entry.name}" →`;
          allBtn.addEventListener('click', () => {
            state.filterType = type;
            state.filterCategory = entry.name;
            setActiveTab('history');
            renderApp();
          });
          subPanel.appendChild(allBtn);

          wrap.appendChild(subPanel);
        }

        return wrap;
      });
      els.dashCategoryList.replaceChildren(...cards);
    }

    renderDashboardTags(monthItems);
    if (state.periodMode === 'month') {
      els.dashCalendarCard.hidden = false;
      renderDashboardCalendar(monthItems);
    } else {
      els.dashCalendarCard.hidden = true;
    }
    renderTrendAndAnnual();
  }

  function renderDashboardTags(periodItems) {
    if (!els.dashTagCard || !els.dashTagList) return;
    const tagMap = new Map();
    for (const tx of periodItems) {
      if (tx.type === 'transfer') continue;
      const amt = Number(tx.amount) || 0;
      for (const tag of extractTags(tx.note)) {
        const key = tag.toLowerCase();
        const prev = tagMap.get(key) || { tag, expense: 0, income: 0, count: 0 };
        prev.count += 1;
        if (tx.type === 'income') prev.income += amt;
        else prev.expense += amt;
        tagMap.set(key, prev);
      }
    }

    const entries = Array.from(tagMap.values()).toSorted(
      (a, b) => (b.expense + b.income) - (a.expense + a.income),
    );
    if (entries.length === 0) {
      els.dashTagCard.hidden = true;
      els.dashTagList.replaceChildren();
      return;
    }

    els.dashTagCard.hidden = false;
    const rows = entries.map((entry) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full flex items-center justify-between gap-2 rounded-2xl surface-subtle border px-3 py-2.5 text-left';
      const left = document.createElement('div');
      left.className = 'min-w-0';
      const title = document.createElement('p');
      title.className = 'text-xs font-bold text-main truncate';
      title.textContent = entry.tag;
      const sub = document.createElement('p');
      sub.className = 'text-[11px] text-muted tabular-nums';
      sub.textContent = `${entry.count} รายการ`;
      left.append(title, sub);

      const right = document.createElement('div');
      right.className = 'text-right shrink-0 tabular-nums';
      if (entry.expense > 0) {
        const expEl = document.createElement('p');
        expEl.className = 'text-xs font-bold text-rose-500';
        expEl.textContent = `-${formatBaht(entry.expense)}`;
        right.appendChild(expEl);
      }
      if (entry.income > 0) {
        const incEl = document.createElement('p');
        incEl.className = 'text-xs font-bold text-emerald-500';
        incEl.textContent = `+${formatBaht(entry.income)}`;
        right.appendChild(incEl);
      }
      btn.append(left, right);
      btn.addEventListener('click', () => {
        state.filterTag = entry.tag;
        setActiveTab('history');
        renderApp();
      });
      return btn;
    });
    els.dashTagList.replaceChildren(...rows);
  }

  function renderDashboardCalendar(monthItems) {
    if (!els.dashCalendarGrid) return;
    const year = state.selectedYear;
    const month = state.selectedMonth;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstWeekday = new Date(year, month, 1).getDay();

    const dayExpenseMap = new Map();
    const dayTxMap = new Map();
    let maxDailyExpense = 0;

    for (const tx of monthItems) {
      if (!tx.date) continue;
      const list = dayTxMap.get(tx.date) || [];
      list.push(tx);
      dayTxMap.set(tx.date, list);
      if (tx.type === 'expense') {
        const next = (dayExpenseMap.get(tx.date) || 0) + (Number(tx.amount) || 0);
        dayExpenseMap.set(tx.date, next);
        if (next > maxDailyExpense) maxDailyExpense = next;
      }
    }

    const today = new Date();
    const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
    const countableDays = isCurrentMonth ? Math.min(today.getDate(), daysInMonth) : daysInMonth;
    let noSpendDays = 0;

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      const blank = document.createElement('div');
      blank.className = 'min-h-[46px]';
      blank.setAttribute('aria-hidden', 'true');
      cells.push(blank);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const spent = Math.round((dayExpenseMap.get(iso) || 0) * 100) / 100;
      if (day <= countableDays && spent === 0) noSpendDays += 1;

      let heat = 0;
      if (spent > 0 && maxDailyExpense > 0) {
        const ratio = spent / maxDailyExpense;
        heat = ratio >= 0.66 ? 3 : ratio >= 0.3 ? 2 : 1;
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = state.selectedCalDate === iso;
      btn.className = `cal-cell cal-heat-${heat}${isSelected ? ' cal-cell-selected' : ''}`;
      btn.setAttribute('aria-label', `${day} ${THAI_MONTHS_SHORT[month]} รายจ่าย ${formatBaht(spent)}`);

      const numSpan = document.createElement('span');
      numSpan.className = 'text-[11px] font-bold leading-none';
      numSpan.textContent = String(day);

      const amtSpan = document.createElement('span');
      amtSpan.className = 'text-[9px] font-semibold leading-none opacity-80 truncate max-w-full';
      amtSpan.textContent = spent > 0 ? formatBaht(spent, { compact: true }) : '-';

      btn.append(numSpan, amtSpan);
      btn.addEventListener('click', () => {
        state.selectedCalDate = state.selectedCalDate === iso ? null : iso;
        renderDashboardCalendar(monthItems);
      });
      cells.push(btn);
    }

    els.dashNoSpendBadge.textContent = `ไม่ใช้เงิน ${noSpendDays} วัน`;
    els.dashCalendarGrid.replaceChildren(...cells);

    if (!state.selectedCalDate || !state.selectedCalDate.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)) {
      els.dashCalendarDayDetail.hidden = true;
      els.dashCalendarDayDetail.replaceChildren();
      return;
    }

    const dayList = dayTxMap.get(state.selectedCalDate) || [];
    els.dashCalendarDayDetail.hidden = false;
    els.dashCalendarDayDetail.replaceChildren();

    const head = document.createElement('div');
    head.className = 'flex items-center justify-between gap-2';
    const title = document.createElement('p');
    title.className = 'text-xs font-bold text-main truncate';
    title.textContent = `${formatThaiDateHeading(state.selectedCalDate)} (${dayList.length} รายการ)`;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'text-xs font-semibold text-muted px-3 py-1.5 rounded-xl border surface-card min-h-[38px]';
    closeBtn.textContent = 'ปิด';
    closeBtn.addEventListener('click', () => {
      state.selectedCalDate = null;
      renderDashboardCalendar(monthItems);
    });
    head.append(title, closeBtn);
    els.dashCalendarDayDetail.appendChild(head);

    if (dayList.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'text-xs text-emerald-600 font-medium';
      empty.textContent = '🎉 วันนี้ไม่มีรายรับ-รายจ่าย (No-Spend Day)';
      els.dashCalendarDayDetail.appendChild(empty);
      return;
    }

    for (const tx of dayList) {
      const isTransfer = tx.type === 'transfer';
      const isIncome = tx.type === 'income';
      const meta = getCategoryMeta(tx.type, tx.category);
      const parsed = parseCategoryPath(tx.category);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'w-full flex items-center justify-between gap-2 rounded-xl surface-card border px-2.5 py-2 text-left';

      const left = document.createElement('span');
      left.className = 'text-xs font-semibold text-main truncate';
      left.textContent = isTransfer
        ? `⇄ ${tx.account} → ${tx.to_account}`
        : `${meta.icon} ${parsed.sub || parsed.main}${tx.note ? ` · ${tx.note}` : ''}`;

      const right = document.createElement('span');
      right.className = `text-xs font-bold tabular-nums shrink-0 ${
        isTransfer ? 'text-blue-500' : isIncome ? 'text-emerald-500' : 'text-rose-500'
      }`;
      right.textContent = isTransfer
        ? formatBaht(tx.amount)
        : formatBaht(isIncome ? tx.amount : -tx.amount, { showSign: true });

      row.append(left, right);
      row.addEventListener('click', () => openEditTransaction(tx.id));
      els.dashCalendarDayDetail.appendChild(row);
    }
  }

  function renderTrendAndAnnual() {
    // Build 6-month buckets ending at selectedYear/selectedMonth
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(state.selectedYear, state.selectedMonth - i, 1);
      const prefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      buckets.push({
        prefix,
        label: THAI_MONTHS_SHORT[d.getMonth()],
        income: 0,
        expense: 0,
      });
    }

    const bucketMap = new Map(buckets.map((b) => [b.prefix, b]));
    let annualIncome = 0;
    let annualExpense = 0;
    const yearPrefix = `${state.selectedYear}-`;

    for (const tx of state.transactions) {
      if (tx.type === 'transfer') continue;
      const dateStr = String(tx.date || '');
      const amt = Number(tx.amount) || 0;
      const monthKey = dateStr.slice(0, 7);

      const b = bucketMap.get(monthKey);
      if (b) {
        if (tx.type === 'income') b.income += amt;
        else b.expense += amt;
      }

      if (dateStr.startsWith(yearPrefix)) {
        if (tx.type === 'income') annualIncome += amt;
        else annualExpense += amt;
      }
    }

    // MoM badge (selected month expense vs previous month expense)
    const currExp = buckets[5].expense;
    const prevExp = buckets[4].expense;
    if (prevExp > 0) {
      const diffPct = Math.round(((currExp - prevExp) / prevExp) * 100);
      const sign = diffPct > 0 ? '+' : '';
      els.dashMomBadge.textContent = `จ่ายเทียบเดือนก่อน ${sign}${diffPct}%`;
      els.dashMomBadge.className = `rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums ${
        diffPct > 0 ? 'border-rose-300/60 text-rose-500 bg-rose-500/10' : 'border-emerald-300/60 text-emerald-500 bg-emerald-500/10'
      }`;
    } else {
      els.dashMomBadge.textContent = 'เทียบเดือนก่อน -';
      els.dashMomBadge.className = 'rounded-full surface-subtle border px-2.5 py-1 text-[11px] font-semibold text-muted tabular-nums';
    }

    // Render SVG 6-Month Bar Chart
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const maxVal = Math.max(1, ...buckets.flatMap((b) => [b.income, b.expense]));
    const chartH = 110;
    const baseY = 128;
    const slotW = 360 / 6;

    const svgNodes = [];
    // Baseline
    const baseline = document.createElementNS(SVG_NS, 'line');
    baseline.setAttribute('x1', '8');
    baseline.setAttribute('x2', '352');
    baseline.setAttribute('y1', String(baseY));
    baseline.setAttribute('y2', String(baseY));
    baseline.setAttribute('stroke', 'currentColor');
    baseline.setAttribute('stroke-opacity', '0.15');
    svgNodes.push(baseline);

    buckets.forEach((b, idx) => {
      const cx = idx * slotW + slotW / 2;
      const incH = (b.income / maxVal) * chartH;
      const expH = (b.expense / maxVal) * chartH;

      const rInc = document.createElementNS(SVG_NS, 'rect');
      rInc.setAttribute('x', String(cx - 12));
      rInc.setAttribute('y', String(baseY - incH));
      rInc.setAttribute('width', '10');
      rInc.setAttribute('height', String(Math.max(incH, b.income > 0 ? 3 : 0)));
      rInc.setAttribute('rx', '3');
      rInc.setAttribute('fill', '#10b981');

      const rExp = document.createElementNS(SVG_NS, 'rect');
      rExp.setAttribute('x', String(cx + 2));
      rExp.setAttribute('y', String(baseY - expH));
      rExp.setAttribute('width', '10');
      rExp.setAttribute('height', String(Math.max(expH, b.expense > 0 ? 3 : 0)));
      rExp.setAttribute('rx', '3');
      rExp.setAttribute('fill', '#f43f5e');

      const lbl = document.createElementNS(SVG_NS, 'text');
      lbl.setAttribute('x', String(cx));
      lbl.setAttribute('y', '146');
      lbl.setAttribute('text-anchor', 'middle');
      lbl.setAttribute('font-size', '11');
      lbl.setAttribute('fill', 'currentColor');
      lbl.setAttribute('opacity', idx === 5 ? '1' : '0.65');
      if (idx === 5) lbl.setAttribute('font-weight', '700');
      lbl.textContent = b.label;

      svgNodes.push(rInc, rExp, lbl);
    });

    els.dashTrendSvg.replaceChildren(...svgNodes);

    // Annual Summary
    const annualNet = Math.round((annualIncome - annualExpense) * 100) / 100;
    const savingsRate = annualIncome > 0 ? Math.round((annualNet / annualIncome) * 100) : 0;
    els.dashAnnualTitle.textContent = `สรุปรายปี พ.ศ. ${state.selectedYear + 543}`;
    els.dashAnnualIncome.textContent = formatBaht(annualIncome, { compact: true });
    els.dashAnnualExpense.textContent = formatBaht(annualExpense, { compact: true });
    els.dashAnnualNet.textContent = formatBaht(annualNet, { showSign: annualNet !== 0, compact: true });
    els.dashAnnualNet.className = `mt-0.5 text-xs font-bold tabular-nums truncate ${
      annualNet > 0 ? 'text-emerald-500' : annualNet < 0 ? 'text-rose-500' : 'text-main'
    }`;
    els.dashAnnualRate.textContent = annualIncome > 0 ? `ออม ${savingsRate}%` : 'ออม 0%';
  }

  // ==================== Rendering: Wallets & Budgets Tab ====================
  function renderWalletsAndBudgets(monthItems) {
    const balances = computeWalletBalances();
    let totalAssets = 0;
    for (const w of state.settings.wallets) {
      totalAssets += balances.get(w.name) || 0;
    }
    els.walletTotalAssets.textContent = formatBaht(totalAssets);

    const walletRows = state.settings.wallets.map((w) => {
      const bal = Math.round((balances.get(w.name) || 0) * 100) / 100;
      const card = document.createElement('div');
      card.className = 'flex items-center justify-between gap-2 rounded-2xl surface-subtle border p-3';

      const mainBtn = document.createElement('button');
      mainBtn.type = 'button';
      mainBtn.className = 'flex items-center gap-3 min-w-0 flex-1 text-left';
      mainBtn.addEventListener('click', () => {
        state.filterWallet = w.name;
        setActiveTab('history');
        renderApp();
      });

      const icon = document.createElement('span');
      icon.className = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl surface-card border text-lg';
      icon.textContent = w.icon;

      const text = document.createElement('div');
      text.className = 'min-w-0';
      const nameEl = document.createElement('p');
      nameEl.className = 'text-sm font-semibold text-main truncate';
      nameEl.textContent = w.name;
      const subEl = document.createElement('p');
      subEl.className = 'text-[11px] text-muted truncate';
      subEl.textContent = 'แตะเพื่อดูรายการในกระเป๋านี้';
      text.append(nameEl, subEl);
      mainBtn.append(icon, text);

      const right = document.createElement('div');
      right.className = 'flex items-center gap-2 shrink-0';

      const balEl = document.createElement('span');
      balEl.className = `text-sm font-bold tabular-nums ${bal < 0 ? 'text-rose-500' : 'text-main'}`;
      balEl.textContent = formatBaht(bal);

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'rounded-xl border surface-card px-3 py-1.5 text-xs font-semibold text-muted min-h-[40px]';
      editBtn.textContent = 'แก้';
      editBtn.addEventListener('click', () => openWalletModal(w));

      right.append(balEl, editBtn);
      card.append(mainBtn, right);
      return card;
    });
    els.walletList.replaceChildren(...walletRows);

    // Monthly Budgets
    els.budgetMonthSubtitle.textContent = `เดือน${THAI_MONTHS_FULL[state.selectedMonth]} ${state.selectedYear + 543}`;
    const overallLimit = Number(state.settings.budgets?.overall) || 0;
    let monthExpense = 0;
    const catSpentMap = new Map();

    for (const tx of monthItems) {
      if (tx.type !== 'expense') continue;
      const amt = Number(tx.amount) || 0;
      monthExpense += amt;
      const mainCat = parseCategoryPath(tx.category).main;
      catSpentMap.set(mainCat, (catSpentMap.get(mainCat) || 0) + amt);
    }

    if (overallLimit > 0) {
      const pct = Math.round((monthExpense / overallLimit) * 100);
      const rem = Math.round((overallLimit - monthExpense) * 100) / 100;
      const remDays = getRemainingDaysInSelectedMonth();
      const barColor = pct > 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500';
      const statusText = rem < 0
        ? `เกินงบแล้ว ${formatBaht(Math.abs(rem))}`
        : remDays > 0
          ? `เหลือใช้ได้อีกวันละ ${formatBaht(rem / remDays)} (${remDays} วัน)`
          : `เหลือ ${formatBaht(rem)}`;

      els.overallBudgetBox.replaceChildren();
      const top = document.createElement('div');
      top.className = 'flex items-center justify-between gap-2 text-xs';
      top.innerHTML = `<span class="font-bold text-main">งบรวมทั้งเดือน</span><span class="font-bold tabular-nums text-main">${formatBaht(monthExpense)} / ${formatBaht(overallLimit)}</span>`;

      const track = document.createElement('div');
      track.className = 'h-2 w-full overflow-hidden rounded-full surface-card border';
      const bar = document.createElement('div');
      bar.className = `h-full rounded-full transition-all duration-300 ${barColor}`;
      bar.style.width = `${Math.min(pct, 100)}%`;
      track.appendChild(bar);

      const foot = document.createElement('div');
      foot.className = 'flex items-center justify-between gap-2 text-[11px]';
      const st = document.createElement('span');
      st.className = `font-semibold ${rem < 0 ? 'text-rose-500' : pct >= 80 ? 'text-amber-500' : 'text-emerald-500'}`;
      st.textContent = statusText;
      const pctEl = document.createElement('span');
      pctEl.className = 'font-semibold text-muted tabular-nums';
      pctEl.textContent = `${pct}%`;
      foot.append(st, pctEl);

      els.overallBudgetBox.append(top, track, foot);
    } else {
      const msg = document.createElement('p');
      msg.className = 'text-xs text-muted text-center py-1';
      msg.textContent = 'ยังไม่ได้ตั้งงบรวมต่อเดือน (กด "ตั้งค่างบ" ด้านบนขวา)';
      els.overallBudgetBox.replaceChildren(msg);
    }

    const catBudgets = state.settings.budgets?.categories || {};
    const catKeys = Object.keys(catBudgets).filter((k) => Number(catBudgets[k]) > 0);
    if (catKeys.length === 0) {
      els.categoryBudgetList.replaceChildren();
    } else {
      const catNodes = catKeys.map((catName) => {
        const limit = Number(catBudgets[catName]) || 0;
        const spent = Math.round((catSpentMap.get(catName) || 0) * 100) / 100;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        const meta = getCategoryMeta('expense', catName);
        const barColor = pct > 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500';

        const box = document.createElement('div');
        box.className = 'rounded-2xl border surface-subtle p-3 space-y-1.5';

        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-2 text-xs';
        const left = document.createElement('span');
        left.className = 'font-semibold text-main truncate';
        left.textContent = `${meta.icon} ${catName}`;
        const right = document.createElement('span');
        right.className = `font-bold tabular-nums shrink-0 ${pct > 100 ? 'text-rose-500' : pct >= 80 ? 'text-amber-500' : 'text-main'}`;
        right.textContent = `${formatBaht(spent, { compact: true })} / ${formatBaht(limit, { compact: true })} (${pct}%)`;
        row.append(left, right);

        const track = document.createElement('div');
        track.className = 'h-1.5 w-full overflow-hidden rounded-full surface-card';
        const bar = document.createElement('div');
        bar.className = `h-full rounded-full ${barColor}`;
        bar.style.width = `${Math.min(pct, 100)}%`;
        track.appendChild(bar);

        box.append(row, track);
        return box;
      });
      els.categoryBudgetList.replaceChildren(...catNodes);
    }

    setWalletSubtab(state.walletSubtab, { animate: false });
    renderSavingsGoals();
    renderSharedDebts();
  }

  function setWalletSubtab(subtab, { animate = true } = {}) {
    const valid = ['wallets', 'goals', 'debts'];
    state.walletSubtab = valid.includes(subtab) ? subtab : 'wallets';

    for (const btn of els.walletSubtabBtns) {
      const active = btn.dataset.walletSubtab === state.walletSubtab;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'wallet-subtab-btn flex-1 rounded-xl py-2 text-xs font-semibold min-h-[44px] truncate surface-card shadow-xs text-main'
        : 'wallet-subtab-btn flex-1 rounded-xl py-2 text-xs font-semibold min-h-[44px] truncate text-muted';
    }

    const map = {
      wallets: els.subpanelWallets,
      goals: els.subpanelGoals,
      debts: els.subpanelDebts,
    };
    for (const key of valid) {
      const el = map[key];
      const show = state.walletSubtab === key;
      el.hidden = !show;
      if (show && animate) {
        el.classList.remove('panel-enter');
        void el.offsetWidth;
        el.classList.add('panel-enter');
      }
    }
  }

  function renderSavingsGoals() {
    const goals = state.settings.savingsGoals || [];
    let totalSaved = 0;
    let totalTarget = 0;
    for (const g of goals) {
      totalSaved += Number(g.savedAmount) || 0;
      totalTarget += Number(g.targetAmount) || 0;
    }
    const overallPct = totalTarget > 0 ? Math.min(Math.round((totalSaved / totalTarget) * 100), 999) : 0;
    els.goalsTotalSaved.textContent = formatBaht(totalSaved, { compact: true });
    els.goalsTotalTarget.textContent = `/ ${formatBaht(totalTarget, { compact: true })}`;
    els.goalsOverallPct.textContent = `${overallPct}%`;

    if (goals.length === 0) {
      els.goalsEmptyState.hidden = false;
      els.goalsList.replaceChildren();
      return;
    }
    els.goalsEmptyState.hidden = true;

    const cards = goals.map((g) => {
      const saved = Math.max(0, Number(g.savedAmount) || 0);
      const target = Math.max(1, Number(g.targetAmount) || 1);
      const pct = Math.round((saved / target) * 100);
      const barPct = Math.min(pct, 100);
      const done = saved >= target;

      const card = document.createElement('div');
      card.className = 'rounded-2xl border surface-subtle p-3.5 space-y-2';

      const top = document.createElement('div');
      top.className = 'flex items-center justify-between gap-2';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-2.5 min-w-0';

      const icon = document.createElement('span');
      icon.className = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl surface-card border text-lg';
      icon.textContent = g.icon || '🎯';

      const info = document.createElement('div');
      info.className = 'min-w-0';
      const title = document.createElement('p');
      title.className = 'text-sm font-bold text-main truncate';
      title.textContent = g.name;
      const sub = document.createElement('p');
      sub.className = 'text-[11px] text-muted tabular-nums truncate';
      sub.textContent = `${formatBaht(saved, { compact: true })} / ${formatBaht(target, { compact: true })} (${pct}%)${g.targetDate ? ` · เป้า ${g.targetDate}` : ''}`;
      info.append(title, sub);
      left.append(icon, info);

      const actions = document.createElement('div');
      actions.className = 'flex items-center gap-1.5 shrink-0';

      const depositBtn = document.createElement('button');
      depositBtn.type = 'button';
      depositBtn.className = 'rounded-xl btn-accent px-3 py-1.5 text-xs font-semibold min-h-[40px] whitespace-nowrap';
      depositBtn.textContent = done ? '✓ ครบแล้ว' : '+ เติม';
      depositBtn.addEventListener('click', () => openGoalDepositModal(g));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'rounded-xl border surface-card px-3 py-1.5 text-xs font-semibold text-muted min-h-[40px]';
      editBtn.textContent = 'แก้';
      editBtn.addEventListener('click', () => openGoalModal(g));

      actions.append(depositBtn, editBtn);
      top.append(left, actions);

      const track = document.createElement('div');
      track.className = 'h-2 w-full overflow-hidden rounded-full surface-card border';
      const bar = document.createElement('div');
      bar.className = `h-full rounded-full transition-all duration-300 ${done ? 'bg-emerald-500' : 'btn-accent'}`;
      bar.style.width = `${barPct}%`;
      track.appendChild(bar);

      card.append(top, track);
      return card;
    });
    els.goalsList.replaceChildren(...cards);
  }

  function renderSharedDebts() {
    const allDebts = state.settings.sharedDebts || [];
    let owedToMe = 0;
    let iOwe = 0;
    for (const d of allDebts) {
      if (d.settled) continue;
      const amt = Number(d.amount) || 0;
      if (d.direction === 'i_owe') iOwe += amt;
      else owedToMe += amt;
    }
    els.debtsOwedToMe.textContent = formatBaht(owedToMe);
    els.debtsIOwe.textContent = formatBaht(iOwe);

    for (const btn of els.debtFilterBtns) {
      const active = (btn.dataset.debtFilter || 'open') === state.debtFilter;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'debt-filter-btn flex-1 rounded-lg py-2 text-xs font-semibold min-h-[42px] surface-card shadow-xs text-main'
        : 'debt-filter-btn flex-1 rounded-lg py-2 text-xs font-semibold min-h-[42px] text-muted';
    }

    const list = state.debtFilter === 'all'
      ? allDebts
      : allDebts.filter((d) => !d.settled);

    if (list.length === 0) {
      els.debtsEmptyState.hidden = false;
      els.debtsList.replaceChildren();
      return;
    }
    els.debtsEmptyState.hidden = true;

    const sorted = list.toSorted((a, b) => {
      if (Boolean(a.settled) !== Boolean(b.settled)) return a.settled ? 1 : -1;
      return String(b.date || '').localeCompare(String(a.date || ''));
    });

    const rows = sorted.map((d) => {
      const isOwedToMe = d.direction !== 'i_owe';
      const card = document.createElement('div');
      card.className = `rounded-2xl border surface-subtle p-3 flex items-center justify-between gap-2 ${d.settled ? 'opacity-60' : ''}`;

      const leftBtn = document.createElement('button');
      leftBtn.type = 'button';
      leftBtn.className = 'flex items-center gap-2.5 min-w-0 flex-1 text-left';
      leftBtn.addEventListener('click', () => openDebtModal(d));

      const badge = document.createElement('span');
      badge.className = `flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
        isOwedToMe ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'
      }`;
      badge.textContent = isOwedToMe ? '↓' : '↑';

      const textWrap = document.createElement('div');
      textWrap.className = 'min-w-0';
      const title = document.createElement('p');
      title.className = `text-sm font-bold text-main truncate ${d.settled ? 'line-through' : ''}`;
      title.textContent = `${d.person}${d.note ? ` · ${d.note}` : ''}`;
      const sub = document.createElement('p');
      sub.className = 'text-[11px] text-muted truncate';
      sub.textContent = `${isOwedToMe ? 'รอรับคืน' : 'ต้องจ่ายคืน'}${d.date ? ` · ${d.date}` : ''}`;
      textWrap.append(title, sub);
      leftBtn.append(badge, textWrap);

      const right = document.createElement('div');
      right.className = 'flex items-center gap-1.5 shrink-0';

      const amt = document.createElement('span');
      amt.className = `text-sm font-bold tabular-nums ${isOwedToMe ? 'text-emerald-500' : 'text-rose-500'}`;
      amt.textContent = formatBaht(d.amount);

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = d.settled
        ? 'rounded-xl border surface-card px-3 py-1.5 text-xs font-semibold text-muted min-h-[40px]'
        : 'rounded-xl btn-accent px-3 py-1.5 text-xs font-semibold min-h-[40px] whitespace-nowrap';
      toggleBtn.textContent = d.settled ? 'คืนค่า' : '✓ เคลียร์';
      toggleBtn.addEventListener('click', () => {
        d.settled = !d.settled;
        persistSettings();
        showToast(d.settled ? 'ทำเครื่องหมายว่าเคลียร์ยอดแล้ว' : 'เปลี่ยนกลับเป็นค้างจ่ายแล้ว');
      });

      right.append(amt, toggleBtn);
      card.append(leftBtn, right);
      return card;
    });
    els.debtsList.replaceChildren(...rows);
  }

  // ==================== Rendering: Manage Tab ====================
  function renderManageTab() {
    const currMode = state.settings.theme?.mode || 'light dark';
    for (const btn of els.themeModeBtns) {
      const active = btn.dataset.themeMode === currMode;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'theme-mode-btn flex-1 rounded-xl py-2 text-xs font-semibold min-h-[40px] surface-card shadow-xs text-main'
        : 'theme-mode-btn flex-1 rounded-xl py-2 text-xs font-semibold min-h-[40px] text-muted';
    }

    const currAccent = state.settings.theme?.accent || 'emerald';
    for (const btn of els.accentBtns) {
      const active = btn.dataset.accent === currAccent;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'accent-btn rounded-xl border-2 border-[var(--accent)] surface-subtle p-2 text-xs font-semibold flex flex-col items-center gap-1 min-h-[54px] text-main'
        : 'accent-btn rounded-xl border border-theme surface-card p-2 text-xs font-semibold flex flex-col items-center gap-1 min-h-[54px] text-muted';
    }

    // Recurring list
    const recList = Array.isArray(state.settings.recurring) ? state.settings.recurring : [];
    if (recList.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'text-xs text-muted py-1';
      empty.textContent = 'ยังไม่มีรายการประจำ กด "+ เพิ่ม" เพื่อสร้างรายการรายเดือน';
      els.recurringManageList.replaceChildren(empty);
    } else {
      const nodes = recList.map((rec) => {
        const meta = getCategoryMeta(rec.type, rec.category);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full flex items-center justify-between gap-2 rounded-2xl surface-subtle border p-3 text-left';

        const left = document.createElement('div');
        left.className = 'flex items-center gap-2.5 min-w-0';
        const ic = document.createElement('span');
        ic.className = `flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${meta.bg}`;
        ic.textContent = meta.icon;
        const txt = document.createElement('div');
        txt.className = 'min-w-0';
        const t = document.createElement('p');
        t.className = 'text-xs font-semibold text-main truncate';
        t.textContent = rec.note || rec.category;
        const s = document.createElement('p');
        s.className = 'text-[11px] text-muted truncate';
        s.textContent = `ทุกวันที่ ${rec.dayOfMonth} · ${rec.account || DEFAULT_ACCOUNT_NAME}`;
        txt.append(t, s);
        left.append(ic, txt);

        const amt = document.createElement('span');
        amt.className = `text-xs font-bold tabular-nums shrink-0 ${rec.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`;
        amt.textContent = formatBaht(rec.amount);

        btn.append(left, amt);
        btn.addEventListener('click', () => openRecurringModal(rec));
        return btn;
      });
      els.recurringManageList.replaceChildren(...nodes);
    }

    // Custom categories list
    const customExp = state.settings.customCategories?.expense || [];
    const customInc = state.settings.customCategories?.income || [];
    const allCustom = [
      ...customExp.map((c) => ({ ...c, type: 'expense' })),
      ...customInc.map((c) => ({ ...c, type: 'income' })),
    ];

    if (allCustom.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'text-xs text-muted py-1';
      empty.textContent = 'ยังไม่มีหมวดหมู่ที่เพิ่มเอง';
      els.customCatList.replaceChildren(empty);
    } else {
      const nodes = allCustom.map((cat) => {
        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-2 rounded-2xl surface-subtle border px-3 py-2';
        const left = document.createElement('span');
        left.className = 'text-xs font-semibold text-main truncate';
        left.textContent = `${cat.icon} ${cat.id} (${cat.type === 'income' ? 'รายรับ' : 'รายจ่าย'})`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'text-xs font-semibold text-rose-500 px-2 py-1';
        del.textContent = 'ลบ';
        del.addEventListener('click', () => {
          state.settings.customCategories[cat.type] = state.settings.customCategories[cat.type].filter(
            (x) => x.id !== cat.id,
          );
          persistSettings();
          showToast(`ลบหมวด "${cat.id}" แล้ว`);
        });
        row.append(left, del);
        return row;
      });
      els.customCatList.replaceChildren(...nodes);
    }

    // Custom subcategories list
    const allSubItems = [];
    for (const t of ['expense', 'income']) {
      const map = state.settings.customSubcategories?.[t] || {};
      for (const parent of Object.keys(map)) {
        for (const subName of map[parent] || []) {
          allSubItems.push({ type: t, parent, subName });
        }
      }
    }
    if (allSubItems.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'text-xs text-muted py-1';
      empty.textContent = 'ยังไม่มีหมวดย่อยที่เพิ่มเอง';
      els.customSubcatList.replaceChildren(empty);
    } else {
      const subNodes = allSubItems.map((item) => {
        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-2 rounded-2xl surface-subtle border px-3 py-2';
        const left = document.createElement('span');
        left.className = 'text-xs font-semibold text-main truncate';
        left.textContent = `${item.parent} > ${item.subName}`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'text-xs font-semibold text-rose-500 px-2 py-1';
        del.textContent = 'ลบ';
        del.addEventListener('click', () => {
          state.settings.customSubcategories[item.type][item.parent] =
            state.settings.customSubcategories[item.type][item.parent].filter((s) => s !== item.subName);
          persistSettings();
          showToast(`ลบหมวดย่อย "${item.subName}" แล้ว`);
        });
        row.append(left, del);
        return row;
      });
      els.customSubcatList.replaceChildren(...subNodes);
    }

    els.manageConnSummary.textContent = isConfigured()
      ? 'เชื่อมต่อแล้ว (แตะตั้งค่าเพื่อเปลี่ยน URL หรือ PIN)'
      : 'ยังไม่ได้กรอก PIN / เชื่อมต่อ';
  }

  function renderQuickAddShortcuts() {
    if (!els.quickAddRow) return;
    const freq = new Map();
    for (const tx of state.transactions) {
      if (tx.type !== 'expense' || !tx.category) continue;
      const cat = String(tx.category).trim();
      freq.set(cat, (freq.get(cat) || 0) + 1);
    }

    let topCats = Array.from(freq.entries())
      .toSorted((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([cat]) => cat);

    if (topCats.length === 0) {
      topCats = [
        'มินิมาร์ท > เซเว่น',
        'อาหาร > ร้านอาหาร',
        'กาแฟ/เครื่องดื่ม > กาแฟ',
        'เดินทาง > วินมอเตอร์ไซค์',
        'รถ > เติมน้ำมัน',
      ];
    }

    const chips = topCats.map((catPath) => {
      const parsed = parseCategoryPath(catPath);
      const meta = getCategoryMeta('expense', parsed.main);
      const shortLabel = parsed.sub || parsed.main;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shrink-0 inline-flex items-center gap-1.5 rounded-2xl border surface-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-main min-h-[44px] shadow-xs';
      btn.textContent = `${meta.icon} ${shortLabel}`;
      btn.addEventListener('click', () => openAddTransaction('expense', { presetCategory: catPath }));
      return btn;
    });
    els.quickAddRow.replaceChildren(...chips);
  }

  function syncFilterDrawerUI() {
    if (!els.filterDrawer || !els.toggleFilterDrawerBtn) return;
    let activeCount = 0;
    if (state.filterType !== 'all') activeCount += 1;
    if (state.filterCategory !== 'all') activeCount += 1;
    if (state.filterTag !== 'all') activeCount += 1;
    if (state.sortOrder !== 'latest') activeCount += 1;

    els.filterDrawer.hidden = !state.filterDrawerOpen;
    els.toggleFilterDrawerBtn.setAttribute('aria-expanded', String(state.filterDrawerOpen));
    els.filterActiveCount.hidden = activeCount === 0;
    els.filterActiveCount.textContent = String(activeCount);
  }

  function renderApp() {
    els.setupBanner.hidden = isConfigured();
    populateMonthYearSelectors();
    renderFilterButtons();
    renderQuickAddShortcuts();
    syncFilterDrawerUI();
    const monthItems = getMonthTransactions();
    const periodItems = getPeriodTransactions();
    renderSummary(periodItems);
    renderDueRecurring(monthItems);
    renderCategoryFilterChips(periodItems);
    renderTagFilterChips(periodItems);
    renderTransactionList(periodItems);
    renderDashboard(periodItems);
    renderWalletsAndBudgets(monthItems);
    renderManageTab();
  }

  // ==================== Bottom Sheet: Add / Edit Transaction ====================
  function renderWalletPills(containerEl, selectEl, wallets) {
    if (!containerEl || !selectEl) return;
    const current = selectEl.value;
    const pills = wallets.map((w) => {
      const active = w.name === current;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'rounded-xl btn-accent px-3.5 py-2 text-xs sm:text-sm font-semibold min-h-[42px] shadow-xs'
        : 'rounded-xl border surface-subtle px-3.5 py-2 text-xs sm:text-sm font-semibold text-main min-h-[42px]';
      btn.textContent = `${w.icon} ${w.name}`;
      btn.addEventListener('click', () => {
        selectEl.value = w.name;
        renderWalletPills(containerEl, selectEl, wallets);
        clearFieldError(els.txToAccount, els.txAccountError);
      });
      return btn;
    });
    containerEl.replaceChildren(...pills);
  }

  function populateWalletSelects(selectedAcc = '', selectedToAcc = '') {
    const wallets = state.settings.wallets;
    const makeOpts = (selected) =>
      wallets.map((w) => {
        const opt = document.createElement('option');
        opt.value = w.name;
        opt.textContent = `${w.icon} ${w.name}`;
        opt.selected = w.name === selected;
        return opt;
      });

    const acc = selectedAcc && wallets.some((w) => w.name === selectedAcc)
      ? selectedAcc
      : wallets[0]?.name || DEFAULT_ACCOUNT_NAME;
    els.txAccount.replaceChildren(...makeOpts(acc));
    els.txAccount.value = acc;

    const fallbackTo = wallets.find((w) => w.name !== acc)?.name || acc;
    const toAcc = selectedToAcc && wallets.some((w) => w.name === selectedToAcc)
      ? selectedToAcc
      : fallbackTo;
    els.txToAccount.replaceChildren(...makeOpts(toAcc));
    els.txToAccount.value = toAcc;

    renderWalletPills(els.txAccountPills, els.txAccount, wallets);
    renderWalletPills(els.txToAccountPills, els.txToAccount, wallets);
  }

  function syncTransactionTypeUI(type) {
    const isTransfer = type === 'transfer';
    els.txToAccountWrap.hidden = !isTransfer;
    els.txCategoryFieldset.hidden = isTransfer;
    els.txAccountLabel.textContent = isTransfer ? 'จากกระเป๋าต้นทาง' : 'กระเป๋าเงิน / บัญชี';
    clearFieldError(els.txToAccount, els.txAccountError);
    if (!isTransfer) {
      renderCategoryGrid(type);
    }
  }

  function renderTemplateStrip() {
    const templates = Array.isArray(state.settings.recurring) ? state.settings.recurring : [];
    if (state.editingId || templates.length === 0) {
      els.txTemplateWrap.hidden = true;
      return;
    }

    els.txTemplateWrap.hidden = false;
    const chips = templates.map((rec) => {
      const meta = getCategoryMeta(rec.type, rec.category);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inline-flex items-center gap-1.5 rounded-xl border surface-subtle px-3 py-1.5 text-xs font-semibold text-main min-h-[36px] tabular-nums';
      btn.textContent = `${meta.icon} ${rec.note || rec.category} ฿${compactFormatter.format(rec.amount)}`;
      btn.addEventListener('click', () => applyTemplateToForm(rec));
      return btn;
    });
    els.txTemplateRow.replaceChildren(...chips);
  }

  function applyTemplateToForm(rec) {
    const type = rec.type === 'income' ? 'income' : 'expense';
    els.typeIncome.checked = type === 'income';
    els.typeExpense.checked = type === 'expense';
    els.typeTransfer.checked = false;
    syncTransactionTypeUI(type);
    renderCategoryGrid(type, rec.category);
    populateWalletSelects(rec.account || DEFAULT_ACCOUNT_NAME);
    els.txAmount.value = String(Number(rec.amount) || '');
    els.txNote.value = rec.note || '';
    clearFieldError(els.txAmount, els.txAmountError);
  }

  function openAddFromTemplate(rec) {
    openAddTransaction();
    applyTemplateToForm(rec);
  }

  function renderSubcategoryChips(type, mainCategory, selectedSub = '') {
    const subs = getSubcategoriesFor(type, mainCategory);
    const list = selectedSub && !subs.includes(selectedSub) ? [...subs, selectedSub] : subs;

    if (list.length === 0) {
      state.selectedSubcategory = '';
      els.txSubcategoryWrap.hidden = true;
      els.txSubcategoryChips.replaceChildren();
      return;
    }

    state.selectedSubcategory = selectedSub || '';
    els.txSubcategoryWrap.hidden = false;

    const buildChip = (subVal, labelText) => {
      const active = state.selectedSubcategory === subVal;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'rounded-xl btn-accent px-3.5 py-2 text-xs sm:text-sm font-semibold min-h-[42px]'
        : 'rounded-xl border surface-subtle px-3.5 py-2 text-xs sm:text-sm font-semibold text-main min-h-[42px]';
      btn.textContent = labelText;
      btn.addEventListener('click', () => {
        const nextSub = state.selectedSubcategory === subVal ? '' : subVal;
        renderSubcategoryChips(type, mainCategory, nextSub);
      });
      return btn;
    };

    const chips = [
      buildChip('', 'ไม่ระบุ'),
      ...list.map((subName) => buildChip(subName, subName)),
    ];
    els.txSubcategoryChips.replaceChildren(...chips);
  }

  function renderCategoryGrid(type, selectedCategory = '') {
    const parsed = parseCategoryPath(selectedCategory);
    const selectedMain = selectedCategory ? parsed.main : '';
    const selectedSub = selectedCategory ? parsed.sub : '';

    const list = getCategoriesForType(type);
    const defaultCat = selectedMain && list.some((c) => c.id === selectedMain)
      ? selectedMain
      : list[0]?.id || 'อื่นๆ';

    const activeMain = selectedMain || defaultCat;
    const items = list.some((c) => c.id === activeMain)
      ? list
      : [...list, { id: activeMain, label: activeMain, icon: '🏷️', bg: 'bg-slate-500/15 text-slate-500' }];

    const nodes = items.map((cat, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'min-w-0';
      const inputId = `cat-${type}-${idx}`;

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'category';
      input.id = inputId;
      input.value = cat.id;
      input.dataset.type = type;
      input.className = 'visually-hidden radio-card-input cat-radio';
      input.checked = activeMain === cat.id;
      input.addEventListener('change', () => {
        clearFieldError(null, els.txCategoryError);
        renderSubcategoryChips(type, cat.id, '');
      });

      const label = document.createElement('label');
      label.htmlFor = inputId;
      label.className = 'radio-card-label cat-card flex min-h-[70px] w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2.5 text-center';

      const iconSpan = document.createElement('span');
      iconSpan.className = 'text-2xl leading-none';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = cat.icon;

      const textSpan = document.createElement('span');
      textSpan.className = 'w-full truncate text-xs font-semibold text-main leading-tight';
      textSpan.textContent = cat.label || cat.id;

      label.append(iconSpan, textSpan);
      wrap.append(input, label);
      return wrap;
    });

    els.categoryGrid.replaceChildren(...nodes);
    renderSubcategoryChips(type, activeMain, selectedSub);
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

  function evaluateMathExpression(raw) {
    const expr = String(raw || '')
      .replace(/,/g, '')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/\s+/g, '');
    if (!expr) return NaN;
    if (!/^[\d.+\-*/]+$/.test(expr)) return NaN;

    const tokens = expr.match(/(\d+(?:\.\d+)?|\.\d+|[+\-*/])/g);
    if (!tokens || tokens.join('') !== expr) return NaN;

    // Handle unary leading minus or plus
    const normalized = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if ((tok === '-' || tok === '+') && (i === 0 || '+-*/'.includes(tokens[i - 1]))) {
        const next = tokens[i + 1];
        if (!next || '+-*/'.includes(next)) return NaN;
        normalized.push(tok === '-' ? String(-Number(next)) : String(Number(next)));
        i += 1;
      } else {
        normalized.push(tok);
      }
    }

    if (normalized.length === 0 || '+-*/'.includes(normalized[normalized.length - 1])) return NaN;

    // First pass: * and /
    const addSubStack = [];
    let idx = 0;
    while (idx < normalized.length) {
      const tok = normalized[idx];
      if (tok === '*' || tok === '/') {
        const left = addSubStack.pop();
        const right = Number(normalized[idx + 1]);
        if (!Number.isFinite(left) || !Number.isFinite(right)) return NaN;
        if (tok === '/' && right === 0) return NaN;
        addSubStack.push(tok === '*' ? left * right : left / right);
        idx += 2;
      } else if (tok === '+' || tok === '-') {
        addSubStack.push(tok);
        idx += 1;
      } else {
        const num = Number(tok);
        if (!Number.isFinite(num)) return NaN;
        addSubStack.push(num);
        idx += 1;
      }
    }

    // Second pass: + and -
    let result = Number(addSubStack[0]);
    if (!Number.isFinite(result)) return NaN;
    for (let i = 1; i < addSubStack.length; i += 2) {
      const op = addSubStack[i];
      const rhs = Number(addSubStack[i + 1]);
      if (!Number.isFinite(rhs)) return NaN;
      result = op === '+' ? result + rhs : result - rhs;
    }
    return Number.isFinite(result) ? Math.round(result * 100) / 100 : NaN;
  }

  function parseAmountInput(raw) {
    return evaluateMathExpression(raw);
  }

  function updateAmountCalcPreview() {
    if (!els.txAmountCalcPreview) return;
    const raw = els.txAmount.value.trim();
    const hasOp = /[+\-*/×÷]/.test(raw.replace(/^-/, ''));
    if (!hasOp) {
      els.txAmountCalcPreview.hidden = true;
      els.txAmountCalcPreview.textContent = '';
      return;
    }
    const val = evaluateMathExpression(raw);
    if (Number.isFinite(val) && val > 0) {
      els.txAmountCalcPreview.textContent = `= ${formatBaht(val)}`;
      els.txAmountCalcPreview.hidden = false;
    } else {
      els.txAmountCalcPreview.hidden = true;
      els.txAmountCalcPreview.textContent = '';
    }
  }

  function populateNoteDatalist() {
    if (!els.txNoteDatalist) return;
    const seen = new Set();
    const notes = [];
    for (let i = state.transactions.length - 1; i >= 0; i--) {
      const n = String(state.transactions[i].note || '').trim();
      if (!n || seen.has(n)) continue;
      seen.add(n);
      notes.push(n);
      if (notes.length >= 40) break;
    }
    els.txNoteDatalist.replaceChildren(
      ...notes.map((n) => {
        const opt = document.createElement('option');
        opt.value = n;
        return opt;
      }),
    );
  }

  function updateNoteCategorySuggestion() {
    if (!els.txNoteSuggestBtn) return;
    if (state.editingId) {
      els.txNoteSuggestBtn.hidden = true;
      return;
    }
    const type = els.typeIncome.checked ? 'income' : els.typeTransfer.checked ? 'transfer' : 'expense';
    if (type === 'transfer') {
      els.txNoteSuggestBtn.hidden = true;
      return;
    }
    const query = els.txNote.value.trim().toLowerCase();
    if (query.length < 2) {
      els.txNoteSuggestBtn.hidden = true;
      return;
    }

    const scoreMap = new Map();
    for (const tx of state.transactions) {
      if (tx.type !== type || !tx.note || !tx.category) continue;
      const n = String(tx.note).trim().toLowerCase();
      if (!n) continue;
      let pts = 0;
      if (n === query) pts = 5;
      else if (n.startsWith(query) || query.startsWith(n)) pts = 3;
      else if (n.includes(query) || query.includes(n)) pts = 1;
      if (pts > 0) {
        scoreMap.set(tx.category, (scoreMap.get(tx.category) || 0) + pts);
      }
    }

    let bestCat = '';
    let bestScore = 0;
    for (const [cat, score] of scoreMap.entries()) {
      if (score > bestScore) {
        bestScore = score;
        bestCat = cat;
      }
    }

    if (!bestCat) {
      els.txNoteSuggestBtn.hidden = true;
      return;
    }
    const parsed = parseCategoryPath(bestCat);
    const label = parsed.sub ? `${parsed.main} · ${parsed.sub}` : parsed.main;
    els.txNoteSuggestBtn.dataset.suggestCat = bestCat;
    els.txNoteSuggestBtn.textContent = `✨ แนะนำหมวด: ${label} (แตะเพื่อใช้)`;
    els.txNoteSuggestBtn.hidden = false;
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

    const activeCls = 'rounded-xl btn-accent px-3.5 py-1.5 text-xs font-semibold min-h-[40px]';
    const idleCls = 'rounded-xl border surface-subtle px-3.5 py-1.5 text-xs font-semibold text-main min-h-[40px]';

    els.dateTodayBtn.className = current === today ? activeCls : idleCls;
    els.dateYesterdayBtn.className = current === yesterday ? activeCls : idleCls;
    els.dateTodayBtn.setAttribute('aria-pressed', String(current === today));
    els.dateYesterdayBtn.setAttribute('aria-pressed', String(current === yesterday));
  }

  function renderTxTagChips() {
    if (!els.txTagWrap || !els.txTagChips) return;
    const known = getAllKnownTags();
    const activeTags = new Set(extractTags(els.txNote.value).map((t) => t.toLowerCase()));
    const combined = [...known];
    for (const t of extractTags(els.txNote.value)) {
      if (!combined.some((k) => k.toLowerCase() === t.toLowerCase())) combined.unshift(t);
    }

    if (combined.length === 0) {
      els.txTagWrap.hidden = true;
      els.txTagChips.replaceChildren();
      return;
    }

    els.txTagWrap.hidden = false;
    const chips = combined.slice(0, 12).map((tag) => {
      const active = activeTags.has(tag.toLowerCase());
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'rounded-xl btn-accent px-3 py-1.5 text-xs font-semibold min-h-[40px]'
        : 'rounded-xl border surface-subtle px-3 py-1.5 text-xs font-semibold text-main min-h-[40px]';
      btn.textContent = tag;
      btn.addEventListener('click', () => toggleTagInNote(tag));
      return btn;
    });
    els.txTagChips.replaceChildren(...chips);
  }

  function toggleTagInNote(tag) {
    const curr = els.txNote.value.trim();
    const existing = extractTags(curr);
    const has = existing.some((t) => t.toLowerCase() === tag.toLowerCase());
    if (has) {
      const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      els.txNote.value = curr.replace(new RegExp(`(^|\\s)${escaped}(?=\\s|$)`, 'gi'), ' ').replace(/\s+/g, ' ').trim();
    } else {
      els.txNote.value = curr ? `${curr} ${tag}` : tag;
    }
    renderTxTagChips();
    updateNoteCategorySuggestion();
  }

  function openAddTransaction(defaultType = 'expense', { presetCategory = '' } = {}) {
    state.editingId = null;
    els.txForm.reset();
    els.txId.value = '';
    els.txDialogTitle.textContent = defaultType === 'transfer' ? 'โอนเงินระหว่างกระเป๋า' : 'จดรายการใหม่';
    els.txSubmitBtn.textContent = 'บันทึกรายการ';
    els.txEditActionsRow.hidden = true;
    els.txDuplicateBtn.hidden = true;
    els.txDeleteBtn.hidden = true;
    els.txAmountCalcPreview.hidden = true;
    els.calcOpsRow.hidden = true;
    els.toggleCalcOpsBtn.setAttribute('aria-expanded', 'false');
    els.txNoteSuggestBtn.hidden = true;
    populateNoteDatalist();
    renderTxTagChips();

    els.typeExpense.checked = defaultType === 'expense';
    els.typeIncome.checked = defaultType === 'income';
    els.typeTransfer.checked = defaultType === 'transfer';

    els.txDate.value = getTodayLocalISO();
    syncQuickDateButtons();
    populateWalletSelects();
    syncTransactionTypeUI(defaultType);
    if (defaultType !== 'transfer' && presetCategory) {
      renderCategoryGrid(defaultType, presetCategory);
    }
    renderTemplateStrip();

    clearFieldError(els.txAmount, els.txAmountError);
    clearFieldError(els.txDate, els.txDateError);
    clearFieldError(null, els.txCategoryError);
    clearFieldError(els.txToAccount, els.txAccountError);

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
    els.txEditActionsRow.hidden = false;
    els.txDuplicateBtn.hidden = false;
    els.txDeleteBtn.hidden = false;
    els.txAmountCalcPreview.hidden = true;
    els.calcOpsRow.hidden = true;
    els.toggleCalcOpsBtn.setAttribute('aria-expanded', 'false');
    els.txNoteSuggestBtn.hidden = true;
    populateNoteDatalist();
    renderTxTagChips();

    const type = ['income', 'expense', 'transfer'].includes(tx.type) ? tx.type : 'expense';
    els.typeIncome.checked = type === 'income';
    els.typeExpense.checked = type === 'expense';
    els.typeTransfer.checked = type === 'transfer';

    els.txAmount.value = String(Number(tx.amount) || '');
    els.txDate.value = tx.date || getTodayLocalISO();
    syncQuickDateButtons();
    els.txNote.value = tx.note || '';
    populateWalletSelects(tx.account || DEFAULT_ACCOUNT_NAME, tx.to_account || '');
    syncTransactionTypeUI(type);
    if (type !== 'transfer') {
      renderCategoryGrid(type, tx.category);
    }
    renderTemplateStrip();

    clearFieldError(els.txAmount, els.txAmountError);
    clearFieldError(els.txDate, els.txDateError);
    clearFieldError(null, els.txCategoryError);
    clearFieldError(els.txToAccount, els.txAccountError);

    openDialog(els.txDialog);
  }

  async function handleTransactionSubmit(event) {
    event.preventDefault();

    const isAmountValid = validateAmountField();
    const isDateValid = validateDateField();
    const formData = new FormData(els.txForm);
    const type = ['income', 'expense', 'transfer'].includes(formData.get('type'))
      ? formData.get('type')
      : 'expense';

    const account = String(formData.get('account') || DEFAULT_ACCOUNT_NAME).trim();
    const toAccount = type === 'transfer' ? String(formData.get('to_account') || '').trim() : '';

    if (type === 'transfer') {
      if (!toAccount || toAccount === account) {
        setFieldError(els.txToAccount, els.txAccountError, 'กระเป๋าต้นทางและปลายทางต้องไม่ซ้ำกัน');
        els.txToAccount.focus();
        return;
      }
      clearFieldError(els.txToAccount, els.txAccountError);
    }

    const selectedCategoryEl = els.txForm.querySelector('input[name="category"]:checked');
    if (type !== 'transfer' && !selectedCategoryEl) {
      setFieldError(null, els.txCategoryError, 'กรุณาเลือกหมวดหมู่');
    } else {
      clearFieldError(null, els.txCategoryError);
    }

    if (!isAmountValid) {
      els.txAmount.focus();
      return;
    }
    if (type !== 'transfer' && !selectedCategoryEl) {
      els.categoryGrid.querySelector('input')?.focus();
      return;
    }
    if (!isDateValid) {
      els.txDate.focus();
      return;
    }

    els.txSubmitBtn.disabled = true;

    try {
      const amount = Math.round(parseAmountInput(formData.get('amount')) * 100) / 100;
      const mainCategory = String(formData.get('category') || '').trim();
      const category = type === 'transfer'
        ? 'โอนย้าย'
        : formatCategoryPath(mainCategory, state.selectedSubcategory);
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
        account,
        to_account: toAccount,
        updated_at: nowIso,
      };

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

  // ==================== Modals: Wallet, Budget, Recurring, Custom Cat ====================
  function openWalletModal(wallet = null) {
    els.walletEditId.value = wallet ? wallet.id : '';
    els.walletDialogTitle.textContent = wallet ? 'แก้ไขกระเป๋าเงิน' : 'เพิ่มกระเป๋าเงิน';
    els.walletIcon.value = wallet ? wallet.icon : '💳';
    els.walletName.value = wallet ? wallet.name : '';
    els.walletInitial.value = wallet ? String(wallet.initialBalance || 0) : '0';
    els.walletDeleteBtn.hidden = !wallet || state.settings.wallets.length <= 1;
    openDialog(els.walletDialog);
  }

  async function handleWalletSubmit(e) {
    e.preventDefault();
    const id = els.walletEditId.value.trim();
    const icon = els.walletIcon.value.trim() || '💳';
    const name = els.walletName.value.trim();
    const initial = Number(String(els.walletInitial.value).replace(/,/g, '')) || 0;
    if (!name) return;

    if (id) {
      const idx = state.settings.wallets.findIndex((w) => w.id === id);
      if (idx !== -1) {
        const oldName = state.settings.wallets[idx].name;
        state.settings.wallets[idx] = { id, name, icon, initialBalance: initial };
        if (oldName !== name) {
          state.transactions = state.transactions.map((tx) => ({
            ...tx,
            account: tx.account === oldName ? name : tx.account,
            to_account: tx.to_account === oldName ? name : tx.to_account,
          }));
          saveTransactionsCache();
        }
      }
    } else {
      state.settings.wallets.push({ id: generateId(), name, icon, initialBalance: initial });
    }

    await closeDialog(els.walletDialog);
    persistSettings();
    showToast('บันทึกกระเป๋าเงินแล้ว');
  }

  function openBudgetModal() {
    const budgets = state.settings.budgets || { overall: 0, categories: {} };
    els.budgetOverallInput.value = budgets.overall > 0 ? String(budgets.overall) : '';

    const expenseCats = getCategoriesForType('expense');
    const rows = expenseCats.map((cat) => {
      const row = document.createElement('div');
      row.className = 'flex items-center justify-between gap-2';

      const lbl = document.createElement('label');
      lbl.htmlFor = `bcat-${cat.id}`;
      lbl.className = 'text-xs font-semibold text-main truncate flex-1';
      lbl.textContent = `${cat.icon} ${cat.id}`;

      const inp = document.createElement('input');
      inp.id = `bcat-${cat.id}`;
      inp.type = 'text';
      inp.inputMode = 'decimal';
      inp.dataset.catBudget = cat.id;
      inp.placeholder = 'ไม่จำกัด';
      inp.value = budgets.categories?.[cat.id] > 0 ? String(budgets.categories[cat.id]) : '';
      inp.className = 'w-28 rounded-xl border input-theme px-2.5 py-1.5 text-xs text-right tabular-nums';

      row.append(lbl, inp);
      return row;
    });
    els.budgetCategoryInputs.replaceChildren(...rows);
    openDialog(els.budgetDialog);
  }

  async function handleBudgetSubmit(e) {
    e.preventDefault();
    const overall = Math.max(0, Number(String(els.budgetOverallInput.value).replace(/,/g, '')) || 0);
    const categories = {};
    els.budgetCategoryInputs.querySelectorAll('input[data-cat-budget]').forEach((inp) => {
      const val = Math.max(0, Number(String(inp.value).replace(/,/g, '')) || 0);
      if (val > 0) categories[inp.dataset.catBudget] = val;
    });

    state.settings.budgets = { overall, categories };
    await closeDialog(els.budgetDialog);
    persistSettings();
    showToast('บันทึกงบประมาณรายเดือนแล้ว');
  }

  function populateRecurringSelects(type, selectedCat = '', selectedAcc = '') {
    const cats = getCategoriesForType(type);
    els.recCategory.replaceChildren(
      ...cats.map((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.icon} ${c.id}`;
        opt.selected = c.id === selectedCat;
        return opt;
      }),
    );

    els.recAccount.replaceChildren(
      ...state.settings.wallets.map((w) => {
        const opt = document.createElement('option');
        opt.value = w.name;
        opt.textContent = `${w.icon} ${w.name}`;
        opt.selected = w.name === selectedAcc;
        return opt;
      }),
    );
  }

  function openRecurringModal(rec = null) {
    els.recEditId.value = rec ? rec.id : '';
    els.recurringDialogTitle.textContent = rec ? 'แก้ไขรายการประจำ' : 'เพิ่มรายการประจำรายเดือน';
    const type = rec?.type === 'income' ? 'income' : 'expense';
    els.recType.value = type;
    els.recDay.value = rec ? String(rec.dayOfMonth || 1) : '1';
    els.recAmount.value = rec ? String(rec.amount || '') : '';
    els.recNote.value = rec ? (rec.note || '') : '';
    els.recDeleteBtn.hidden = !rec;
    populateRecurringSelects(type, rec?.category || '', rec?.account || '');
    openDialog(els.recurringDialog);
  }

  async function handleRecurringSubmit(e) {
    e.preventDefault();
    const id = els.recEditId.value.trim();
    const type = els.recType.value === 'income' ? 'income' : 'expense';
    const dayOfMonth = Math.min(31, Math.max(1, Number(els.recDay.value) || 1));
    const category = els.recCategory.value;
    const account = els.recAccount.value;
    const amount = Math.round((parseAmountInput(els.recAmount.value) || 0) * 100) / 100;
    const note = els.recNote.value.trim();
    if (!amount || amount <= 0 || !note) return;

    const item = { id: id || generateId(), type, dayOfMonth, category, account, amount, note };
    if (id) {
      const idx = state.settings.recurring.findIndex((r) => r.id === id);
      if (idx !== -1) state.settings.recurring[idx] = item;
    } else {
      state.settings.recurring.push(item);
    }

    await closeDialog(els.recurringDialog);
    persistSettings();
    showToast('บันทึกรายการประจำแล้ว');
  }

  async function handleCustomCatSubmit(e) {
    e.preventDefault();
    const type = els.customCatType.value === 'income' ? 'income' : 'expense';
    const icon = els.customCatIcon.value.trim() || '🏷️';
    const name = els.customCatName.value.trim();
    const color = els.customCatColor.value || '#0ea5e9';
    if (!name) return;

    const exists = getCategoriesForType(type).some((c) => c.id === name);
    if (exists) {
      showToast('มีหมวดหมู่นี้อยู่แล้ว');
      return;
    }

    state.settings.customCategories[type].push({
      id: name,
      label: name,
      icon,
      bg: type === 'income' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-sky-500/15 text-sky-600',
      color,
    });

    els.customCatForm.reset();
    els.customCatIcon.value = '🏷️';
    els.customCatColor.value = '#0ea5e9';
    await closeDialog(els.customCatDialog);
    persistSettings();
    showToast(`เพิ่มหมวด "${name}" แล้ว`);
  }

  function populateCustomSubcatParents(type) {
    const cats = getCategoriesForType(type);
    els.customSubcatParent.replaceChildren(
      ...cats.map((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.icon} ${c.id}`;
        return opt;
      }),
    );
  }

  async function handleCustomSubcatSubmit(e) {
    e.preventDefault();
    const type = els.customSubcatType.value === 'income' ? 'income' : 'expense';
    const parent = els.customSubcatParent.value;
    const subName = els.customSubcatName.value.trim();
    if (!parent || !subName) return;

    const existing = getSubcategoriesFor(type, parent);
    if (existing.includes(subName)) {
      showToast('มีหมวดย่อยนี้อยู่แล้ว');
      return;
    }

    if (!state.settings.customSubcategories[type][parent]) {
      state.settings.customSubcategories[type][parent] = [];
    }
    state.settings.customSubcategories[type][parent].push(subName);
    els.customSubcatName.value = '';
    await closeDialog(els.customSubcatDialog);
    persistSettings();
    showToast(`เพิ่มหมวดย่อย "${subName}" แล้ว`);
  }

  // ==================== Confirm Delete Flow ====================
  function openConfirmDelete(id) {
    const tx = state.transactions.find((item) => item.id === id);
    if (!tx) return;

    state.pendingDeleteId = tx.id;
    const signAmt = tx.type === 'transfer'
      ? formatBaht(tx.amount)
      : formatBaht(tx.type === 'income' ? tx.amount : -tx.amount, { showSign: true });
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
      success: 'bg-emerald-500/15 text-emerald-600 border border-emerald-400/40',
      error: 'bg-rose-500/15 text-rose-500 border border-rose-400/40',
      info: 'bg-sky-500/15 text-sky-600 border border-sky-400/40',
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

  function openGoalModal(goal = null) {
    els.goalEditId.value = goal ? goal.id : '';
    els.goalDialogTitle.textContent = goal ? 'แก้ไขเป้าหมายการออม' : 'เพิ่มเป้าหมายการออม';
    els.goalIcon.value = goal ? (goal.icon || '🎯') : '🎯';
    els.goalName.value = goal ? (goal.name || '') : '';
    els.goalTarget.value = goal ? String(Number(goal.targetAmount) || '') : '';
    els.goalSaved.value = goal ? String(Number(goal.savedAmount) || 0) : '0';
    els.goalTargetDate.value = goal ? (goal.targetDate || '') : '';
    els.goalDeleteBtn.hidden = !goal;
    openDialog(els.goalDialog);
    requestAnimationFrame(() => els.goalName.focus());
  }

  async function handleGoalSubmit(event) {
    event.preventDefault();
    const id = els.goalEditId.value;
    const icon = els.goalIcon.value.trim() || '🎯';
    const name = els.goalName.value.trim();
    const targetAmount = Math.max(1, parseAmountInput(els.goalTarget.value) || 0);
    const savedRaw = parseAmountInput(els.goalSaved.value);
    const savedAmount = Math.max(0, Number.isFinite(savedRaw) ? savedRaw : 0);
    const targetDate = els.goalTargetDate.value.trim();
    if (!name || !Number.isFinite(targetAmount) || targetAmount <= 0) return;

    const list = state.settings.savingsGoals || [];
    if (id) {
      const idx = list.findIndex((g) => g.id === id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], icon, name, targetAmount, savedAmount, targetDate };
      }
    } else {
      list.push({ id: generateId(), icon, name, targetAmount, savedAmount, targetDate });
    }
    state.settings.savingsGoals = list;
    await closeDialog(els.goalDialog);
    persistSettings();
    showToast(id ? 'แก้ไขเป้าหมายแล้ว' : 'เพิ่มเป้าหมายการออมแล้ว');
  }

  function openGoalDepositModal(goal) {
    if (!goal) return;
    state.activeDepositGoalId = goal.id;
    els.goalDepositTitle.textContent = `${goal.icon || '🎯'} เติมเงิน: ${goal.name}`;
    els.goalDepositAmount.value = '';
    openDialog(els.goalDepositDialog);
    requestAnimationFrame(() => els.goalDepositAmount.focus());
  }

  async function handleGoalDepositSubmit(event) {
    event.preventDefault();
    const delta = parseAmountInput(els.goalDepositAmount.value);
    if (!Number.isFinite(delta) || delta === 0) return;
    const list = state.settings.savingsGoals || [];
    const target = list.find((g) => g.id === state.activeDepositGoalId);
    if (!target) return;
    target.savedAmount = Math.max(0, Math.round(((Number(target.savedAmount) || 0) + delta) * 100) / 100);
    await closeDialog(els.goalDepositDialog);
    persistSettings();
    showToast(delta > 0 ? `เติมยอดออม ${formatBaht(delta)} แล้ว` : `ปรับลดยอดออม ${formatBaht(Math.abs(delta))} แล้ว`);
  }

  function openDebtModal(debt = null) {
    els.debtEditId.value = debt ? debt.id : '';
    els.debtDialogTitle.textContent = debt ? 'แก้ไขยอดแชร์ / ค้างจ่าย' : 'เพิ่มรายการยอดแชร์ / ค้างจ่าย';
    els.debtDirection.value = debt ? (debt.direction || 'owed_to_me') : 'owed_to_me';
    els.debtPerson.value = debt ? (debt.person || '') : '';
    els.debtAmount.value = debt ? String(Number(debt.amount) || '') : '';
    els.debtNote.value = debt ? (debt.note || '') : '';
    els.debtDate.value = debt ? (debt.date || getTodayLocalISO()) : getTodayLocalISO();
    els.debtDeleteBtn.hidden = !debt;
    openDialog(els.debtDialog);
    requestAnimationFrame(() => els.debtPerson.focus());
  }

  async function handleDebtSubmit(event) {
    event.preventDefault();
    const id = els.debtEditId.value;
    const direction = els.debtDirection.value === 'i_owe' ? 'i_owe' : 'owed_to_me';
    const person = els.debtPerson.value.trim();
    const amount = parseAmountInput(els.debtAmount.value);
    const note = els.debtNote.value.trim();
    const date = els.debtDate.value.trim() || getTodayLocalISO();
    if (!person || !Number.isFinite(amount) || amount <= 0) return;

    const list = state.settings.sharedDebts || [];
    if (id) {
      const idx = list.findIndex((d) => d.id === id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], direction, person, amount, note, date };
      }
    } else {
      list.push({ id: generateId(), direction, person, amount, note, date, settled: false });
    }
    state.settings.sharedDebts = list;
    await closeDialog(els.debtDialog);
    persistSettings();
    showToast(id ? 'แก้ไขรายการค้างจ่ายแล้ว' : 'เพิ่มรายการค้างจ่ายแล้ว');
  }

  // ==================== Event Wiring ====================
  function bindEvents() {
    setupDialog(els.txDialog);
    setupDialog(els.walletDialog);
    setupDialog(els.budgetDialog);
    setupDialog(els.recurringDialog);
    setupDialog(els.customCatDialog);
    setupDialog(els.customSubcatDialog);
    setupDialog(els.goalDialog);
    setupDialog(els.goalDepositDialog);
    setupDialog(els.debtDialog);
    setupDialog(els.settingsDialog);
    setupDialog(els.confirmDialog);

    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dlg = document.getElementById(btn.dataset.closeDialog);
        if (dlg) closeDialog(dlg);
      });
    });

    // Header actions
    els.refreshBtn.addEventListener('click', () => syncFromServer({ manual: true }));
    els.settingsBtn.addEventListener('click', openSettingsModal);
    els.bannerSetupBtn.addEventListener('click', openSettingsModal);

    // Period & Month/Year navigation
    els.togglePeriodModeBtn.addEventListener('click', () => {
      state.periodMenuOpen = !state.periodMenuOpen;
      syncPeriodControls();
    });
    for (const btn of els.periodModeBtns) {
      btn.addEventListener('click', () => {
        state.periodMode = btn.dataset.periodMode || 'month';
        state.periodMenuOpen = false;
        state.filterCategory = 'all';
        state.filterTag = 'all';
        renderApp();
      });
    }
    els.customStartDate.addEventListener('change', () => {
      state.customStartDate = els.customStartDate.value;
      state.filterCategory = 'all';
      state.filterTag = 'all';
      renderApp();
    });
    els.customEndDate.addEventListener('change', () => {
      state.customEndDate = els.customEndDate.value;
      state.filterCategory = 'all';
      state.filterTag = 'all';
      renderApp();
    });
    els.prevMonthBtn.addEventListener('click', () => shiftMonth(-1));
    els.nextMonthBtn.addEventListener('click', () => shiftMonth(1));
    els.monthSelect.addEventListener('change', () => {
      state.selectedMonth = Number(els.monthSelect.value);
      state.filterCategory = 'all';
      state.filterTag = 'all';
      renderApp();
    });
    els.yearSelect.addEventListener('change', () => {
      state.selectedYear = Number(els.yearSelect.value);
      state.filterCategory = 'all';
      state.filterTag = 'all';
      renderApp();
    });
    els.todayMonthBtn.addEventListener('click', () => {
      const today = new Date();
      state.selectedYear = today.getFullYear();
      if (state.periodMode === 'month') {
        state.selectedMonth = today.getMonth();
      }
      state.filterCategory = 'all';
      state.filterTag = 'all';
      renderApp();
    });
    els.clearAllFiltersBtn.addEventListener('click', () => {
      state.searchQuery = '';
      els.txSearchInput.value = '';
      els.txSearchClearBtn.hidden = true;
      state.filterType = 'all';
      state.filterCategory = 'all';
      state.filterWallet = 'all';
      state.filterTag = 'all';
      renderApp();
    });

    // Bottom Navigation Tabs + Arrow key support
    const tabNames = ['history', 'dashboard', 'wallets', 'manage'];
    els.navTabs.forEach((tabEl, idx) => {
      tabEl.addEventListener('click', () => setActiveTab(tabNames[idx]));
      tabEl.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % els.navTabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + els.navTabs.length) % els.navTabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = els.navTabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          setActiveTab(tabNames[nextIdx]);
          els.navTabs[nextIdx].focus();
        }
      });
    });

    // Search
    els.txSearchForm.addEventListener('submit', (e) => e.preventDefault());
    els.txSearchInput.addEventListener('input', () => {
      state.searchQuery = els.txSearchInput.value;
      els.txSearchClearBtn.hidden = !state.searchQuery;
      const periodItems = getPeriodTransactions();
      renderCategoryFilterChips(periodItems);
      renderTagFilterChips(periodItems);
      renderTransactionList(periodItems);
    });
    els.txSearchClearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      els.txSearchInput.value = '';
      els.txSearchClearBtn.hidden = true;
      renderApp();
      els.txSearchInput.focus();
    });
    els.clearWalletFilterBtn.addEventListener('click', () => {
      state.filterWallet = 'all';
      renderApp();
    });
    els.toggleFilterDrawerBtn.addEventListener('click', () => {
      state.filterDrawerOpen = !state.filterDrawerOpen;
      syncFilterDrawerUI();
    });

    // Dashboard Type Toggle
    for (const btn of els.dashTypeBtns) {
      btn.addEventListener('click', () => {
        state.dashboardType = btn.dataset.dashType || 'expense';
        renderDashboard(getPeriodTransactions());
      });
    }

    // Filter pills & Sort
    for (const btn of els.filterBtns) {
      btn.addEventListener('click', () => {
        state.filterType = btn.dataset.filter || 'all';
        state.filterCategory = 'all';
        renderApp();
      });
    }
    for (const btn of els.sortBtns) {
      btn.addEventListener('click', () => {
        state.sortOrder = btn.dataset.sort || 'latest';
        renderTransactionList(getPeriodTransactions());
      });
    }

    // Wallets sub-tabs, Goals & Debts
    for (const btn of els.walletSubtabBtns) {
      btn.addEventListener('click', () => setWalletSubtab(btn.dataset.walletSubtab || 'wallets'));
    }
    for (const btn of els.debtFilterBtns) {
      btn.addEventListener('click', () => {
        state.debtFilter = btn.dataset.debtFilter || 'open';
        renderSharedDebts();
      });
    }
    els.addGoalBtn.addEventListener('click', () => openGoalModal());
    els.goalForm.addEventListener('submit', handleGoalSubmit);
    els.goalDeleteBtn.addEventListener('click', async () => {
      const id = els.goalEditId.value;
      state.settings.savingsGoals = (state.settings.savingsGoals || []).filter((g) => g.id !== id);
      await closeDialog(els.goalDialog);
      persistSettings();
      showToast('ลบเป้าหมายการออมแล้ว');
    });
    els.goalDepositDialog.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-goal-quick]');
      if (!btn) return;
      const delta = Number(btn.dataset.goalQuick);
      if (!Number.isFinite(delta)) return;
      const curr = parseAmountInput(els.goalDepositAmount.value);
      const next = (Number.isFinite(curr) ? curr : 0) + delta;
      els.goalDepositAmount.value = String(Math.round(next * 100) / 100);
    });
    els.goalDepositForm.addEventListener('submit', handleGoalDepositSubmit);

    els.addDebtBtn.addEventListener('click', () => openDebtModal());
    els.debtForm.addEventListener('submit', handleDebtSubmit);
    els.debtDeleteBtn.addEventListener('click', async () => {
      const id = els.debtEditId.value;
      state.settings.sharedDebts = (state.settings.sharedDebts || []).filter((d) => d.id !== id);
      await closeDialog(els.debtDialog);
      persistSettings();
      showToast('ลบรายการค้างจ่ายแล้ว');
    });

    // Wallets & Budgets Tab actions
    els.addWalletBtn.addEventListener('click', () => openWalletModal());
    els.quickTransferBtn.addEventListener('click', () => openAddTransaction('transfer'));
    els.walletForm.addEventListener('submit', handleWalletSubmit);
    els.walletDeleteBtn.addEventListener('click', async () => {
      const id = els.walletEditId.value;
      if (!id || state.settings.wallets.length <= 1) return;
      state.settings.wallets = state.settings.wallets.filter((w) => w.id !== id);
      await closeDialog(els.walletDialog);
      persistSettings();
      showToast('ลบกระเป๋าเงินแล้ว');
    });

    els.editBudgetsBtn.addEventListener('click', openBudgetModal);
    els.budgetForm.addEventListener('submit', handleBudgetSubmit);

    // Manage Tab: Theme, Recurring, Custom Categories
    for (const btn of els.themeModeBtns) {
      btn.addEventListener('click', () => {
        state.settings.theme.mode = btn.dataset.themeMode || 'light dark';
        applyTheme(state.settings.theme.mode, state.settings.theme.accent);
        persistSettings();
      });
    }
    for (const btn of els.accentBtns) {
      btn.addEventListener('click', () => {
        state.settings.theme.accent = btn.dataset.accent || 'emerald';
        applyTheme(state.settings.theme.mode, state.settings.theme.accent);
        persistSettings();
      });
    }

    els.addRecurringBtn.addEventListener('click', () => openRecurringModal());
    els.recType.addEventListener('change', () => populateRecurringSelects(els.recType.value));
    els.recurringForm.addEventListener('submit', handleRecurringSubmit);
    els.recDeleteBtn.addEventListener('click', async () => {
      const id = els.recEditId.value;
      state.settings.recurring = state.settings.recurring.filter((r) => r.id !== id);
      await closeDialog(els.recurringDialog);
      persistSettings();
      showToast('ลบรายการประจำแล้ว');
    });

    els.addCustomCatBtn.addEventListener('click', () => openDialog(els.customCatDialog));
    els.customCatForm.addEventListener('submit', handleCustomCatSubmit);

    els.addCustomSubcatBtn.addEventListener('click', () => {
      populateCustomSubcatParents(els.customSubcatType.value);
      openDialog(els.customSubcatDialog);
    });
    els.customSubcatType.addEventListener('change', () => populateCustomSubcatParents(els.customSubcatType.value));
    els.customSubcatForm.addEventListener('submit', handleCustomSubcatSubmit);

    // FAB & Transaction Bottom Sheet
    els.fabAddBtn.addEventListener('click', () => openAddTransaction('expense'));
    els.closeTxDialogBtn.addEventListener('click', () => closeDialog(els.txDialog));

    els.typeExpense.addEventListener('change', () => {
      if (els.typeExpense.checked) syncTransactionTypeUI('expense');
    });
    els.typeIncome.addEventListener('change', () => {
      if (els.typeIncome.checked) syncTransactionTypeUI('income');
    });
    els.typeTransfer.addEventListener('change', () => {
      if (els.typeTransfer.checked) syncTransactionTypeUI('transfer');
    });

    els.toggleCalcOpsBtn.addEventListener('click', () => {
      const nextOpen = els.calcOpsRow.hidden;
      els.calcOpsRow.hidden = !nextOpen;
      els.toggleCalcOpsBtn.setAttribute('aria-expanded', String(nextOpen));
      els.txAmount.focus();
    });

    const handleCalcButton = (btn) => {
      if (btn.dataset.calcOp) {
        const op = btn.dataset.calcOp;
        const curr = els.txAmount.value.trim();
        if (!curr && op !== '-') return;
        els.txAmount.value = /[+\-*/×÷]$/.test(curr) ? `${curr.slice(0, -1)}${op}` : `${curr}${op}`;
        updateAmountCalcPreview();
        els.txAmount.focus();
        return;
      }
      if (btn.dataset.calcEval === 'true') {
        const val = evaluateMathExpression(els.txAmount.value);
        if (Number.isFinite(val) && val > 0) {
          els.txAmount.value = Number.isInteger(val) ? String(val) : val.toFixed(2);
          updateAmountCalcPreview();
          clearFieldError(els.txAmount, els.txAmountError);
        } else {
          validateAmountField();
        }
      }
    };

    els.calcOpsRow.addEventListener('click', (event) => {
      const btn = event.target.closest('button');
      if (btn) handleCalcButton(btn);
    });

    els.quickAmountRow.addEventListener('click', (event) => {
      const btn = event.target.closest('button');
      if (!btn || btn === els.toggleCalcOpsBtn) return;
      if (btn.dataset.clearAmount === 'true') {
        els.txAmount.value = '';
        updateAmountCalcPreview();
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
      updateAmountCalcPreview();
      clearFieldError(els.txAmount, els.txAmountError);
    });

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

    els.txAmount.addEventListener('input', () => {
      const cleaned = els.txAmount.value.replace(/[^\d.,+\-*/×÷\s]/g, '');
      if (cleaned !== els.txAmount.value) els.txAmount.value = cleaned;
      if (/[+\-*/×÷]/.test(els.txAmount.value.replace(/^-/, '')) && els.calcOpsRow.hidden) {
        els.calcOpsRow.hidden = false;
        els.toggleCalcOpsBtn.setAttribute('aria-expanded', 'true');
      }
      updateAmountCalcPreview();
      if (els.txAmount.getAttribute('aria-invalid') === 'true') validateAmountField();
    });
    els.txAmount.addEventListener('blur', () => {
      if (els.txAmount.value.trim()) validateAmountField();
    });

    els.txNote.addEventListener('input', () => {
      updateNoteCategorySuggestion();
      renderTxTagChips();
    });
    els.txNoteSuggestBtn.addEventListener('click', () => {
      const cat = els.txNoteSuggestBtn.dataset.suggestCat;
      const type = els.typeIncome.checked ? 'income' : 'expense';
      if (cat) {
        renderCategoryGrid(type, cat);
        els.txNoteSuggestBtn.hidden = true;
      }
    });

    els.txDuplicateBtn.addEventListener('click', () => {
      state.editingId = null;
      els.txId.value = '';
      els.txDate.value = getTodayLocalISO();
      syncQuickDateButtons();
      els.txDialogTitle.textContent = 'จดซ้ำรายการ (ใหม่)';
      els.txSubmitBtn.textContent = 'บันทึกรายการใหม่';
      els.txEditActionsRow.hidden = true;
      els.txDuplicateBtn.hidden = true;
      els.txDeleteBtn.hidden = true;
      showToast('คัดลอกข้อมูลเป็นรายการวันนี้แล้ว กดบันทึกได้เลย');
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

    // Sync color-scheme across tabs
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.COLOR_SCHEME || e.key === STORAGE_KEYS.ACCENT) {
        const mode = localStorage.getItem(STORAGE_KEYS.COLOR_SCHEME) || 'light dark';
        const accent = localStorage.getItem(STORAGE_KEYS.ACCENT) || 'emerald';
        state.settings.theme = { mode, accent };
        applyTheme(mode, accent);
        renderManageTab();
      }
    });

    window.addEventListener('online', () => {
      if (isConfigured()) syncFromServer({ manual: false });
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
    if (!window.location.hash || window.location.hash.length <= 1) return false;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const rawUrl = params.get('url')?.trim();
    if (!rawUrl) return false;
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return false;
    }
    if (parsed.protocol !== 'https:') return false;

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
    setActiveTab('history');
    renderApp();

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
