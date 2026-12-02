/* ==========================================================================
   VoiceCraftX — Application Logic (Vanilla ES6+)
   Runs 100% locally in the browser using Web Speech API, Web Audio API,
   MediaRecorder API, and optional client-side CDN codecs (meSpeak + lamejs).
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Constants & Configuration
     ------------------------------------------------------------------------ */
  const STORAGE_KEYS = {
    theme: 'voicecraft_theme_v1',
    settings: 'voicecraft_settings_v1',
    favorites: 'voicecraft_favorites_v1',
    recentVoices: 'voicecraft_recent_voices_v1',
    history: 'voicecraft_history_v1',
    presets: 'voicecraft_presets_v1',
    documents: 'voicecraft_documents_v1',
    activeDocId: 'voicecraft_active_doc_v1',
  };

  const RECOMMENDED_CHAR_LIMIT = 50000;
  const MAX_TXT_FILE_BYTES = 2 * 1024 * 1024; // 2 MB plain text guard
  const MESPEAK_CDN_BASE = 'https://cdn.jsdelivr.net/npm/mespeak@2.0.2';

  const SUPPORTED_LANGUAGES = [
    { code: 'en-US', label: 'English (US)', match: ['en-us', 'en_us'] },
    { code: 'en-GB', label: 'English (UK)', match: ['en-gb', 'en_gb'] },
    { code: 'en-IN', label: 'English (India)', match: ['en-in', 'en_in'] },
    { code: 'hi', label: 'Hindi', match: ['hi'] },
    { code: 'ur', label: 'Urdu', match: ['ur'] },
    { code: 'ar', label: 'Arabic', match: ['ar'] },
    { code: 'fr', label: 'French', match: ['fr'] },
    { code: 'de', label: 'German', match: ['de'] },
    { code: 'es', label: 'Spanish', match: ['es'] },
    { code: 'it', label: 'Italian', match: ['it'] },
    { code: 'pt', label: 'Portuguese', match: ['pt'] },
    { code: 'ru', label: 'Russian', match: ['ru'] },
    { code: 'ja', label: 'Japanese', match: ['ja'] },
    { code: 'zh', label: 'Chinese', match: ['zh'] },
    { code: 'ko', label: 'Korean', match: ['ko'] },
    { code: 'tr', label: 'Turkish', match: ['tr'] },
    { code: 'bn', label: 'Bengali', match: ['bn'] },
    { code: 'pa', label: 'Punjabi', match: ['pa'] },
  ];

  const MESPEAK_VOICES = [
    { id: 'en/en-us', label: 'English (US)', langPrefixes: ['en-us', 'en'] },
    { id: 'en/en-rp', label: 'English (UK)', langPrefixes: ['en-gb'] },
    { id: 'en/en', label: 'English (Standard)', langPrefixes: ['en-in', 'en-au', 'en-ca', 'en'] },
    { id: 'en/en-sc', label: 'English (Scottish)', langPrefixes: ['en-gb'] },
    { id: 'fr', label: 'French', langPrefixes: ['fr'] },
    { id: 'de', label: 'German', langPrefixes: ['de'] },
    { id: 'es', label: 'Spanish (Spain)', langPrefixes: ['es-es', 'es'] },
    { id: 'es-la', label: 'Spanish (Latin America)', langPrefixes: ['es-419', 'es-mx', 'es-ar'] },
    { id: 'it', label: 'Italian', langPrefixes: ['it'] },
    { id: 'pt', label: 'Portuguese (Brazil)', langPrefixes: ['pt-br', 'pt'] },
    { id: 'pt-pt', label: 'Portuguese (Portugal)', langPrefixes: ['pt-pt'] },
    { id: 'zh', label: 'Chinese (Mandarin)', langPrefixes: ['zh-cn', 'zh-hans', 'zh'] },
    { id: 'zh-yue', label: 'Chinese (Cantonese)', langPrefixes: ['zh-hk', 'zh-yue'] },
    { id: 'tr', label: 'Turkish', langPrefixes: ['tr'] },
    { id: 'nl', label: 'Dutch', langPrefixes: ['nl'] },
    { id: 'pl', label: 'Polish', langPrefixes: ['pl'] },
    { id: 'cs', label: 'Czech', langPrefixes: ['cs'] },
    { id: 'fi', label: 'Finnish', langPrefixes: ['fi'] },
    { id: 'hu', label: 'Hungarian', langPrefixes: ['hu'] },
    { id: 'ro', label: 'Romanian', langPrefixes: ['ro'] },
    { id: 'sk', label: 'Slovak', langPrefixes: ['sk'] },
    { id: 'sv', label: 'Swedish', langPrefixes: ['sv'] },
    { id: 'el', label: 'Greek', langPrefixes: ['el'] },
    { id: 'ca', label: 'Catalan', langPrefixes: ['ca'] },
    { id: 'lv', label: 'Latvian', langPrefixes: ['lv'] },
    { id: 'la', label: 'Latin', langPrefixes: ['la'] },
    { id: 'eo', label: 'Esperanto', langPrefixes: ['eo'] },
  ];

  const SAMPLE_TEXTS = {
    editorial:
      'Welcome to VoiceCraftX. Good narration relies on clear pacing, natural pauses, and clean punctuation. Try adjusting the speech speed to 1.1x or switching voices in the library below to compare tone and clarity across your browser voices.',
    walkthrough:
      'Step one: paste or import your plain-text script into the editor. Step two: refine whitespace and line breaks using the cleanup toolbar. Step three: audition voices with live word highlighting, or generate a downloadable WAV, MP3, or WebM audio file directly in your browser.',
    numbers:
      'Order #4821 shipped on December 2, 2026 at 09:45 AM. Total balance: $1,249.50 (including 8.25% tax). Temperature readings averaged 21.4 degrees Celsius—well within the 18.0 to 24.5 target band! Questions? Contact support@example.org.',
    longform:
      'Modern web browsers ship with surprisingly capable speech synthesis engines built directly into the operating system.\n\nWhen working with long articles, browser speech APIs can occasionally stall on multi-minute paragraphs. VoiceCraftX prevents interruptions by dividing your document into clean sentence-level segments without splitting words.\n\nYou can also enable Reading Mode to inspect each paragraph or sentence individually. Clicking any section starts playback immediately from that exact point, making script proofing and study review fast and effortless.',
    multilingual:
      'Hello! Welcome to VoiceCraftX. Bonjour et bienvenue. Hola, bienvenidos. Hallo und willkommen. Ciao e benvenuti.',
  };

  const FEMALE_NAME_HINTS = [
    'female', 'woman', 'girl', 'samantha', 'victoria', 'karen', 'moira', 'tessa',
    'fiona', 'zira', 'hazel', 'susan', 'jenny', 'aria', 'ava', 'emma', 'sonia',
    'libby', 'natasha', 'clara', 'helena', 'sabina', 'katja', 'hedda', 'amélie',
    'amelie', 'aurelie', 'hortense', 'celine', 'alice', 'federica', 'paola',
    'luciana', 'francisca', 'monica', 'paulina', 'kyoko', 'o-ren', 'mei-jia',
    'sin-ji', 'ting-ting', 'xiaoxiao', 'yuna', 'heera', 'kalpana', 'lekha',
    'veena', 'yelda', 'yelena', 'milena', 'irina', 'laila', 'mariam', 'salma',
  ];

  const MALE_NAME_HINTS = [
    'male', 'man', 'boy', 'daniel', 'alex', 'fred', 'david', 'mark', 'george',
    'ryan', 'guy', 'christopher', 'eric', 'richard', 'thomas', 'oliver', 'arthur',
    'brian', 'stefan', 'markus', 'hans', 'diego', 'jorge', 'juan', 'carlos',
    'luca', 'paolo', 'cosimo', 'ricardo', 'tiago', 'otoya', 'yuri', 'dmitry',
    'ravi', 'hemant', 'prabhat', 'tarik', 'maged', 'naayf', 'yunxi', 'kangkang',
  ];

  const DEFAULT_SETTINGS = {
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    language: 'all',
    voiceURI: '',
  };

  /* ------------------------------------------------------------------------
     Application State
     ------------------------------------------------------------------------ */
  const state = {
    theme: 'system',
    settings: { ...DEFAULT_SETTINGS },
    muted: false,
    previousVolume: 1.0,

    voices: [],
    voicesLoaded: false,
    speechSupported:
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined',

    favorites: [],
    recentVoices: [],
    history: [],
    presets: [],
    documents: [],
    activeDocId: '',
    docDirty: false,
    docAutoSaveTimer: null,

    voiceTab: 'all',
    voiceSearch: '',
    voiceLangFilter: 'all',
    voiceGenderFilter: 'all',

    readingMode: false,
    readingGrouping: 'sentence',
    focusMode: false,

    findReplace: {
      open: false,
      replaceVisible: false,
      matchCase: false,
      matches: [],
      activeIndex: -1,
    },

    undoStack: [''],
    redoStack: [],
    undoTimer: null,

    playback: {
      status: 'idle', // idle | speaking | paused | stopped | error
      sessionId: 0,
      chunks: [],
      currentIndex: -1,
      activeCharIndex: -1,
      startTimeMs: 0,
      accumulatedMs: 0,
      timerHandle: null,
      mode: 'editor', // editor | batch
      batchItemId: null,
    },

    batchItems: [],
    batchRunning: false,
    batchAbort: false,

    exportState: {
      busy: false,
      cancelled: false,
      meSpeak: null,
      configLoaded: false,
      loadedVoices: new Set(),
      lastObjectUrl: null,
      mediaRecorder: null,
      audioCtx: null,
    },
  };

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const el = {};

  function cacheElements() {
    const ids = [
      'pwaInstallBtn', 'themeToggleBtn', 'themeToggleLabel', 'mobileMenuBtn', 'mobileNavDrawer',
      'heroStartBtn', 'heroSampleBtn', 'heroWaveform', 'shareWebsiteBtn',
      'kpiVoiceCount', 'kpiSpeechStatus', 'kpiExportSupport', 'kpiStorageStatus',
      'globalAlertBanner', 'globalAlertTitle', 'globalAlertMessage',
      'workbenchGrid', 'focusModeBtn', 'readingModeToggleBtn', 'addToBatchFromEditorBtn',
      'docSelect', 'docSaveStatus', 'newDocBtn', 'renameDocBtn', 'saveDocBtn', 'deleteDocBtn',
      'docRenameBar', 'docTitleInput', 'confirmRenameDocBtn', 'cancelRenameDocBtn',
      'editorDropZone', 'dropOverlay', 'sampleTextSelect', 'txtFileInput',
      'undoBtn', 'redoBtn', 'selectAllBtn', 'pasteBtn', 'copyBtn',
      'toggleFindBtn', 'toggleReplaceBtn', 'clearTextBtn', 'ttsTextInput',
      'findReplaceBar', 'findInput', 'findMatchCaseBtn', 'findMatchCount', 'findPrevBtn', 'findNextBtn',
      'replaceInputGroup', 'replaceInput', 'replaceOneBtn', 'replaceAllBtn', 'closeFindBtn',
      'charLimitFill', 'charLimitText', 'editorValidationMsg',
      'statChars', 'statCharsNoSpaces', 'statWords', 'statSentences', 'statParagraphs', 'statReadTime', 'statDuration',
      'caseConvertSelect', 'editorPreviewBtn', 'editorSaveBtn', 'editorClearQuickBtn',
      'readingPanel', 'sectionSizeSelect', 'closeReadingModeBtn', 'readingContent',
      'playerStatusIndicator', 'playerStatusText', 'playerVoiceMeta', 'playerVisualizer',
      'liveTranscriptBox', 'transcriptPlaceholder', 'transcriptActive',
      'playerProgressTrack', 'playerProgressFill', 'progressChunkLabel', 'progressTimeLabel',
      'playBtn', 'pauseResumeBtn', 'pauseResumeLabel', 'stopBtn', 'replayBtn',
      'muteToggleBtn', 'playerVolumeRange', 'playerVolumeValue',
      'resetSettingsBtn', 'quickLangSelect', 'quickVoiceSelect', 'previewVoiceBtn', 'selectedVoiceHint',
      'speedRange', 'speedValue', 'pitchRange', 'pitchValue', 'volumeRange', 'volumeValue',
      'savePresetBtn',
      'exportFormatSelect', 'exportVariantSelect', 'exportVoiceSelect', 'exportCompatHint',
      'generateAudioBtn', 'exportProgressWrap', 'exportProgressText', 'cancelExportBtn', 'exportProgressFill',
      'exportResultCard', 'exportResultFilename', 'exportResultDetails', 'exportPreviewAudio',
      'exportDownloadLink', 'exportDownloadLabel',
      'tabHistoryBtn', 'tabPresetsBtn', 'clearHistoryBtn',
      'historyTabPanel', 'historyList', 'historyEmptyState',
      'presetsTabPanel', 'presetsList', 'presetsEmptyState',
      'refreshVoicesBtn', 'voiceSearchInput', 'libraryLangSelect', 'libraryGenderSelect',
      'voiceFilterSummary', 'voiceLibraryGrid', 'voiceLibraryEmpty',
      'voiceEmptyTitle', 'voiceEmptyDesc', 'resetVoiceFiltersBtn',
      'batchTxtImport', 'clearBatchBtn', 'batchAddForm', 'batchTitleInput', 'batchTextInput',
      'batchVoiceSelect', 'batchQueueStatus', 'batchPlayAllBtn', 'batchStopBtn', 'batchExportAllBtn',
      'batchTableBody', 'batchEmptyState',
      'shareModal', 'closeShareModalBtn', 'shareUrlInput', 'shareCopyLinkBtn', 'shareNativeBtn',
      'shareWhatsappLink', 'shareTelegramLink', 'shareFacebookLink', 'shareXLink',
      'devFloatingWidget', 'devFabBtn', 'devAttributionBar',
      'devOpenProfileBtn', 'devCollapseBtn', 'backToTopBtn',
      'devProfileModal', 'closeDevProfileBtn', 'devCopyDiscordBtn',
      'confirmModal', 'confirmModalTitle', 'confirmModalMessage',
      'confirmModalCancelBtn', 'confirmModalAcceptBtn',
      'toastContainer',
    ];

    ids.forEach((id) => {
      el[id] = document.getElementById(id);
    });
  }

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try {
        window.lucide.createIcons();
      } catch (err) {
        // Degrade silently if icon pass encounters partial DOM
      }
    }
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function formatTime(seconds) {
    const safeSec = Math.max(0, Math.round(seconds || 0));
    const mins = Math.floor(safeSec / 60);
    const secs = safeSec % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function formatBytes(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function showToast(message, type = 'info') {
    if (!el.toastContainer) return;

    const iconName =
      type === 'success'
        ? 'check-circle-2'
        : type === 'error'
          ? 'alert-circle'
          : type === 'warning'
            ? 'alert-triangle'
            : 'info';

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'status');

    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', iconName);
    icon.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);

    while (el.toastContainer.children.length >= 4) {
      el.toastContainer.removeChild(el.toastContainer.firstChild);
    }

    el.toastContainer.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3800);
  }

  function showGlobalAlert(title, message) {
    if (!el.globalAlertBanner) return;
    el.globalAlertTitle.textContent = title;
    el.globalAlertMessage.textContent = message;
    el.globalAlertBanner.hidden = false;
  }

  function hideGlobalAlert() {
    if (!el.globalAlertBanner) return;
    el.globalAlertBanner.hidden = true;
  }

  let activeConfirmHandler = null;
  let lastModalTrigger = null;

  function openConfirmModal({ title, message, confirmLabel = 'Confirm', onConfirm }) {
    lastModalTrigger = document.activeElement;
    el.confirmModalTitle.textContent = title;
    el.confirmModalMessage.textContent = message;
    el.confirmModalAcceptBtn.textContent = confirmLabel;
    activeConfirmHandler = onConfirm;
    el.confirmModal.hidden = false;
    el.confirmModalAcceptBtn.focus();
  }

  function closeConfirmModal() {
    el.confirmModal.hidden = true;
    activeConfirmHandler = null;
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
      lastModalTrigger.focus();
      lastModalTrigger = null;
    }
  }

  /* ------------------------------------------------------------------------
     Theme Management (Light / Dark / System)
     ------------------------------------------------------------------------ */
  function applyTheme(themeMode) {
    state.theme = themeMode;
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const useDark = themeMode === 'dark' || (themeMode === 'system' && prefersDark);

    document.documentElement.classList.toggle('dark', useDark);

    const labelMap = {
      system: 'System',
      light: 'Light',
      dark: 'Dark',
    };
    if (el.themeToggleLabel) {
      el.themeToggleLabel.textContent = labelMap[themeMode] || 'System';
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, themeMode);
    } catch (err) {
      // Ignore storage errors
    }
  }

  function cycleTheme() {
    const order = ['system', 'light', 'dark'];
    const idx = order.indexOf(state.theme);
    const next = order[(idx + 1) % order.length];
    applyTheme(next);
    showToast(`Theme set to ${next.charAt(0).toUpperCase() + next.slice(1)}`, 'info');
  }

  /* ------------------------------------------------------------------------
     Text Analysis, Document Workspace, Find & Replace, Cleanup & Reading Mode
     ------------------------------------------------------------------------ */
  function analyzeText(text) {
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
    const sentenceMatches = trimmed.match(/[^.!?।۔。！？\n]+[.!?।۔。！？]+|[^.!?।۔。！？\n]+$/g);
    const sentences = trimmed && sentenceMatches ? sentenceMatches.filter((s) => s.trim()).length : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const readWpm = 225;
    const readSeconds = words > 0 ? Math.max(1, Math.round((words / readWpm) * 60)) : 0;
    const baseWpm = 155;
    const estSeconds = words > 0 ? Math.max(1, Math.round((words / (baseWpm * state.settings.rate)) * 60)) : 0;

    return { chars, charsNoSpaces, words, sentences, paragraphs, readSeconds, estSeconds };
  }

  function updateEditorStats() {
    const text = el.ttsTextInput.value;
    const stats = analyzeText(text);

    el.statChars.textContent = stats.chars.toLocaleString();
    el.statCharsNoSpaces.textContent = stats.charsNoSpaces.toLocaleString();
    el.statWords.textContent = stats.words.toLocaleString();
    el.statSentences.textContent = stats.sentences.toLocaleString();
    el.statParagraphs.textContent = stats.paragraphs.toLocaleString();
    if (el.statReadTime) {
      el.statReadTime.textContent = formatTime(stats.readSeconds);
    }
    el.statDuration.textContent = formatTime(stats.estSeconds);

    const ratio = Math.min(100, (stats.chars / RECOMMENDED_CHAR_LIMIT) * 100);
    el.charLimitFill.style.width = `${ratio}%`;
    el.charLimitFill.classList.toggle('is-warning', stats.chars > RECOMMENDED_CHAR_LIMIT * 0.8 && stats.chars <= RECOMMENDED_CHAR_LIMIT);
    el.charLimitFill.classList.toggle('is-over', stats.chars > RECOMMENDED_CHAR_LIMIT);
    el.charLimitText.textContent = `${stats.chars.toLocaleString()} / ${RECOMMENDED_CHAR_LIMIT.toLocaleString()} recommended chars`;

    if (stats.chars > RECOMMENDED_CHAR_LIMIT) {
      el.editorValidationMsg.textContent =
        'Extremely long text detected. Playback uses sentence chunking; audio export may take extra time.';
    } else {
      el.editorValidationMsg.textContent = '';
    }

    if (state.findReplace.open) {
      recomputeFindMatches({ selectMatch: false });
    }

    if (state.readingMode) {
      renderReadingMode();
    }
  }

  function pushUndoSnapshot(text) {
    const last = state.undoStack[state.undoStack.length - 1];
    if (last === text) return;
    state.undoStack.push(text);
    if (state.undoStack.length > 60) {
      state.undoStack.shift();
    }
    state.redoStack = [];
    updateUndoRedoButtons();
  }

  function updateUndoRedoButtons() {
    el.undoBtn.disabled = state.undoStack.length <= 1;
    el.redoBtn.disabled = state.redoStack.length === 0;
  }

  function updateDocSaveStatus(status) {
    if (!el.docSaveStatus) return;
    el.docSaveStatus.classList.remove('is-unsaved', 'is-saved');
    if (status === 'unsaved') {
      el.docSaveStatus.textContent = 'Unsaved changes';
      el.docSaveStatus.classList.add('is-unsaved');
    } else if (status === 'saving') {
      el.docSaveStatus.textContent = 'Saving locally...';
    } else {
      el.docSaveStatus.textContent = 'Saved locally';
      el.docSaveStatus.classList.add('is-saved');
    }
  }

  function getActiveDocument() {
    return state.documents.find((d) => d.id === state.activeDocId) || state.documents[0] || null;
  }

  function persistDocuments() {
    safeWriteJSON(STORAGE_KEYS.documents, state.documents);
    try {
      localStorage.setItem(STORAGE_KEYS.activeDocId, state.activeDocId);
    } catch (err) {
      // Ignore storage errors
    }
  }

  function renderDocumentSelect() {
    if (!el.docSelect) return;
    el.docSelect.innerHTML = '';
    state.documents.forEach((doc) => {
      const opt = document.createElement('option');
      opt.value = doc.id;
      opt.textContent = doc.title;
      el.docSelect.appendChild(opt);
    });
    if (state.activeDocId) {
      el.docSelect.value = state.activeDocId;
    }
  }

  function saveCurrentDocument({ explicit = false } = {}) {
    const doc = getActiveDocument();
    if (!doc) return;
    doc.text = el.ttsTextInput.value;
    doc.updatedAt = Date.now();
    state.docDirty = false;
    persistDocuments();
    updateDocSaveStatus('saved');
    if (explicit) {
      showToast(`Saved "${doc.title}" locally.`, 'success');
    }
  }

  function scheduleDocumentAutoSave() {
    state.docDirty = true;
    updateDocSaveStatus('unsaved');
    clearTimeout(state.docAutoSaveTimer);
    state.docAutoSaveTimer = setTimeout(() => {
      updateDocSaveStatus('saving');
      saveCurrentDocument({ explicit: false });
    }, 550);
  }

  function initDocuments() {
    const stored = safeReadJSON(STORAGE_KEYS.documents, []);
    if (Array.isArray(stored) && stored.length > 0) {
      state.documents = stored.map((d, idx) => ({
        id: typeof d.id === 'string' && d.id ? d.id : `doc_${Date.now()}_${idx}`,
        title: typeof d.title === 'string' && d.title.trim() ? d.title.trim() : `Document ${idx + 1}`,
        text: typeof d.text === 'string' ? d.text : '',
        updatedAt: d.updatedAt || Date.now(),
      }));
    } else {
      state.documents = [
        {
          id: 'doc_default_1',
          title: 'Untitled Script',
          text: '',
          updatedAt: Date.now(),
        },
      ];
    }

    let storedActive = '';
    try {
      storedActive = localStorage.getItem(STORAGE_KEYS.activeDocId) || '';
    } catch (err) {
      storedActive = '';
    }

    const foundActive = state.documents.find((d) => d.id === storedActive) || state.documents[0];
    state.activeDocId = foundActive.id;
    persistDocuments();
    renderDocumentSelect();

    el.ttsTextInput.value = foundActive.text || '';
    state.undoStack = [el.ttsTextInput.value];
    state.redoStack = [];
    updateUndoRedoButtons();
    updateDocSaveStatus('saved');
    updateEditorStats();
  }

  function switchDocument(docId) {
    if (!docId || docId === state.activeDocId) return;
    clearTimeout(state.docAutoSaveTimer);
    saveCurrentDocument({ explicit: false });
    const target = state.documents.find((d) => d.id === docId);
    if (!target) return;

    state.activeDocId = target.id;
    persistDocuments();
    if (el.docRenameBar) el.docRenameBar.hidden = true;
    el.ttsTextInput.value = target.text || '';
    state.undoStack = [el.ttsTextInput.value];
    state.redoStack = [];
    updateUndoRedoButtons();
    updateDocSaveStatus('saved');
    updateEditorStats();
    showToast(`Switched to "${target.title}".`, 'info');
  }

  function createNewDocument() {
    clearTimeout(state.docAutoSaveTimer);
    saveCurrentDocument({ explicit: false });

    const baseNum = state.documents.length + 1;
    let candidateTitle = `Untitled Script ${baseNum}`;
    while (state.documents.some((d) => d.title.toLowerCase() === candidateTitle.toLowerCase())) {
      candidateTitle = `Untitled Script ${Math.floor(Math.random() * 900 + 100)}`;
    }

    const newDoc = {
      id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: candidateTitle,
      text: '',
      updatedAt: Date.now(),
    };
    state.documents.unshift(newDoc);
    state.activeDocId = newDoc.id;
    persistDocuments();
    renderDocumentSelect();

    if (el.docRenameBar) el.docRenameBar.hidden = true;
    el.ttsTextInput.value = '';
    state.undoStack = [''];
    state.redoStack = [];
    updateUndoRedoButtons();
    updateDocSaveStatus('saved');
    updateEditorStats();
    el.ttsTextInput.focus();
    showToast(`Created "${newDoc.title}".`, 'success');
  }

  function openRenameDocumentBar() {
    const doc = getActiveDocument();
    if (!doc || !el.docRenameBar || !el.docTitleInput) return;
    el.docTitleInput.value = doc.title;
    el.docRenameBar.hidden = false;
    el.docTitleInput.focus();
    el.docTitleInput.select();
  }

  function confirmRenameDocument() {
    const doc = getActiveDocument();
    if (!doc || !el.docTitleInput) return;
    const nextTitle = el.docTitleInput.value.trim();
    if (!nextTitle) {
      showToast('Document name cannot be empty.', 'warning');
      el.docTitleInput.focus();
      return;
    }
    doc.title = nextTitle.slice(0, 80);
    doc.updatedAt = Date.now();
    persistDocuments();
    renderDocumentSelect();
    el.docRenameBar.hidden = true;
    showToast(`Renamed document to "${doc.title}".`, 'success');
  }

  function deleteCurrentDocument() {
    const doc = getActiveDocument();
    if (!doc) return;
    const isLast = state.documents.length <= 1;
    openConfirmModal({
      title: isLast ? 'Reset Current Document?' : `Delete "${doc.title}"?`,
      message: isLast
        ? 'This is your only saved document. Deleting it will clear its content and reset it to Untitled Script.'
        : 'This document will be permanently removed from local browser storage.',
      confirmLabel: isLast ? 'Reset Document' : 'Delete Document',
      onConfirm: () => {
        clearTimeout(state.docAutoSaveTimer);
        stopSpeechPlayback({ silent: true });
        if (isLast) {
          doc.title = 'Untitled Script';
          doc.text = '';
          doc.updatedAt = Date.now();
        } else {
          state.documents = state.documents.filter((d) => d.id !== doc.id);
          state.activeDocId = state.documents[0].id;
        }
        const active = getActiveDocument();
        persistDocuments();
        renderDocumentSelect();
        el.ttsTextInput.value = active ? active.text : '';
        state.undoStack = [el.ttsTextInput.value];
        state.redoStack = [];
        updateUndoRedoButtons();
        updateDocSaveStatus('saved');
        updateEditorStats();
        showToast(isLast ? 'Document reset.' : `Deleted "${doc.title}".`, 'info');
      },
    });
  }

  function setEditorText(newText, { recordUndo = true, autoSave = true } = {}) {
    el.ttsTextInput.value = newText;
    if (recordUndo) {
      pushUndoSnapshot(newText);
    }
    if (autoSave) {
      scheduleDocumentAutoSave();
    }
    updateEditorStats();
  }

  function performUndo() {
    if (state.undoStack.length <= 1) return;
    const current = state.undoStack.pop();
    state.redoStack.push(current);
    const previous = state.undoStack[state.undoStack.length - 1] || '';
    setEditorText(previous, { recordUndo: false });
    updateUndoRedoButtons();
  }

  function performRedo() {
    if (state.redoStack.length === 0) return;
    const next = state.redoStack.pop();
    state.undoStack.push(next);
    setEditorText(next, { recordUndo: false });
    updateUndoRedoButtons();
  }

  /* ------------------------------------------------------------------------
     Find & Replace Engine
     ------------------------------------------------------------------------ */
  function openFindReplace(showReplace = false) {
    if (!el.findReplaceBar || !el.findInput) return;
    state.findReplace.open = true;
    state.findReplace.replaceVisible = Boolean(showReplace);
    el.findReplaceBar.hidden = false;

    if (el.replaceInputGroup) {
      el.replaceInputGroup.hidden = !state.findReplace.replaceVisible;
    }
    if (el.toggleFindBtn) {
      el.toggleFindBtn.setAttribute('aria-expanded', 'true');
      el.toggleFindBtn.classList.toggle('btn-active-state', !state.findReplace.replaceVisible);
    }
    if (el.toggleReplaceBtn) {
      el.toggleReplaceBtn.setAttribute('aria-expanded', 'true');
      el.toggleReplaceBtn.classList.toggle('btn-active-state', state.findReplace.replaceVisible);
    }

    const selStart = el.ttsTextInput.selectionStart;
    const selEnd = el.ttsTextInput.selectionEnd;
    if (selEnd > selStart && selEnd - selStart <= 80) {
      const selected = el.ttsTextInput.value.slice(selStart, selEnd);
      if (selected && !selected.includes('\n')) {
        el.findInput.value = selected;
      }
    }

    recomputeFindMatches({ selectMatch: false });
    el.findInput.focus();
    el.findInput.select();
  }

  function closeFindReplace() {
    if (!el.findReplaceBar) return;
    state.findReplace.open = false;
    state.findReplace.matches = [];
    state.findReplace.activeIndex = -1;
    el.findReplaceBar.hidden = true;
    if (el.toggleFindBtn) {
      el.toggleFindBtn.setAttribute('aria-expanded', 'false');
      el.toggleFindBtn.classList.remove('btn-active-state');
    }
    if (el.toggleReplaceBtn) {
      el.toggleReplaceBtn.setAttribute('aria-expanded', 'false');
      el.toggleReplaceBtn.classList.remove('btn-active-state');
    }
    el.ttsTextInput.focus();
  }

  function recomputeFindMatches({ selectMatch = true, focusTextarea = false } = {}) {
    if (!el.findInput || !el.findMatchCount) return;
    const query = el.findInput.value;
    const text = el.ttsTextInput.value;

    if (!query) {
      state.findReplace.matches = [];
      state.findReplace.activeIndex = -1;
      el.findMatchCount.textContent = '0 matches';
      return;
    }

    const haystack = state.findReplace.matchCase ? text : text.toLowerCase();
    const needle = state.findReplace.matchCase ? query : query.toLowerCase();
    const matches = [];
    let pos = 0;

    while (pos <= haystack.length) {
      const found = haystack.indexOf(needle, pos);
      if (found === -1) break;
      matches.push({ start: found, end: found + needle.length });
      pos = found + Math.max(1, needle.length);
    }

    state.findReplace.matches = matches;
    if (matches.length === 0) {
      state.findReplace.activeIndex = -1;
      el.findMatchCount.textContent = '0 matches';
      return;
    }

    if (state.findReplace.activeIndex < 0 || state.findReplace.activeIndex >= matches.length) {
      state.findReplace.activeIndex = 0;
    }

    updateFindMatchLabel();
    if (selectMatch) {
      selectActiveFindMatch({ focusTextarea });
    }
  }

  function updateFindMatchLabel() {
    if (!el.findMatchCount) return;
    const total = state.findReplace.matches.length;
    if (total === 0) {
      el.findMatchCount.textContent = '0 matches';
      return;
    }
    const current = state.findReplace.activeIndex >= 0 ? state.findReplace.activeIndex + 1 : 0;
    el.findMatchCount.textContent = current > 0 ? `${current} of ${total}` : `${total} matches`;
  }

  function selectActiveFindMatch({ focusTextarea = true } = {}) {
    const idx = state.findReplace.activeIndex;
    const match = state.findReplace.matches[idx];
    if (!match) return;
    if (focusTextarea) {
      el.ttsTextInput.focus();
    }
    el.ttsTextInput.setSelectionRange(match.start, match.end);
    updateFindMatchLabel();
  }

  function navigateFindMatch(delta) {
    if (state.findReplace.matches.length === 0) {
      recomputeFindMatches({ selectMatch: true, focusTextarea: true });
      return;
    }
    const len = state.findReplace.matches.length;
    state.findReplace.activeIndex = (state.findReplace.activeIndex + delta + len) % len;
    selectActiveFindMatch({ focusTextarea: true });
  }

  function replaceCurrentMatch() {
    if (!el.findInput || !el.replaceInput) return;
    if (state.findReplace.matches.length === 0) {
      recomputeFindMatches({ selectMatch: false });
    }
    const matches = state.findReplace.matches;
    if (matches.length === 0) {
      showToast('No matching text found to replace.', 'warning');
      return;
    }
    const idx = Math.max(0, state.findReplace.activeIndex);
    const target = matches[idx];
    const replacement = el.replaceInput.value;
    const raw = el.ttsTextInput.value;
    const updated = raw.slice(0, target.start) + replacement + raw.slice(target.end);

    setEditorText(updated, { recordUndo: true });
    recomputeFindMatches({ selectMatch: true, focusTextarea: true });
    showToast('Replaced match.', 'success');
  }

  function replaceAllMatches() {
    if (!el.findInput || !el.replaceInput) return;
    const query = el.findInput.value;
    if (!query) {
      showToast('Enter text to find first.', 'warning');
      el.findInput.focus();
      return;
    }

    recomputeFindMatches({ selectMatch: false });
    const matches = state.findReplace.matches;
    if (matches.length === 0) {
      showToast('No matches found.', 'info');
      return;
    }

    const replacement = el.replaceInput.value;
    const raw = el.ttsTextInput.value;
    let result = '';
    let cursor = 0;

    matches.forEach((m) => {
      result += raw.slice(cursor, m.start) + replacement;
      cursor = m.end;
    });
    result += raw.slice(cursor);

    const count = matches.length;
    setEditorText(result, { recordUndo: true });
    state.findReplace.activeIndex = 0;
    recomputeFindMatches({ selectMatch: false });
    showToast(`Replaced ${count} ${count === 1 ? 'occurrence' : 'occurrences'}.`, 'success');
  }

  function toggleFocusMode(forceVal) {
    if (!el.workbenchGrid || !el.focusModeBtn) return;
    state.focusMode = typeof forceVal === 'boolean' ? forceVal : !state.focusMode;
    el.workbenchGrid.classList.toggle('is-focus-mode', state.focusMode);
    el.focusModeBtn.setAttribute('aria-pressed', String(state.focusMode));
    el.focusModeBtn.classList.toggle('btn-active-state', state.focusMode);
    const labelSpan = el.focusModeBtn.querySelector('span');
    if (labelSpan) {
      labelSpan.textContent = state.focusMode ? 'Exit Focus' : 'Focus Mode';
    }
  }

  function applyTextTransformation(toolName) {
    const raw = el.ttsTextInput.value;
    if (!raw.trim()) {
      showToast('Enter some text first before formatting.', 'warning');
      return;
    }

    let result = raw;
    switch (toolName) {
      case 'spaces':
        result = raw.replace(/[^\S\r\n]+/g, ' ').replace(/^ +| +$/gm, '');
        break;
      case 'empty-lines':
        result = raw
          .split(/\r?\n/)
          .filter((line) => line.trim().length > 0)
          .join('\n');
        break;
      case 'breaks':
        result = raw.replace(/\r?\n+/g, ' ').replace(/\s{2,}/g, ' ').trim();
        break;
      case 'clean':
        result = raw
          .replace(/[\u200B-\u200D\uFEFF]/g, '')
          .replace(/[“”]/g, '"')
          .replace(/[‘’]/g, "'")
          .replace(/\t+/g, ' ')
          .replace(/[^\S\r\n]{2,}/g, ' ')
          .replace(/\r\n/g, '\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim();
        break;
      case 'punctuation':
        result = raw
          .replace(/\s+([,.;:!?])/g, '$1')
          .replace(/([,.;:!?])([^\s\d"'”’)\]])/g, '$1 $2')
          .replace(/\.{4,}/g, '...')
          .replace(/!{2,}/g, '!')
          .replace(/\?{2,}/g, '?')
          .replace(/[^\S\r\n]{2,}/g, ' ')
          .trim();
        break;
      case 'sentences':
        result = raw
          .replace(/\r?\n+/g, ' ')
          .replace(/\s{2,}/g, ' ')
          .replace(/([.!?।۔。！？]+)\s+/g, '$1\n')
          .trim();
        break;
      case 'paragraphs':
        result = raw
          .split(/\r?\n+/)
          .map((line) => line.trim())
          .filter(Boolean)
          .join('\n\n');
        break;
      default:
        return;
    }

    if (result === raw) {
      showToast('Text is already cleanly formatted.', 'info');
      return;
    }

    setEditorText(result, { recordUndo: true });
    showToast('Text formatting applied.', 'success');
  }

  function convertTextCase(mode) {
    const raw = el.ttsTextInput.value;
    if (!raw.trim()) {
      showToast('Enter text before changing case.', 'warning');
      return;
    }

    let converted = raw;
    if (mode === 'upper') {
      converted = raw.toUpperCase();
    } else if (mode === 'lower') {
      converted = raw.toLowerCase();
    } else if (mode === 'title') {
      converted = raw.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase());
    } else if (mode === 'sentence') {
      converted = raw
        .toLowerCase()
        .replace(/(^\s*[a-z]|[.!?]\s+[a-z]|\n\s*[a-z])/g, (m) => m.toUpperCase());
    }

    setEditorText(converted, { recordUndo: true });
    showToast(`Converted text to ${mode} case.`, 'success');
  }

  function splitIntoSpeakableChunks(text, maxLength = 190) {
    const clean = text.trim();
    if (!clean) return [];

    const rawSentences = clean
      .split(/(?<=[.!?।۔。！？])\s+|\n+/)
      .map((part) => part.trim())
      .filter(Boolean);

    const chunks = [];

    rawSentences.forEach((sentence) => {
      if (sentence.length <= maxLength) {
        chunks.push(sentence);
        return;
      }

      // Split long sentences by clause punctuation first, then word boundaries
      const clauses = sentence
        .split(/(?<=[,;:\u2014])\s+/)
        .map((c) => c.trim())
        .filter(Boolean);

      let buffer = '';
      clauses.forEach((clause) => {
        if ((buffer + ' ' + clause).trim().length <= maxLength) {
          buffer = (buffer + ' ' + clause).trim();
        } else {
          if (buffer) chunks.push(buffer);
          if (clause.length <= maxLength) {
            buffer = clause;
          } else {
            const words = clause.split(/\s+/);
            let wordLine = '';
            words.forEach((w) => {
              if ((wordLine + ' ' + w).trim().length <= maxLength) {
                wordLine = (wordLine + ' ' + w).trim();
              } else {
                if (wordLine) chunks.push(wordLine);
                wordLine = w;
              }
            });
            buffer = wordLine;
          }
        }
      });
      if (buffer) chunks.push(buffer);
    });

    return chunks;
  }

  function renderReadingMode() {
    const text = el.ttsTextInput.value.trim();
    el.readingContent.innerHTML = '';

    if (!text) {
      const empty = document.createElement('p');
      empty.className = 'transcript-placeholder';
      empty.textContent = 'Enter text in the editor above to view clickable reading sections.';
      el.readingContent.appendChild(empty);
      return;
    }

    const sections =
      state.readingGrouping === 'paragraph'
        ? text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
        : splitIntoSpeakableChunks(text, 220);

    const activeChunkText =
      state.playback.chunks[state.playback.currentIndex] || '';

    sections.forEach((sectionText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'reading-section-item';
      if (
        state.playback.status === 'speaking' &&
        activeChunkText &&
        (sectionText === activeChunkText || sectionText.includes(activeChunkText))
      ) {
        btn.classList.add('is-speaking');
      }
      btn.textContent = sectionText;
      btn.title = 'Click to speak from this section';
      btn.addEventListener('click', () => {
        const remaining = sections.slice(idx).join(' ');
        startSpeechPlayback(remaining, {
          mode: 'editor',
          recordHistory: false,
        });
      });
      el.readingContent.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     Voice Detection, Language Filtering & Voice Library
     ------------------------------------------------------------------------ */
  function detectVoiceGender(voice) {
    const nameLower = `${voice.name} ${voice.voiceURI}`.toLowerCase();
    for (const hint of FEMALE_NAME_HINTS) {
      if (new RegExp(`\\b${hint}\\b`, 'i').test(nameLower) || nameLower.includes(`(${hint})`)) {
        return 'female';
      }
    }
    for (const hint of MALE_NAME_HINTS) {
      if (new RegExp(`\\b${hint}\\b`, 'i').test(nameLower) || nameLower.includes(`(${hint})`)) {
        return 'male';
      }
    }
    return 'unspecified';
  }

  function getLanguageDisplayName(bcp47) {
    if (!bcp47) return 'Unknown';
    const norm = bcp47.toLowerCase().replace('_', '-');
    const exact = SUPPORTED_LANGUAGES.find((l) => l.match.includes(norm));
    if (exact) return exact.label;

    const base = norm.split('-')[0];
    const prefixMatch = SUPPORTED_LANGUAGES.find((l) => l.match.includes(base));
    if (prefixMatch) return `${prefixMatch.label} (${bcp47})`;

    try {
      if (typeof Intl !== 'undefined' && Intl.DisplayNames) {
        const dn = new Intl.DisplayNames(['en'], { type: 'language' });
        return dn.of(base) || bcp47;
      }
    } catch (err) {
      // Fallback
    }
    return bcp47;
  }

  function voiceMatchesLanguageFilter(voice, filterCode) {
    if (!filterCode || filterCode === 'all') return true;
    const vLang = (voice.lang || '').toLowerCase().replace('_', '-');
    const entry = SUPPORTED_LANGUAGES.find((l) => l.code === filterCode);
    if (!entry) {
      return vLang.startsWith(filterCode.toLowerCase());
    }
    if (filterCode.includes('-')) {
      return entry.match.some((m) => vLang === m || vLang.startsWith(`${m}-`));
    }
    return entry.match.some((m) => vLang === m || vLang.startsWith(`${m}-`));
  }

  function loadVoices() {
    if (!state.speechSupported) {
      state.voices = [];
      state.voicesLoaded = true;
      el.kpiVoiceCount.textContent = '0 (Unsupported)';
      el.kpiSpeechStatus.textContent = 'Not Supported';
      showGlobalAlert(
        'Web Speech API Unavailable',
        'This browser does not support window.speechSynthesis playback. You can still edit text and use client-side WAV/MP3 audio export.'
      );
      renderAllVoiceUI();
      return;
    }

    const rawVoices = window.speechSynthesis.getVoices() || [];
    state.voices = rawVoices
      .map((v) => ({
        raw: v,
        voiceURI: v.voiceURI || v.name,
        name: v.name,
        lang: v.lang || '',
        langDisplay: getLanguageDisplayName(v.lang || ''),
        localService: Boolean(v.localService),
        isDefault: Boolean(v.default),
        gender: detectVoiceGender(v),
      }))
      .sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));

    state.voicesLoaded = true;
    el.kpiSpeechStatus.textContent = 'Web Speech API Ready';
    el.kpiVoiceCount.textContent = `${state.voices.length} ${state.voices.length === 1 ? 'voice' : 'voices'}`;

    if (state.voices.length === 0) {
      showGlobalAlert(
        'No Browser Voices Detected Yet',
        'Your browser returned 0 speech synthesis voices. Click "Refresh Voices" in the Voice Library or check your operating system speech voice packs.'
      );
    } else {
      hideGlobalAlert();
      // Ensure selected voice is valid
      const currentExists = state.voices.some((v) => v.voiceURI === state.settings.voiceURI);
      if (!currentExists) {
        const preferred =
          state.voices.find((v) => v.isDefault) ||
          state.voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
          state.voices[0];
        if (preferred) {
          state.settings.voiceURI = preferred.voiceURI;
          saveSettings();
        }
      }
    }

    renderAllVoiceUI();
  }

  function populateLanguageSelects() {
    const selects = [el.quickLangSelect, el.libraryLangSelect];
    selects.forEach((select) => {
      if (!select) return;
      const currentVal = select.value || 'all';
      select.innerHTML = '';

      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = 'All Languages';
      select.appendChild(allOpt);

      SUPPORTED_LANGUAGES.forEach((lang) => {
        const count = state.voices.filter((v) => voiceMatchesLanguageFilter(v, lang.code)).length;
        const opt = document.createElement('option');
        opt.value = lang.code;
        opt.textContent = `${lang.label} (${count})`;
        select.appendChild(opt);
      });

      select.value = currentVal;
    });

    if (el.quickLangSelect) {
      el.quickLangSelect.value = state.settings.language || 'all';
    }
    if (el.libraryLangSelect) {
      el.libraryLangSelect.value = state.voiceLangFilter || 'all';
    }
  }

  function populateQuickVoiceSelect() {
    const filtered = state.voices.filter((v) =>
      voiceMatchesLanguageFilter(v, state.settings.language)
    );

    el.quickVoiceSelect.innerHTML = '';
    el.batchVoiceSelect.innerHTML = '<option value="current">Use Current Studio Voice</option>';

    state.voices.forEach((v) => {
      const bOpt = document.createElement('option');
      bOpt.value = v.voiceURI;
      bOpt.textContent = `${v.name} (${v.lang || 'unknown'})`;
      el.batchVoiceSelect.appendChild(bOpt);
    });

    if (filtered.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent =
        state.voices.length === 0
          ? 'No voices available in this browser'
          : 'No voices available for selected language';
      el.quickVoiceSelect.appendChild(opt);
      el.selectedVoiceHint.textContent =
        'No voices match this language on your device. Try choosing "All Languages" or installing an OS voice pack.';
      updatePlayerVoiceMeta();
      return;
    }

    filtered.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      const genderTag = v.gender !== 'unspecified' ? ` · ${v.gender}` : '';
      opt.textContent = `${v.name} — ${v.lang}${genderTag}`;
      el.quickVoiceSelect.appendChild(opt);
    });

    const matchInFiltered = filtered.find((v) => v.voiceURI === state.settings.voiceURI);
    if (matchInFiltered) {
      el.quickVoiceSelect.value = matchInFiltered.voiceURI;
    } else {
      state.settings.voiceURI = filtered[0].voiceURI;
      el.quickVoiceSelect.value = filtered[0].voiceURI;
      saveSettings();
    }

    const activeVoice = getSelectedVoice();
    if (activeVoice) {
      const sourceType = activeVoice.localService ? 'Local OS voice' : 'Browser cloud voice';
      el.selectedVoiceHint.textContent = `${activeVoice.langDisplay} · ${activeVoice.lang || 'n/a'} · ${sourceType}`;
      syncSuggestedExportVoice(activeVoice.lang);
    }
    updatePlayerVoiceMeta();
  }

  function getSelectedVoice(overrideURI) {
    const targetURI = overrideURI || state.settings.voiceURI;
    return state.voices.find((v) => v.voiceURI === targetURI) || state.voices[0] || null;
  }

  function renderVoiceLibrary() {
    let list = [...state.voices];

    if (state.voiceTab === 'favorites') {
      list = list.filter((v) => state.favorites.includes(v.voiceURI));
    } else if (state.voiceTab === 'recent') {
      const recentOrder = new Map(state.recentVoices.map((uri, i) => [uri, i]));
      list = list
        .filter((v) => recentOrder.has(v.voiceURI))
        .sort((a, b) => recentOrder.get(a.voiceURI) - recentOrder.get(b.voiceURI));
    }

    if (state.voiceLangFilter !== 'all') {
      list = list.filter((v) => voiceMatchesLanguageFilter(v, state.voiceLangFilter));
    }

    if (state.voiceGenderFilter !== 'all') {
      list = list.filter((v) => v.gender === state.voiceGenderFilter);
    }

    if (state.voiceSearch.trim()) {
      const q = state.voiceSearch.trim().toLowerCase();
      list = list.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.lang.toLowerCase().includes(q) ||
          v.langDisplay.toLowerCase().includes(q)
      );
    }

    el.voiceFilterSummary.textContent = `Showing ${list.length} of ${state.voices.length} detected voices`;
    el.voiceLibraryGrid.innerHTML = '';

    if (list.length === 0) {
      el.voiceLibraryEmpty.hidden = false;
      if (!state.speechSupported) {
        el.voiceEmptyTitle.textContent = 'Web Speech API is unavailable';
        el.voiceEmptyDesc.textContent =
          'Your browser does not support speechSynthesis. Try Chrome, Edge, Firefox, or Safari.';
      } else if (state.voices.length === 0) {
        el.voiceEmptyTitle.textContent = 'No browser voices detected';
        el.voiceEmptyDesc.textContent =
          'Click Refresh Voices or verify that your operating system has text-to-speech voices installed.';
      } else if (state.voiceTab === 'favorites') {
        el.voiceEmptyTitle.textContent = 'No favorite voices saved yet';
        el.voiceEmptyDesc.textContent =
          'Click the star icon on any voice card to pin your preferred voices here.';
      } else if (state.voiceTab === 'recent') {
        el.voiceEmptyTitle.textContent = 'No recently used voices yet';
        el.voiceEmptyDesc.textContent =
          'Voices appear here automatically once you play or preview them.';
      } else {
        el.voiceEmptyTitle.textContent = 'No voices match these filters';
        el.voiceEmptyDesc.textContent =
          'The selected language or gender is unavailable on your current browser/OS configuration.';
      }
      return;
    }

    el.voiceLibraryEmpty.hidden = true;

    const fragment = document.createDocumentFragment();
    list.forEach((voice) => {
      const card = document.createElement('article');
      const isSelected = voice.voiceURI === state.settings.voiceURI;
      const isFav = state.favorites.includes(voice.voiceURI);

      card.className = `voice-card${isSelected ? ' is-selected' : ''}`;

      const head = document.createElement('div');
      head.className = 'voice-card-head';

      const info = document.createElement('div');
      const title = document.createElement('h4');
      title.className = 'voice-card-name';
      title.textContent = voice.name;

      const meta = document.createElement('p');
      meta.className = 'voice-card-meta';
      const genderText =
        voice.gender === 'unspecified'
          ? 'Gender unspecified'
          : voice.gender.charAt(0).toUpperCase() + voice.gender.slice(1);
      const serviceText = voice.localService ? 'Local' : 'Network';
      meta.textContent = `${voice.langDisplay} · ${voice.lang || 'n/a'} · ${genderText} · ${serviceText}`;

      info.appendChild(title);
      info.appendChild(meta);

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = `fav-btn${isFav ? ' is-fav' : ''}`;
      favBtn.setAttribute('aria-label', isFav ? `Remove ${voice.name} from favorites` : `Favorite ${voice.name}`);
      favBtn.setAttribute('aria-pressed', String(isFav));
      favBtn.innerHTML = '<i data-lucide="star" aria-hidden="true"></i>';
      favBtn.addEventListener('click', () => toggleFavoriteVoice(voice.voiceURI));

      head.appendChild(info);
      head.appendChild(favBtn);

      const actions = document.createElement('div');
      actions.className = 'voice-card-actions';

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = `btn btn-xs ${isSelected ? 'btn-primary' : 'btn-secondary'}`;
      selectBtn.textContent = isSelected ? 'Selected' : 'Select Voice';
      selectBtn.addEventListener('click', () => selectVoice(voice.voiceURI));

      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = 'btn btn-outline btn-xs';
      previewBtn.innerHTML = '<i data-lucide="volume-2" aria-hidden="true"></i><span>Preview</span>';
      previewBtn.addEventListener('click', () => previewVoice(voice));

      actions.appendChild(selectBtn);
      actions.appendChild(previewBtn);

      card.appendChild(head);
      card.appendChild(actions);
      fragment.appendChild(card);
    });

    el.voiceLibraryGrid.appendChild(fragment);
    refreshIcons();
  }

  function renderAllVoiceUI() {
    populateLanguageSelects();
    populateQuickVoiceSelect();
    renderVoiceLibrary();
  }

  function selectVoice(voiceURI) {
    state.settings.voiceURI = voiceURI;
    recordRecentVoice(voiceURI);
    saveSettings();
    renderAllVoiceUI();
    showToast(`Selected voice: ${getSelectedVoice(voiceURI)?.name || voiceURI}`, 'success');
  }

  function toggleFavoriteVoice(voiceURI) {
    const idx = state.favorites.indexOf(voiceURI);
    if (idx === -1) {
      state.favorites.unshift(voiceURI);
    } else {
      state.favorites.splice(idx, 1);
    }
    safeWriteJSON(STORAGE_KEYS.favorites, state.favorites);
    renderVoiceLibrary();
  }

  function recordRecentVoice(voiceURI) {
    if (!voiceURI) return;
    state.recentVoices = [voiceURI, ...state.recentVoices.filter((u) => u !== voiceURI)].slice(0, 12);
    safeWriteJSON(STORAGE_KEYS.recentVoices, state.recentVoices);
  }

  function getPreviewSentenceForLang(langCode) {
    const base = (langCode || 'en').toLowerCase().split('-')[0];
    const samples = {
      fr: 'Bonjour, ceci est un aperçu de votre voix sélectionnée dans VoiceCraftX.',
      de: 'Hallo, dies ist eine Vorschau Ihrer ausgewählten Stimme in VoiceCraftX.',
      es: 'Hola, esta es una vista previa de tu voz seleccionada en VoiceCraftX.',
      it: 'Ciao, questa è un’anteprima della voce selezionata in VoiceCraftX.',
      pt: 'Olá, esta é uma prévia da voz selecionada no VoiceCraftX.',
      hi: 'नमस्ते, यह VoiceCraftX में आपकी चुनी हुई आवाज़ का पूर्वावलोकन है।',
      ar: 'مرحباً، هذه معاينة للصوت المختار في VoiceCraftX.',
      ja: 'こんにちは。これはVoiceCraftXの音声プレビューです。',
      zh: '你好，这是 VoiceCraftX 所选语音的试听示例。',
      ko: '안녕하세요. VoiceCraftX에서 선택한 음성 미리 듣기입니다.',
      ru: 'Здравствуйте, это предварительное прослушивание выбранного голоса.',
      tr: 'Merhaba, bu VoiceCraftX içinde seçilen sesin önizlemesidir.',
    };
    return (
      samples[base] ||
      'Hello! This is a voice preview in VoiceCraftX with your current speed and pitch.'
    );
  }

  function previewVoice(voiceObj) {
    const voice = voiceObj || getSelectedVoice();
    if (!state.speechSupported) {
      showToast('Speech preview requires Web Speech API support.', 'error');
      return;
    }
    if (!voice) {
      showToast('No browser voice is available to preview.', 'warning');
      return;
    }

    stopSpeechPlayback({ silent: true });
    recordRecentVoice(voice.voiceURI);

    try {
      const utt = new SpeechSynthesisUtterance(getPreviewSentenceForLang(voice.lang));
      utt.voice = voice.raw;
      utt.lang = voice.lang || 'en-US';
      utt.rate = state.settings.rate;
      utt.pitch = state.settings.pitch;
      utt.volume = state.muted ? 0 : state.settings.volume;
      utt.onerror = (ev) => {
        if (ev.error !== 'interrupted' && ev.error !== 'canceled') {
          showToast(`Preview failed: ${ev.error || 'Voice unavailable'}`, 'error');
        }
      };
      window.speechSynthesis.speak(utt);
      if (state.voiceTab === 'recent') renderVoiceLibrary();
    } catch (err) {
      showToast('Could not preview selected voice.', 'error');
    }
  }

  /* ------------------------------------------------------------------------
     Web Speech Playback Engine (Chunking, Queue & Boundary Highlight)
     ------------------------------------------------------------------------ */
  function updatePlayerVoiceMeta() {
    const voice = getSelectedVoice();
    const volPct = Math.round((state.muted ? 0 : state.settings.volume) * 100);
    const voiceText = voice ? `${voice.name} (${voice.lang || 'n/a'})` : 'Default browser voice';
    el.playerVoiceMeta.textContent = `${voiceText} · ${state.settings.rate.toFixed(2)}x · Pitch ${state.settings.pitch.toFixed(2)} · Vol ${volPct}%`;
  }

  function setPlayerStatus(status, label) {
    state.playback.status = status;
    el.playerStatusIndicator.setAttribute('data-state', status);
    el.playerStatusText.textContent = label;

    const isSpeaking = status === 'speaking';
    const isPaused = status === 'paused';
    const isActive = isSpeaking || isPaused;

    el.playBtn.disabled = isSpeaking;
    const playBtnLabel = el.playBtn.querySelector('span');
    if (playBtnLabel) {
      playBtnLabel.textContent = isSpeaking
        ? 'SPEAKING...'
        : isPaused
          ? 'RESUME SPEECH'
          : 'CONVERT TO SPEECH';
    }
    el.pauseResumeBtn.disabled = !isActive;
    el.stopBtn.disabled = !isActive;
    el.pauseResumeLabel.textContent = isPaused ? 'Resume' : 'Pause';

    el.playerVisualizer.classList.toggle('is-active', isSpeaking);
    el.heroWaveform.classList.toggle('is-playing', isSpeaking);
  }

  function renderActiveTranscript(chunkText, charIndex = -1) {
    if (!chunkText) {
      el.transcriptPlaceholder.hidden = false;
      el.transcriptActive.hidden = true;
      el.transcriptActive.innerHTML = '';
      return;
    }

    el.transcriptPlaceholder.hidden = true;
    el.transcriptActive.hidden = false;
    el.transcriptActive.innerHTML = '';

    if (charIndex < 0 || charIndex >= chunkText.length) {
      el.transcriptActive.textContent = chunkText;
      return;
    }

    // Highlight word around charIndex safely using text nodes
    let start = charIndex;
    while (start > 0 && !/\s/.test(chunkText[start - 1])) start--;
    let end = charIndex;
    while (end < chunkText.length && !/\s/.test(chunkText[end])) end++;

    const before = document.createTextNode(chunkText.slice(0, start));
    const active = document.createElement('span');
    active.className = 'transcript-word-active';
    active.textContent = chunkText.slice(start, end);
    const after = document.createTextNode(chunkText.slice(end));

    el.transcriptActive.appendChild(before);
    el.transcriptActive.appendChild(active);
    el.transcriptActive.appendChild(after);
  }

  function startPlaybackTimer() {
    clearPlaybackTimer();
    state.playback.startTimeMs = Date.now();
    state.playback.timerHandle = setInterval(() => {
      updatePlaybackProgressUI();
    }, 250);
  }

  function clearPlaybackTimer() {
    if (state.playback.timerHandle) {
      clearInterval(state.playback.timerHandle);
      state.playback.timerHandle = null;
    }
  }

  function updatePlaybackProgressUI() {
    const totalChunks = state.playback.chunks.length;
    const currentIdx = Math.max(0, state.playback.currentIndex);
    const pct = totalChunks > 0 ? Math.min(100, Math.round(((currentIdx + 1) / totalChunks) * 100)) : 0;

    el.playerProgressFill.style.width = `${state.playback.status === 'idle' ? 0 : pct}%`;
    el.playerProgressTrack.setAttribute('aria-valuenow', String(state.playback.status === 'idle' ? 0 : pct));
    el.progressChunkLabel.textContent =
      totalChunks > 0 ? `Chunk ${Math.min(currentIdx + 1, totalChunks)} of ${totalChunks}` : 'Chunk 0 of 0';

    const elapsedMs =
      state.playback.accumulatedMs +
      (state.playback.status === 'speaking' ? Date.now() - state.playback.startTimeMs : 0);
    const fullText = state.playback.chunks.join(' ');
    const estTotalSec = analyzeText(fullText).estSeconds;
    el.progressTimeLabel.textContent = `${formatTime(elapsedMs / 1000)} / ${formatTime(estTotalSec)}`;
  }

  function startSpeechPlayback(textInput, options = {}) {
    if (!state.speechSupported) {
      showToast('Your browser does not support Web Speech API playback.', 'error');
      return Promise.resolve(false);
    }

    const rawText = (textInput !== undefined ? textInput : el.ttsTextInput.value).trim();
    if (!rawText) {
      showToast('Please enter or import some text before playing.', 'warning');
      el.ttsTextInput.focus();
      return Promise.resolve(false);
    }

    const voice = getSelectedVoice(options.voiceURI);
    if (state.voices.length === 0) {
      showToast('No speech voices are currently available in this browser.', 'error');
      return Promise.resolve(false);
    }

    stopSpeechPlayback({ silent: true });

    const chunks = splitIntoSpeakableChunks(rawText, 190);
    if (chunks.length === 0) {
      showToast('No speakable text found.', 'warning');
      return Promise.resolve(false);
    }

    const sessionId = ++state.playback.sessionId;
    state.playback.chunks = chunks;
    state.playback.currentIndex = 0;
    state.playback.accumulatedMs = 0;
    state.playback.mode = options.mode || 'editor';
    state.playback.batchItemId = options.batchItemId || null;

    if (voice) {
      recordRecentVoice(voice.voiceURI);
    }
    if (options.recordHistory !== false) {
      addHistoryEntry(rawText, voice ? voice.name : 'Default Voice');
    }

    setPlayerStatus('speaking', 'Speaking');
    startPlaybackTimer();
    updatePlaybackProgressUI();

    return new Promise((resolve) => {
      function speakChunkAt(index) {
        if (sessionId !== state.playback.sessionId) {
          resolve(false);
          return;
        }
        if (index >= chunks.length) {
          clearPlaybackTimer();
          state.playback.accumulatedMs += Date.now() - state.playback.startTimeMs;
          setPlayerStatus('idle', 'Completed');
          el.playerProgressFill.style.width = '100%';
          el.progressChunkLabel.textContent = `Chunk ${chunks.length} of ${chunks.length}`;
          renderActiveTranscript('');
          if (state.readingMode) renderReadingMode();
          resolve(true);
          return;
        }

        state.playback.currentIndex = index;
        const chunkText = chunks[index];
        renderActiveTranscript(chunkText, -1);
        updatePlaybackProgressUI();
        if (state.readingMode) renderReadingMode();

        try {
          const utt = new SpeechSynthesisUtterance(chunkText);
          if (voice) {
            utt.voice = voice.raw;
            utt.lang = voice.lang || 'en-US';
          }
          utt.rate = options.rate !== undefined ? options.rate : state.settings.rate;
          utt.pitch = options.pitch !== undefined ? options.pitch : state.settings.pitch;
          utt.volume = state.muted ? 0 : options.volume !== undefined ? options.volume : state.settings.volume;

          utt.onboundary = (event) => {
            if (sessionId !== state.playback.sessionId) return;
            if (typeof event.charIndex === 'number') {
              renderActiveTranscript(chunkText, event.charIndex);
            }
          };

          utt.onend = () => {
            if (sessionId !== state.playback.sessionId) return;
            speakChunkAt(index + 1);
          };

          utt.onerror = (event) => {
            if (sessionId !== state.playback.sessionId) return;
            if (event.error === 'interrupted' || event.error === 'canceled') {
              resolve(false);
              return;
            }
            clearPlaybackTimer();
            setPlayerStatus('error', `Error (${event.error || 'playback failed'})`);
            showToast(`Speech synthesis error: ${event.error || 'unknown error'}`, 'error');
            resolve(false);
          };

          window.speechSynthesis.speak(utt);
        } catch (err) {
          clearPlaybackTimer();
          setPlayerStatus('error', 'Playback Error');
          showToast('Unable to start speech synthesis.', 'error');
          resolve(false);
        }
      }

      speakChunkAt(0);
    });
  }

  function pauseOrResumePlayback() {
    if (!state.speechSupported) return;
    if (state.playback.status === 'speaking') {
      try {
        window.speechSynthesis.pause();
        state.playback.accumulatedMs += Date.now() - state.playback.startTimeMs;
        clearPlaybackTimer();
        setPlayerStatus('paused', 'Paused');
      } catch (err) {
        showToast('Pause is not supported by this voice engine.', 'warning');
      }
    } else if (state.playback.status === 'paused') {
      try {
        window.speechSynthesis.resume();
        startPlaybackTimer();
        setPlayerStatus('speaking', 'Speaking');
      } catch (err) {
        showToast('Could not resume playback.', 'warning');
      }
    }
  }

  function stopSpeechPlayback({ silent = false } = {}) {
    state.playback.sessionId++;
    clearPlaybackTimer();
    if (state.speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch (err) {
        // Ignore browser cancel quirk
      }
    }
    state.playback.chunks = [];
    state.playback.currentIndex = -1;
    state.playback.accumulatedMs = 0;
    renderActiveTranscript('');
    setPlayerStatus('idle', silent ? 'Ready' : 'Stopped');
    updatePlaybackProgressUI();
    if (state.readingMode) renderReadingMode();
  }

  /* ------------------------------------------------------------------------
     Genuine Client-Side Audio Export (WAV, MP3, WebM)
     ------------------------------------------------------------------------ */
  function populateExportVoices() {
    el.exportVoiceSelect.innerHTML = '';
    MESPEAK_VOICES.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = v.label;
      el.exportVoiceSelect.appendChild(opt);
    });
  }

  function syncSuggestedExportVoice(bcp47Lang) {
    if (!bcp47Lang) {
      el.exportCompatHint.textContent = '';
      return;
    }
    const norm = bcp47Lang.toLowerCase().replace('_', '-');
    const base = norm.split('-')[0];
    const match =
      MESPEAK_VOICES.find((v) => v.langPrefixes.includes(norm)) ||
      MESPEAK_VOICES.find((v) => v.langPrefixes.includes(base));

    if (match) {
      el.exportVoiceSelect.value = match.id;
      el.exportCompatHint.textContent = `Synced to ${match.label} for client-side WAV/MP3/WebM synthesis.`;
    } else {
      el.exportCompatHint.textContent =
        `Note: ${getLanguageDisplayName(bcp47Lang)} is not bundled in the offline export synthesizer. Playback works natively; select a supported export language above.`;
    }
  }

  function detectExportCodecs() {
    const wavSupported = true;
    const mp3Supported = Boolean(window.lamejs && window.lamejs.Mp3Encoder);
    const webmMime = getSupportedWebmMime();
    const webmSupported = Boolean(webmMime);

    const mp3Opt = el.exportFormatSelect.querySelector('option[value="mp3"]');
    const webmOpt = el.exportFormatSelect.querySelector('option[value="webm"]');

    if (mp3Opt) {
      mp3Opt.disabled = !mp3Supported;
      mp3Opt.textContent = mp3Supported
        ? 'MP3 (128 kbps)'
        : 'MP3 (Unavailable — encoder script offline)';
    }
    if (webmOpt) {
      webmOpt.disabled = !webmSupported;
      webmOpt.textContent = webmSupported
        ? 'WebM (Opus Stream)'
        : 'WebM (Not supported in this browser)';
    }

    const available = ['WAV'];
    if (mp3Supported) available.push('MP3');
    if (webmSupported) available.push('WebM');
    el.kpiExportSupport.textContent = available.join(' · ');

    if (!wavSupported) {
      el.generateAudioBtn.disabled = true;
    }
  }

  function getSupportedWebmMime() {
    if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
      return '';
    }
    const candidates = ['audio/webm;codecs=opus', 'audio/webm'];
    return candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
  }

  async function ensureMeSpeakReady(voiceId) {
    if (!state.exportState.meSpeak) {
      const mod = await import(`${MESPEAK_CDN_BASE}/+esm`);
      state.exportState.meSpeak = mod.default || mod;
    }

    const ms = state.exportState.meSpeak;
    if (!state.exportState.configLoaded && !ms.isConfigLoaded()) {
      const cfgResp = await fetch(`${MESPEAK_CDN_BASE}/src/mespeak_config.json`);
      if (!cfgResp.ok) throw new Error('Could not load speech synthesizer configuration.');
      const cfgJson = await cfgResp.json();
      ms.loadConfig(cfgJson);
      state.exportState.configLoaded = true;
    }

    if (!state.exportState.loadedVoices.has(voiceId)) {
      const vResp = await fetch(`${MESPEAK_CDN_BASE}/voices/${voiceId}.json`);
      if (!vResp.ok) throw new Error(`Could not load export voice "${voiceId}".`);
      const vJson = await vResp.json();
      ms.loadVoice(vJson);
      state.exportState.loadedVoices.add(voiceId);
    }

    return ms;
  }

  function parseWavChunks(wavBytes) {
    const view = new DataView(wavBytes.buffer, wavBytes.byteOffset, wavBytes.byteLength);
    if (wavBytes.byteLength < 44) {
      throw new Error('Synthesized audio buffer was empty.');
    }

    let offset = 12; // Skip "RIFF", size, "WAVE"
    let sampleRate = 22050;
    let channels = 1;
    let bitsPerSample = 16;
    let pcmData = null;

    while (offset + 8 <= wavBytes.byteLength) {
      const id = String.fromCharCode(
        wavBytes[offset],
        wavBytes[offset + 1],
        wavBytes[offset + 2],
        wavBytes[offset + 3]
      );
      const chunkSize = view.getUint32(offset + 4, true);
      const payloadStart = offset + 8;

      if (id === 'fmt ' && payloadStart + 16 <= wavBytes.byteLength) {
        channels = view.getUint16(payloadStart + 2, true);
        sampleRate = view.getUint32(payloadStart + 4, true);
        bitsPerSample = view.getUint16(payloadStart + 14, true);
      } else if (id === 'data') {
        const end = Math.min(wavBytes.byteLength, payloadStart + chunkSize);
        pcmData = wavBytes.slice(payloadStart, end);
        break;
      }

      offset = payloadStart + chunkSize + (chunkSize % 2);
    }

    if (!pcmData || pcmData.byteLength === 0) {
      throw new Error('No playable PCM samples were produced.');
    }

    return { sampleRate, channels, bitsPerSample, pcmData };
  }

  function buildUnifiedWav(pcmSegments, sampleRate, channels, bitsPerSample) {
    const totalPcmBytes = pcmSegments.reduce((sum, seg) => sum + seg.byteLength, 0);
    if (totalPcmBytes === 0) {
      throw new Error('Synthesized audio contains zero samples.');
    }

    const out = new Uint8Array(44 + totalPcmBytes);
    const view = new DataView(out.buffer);
    const byteRate = (sampleRate * channels * bitsPerSample) / 8;
    const blockAlign = (channels * bitsPerSample) / 8;

    function writeStr(pos, str) {
      for (let i = 0; i < str.length; i++) {
        out[pos + i] = str.charCodeAt(i);
      }
    }

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + totalPcmBytes, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    writeStr(36, 'data');
    view.setUint32(40, totalPcmBytes, true);

    let cursor = 44;
    pcmSegments.forEach((seg) => {
      out.set(seg, cursor);
      cursor += seg.byteLength;
    });

    const durationSec = totalPcmBytes / byteRate;
    return { wavBytes: out, durationSec, sampleRate, channels, totalPcmBytes };
  }

  async function encodeWavToMp3(pcmBytes, sampleRate, channels, onProgress) {
    if (!window.lamejs || !window.lamejs.Mp3Encoder) {
      throw new Error('MP3 encoder (lamejs) is unavailable. Please export as WAV.');
    }

    const alignedLength = pcmBytes.byteLength - (pcmBytes.byteLength % 2);
    const samples = new Int16Array(pcmBytes.buffer, pcmBytes.byteOffset, alignedLength / 2);
    const encoder = new window.lamejs.Mp3Encoder(channels, sampleRate, 128);
    const blockSize = 1152;
    const mp3Chunks = [];

    for (let i = 0; i < samples.length; i += blockSize) {
      if (state.exportState.cancelled) throw new Error('Export cancelled.');
      const slice = samples.subarray(i, i + blockSize);
      const mp3Buf = encoder.encodeBuffer(slice);
      if (mp3Buf.length > 0) {
        mp3Chunks.push(new Uint8Array(mp3Buf));
      }
      if ((i / blockSize) % 24 === 0) {
        onProgress(Math.round((i / samples.length) * 100));
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    const tail = encoder.flush();
    if (tail.length > 0) {
      mp3Chunks.push(new Uint8Array(tail));
    }

    const blob = new Blob(mp3Chunks, { type: 'audio/mpeg' });
    if (blob.size === 0) {
      throw new Error('MP3 encoding produced an empty file.');
    }
    return blob;
  }

  async function encodeWavToWebm(wavBytes, durationSec, onProgress) {
    const mimeType = getSupportedWebmMime();
    if (!mimeType) {
      throw new Error('WebM MediaRecorder is not supported in this browser.');
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      throw new Error('Web Audio API is unavailable in this browser.');
    }

    const audioCtx = new AudioCtx();
    state.exportState.audioCtx = audioCtx;

    try {
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      const copyBuf = wavBytes.buffer.slice(wavBytes.byteOffset, wavBytes.byteOffset + wavBytes.byteLength);
      const audioBuffer = await audioCtx.decodeAudioData(copyBuf);
      const dest = audioCtx.createMediaStreamDestination();
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(dest);

      const recorder = new MediaRecorder(dest.stream, { mimeType });
      state.exportState.mediaRecorder = recorder;
      const recordedChunks = [];

      const blob = await new Promise((resolve, reject) => {
        const startedAt = Date.now();
        const ticker = setInterval(() => {
          if (state.exportState.cancelled) {
            clearInterval(ticker);
            try {
              source.stop();
            } catch (e) {}
            try {
              if (recorder.state !== 'inactive') recorder.stop();
            } catch (e) {}
            reject(new Error('Export cancelled.'));
            return;
          }
          const elapsed = (Date.now() - startedAt) / 1000;
          const pct = Math.min(99, Math.round((elapsed / Math.max(0.5, durationSec)) * 100));
          onProgress(pct, elapsed);
        }, 150);

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            recordedChunks.push(ev.data);
          }
        };

        recorder.onerror = () => {
          clearInterval(ticker);
          reject(new Error('MediaRecorder failed during WebM capture.'));
        };

        recorder.onstop = () => {
          clearInterval(ticker);
          const outBlob = new Blob(recordedChunks, { type: mimeType });
          if (outBlob.size === 0) {
            reject(new Error('WebM recording produced an empty file.'));
          } else {
            resolve(outBlob);
          }
        };

        source.onended = () => {
          setTimeout(() => {
            if (recorder.state !== 'inactive') {
              recorder.stop();
            }
          }, 120);
        };

        recorder.start(200);
        source.start(0);
      });

      return blob;
    } finally {
      state.exportState.mediaRecorder = null;
      try {
        await audioCtx.close();
      } catch (err) {
        // Ignore close error
      }
      state.exportState.audioCtx = null;
    }
  }

  async function synthesizeTextToAudioBlob(text, options = {}) {
    const format = options.format || el.exportFormatSelect.value;
    const voiceId = options.voiceId || el.exportVoiceSelect.value || 'en/en-us';
    const variant = options.variant !== undefined ? options.variant : el.exportVariantSelect.value;
    const speedWpm = Math.round(175 * (options.rate ?? state.settings.rate));
    const pitchVal = Math.min(99, Math.max(5, Math.round((options.pitch ?? state.settings.pitch) * 50)));
    const ampVal = state.muted
      ? 0
      : Math.min(200, Math.max(10, Math.round((options.volume ?? state.settings.volume) * 100)));
    const onProgress = options.onProgress || (() => {});

    onProgress('Loading client-side audio synthesizer...', 8);
    const ms = await ensureMeSpeakReady(voiceId);

    const chunks = splitIntoSpeakableChunks(text, 220);
    if (chunks.length === 0) {
      throw new Error('No speakable text provided.');
    }

    const pcmSegments = [];
    let sampleRate = 22050;
    let channels = 1;
    let bitsPerSample = 16;

    for (let i = 0; i < chunks.length; i++) {
      if (state.exportState.cancelled) throw new Error('Export cancelled.');
      onProgress(`Synthesizing audio segment ${i + 1} of ${chunks.length}...`, 15 + Math.round(((i + 1) / chunks.length) * 45));

      const rawArray = ms.speak(chunks[i], {
        rawdata: 'array',
        voice: voiceId,
        variant: variant || undefined,
        speed: speedWpm,
        pitch: pitchVal,
        amplitude: ampVal,
      });

      if (!rawArray || !rawArray.length) {
        throw new Error('Audio synthesizer returned empty data for a text segment.');
      }

      const wavUint8 = rawArray instanceof Uint8Array ? rawArray : new Uint8Array(rawArray);
      const parsed = parseWavChunks(wavUint8);
      sampleRate = parsed.sampleRate;
      channels = parsed.channels;
      bitsPerSample = parsed.bitsPerSample;
      pcmSegments.push(parsed.pcmData);

      await new Promise((r) => setTimeout(r, 0));
    }

    const unified = buildUnifiedWav(pcmSegments, sampleRate, channels, bitsPerSample);

    if (format === 'wav') {
      onProgress('Finalizing WAV file...', 95);
      const blob = new Blob([unified.wavBytes], { type: 'audio/wav' });
      return { blob, ext: 'wav', durationSec: unified.durationSec };
    }

    if (format === 'mp3') {
      const mergedPcm = unified.wavBytes.subarray(44);
      const blob = await encodeWavToMp3(mergedPcm, unified.sampleRate, unified.channels, (pct) => {
        onProgress(`Encoding MP3 (${pct}%)...`, 60 + Math.round(pct * 0.38));
      });
      return { blob, ext: 'mp3', durationSec: unified.durationSec };
    }

    if (format === 'webm') {
      const est = Math.max(1, Math.ceil(unified.durationSec));
      const blob = await encodeWavToWebm(unified.wavBytes, unified.durationSec, (pct, elapsed) => {
        onProgress(
          `Recording WebM stream (${formatTime(elapsed)} / ~${formatTime(est)})...`,
          60 + Math.round(pct * 0.38)
        );
      });
      return { blob, ext: 'webm', durationSec: unified.durationSec };
    }

    throw new Error(`Unsupported export format: ${format}`);
  }

  async function handleGenerateAudioClick() {
    const text = el.ttsTextInput.value.trim();
    if (!text) {
      showToast('Enter or import text before generating an audio file.', 'warning');
      el.ttsTextInput.focus();
      return;
    }

    if (state.exportState.busy) return;

    state.exportState.busy = true;
    state.exportState.cancelled = false;
    el.generateAudioBtn.disabled = true;
    el.exportProgressWrap.hidden = false;
    el.exportProgressFill.style.width = '5%';

    try {
      const result = await synthesizeTextToAudioBlob(text, {
        onProgress: (msg, pct) => {
          el.exportProgressText.textContent = msg;
          el.exportProgressFill.style.width = `${pct}%`;
        },
      });

      if (state.exportState.lastObjectUrl) {
        URL.revokeObjectURL(state.exportState.lastObjectUrl);
      }

      const url = URL.createObjectURL(result.blob);
      state.exportState.lastObjectUrl = url;

      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      const filename = `voicecraftx-${stamp}.${result.ext}`;

      el.exportPreviewAudio.src = url;
      el.exportResultFilename.textContent = filename;
      el.exportResultDetails.textContent = `${formatTime(result.durationSec)} · ${formatBytes(result.blob.size)}`;
      el.exportDownloadLink.href = url;
      el.exportDownloadLink.download = filename;
      el.exportDownloadLabel.textContent = `Download .${result.ext.toUpperCase()} File`;
      el.exportResultCard.hidden = false;

      addHistoryEntry(text, `${el.exportVoiceSelect.selectedOptions[0]?.textContent || 'Export'} (.${result.ext})`);
      showToast(`Generated playable ${result.ext.toUpperCase()} audio (${formatBytes(result.blob.size)}).`, 'success');
    } catch (err) {
      const msg = err && err.message ? err.message : 'Audio generation failed.';
      if (msg !== 'Export cancelled.') {
        showToast(msg, 'error');
      } else {
        showToast('Audio export cancelled.', 'info');
      }
    } finally {
      state.exportState.busy = false;
      state.exportState.cancelled = false;
      el.generateAudioBtn.disabled = false;
      el.exportProgressWrap.hidden = true;
      el.exportProgressFill.style.width = '0%';
    }
  }

  /* ------------------------------------------------------------------------
     TXT File Import (Editor + Drag/Drop + Batch)
     ------------------------------------------------------------------------ */
  async function readPlainTextFile(file) {
    if (!file) throw new Error('No file selected.');
    const isTxtName = typeof file.name === 'string' && file.name.toLowerCase().endsWith('.txt');
    const isTxtMime = !file.type || file.type.startsWith('text/plain');

    if (!isTxtName || !isTxtMime) {
      throw new Error(`Invalid file "${file.name}". Only .txt plain text files are supported.`);
    }
    if (file.size === 0) {
      throw new Error(`File "${file.name}" is empty.`);
    }
    if (file.size > MAX_TXT_FILE_BYTES) {
      throw new Error(`File "${file.name}" exceeds the 2 MB browser text import limit.`);
    }

    const content = await file.text();
    if (content.includes('\u0000')) {
      throw new Error(`File "${file.name}" appears to contain binary data rather than plain text.`);
    }
    if (!content.trim()) {
      throw new Error(`File "${file.name}" contains only whitespace.`);
    }
    return content;
  }

  async function handleEditorTxtImport(file) {
    try {
      const content = await readPlainTextFile(file);
      setEditorText(content, { recordUndo: true });
      showToast(`Imported "${file.name}" (${analyzeText(content).words.toLocaleString()} words).`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to read text file.', 'error');
    } finally {
      el.txtFileInput.value = '';
    }
  }

  /* ------------------------------------------------------------------------
     Batch Text-to-Speech Queue
     ------------------------------------------------------------------------ */
  function createBatchItem(title, text, voiceURI = 'current') {
    return {
      id: `batch_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim() || 'Untitled Entry',
      text: text.trim(),
      voiceURI,
      status: 'queued', // queued | speaking | exporting | done | error
      statusLabel: 'Queued',
    };
  }

  function renderBatchTable() {
    el.batchTableBody.innerHTML = '';
    const count = state.batchItems.length;
    el.batchQueueStatus.textContent = `${count} ${count === 1 ? 'entry' : 'entries'} queued`;
    el.batchEmptyState.hidden = count > 0;

    el.batchPlayAllBtn.disabled = count === 0 || state.batchRunning;
    el.batchExportAllBtn.disabled = count === 0 || state.batchRunning;
    el.batchStopBtn.disabled = !state.batchRunning;

    if (count === 0) return;

    const fragment = document.createDocumentFragment();

    state.batchItems.forEach((item) => {
      const tr = document.createElement('tr');

      const tdTitle = document.createElement('td');
      tdTitle.textContent = item.title;

      const tdWords = document.createElement('td');
      tdWords.className = 'tabular-nums';
      tdWords.textContent = String(analyzeText(item.text).words);

      const tdVoice = document.createElement('td');
      const vObj = item.voiceURI === 'current' ? getSelectedVoice() : getSelectedVoice(item.voiceURI);
      tdVoice.textContent = vObj ? vObj.name : 'Default';

      const tdStatus = document.createElement('td');
      const statusSpan = document.createElement('span');
      const statusClass =
        item.status === 'speaking' || item.status === 'exporting'
          ? 'status-text-active'
          : item.status === 'done'
            ? 'status-text-done'
            : item.status === 'error'
              ? 'status-text-error'
              : 'status-text-queued';
      statusSpan.className = `status-text ${statusClass}`;
      statusSpan.textContent = item.statusLabel;
      tdStatus.appendChild(statusSpan);

      const tdActions = document.createElement('td');
      tdActions.className = 'text-right';
      const actionWrap = document.createElement('div');
      actionWrap.className = 'batch-row-actions';

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn btn-outline btn-xs';
      playBtn.textContent = 'Play';
      playBtn.disabled = state.batchRunning;
      playBtn.addEventListener('click', () => playSingleBatchItem(item));

      const exportBtn = document.createElement('button');
      exportBtn.type = 'button';
      exportBtn.className = 'btn btn-outline btn-xs';
      exportBtn.textContent = 'Download';
      exportBtn.disabled = state.batchRunning;
      exportBtn.addEventListener('click', () => exportSingleBatchItem(item));

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-ghost btn-xs btn-danger-text';
      removeBtn.setAttribute('aria-label', `Remove ${item.title}`);
      removeBtn.innerHTML = '<i data-lucide="x" aria-hidden="true"></i>';
      removeBtn.disabled = state.batchRunning;
      removeBtn.addEventListener('click', () => {
        state.batchItems = state.batchItems.filter((b) => b.id !== item.id);
        renderBatchTable();
      });

      actionWrap.appendChild(playBtn);
      actionWrap.appendChild(exportBtn);
      actionWrap.appendChild(removeBtn);
      tdActions.appendChild(actionWrap);

      tr.appendChild(tdTitle);
      tr.appendChild(tdWords);
      tr.appendChild(tdVoice);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);
      fragment.appendChild(tr);
    });

    el.batchTableBody.appendChild(fragment);
    refreshIcons();
  }

  async function playSingleBatchItem(item) {
    item.status = 'speaking';
    item.statusLabel = 'Speaking';
    renderBatchTable();

    const voiceURI = item.voiceURI === 'current' ? state.settings.voiceURI : item.voiceURI;
    const ok = await startSpeechPlayback(item.text, {
      mode: 'batch',
      batchItemId: item.id,
      voiceURI,
      recordHistory: false,
    });

    item.status = ok ? 'done' : 'queued';
    item.statusLabel = ok ? 'Played' : 'Stopped';
    renderBatchTable();
  }

  async function exportSingleBatchItem(item) {
    item.status = 'exporting';
    item.statusLabel = 'Synthesizing...';
    renderBatchTable();

    state.exportState.cancelled = false;
    try {
      const result = await synthesizeTextToAudioBlob(item.text, {
        onProgress: (msg) => {
          item.statusLabel = msg;
        },
      });
      const url = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      const safeTitle = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'batch-audio';
      a.href = url;
      a.download = `${safeTitle}.${result.ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      item.status = 'done';
      item.statusLabel = `Exported (.${result.ext})`;
      showToast(`Exported "${item.title}" (.${result.ext}).`, 'success');
    } catch (err) {
      item.status = 'error';
      item.statusLabel = 'Failed';
      showToast(err.message || `Export failed for "${item.title}".`, 'error');
    }
    renderBatchTable();
  }

  async function runBatchPlayAll() {
    if (state.batchRunning || state.batchItems.length === 0) return;
    state.batchRunning = true;
    state.batchAbort = false;
    renderBatchTable();

    for (const item of state.batchItems) {
      if (state.batchAbort) break;
      item.status = 'speaking';
      item.statusLabel = 'Speaking...';
      renderBatchTable();

      const voiceURI = item.voiceURI === 'current' ? state.settings.voiceURI : item.voiceURI;
      const ok = await startSpeechPlayback(item.text, {
        mode: 'batch',
        batchItemId: item.id,
        voiceURI,
        recordHistory: false,
      });

      if (state.batchAbort || !ok) {
        item.status = 'queued';
        item.statusLabel = 'Stopped';
        break;
      }

      item.status = 'done';
      item.statusLabel = 'Played';
      renderBatchTable();
    }

    state.batchRunning = false;
    renderBatchTable();
  }

  async function runBatchExportAll() {
    if (state.batchRunning || state.batchItems.length === 0) return;
    state.batchRunning = true;
    state.batchAbort = false;
    state.exportState.cancelled = false;
    renderBatchTable();

    for (const item of state.batchItems) {
      if (state.batchAbort) break;
      await exportSingleBatchItem(item);
      await new Promise((r) => setTimeout(r, 250));
    }

    state.batchRunning = false;
    renderBatchTable();
    if (!state.batchAbort) {
      showToast('Batch audio export complete.', 'success');
    }
  }

  function stopBatchRun() {
    state.batchAbort = true;
    state.exportState.cancelled = true;
    state.batchRunning = false;
    stopSpeechPlayback({ silent: true });
    renderBatchTable();
    showToast('Batch processing stopped.', 'info');
  }

  /* ------------------------------------------------------------------------
     History & Saved Configurations (localStorage)
     ------------------------------------------------------------------------ */
  function saveSettings() {
    safeWriteJSON(STORAGE_KEYS.settings, state.settings);
  }

  function addHistoryEntry(text, voiceLabel) {
    const clean = text.trim();
    if (!clean) return;

    const top = state.history[0];
    if (top && top.text === clean) return;

    const entry = {
      id: `hist_${Date.now()}`,
      text: clean,
      preview: clean.slice(0, 72) + (clean.length > 72 ? '...' : ''),
      words: analyzeText(clean).words,
      voice: voiceLabel || 'Default',
      timestamp: Date.now(),
    };

    state.history = [entry, ...state.history].slice(0, 25);
    safeWriteJSON(STORAGE_KEYS.history, state.history);
    renderHistoryList();
  }

  function renderHistoryList() {
    el.historyList.innerHTML = '';
    el.historyEmptyState.hidden = state.history.length > 0;

    state.history.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'compact-list-item';

      const main = document.createElement('div');
      main.className = 'compact-item-main';

      const title = document.createElement('div');
      title.className = 'compact-item-title';
      title.textContent = item.preview;

      const meta = document.createElement('div');
      meta.className = 'compact-item-meta';
      const dateStr = new Date(item.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      meta.textContent = `${item.words} words · ${item.voice} · ${dateStr}`;

      main.appendChild(title);
      main.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'compact-item-actions';

      const restoreBtn = document.createElement('button');
      restoreBtn.type = 'button';
      restoreBtn.className = 'btn btn-outline btn-xs';
      restoreBtn.textContent = 'Restore';
      restoreBtn.addEventListener('click', () => {
        setEditorText(item.text, { recordUndo: true });
        el.ttsTextInput.focus();
        showToast('Restored text entry from history.', 'success');
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost btn-xs btn-danger-text';
      delBtn.setAttribute('aria-label', 'Delete history entry');
      delBtn.innerHTML = '<i data-lucide="trash-2" aria-hidden="true"></i>';
      delBtn.addEventListener('click', () => {
        state.history = state.history.filter((h) => h.id !== item.id);
        safeWriteJSON(STORAGE_KEYS.history, state.history);
        renderHistoryList();
      });

      actions.appendChild(restoreBtn);
      actions.appendChild(delBtn);
      li.appendChild(main);
      li.appendChild(actions);
      el.historyList.appendChild(li);
    });
    refreshIcons();
  }

  function renderPresetsList() {
    el.presetsList.innerHTML = '';
    el.presetsEmptyState.hidden = state.presets.length > 0;

    state.presets.forEach((preset) => {
      const li = document.createElement('li');
      li.className = 'compact-list-item';

      const main = document.createElement('div');
      main.className = 'compact-item-main';

      const title = document.createElement('div');
      title.className = 'compact-item-title';
      title.textContent = preset.label;

      const meta = document.createElement('div');
      meta.className = 'compact-item-meta';
      meta.textContent = `${preset.rate.toFixed(2)}x · Pitch ${preset.pitch.toFixed(2)} · Vol ${Math.round(preset.volume * 100)}%`;

      main.appendChild(title);
      main.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'compact-item-actions';

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'btn btn-outline btn-xs';
      applyBtn.textContent = 'Apply';
      applyBtn.addEventListener('click', () => {
        state.settings = {
          ...state.settings,
          rate: preset.rate,
          pitch: preset.pitch,
          volume: preset.volume,
          language: preset.language || 'all',
          voiceURI: preset.voiceURI || state.settings.voiceURI,
        };
        saveSettings();
        syncControlsFromSettings();
        renderAllVoiceUI();
        showToast(`Applied preset "${preset.label}".`, 'success');
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost btn-xs btn-danger-text';
      delBtn.setAttribute('aria-label', 'Delete preset');
      delBtn.innerHTML = '<i data-lucide="trash-2" aria-hidden="true"></i>';
      delBtn.addEventListener('click', () => {
        state.presets = state.presets.filter((p) => p.id !== preset.id);
        safeWriteJSON(STORAGE_KEYS.presets, state.presets);
        renderPresetsList();
      });

      actions.appendChild(applyBtn);
      actions.appendChild(delBtn);
      li.appendChild(main);
      li.appendChild(actions);
      el.presetsList.appendChild(li);
    });
    refreshIcons();
  }

  /* ------------------------------------------------------------------------
     Audio Control Synchronization
     ------------------------------------------------------------------------ */
  function syncControlsFromSettings() {
    el.speedRange.value = String(state.settings.rate);
    el.speedValue.textContent = `${state.settings.rate.toFixed(2)}x`;

    document.querySelectorAll('[data-speed-preset]').forEach((btn) => {
      const val = parseFloat(btn.getAttribute('data-speed-preset'));
      btn.classList.toggle('active', Math.abs(val - state.settings.rate) < 0.01);
    });

    el.pitchRange.value = String(state.settings.pitch);
    el.pitchValue.textContent = state.settings.pitch.toFixed(2);

    const volPct = Math.round((state.muted ? 0 : state.settings.volume) * 100);
    el.volumeRange.value = String(volPct);
    el.volumeValue.textContent = `${volPct}%`;
    el.playerVolumeRange.value = String(volPct);
    el.playerVolumeValue.textContent = `${volPct}%`;
    if (el.muteToggleBtn) {
      el.muteToggleBtn.setAttribute('aria-pressed', String(state.muted || volPct === 0));
    }

    updateEditorStats();
    updatePlayerVoiceMeta();
  }

  function resetAllAudioSettings() {
    state.settings = {
      ...DEFAULT_SETTINGS,
      voiceURI: state.voices[0]?.voiceURI || '',
    };
    state.muted = false;
    saveSettings();
    syncControlsFromSettings();
    renderAllVoiceUI();
    showToast('Audio controls reset to default values.', 'info');
  }

  /* ------------------------------------------------------------------------
     Social Share Website Modal & Copy Helper (Works Across All Pages)
     ------------------------------------------------------------------------ */
  let lastShareTrigger = null;

  function getSharePayload() {
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
    const url =
      canonical && /^https:\/\/voicecraftx\.netlify\.app\/$/i.test(canonical)
        ? canonical
        : 'https://voicecraftx.netlify.app/';
    return {
      url,
      title: 'VoiceCraftX – Free Online Text to Speech Converter',
      text: 'VoiceCraftX — Give Your Text a Voice. Choose voices, customize speed and pitch, and listen directly in your browser.',
    };
  }

  function syncShareModalLinks() {
    const { url, title, text } = getSharePayload();
    if (el.shareUrlInput) el.shareUrlInput.value = url;
    if (el.shareWhatsappLink) {
      el.shareWhatsappLink.href = `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`;
    }
    if (el.shareTelegramLink) {
      el.shareTelegramLink.href = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
    }
    if (el.shareFacebookLink) {
      el.shareFacebookLink.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    }
    if (el.shareXLink) {
      el.shareXLink.href = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
    }
    if (el.shareNativeBtn) {
      el.shareNativeBtn.hidden = typeof navigator.share !== 'function';
    }
  }

  function openShareModal(triggerEl) {
    if (!el.shareModal) return;
    lastShareTrigger = triggerEl || document.activeElement;
    syncShareModalLinks();
    el.shareModal.hidden = false;
    document.body.classList.add('modal-open');
    refreshIcons();
    if (el.shareCopyLinkBtn) {
      el.shareCopyLinkBtn.focus();
    } else if (el.closeShareModalBtn) {
      el.closeShareModalBtn.focus();
    }
  }

  function closeShareModal() {
    if (!el.shareModal || el.shareModal.hidden) return;
    el.shareModal.hidden = true;
    if (!el.devProfileModal || el.devProfileModal.hidden) {
      document.body.classList.remove('modal-open');
    }
    if (lastShareTrigger && typeof lastShareTrigger.focus === 'function') {
      lastShareTrigger.focus();
      lastShareTrigger = null;
    }
  }

  /* ------------------------------------------------------------------------
     Event Binding
     ------------------------------------------------------------------------ */
  function bindSharedEvents() {
    // Theme Toggle
    if (el.themeToggleBtn) {
      el.themeToggleBtn.addEventListener('click', cycleTheme);
    }
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (state.theme === 'system') applyTheme('system');
      });
    }

    // Mobile Menu
    if (el.mobileMenuBtn && el.mobileNavDrawer) {
      el.mobileMenuBtn.addEventListener('click', () => {
        const isOpen = !el.mobileNavDrawer.hidden;
        el.mobileNavDrawer.hidden = isOpen;
        el.mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
      });
      el.mobileNavDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          el.mobileNavDrawer.hidden = true;
          el.mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Share Website Modal & Triggers (index.html + all pages/*.html)
    syncShareModalLinks();
    document.querySelectorAll('[data-share-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => openShareModal(btn));
    });
    if (el.closeShareModalBtn) {
      el.closeShareModalBtn.addEventListener('click', closeShareModal);
    }
    if (el.shareModal) {
      el.shareModal.addEventListener('click', (e) => {
        if (e.target === el.shareModal) closeShareModal();
      });
    }
    if (el.shareNativeBtn) {
      el.shareNativeBtn.addEventListener('click', async () => {
        if (typeof navigator.share !== 'function') return;
        const payload = getSharePayload();
        try {
          await navigator.share(payload);
        } catch (err) {
          if (err && err.name !== 'AbortError') {
            showToast('Could not open device share sheet. Use Copy Link or social links below.', 'info');
          }
        }
      });
    }
    if (el.shareCopyLinkBtn) {
      el.shareCopyLinkBtn.addEventListener('click', async () => {
        const url = (el.shareUrlInput && el.shareUrlInput.value) || getSharePayload().url;
        let copied = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(url);
            copied = true;
          }
        } catch (err) {
          copied = false;
        }
        if (!copied && el.shareUrlInput) {
          el.shareUrlInput.select();
          try {
            copied = document.execCommand('copy');
          } catch (err) {
            copied = false;
          }
        }
        if (copied) {
          const span = el.shareCopyLinkBtn.querySelector('span');
          if (span) {
            span.textContent = 'Copied!';
            setTimeout(() => {
              span.textContent = 'Copy Link';
            }, 2000);
          }
          showToast('Website link copied to clipboard.', 'success');
        } else {
          showToast('Select the URL field and press Ctrl+C to copy.', 'warning');
        }
      });
    }

    // Escape closes Developer Profile Modal & Share Modal globally on all pages
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (el.shareModal && !el.shareModal.hidden) {
        e.stopImmediatePropagation();
        closeShareModal();
        return;
      }
      if (el.devProfileModal && !el.devProfileModal.hidden) {
        e.stopImmediatePropagation();
        closeDevProfileModal();
      }
    });
  }

  function bindEvents() {
    // Hero Actions
    el.heroStartBtn.addEventListener('click', () => {
      setTimeout(() => el.ttsTextInput.focus(), 120);
    });
    el.heroSampleBtn.addEventListener('click', () => {
      setEditorText(SAMPLE_TEXTS.editorial, { recordUndo: true });
      el.sampleTextSelect.value = 'editorial';
      window.location.hash = '#/text-to-speech';
      setTimeout(() => el.ttsTextInput.focus(), 120);
      showToast('Loaded sample script into editor.', 'success');
    });

    // Document Workspace Actions
    if (el.docSelect) {
      el.docSelect.addEventListener('change', (e) => switchDocument(e.target.value));
    }
    if (el.newDocBtn) {
      el.newDocBtn.addEventListener('click', createNewDocument);
    }
    if (el.renameDocBtn) {
      el.renameDocBtn.addEventListener('click', openRenameDocumentBar);
    }
    if (el.confirmRenameDocBtn) {
      el.confirmRenameDocBtn.addEventListener('click', confirmRenameDocument);
    }
    if (el.cancelRenameDocBtn) {
      el.cancelRenameDocBtn.addEventListener('click', () => {
        if (el.docRenameBar) el.docRenameBar.hidden = true;
      });
    }
    if (el.docTitleInput) {
      el.docTitleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          confirmRenameDocument();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          if (el.docRenameBar) el.docRenameBar.hidden = true;
        }
      });
    }
    if (el.saveDocBtn) {
      el.saveDocBtn.addEventListener('click', () => saveCurrentDocument({ explicit: true }));
    }
    if (el.deleteDocBtn) {
      el.deleteDocBtn.addEventListener('click', deleteCurrentDocument);
    }

    // Editor Typing & Undo/Redo
    el.ttsTextInput.addEventListener('input', () => {
      scheduleDocumentAutoSave();
      updateEditorStats();
      clearTimeout(state.undoTimer);
      state.undoTimer = setTimeout(() => {
        pushUndoSnapshot(el.ttsTextInput.value);
      }, 350);
    });

    el.undoBtn.addEventListener('click', performUndo);
    el.redoBtn.addEventListener('click', performRedo);

    if (el.selectAllBtn) {
      el.selectAllBtn.addEventListener('click', () => {
        if (!el.ttsTextInput.value) {
          showToast('Editor is empty.', 'info');
          return;
        }
        el.ttsTextInput.focus();
        el.ttsTextInput.select();
      });
    }

    el.sampleTextSelect.addEventListener('change', (e) => {
      const key = e.target.value;
      if (!key || !SAMPLE_TEXTS[key]) return;
      setEditorText(SAMPLE_TEXTS[key], { recordUndo: true });
      showToast('Sample script loaded.', 'info');
    });

    el.pasteBtn.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard || !navigator.clipboard.readText) {
          throw new Error('Clipboard read unavailable');
        }
        const clipText = await navigator.clipboard.readText();
        if (!clipText) {
          showToast('Clipboard is empty.', 'warning');
          return;
        }
        setEditorText(clipText, { recordUndo: true });
        showToast('Pasted text from clipboard.', 'success');
      } catch (err) {
        el.ttsTextInput.focus();
        showToast('Browser blocked automatic paste. Press Ctrl+V inside the editor.', 'warning');
      }
    });

    el.copyBtn.addEventListener('click', async () => {
      const text = el.ttsTextInput.value;
      if (!text.trim()) {
        showToast('Nothing to copy — editor is empty.', 'warning');
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        showToast('Copied text to clipboard.', 'success');
      } catch (err) {
        el.ttsTextInput.select();
        showToast('Select and press Ctrl+C to copy text.', 'warning');
      }
    });

    el.clearTextBtn.addEventListener('click', () => {
      if (!el.ttsTextInput.value) return;
      openConfirmModal({
        title: 'Clear Text Editor?',
        message: 'This will remove all text currently in the editor. You can still undo immediately afterward.',
        confirmLabel: 'Clear Editor',
        onConfirm: () => {
          stopSpeechPlayback({ silent: true });
          setEditorText('', { recordUndo: true });
          el.sampleTextSelect.value = '';
          showToast('Editor cleared.', 'info');
        },
      });
    });

    // Find & Replace Actions
    if (el.toggleFindBtn) {
      el.toggleFindBtn.addEventListener('click', () => {
        if (state.findReplace.open && !state.findReplace.replaceVisible) {
          closeFindReplace();
        } else {
          openFindReplace(false);
        }
      });
    }
    if (el.toggleReplaceBtn) {
      el.toggleReplaceBtn.addEventListener('click', () => {
        if (state.findReplace.open && state.findReplace.replaceVisible) {
          closeFindReplace();
        } else {
          openFindReplace(true);
        }
      });
    }
    if (el.closeFindBtn) {
      el.closeFindBtn.addEventListener('click', closeFindReplace);
    }
    if (el.findInput) {
      el.findInput.addEventListener('input', () => {
        state.findReplace.activeIndex = 0;
        recomputeFindMatches({ selectMatch: false });
      });
      el.findInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          navigateFindMatch(e.shiftKey ? -1 : 1);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeFindReplace();
        }
      });
    }
    if (el.replaceInput) {
      el.replaceInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          replaceCurrentMatch();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeFindReplace();
        }
      });
    }
    if (el.findMatchCaseBtn) {
      el.findMatchCaseBtn.addEventListener('click', () => {
        state.findReplace.matchCase = !state.findReplace.matchCase;
        el.findMatchCaseBtn.setAttribute('aria-pressed', String(state.findReplace.matchCase));
        state.findReplace.activeIndex = 0;
        recomputeFindMatches({ selectMatch: false });
      });
    }
    if (el.findPrevBtn) {
      el.findPrevBtn.addEventListener('click', () => navigateFindMatch(-1));
    }
    if (el.findNextBtn) {
      el.findNextBtn.addEventListener('click', () => navigateFindMatch(1));
    }
    if (el.replaceOneBtn) {
      el.replaceOneBtn.addEventListener('click', replaceCurrentMatch);
    }
    if (el.replaceAllBtn) {
      el.replaceAllBtn.addEventListener('click', replaceAllMatches);
    }

    // Focus Mode & Secondary Editor Conversion Bar Actions
    if (el.focusModeBtn) {
      el.focusModeBtn.addEventListener('click', () => toggleFocusMode());
    }
    if (el.editorPreviewBtn) {
      el.editorPreviewBtn.addEventListener('click', () => previewVoice());
    }
    if (el.editorSaveBtn) {
      el.editorSaveBtn.addEventListener('click', () => saveCurrentDocument({ explicit: true }));
    }
    if (el.editorClearQuickBtn) {
      el.editorClearQuickBtn.addEventListener('click', () => el.clearTextBtn.click());
    }

    // TXT Import & Drag-and-Drop
    el.txtFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleEditorTxtImport(file);
    });

    ['dragenter', 'dragover'].forEach((evName) => {
      el.editorDropZone.addEventListener(evName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        el.editorDropZone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach((evName) => {
      el.editorDropZone.addEventListener(evName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (evName === 'drop' || !el.editorDropZone.contains(e.relatedTarget)) {
          el.editorDropZone.classList.remove('is-dragover');
        }
      });
    });

    el.editorDropZone.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleEditorTxtImport(file);
    });

    // Text Processing Tools
    document.querySelectorAll('[data-text-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTextTransformation(btn.getAttribute('data-text-tool'));
      });
    });

    el.caseConvertSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val) {
        convertTextCase(val);
        e.target.value = '';
      }
    });

    // Reading Mode
    el.readingModeToggleBtn.addEventListener('click', () => {
      state.readingMode = !state.readingMode;
      el.readingPanel.hidden = !state.readingMode;
      el.readingModeToggleBtn.setAttribute('aria-pressed', String(state.readingMode));
      el.readingModeToggleBtn.classList.toggle('btn-active-state', state.readingMode);
      if (state.readingMode) renderReadingMode();
    });

    el.closeReadingModeBtn.addEventListener('click', () => {
      state.readingMode = false;
      el.readingPanel.hidden = true;
      el.readingModeToggleBtn.setAttribute('aria-pressed', 'false');
      el.readingModeToggleBtn.classList.remove('btn-active-state');
    });

    el.sectionSizeSelect.addEventListener('change', (e) => {
      state.readingGrouping = e.target.value;
      renderReadingMode();
    });

    el.addToBatchFromEditorBtn.addEventListener('click', () => {
      const text = el.ttsTextInput.value.trim();
      if (!text) {
        showToast('Enter text in the editor first before adding to batch.', 'warning');
        return;
      }
      const title = text.split(/\s+/).slice(0, 5).join(' ') + (text.split(/\s+/).length > 5 ? '...' : '');
      state.batchItems.push(createBatchItem(title, text, 'current'));
      renderBatchTable();
      showToast('Added editor script to Batch Queue.', 'success');
    });

    // Audio Player Transport
    el.playBtn.addEventListener('click', () => {
      if (state.playback.status === 'paused') {
        pauseOrResumePlayback();
      } else {
        startSpeechPlayback();
      }
    });
    el.pauseResumeBtn.addEventListener('click', pauseOrResumePlayback);
    el.stopBtn.addEventListener('click', () => stopSpeechPlayback({ silent: false }));
    el.replayBtn.addEventListener('click', () => startSpeechPlayback());

    // Volume Sync (Player + Sidebar Rack)
    function setVolumePercent(pct) {
      const clamped = Math.min(100, Math.max(0, Number(pct)));
      state.muted = clamped === 0;
      state.settings.volume = clamped / 100;
      if (clamped > 0) state.previousVolume = state.settings.volume;
      saveSettings();
      syncControlsFromSettings();
    }

    el.volumeRange.addEventListener('input', (e) => setVolumePercent(e.target.value));
    el.playerVolumeRange.addEventListener('input', (e) => setVolumePercent(e.target.value));
    el.muteToggleBtn.addEventListener('click', () => {
      state.muted = !state.muted;
      if (!state.muted && state.settings.volume === 0) {
        state.settings.volume = state.previousVolume || 1.0;
      }
      syncControlsFromSettings();
    });

    // Speed & Pitch Sliders
    function setSpeed(val) {
      state.settings.rate = Math.min(2.0, Math.max(0.5, parseFloat(val) || 1.0));
      saveSettings();
      syncControlsFromSettings();
    }

    el.speedRange.addEventListener('input', (e) => setSpeed(e.target.value));
    document.querySelectorAll('[data-speed-preset]').forEach((btn) => {
      btn.addEventListener('click', () => setSpeed(btn.getAttribute('data-speed-preset')));
    });

    el.pitchRange.addEventListener('input', (e) => {
      state.settings.pitch = Math.min(2.0, Math.max(0.5, parseFloat(e.target.value) || 1.0));
      saveSettings();
      syncControlsFromSettings();
    });

    el.quickLangSelect.addEventListener('change', (e) => {
      state.settings.language = e.target.value;
      saveSettings();
      populateQuickVoiceSelect();
    });

    el.quickVoiceSelect.addEventListener('change', (e) => {
      if (e.target.value) {
        selectVoice(e.target.value);
      }
    });

    el.previewVoiceBtn.addEventListener('click', () => previewVoice());
    el.resetSettingsBtn.addEventListener('click', resetAllAudioSettings);

    el.savePresetBtn.addEventListener('click', () => {
      const voice = getSelectedVoice();
      const label = `${voice ? voice.name.split(' ').slice(0, 2).join(' ') : 'Default'} · ${state.settings.rate.toFixed(2)}x`;
      const preset = {
        id: `preset_${Date.now()}`,
        label,
        voiceURI: state.settings.voiceURI,
        language: state.settings.language,
        rate: state.settings.rate,
        pitch: state.settings.pitch,
        volume: state.settings.volume,
      };
      state.presets = [preset, ...state.presets].slice(0, 15);
      safeWriteJSON(STORAGE_KEYS.presets, state.presets);
      renderPresetsList();
      el.tabPresetsBtn.click();
      showToast('Saved current voice configuration.', 'success');
    });

    // Export Studio
    el.generateAudioBtn.addEventListener('click', handleGenerateAudioClick);
    el.cancelExportBtn.addEventListener('click', () => {
      state.exportState.cancelled = true;
    });

    // History & Presets Tabs
    el.tabHistoryBtn.addEventListener('click', () => {
      el.tabHistoryBtn.classList.add('active');
      el.tabHistoryBtn.setAttribute('aria-selected', 'true');
      el.tabPresetsBtn.classList.remove('active');
      el.tabPresetsBtn.setAttribute('aria-selected', 'false');
      el.historyTabPanel.hidden = false;
      el.presetsTabPanel.hidden = true;
    });

    el.tabPresetsBtn.addEventListener('click', () => {
      el.tabPresetsBtn.classList.add('active');
      el.tabPresetsBtn.setAttribute('aria-selected', 'true');
      el.tabHistoryBtn.classList.remove('active');
      el.tabHistoryBtn.setAttribute('aria-selected', 'false');
      el.presetsTabPanel.hidden = false;
      el.historyTabPanel.hidden = true;
    });

    el.clearHistoryBtn.addEventListener('click', () => {
      if (state.history.length === 0) return;
      openConfirmModal({
        title: 'Clear Speech History?',
        message: 'This will permanently remove all saved text history entries from localStorage.',
        confirmLabel: 'Clear History',
        onConfirm: () => {
          state.history = [];
          safeWriteJSON(STORAGE_KEYS.history, []);
          renderHistoryList();
          showToast('History cleared.', 'info');
        },
      });
    });

    // Voice Library Filters
    el.refreshVoicesBtn.addEventListener('click', () => {
      loadVoices();
      showToast(`Refreshed browser voice list (${state.voices.length} found).`, 'info');
    });

    document.querySelectorAll('[data-voice-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        document.querySelectorAll('[data-voice-tab]').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        tabBtn.classList.add('active');
        tabBtn.setAttribute('aria-selected', 'true');
        state.voiceTab = tabBtn.getAttribute('data-voice-tab');
        renderVoiceLibrary();
      });
    });

    el.voiceSearchInput.addEventListener('input', (e) => {
      state.voiceSearch = e.target.value;
      renderVoiceLibrary();
    });

    el.libraryLangSelect.addEventListener('change', (e) => {
      state.voiceLangFilter = e.target.value;
      renderVoiceLibrary();
    });

    el.libraryGenderSelect.addEventListener('change', (e) => {
      state.voiceGenderFilter = e.target.value;
      renderVoiceLibrary();
    });

    el.resetVoiceFiltersBtn.addEventListener('click', () => {
      state.voiceSearch = '';
      state.voiceLangFilter = 'all';
      state.voiceGenderFilter = 'all';
      state.voiceTab = 'all';
      el.voiceSearchInput.value = '';
      el.libraryLangSelect.value = 'all';
      el.libraryGenderSelect.value = 'all';
      document.querySelectorAll('[data-voice-tab]').forEach((b) => {
        const isAll = b.getAttribute('data-voice-tab') === 'all';
        b.classList.toggle('active', isAll);
        b.setAttribute('aria-selected', String(isAll));
      });
      renderVoiceLibrary();
    });

    // Batch Queue Events
    el.batchAddForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = el.batchTitleInput.value.trim();
      const text = el.batchTextInput.value.trim();
      if (!title || !text) {
        showToast('Provide both an entry name and script text.', 'warning');
        return;
      }
      state.batchItems.push(createBatchItem(title, text, el.batchVoiceSelect.value));
      el.batchAddForm.reset();
      renderBatchTable();
      showToast(`Added "${title}" to batch queue.`, 'success');
    });

    el.batchTxtImport.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      let added = 0;
      for (const file of files) {
        try {
          const content = await readPlainTextFile(file);
          const cleanName = file.name.replace(/\.txt$/i, '');
          state.batchItems.push(createBatchItem(cleanName, content, 'current'));
          added++;
        } catch (err) {
          showToast(err.message, 'error');
        }
      }

      el.batchTxtImport.value = '';
      renderBatchTable();
      if (added > 0) {
        showToast(`Imported ${added} .txt ${added === 1 ? 'file' : 'files'} into batch queue.`, 'success');
      }
    });

    el.batchPlayAllBtn.addEventListener('click', runBatchPlayAll);
    el.batchStopBtn.addEventListener('click', stopBatchRun);
    el.batchExportAllBtn.addEventListener('click', runBatchExportAll);

    el.clearBatchBtn.addEventListener('click', () => {
      if (state.batchItems.length === 0) return;
      openConfirmModal({
        title: 'Clear Batch Queue?',
        message: 'All queued batch entries will be removed.',
        confirmLabel: 'Clear Batch',
        onConfirm: () => {
          stopBatchRun();
          state.batchItems = [];
          renderBatchTable();
          showToast('Batch queue cleared.', 'info');
        },
      });
    });

    // Modals
    el.confirmModalCancelBtn.addEventListener('click', closeConfirmModal);
    el.confirmModalAcceptBtn.addEventListener('click', () => {
      const fn = activeConfirmHandler;
      closeConfirmModal();
      if (typeof fn === 'function') fn();
    });
    el.confirmModal.addEventListener('click', (e) => {
      if (e.target === el.confirmModal) closeConfirmModal();
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (!el.confirmModal.hidden && e.key === 'Escape') {
        closeConfirmModal();
        return;
      }
      if (el.shareModal && !el.shareModal.hidden && e.key === 'Escape') {
        closeShareModal();
        return;
      }
      if (el.devProfileModal && !el.devProfileModal.hidden && e.key === 'Escape') {
        closeDevProfileModal();
        return;
      }
      if (state.findReplace.open && e.key === 'Escape') {
        closeFindReplace();
        return;
      }

      if (e.key === 'Escape') {
        if (state.playback.status === 'speaking' || state.playback.status === 'paused') {
          stopSpeechPlayback({ silent: false });
        }
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      const keyLower = typeof e.key === 'string' ? e.key.toLowerCase() : '';
      const converterSection = document.getElementById('converter');
      const isConverterVisible = !converterSection || !converterSection.hidden;

      if (isConverterVisible && mod && e.shiftKey && keyLower === 'f') {
        e.preventDefault();
        toggleFocusMode();
        return;
      }

      if (isConverterVisible && mod && !e.shiftKey && keyLower === 'f') {
        e.preventDefault();
        openFindReplace(false);
        return;
      }

      if (isConverterVisible && mod && keyLower === 'h') {
        e.preventDefault();
        openFindReplace(true);
        return;
      }

      if (isConverterVisible && mod && keyLower === 's') {
        e.preventDefault();
        saveCurrentDocument({ explicit: true });
        return;
      }

      if (mod && e.key === 'Enter') {
        e.preventDefault();
        startSpeechPlayback();
        return;
      }

      if (mod && e.key === 'Backspace' && document.activeElement === el.ttsTextInput) {
        if (el.ttsTextInput.value) {
          e.preventDefault();
          el.clearTextBtn.click();
        }
        return;
      }

      if (e.code === 'Space') {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        const interactiveTags = ['TEXTAREA', 'INPUT', 'SELECT', 'BUTTON', 'A'];
        if (!interactiveTags.includes(tag) && !document.activeElement?.isContentEditable) {
          e.preventDefault();
          if (state.playback.status === 'speaking' || state.playback.status === 'paused') {
            pauseOrResumePlayback();
          } else {
            startSpeechPlayback();
          }
        }
      }
    });

    // Clean up speech on page unload so audio doesn't linger
    window.addEventListener('beforeunload', () => {
      if (state.docDirty) {
        saveCurrentDocument({ explicit: false });
      }
      if (state.speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch (err) {}
      }
      if (state.exportState.lastObjectUrl) {
        URL.revokeObjectURL(state.exportState.lastObjectUrl);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */
  function init() {
    cacheElements();

    // Load persisted theme preference across main studio and subpages
    let savedTheme = 'system';
    try {
      savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || 'system';
    } catch (err) {
      if (el.kpiStorageStatus) {
        el.kpiStorageStatus.textContent = 'Session Only (Storage Restricted)';
      }
    }
    applyTheme(savedTheme);
    bindSharedEvents();

    // Initialize Official About Developer Widget & Back to Top on all pages
    initDeveloperWidget();

    // Initialize PWA install prompt & static-asset service worker
    initPWA();

    // If running on a standalone legal/info page without the TTS studio DOM, finish gracefully
    if (!el.ttsTextInput) {
      refreshIcons();
      window.addEventListener('load', refreshIcons);
      return;
    }

    state.settings = { ...DEFAULT_SETTINGS, ...safeReadJSON(STORAGE_KEYS.settings, {}) };
    state.favorites = safeReadJSON(STORAGE_KEYS.favorites, []);
    state.recentVoices = safeReadJSON(STORAGE_KEYS.recentVoices, []);
    state.history = safeReadJSON(STORAGE_KEYS.history, []);
    state.presets = safeReadJSON(STORAGE_KEYS.presets, []);

    initDocuments();
    populateExportVoices();
    detectExportCodecs();
    syncControlsFromSettings();
    renderHistoryList();
    renderPresetsList();
    renderBatchTable();
    updateUndoRedoButtons();
    bindEvents();
    refreshIcons();

    // Initialize Web Speech voices (handles async browser voice population)
    loadVoices();
    if (state.speechSupported) {
      if ('onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
      // Fallback poll for browsers where voiceschanged fires late or misses
      let attempts = 0;
      const voicePoll = setInterval(() => {
        attempts++;
        if (state.voices.length > 0 || attempts >= 8) {
          clearInterval(voicePoll);
          return;
        }
        loadVoices();
      }, 300);
    }

    // Initialize Multi-Page Hash Router
    initRouter();

    // Re-check lamejs once deferred scripts settle
    window.addEventListener('load', () => {
      detectExportCodecs();
      refreshIcons();
    });
  }

  /* ------------------------------------------------------------------------
     PWA Install Prompt & Safe Service Worker Registration
     ------------------------------------------------------------------------ */
  function initPWA() {
    const isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;

    let deferredPrompt = null;
    const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');

    if (el.pwaInstallBtn && !isStandalone) {
      if (isIOS) {
        el.pwaInstallBtn.hidden = false;
      }

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        el.pwaInstallBtn.hidden = false;
      });

      window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        el.pwaInstallBtn.hidden = true;
        showToast('VoiceCraftX installed.', 'success');
      });

      el.pwaInstallBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
          try {
            await deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice;
            if (choice && choice.outcome === 'accepted') {
              el.pwaInstallBtn.hidden = true;
            }
            deferredPrompt = null;
          } catch (err) {
            showToast('Install prompt was dismissed.', 'info');
          }
          return;
        }
        if (isIOS) {
          showToast('In Safari, tap Share and choose "Add to Home Screen" to install VoiceCraftX.', 'info');
        }
      });
    }

    const canRegisterSW =
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');

    if (canRegisterSW) {
      const swPath = window.location.pathname.includes('/pages/') ? '../sw.js' : './sw.js';
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(swPath).catch(() => {
          // Degrade silently if service worker registration is restricted
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Multi-Page Hash Router (Quick Links + Legal & Support)
     ------------------------------------------------------------------------ */
  const PAGE_ROUTES = {
    home: 'VoiceCraftX – Free Online Text to Speech Converter',
    'text-to-speech': 'Text to Speech — VoiceCraftX',
    'voice-library': 'Voice Library — VoiceCraftX',
    'batch-queue': 'Batch Queue — VoiceCraftX',
    features: 'Features — VoiceCraftX',
    'help-center': 'Help Center — VoiceCraftX',
    'privacy-policy': 'Privacy Policy — VoiceCraftX',
    'terms-and-conditions': 'Terms & Conditions — VoiceCraftX',
    'keyboard-shortcuts': 'Keyboard Shortcuts — VoiceCraftX',
    'troubleshooting-faq': 'Troubleshooting FAQ — VoiceCraftX',
  };

  const ROUTE_ALIASES = {
    '': 'home',
    home: 'home',
    converter: 'text-to-speech',
    voices: 'voice-library',
    batch: 'batch-queue',
    features: 'features',
    guide: 'help-center',
    privacy: 'privacy-policy',
    terms: 'terms-and-conditions',
    shortcuts: 'keyboard-shortcuts',
    faq: 'troubleshooting-faq',
    troubleshooting: 'troubleshooting-faq',
  };

  function resolveRouteFromHash(rawHash) {
    const cleaned = String(rawHash || '')
      .replace(/^#\/?/, '')
      .replace(/\/+$/, '')
      .toLowerCase();
    if (Object.prototype.hasOwnProperty.call(PAGE_ROUTES, cleaned)) {
      return cleaned;
    }
    if (Object.prototype.hasOwnProperty.call(ROUTE_ALIASES, cleaned)) {
      return ROUTE_ALIASES[cleaned];
    }
    return 'home';
  }

  function applyRoute(routeKey, options = {}) {
    const pages = document.querySelectorAll('[data-page]');
    pages.forEach((section) => {
      section.hidden = section.getAttribute('data-page') !== routeKey;
    });

    document.title = PAGE_ROUTES[routeKey] || PAGE_ROUTES.home;

    document.querySelectorAll('.nav-link[data-route], .mobile-nav-link[data-route], .footer-link-list a[data-route]').forEach((link) => {
      const isMatch = link.getAttribute('data-route') === routeKey;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (el.mobileNavDrawer && !el.mobileNavDrawer.hidden) {
      el.mobileNavDrawer.hidden = true;
      el.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }

    if (options.scrollTop !== false) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if (el.backToTopBtn) {
      const shouldShow = window.scrollY > 140;
      el.backToTopBtn.hidden = !shouldShow;
      el.backToTopBtn.classList.toggle('is-visible', shouldShow);
    }

    refreshIcons();
  }

  function initRouter() {
    const handleHashChange = (isInitial = false) => {
      const routeKey = resolveRouteFromHash(window.location.hash);
      const canonicalHash = `#/${routeKey}`;
      if (window.location.hash && window.location.hash !== canonicalHash) {
        try {
          history.replaceState(null, '', canonicalHash);
        } catch (err) {
          // Ignore replaceState failures in restricted contexts
        }
      }
      applyRoute(routeKey, { scrollTop: !isInitial });
    };

    window.addEventListener('hashchange', () => handleHashChange(false));

    // If user clicks a link pointing to the already-active route from footer, scroll cleanly to top
    document.querySelectorAll('a[href^="#/"]').forEach((anchor) => {
      anchor.addEventListener('click', () => {
        const targetRoute = resolveRouteFromHash(anchor.getAttribute('href'));
        const currentRoute = resolveRouteFromHash(window.location.hash);
        if (targetRoute === currentRoute) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    handleHashChange(true);
  }

  /* ------------------------------------------------------------------------
     Official About Developer Floating Widget, Modal & Back to Top
     ------------------------------------------------------------------------ */
  let closeDevProfileModal = function () {};

  function initDeveloperWidget() {
    if (!el.devFloatingWidget || !el.devFabBtn || !el.devProfileModal) return;

    let isExpanded = false;
    let isHovered = false;
    let inactivityTimer = null;
    let devModalTrigger = null;

    function setExpanded(nextExpanded) {
      isExpanded = Boolean(nextExpanded);
      el.devFloatingWidget.classList.toggle('is-expanded', isExpanded);
      el.devAttributionBar.hidden = !isExpanded;
      el.devFabBtn.setAttribute('aria-expanded', String(isExpanded));
      if (isExpanded) {
        clearTimeout(inactivityTimer);
        el.devFloatingWidget.classList.add('is-visible');
      } else {
        scheduleAutoHide();
      }
    }

    function updateBackToTopVisibility() {
      if (!el.backToTopBtn) return;
      const shouldShow = window.scrollY > 140;
      el.backToTopBtn.hidden = !shouldShow;
      if (shouldShow) {
        el.backToTopBtn.classList.add('is-visible');
      } else {
        el.backToTopBtn.classList.remove('is-visible');
      }
    }

    function scheduleAutoHide() {
      clearTimeout(inactivityTimer);
      if (isExpanded || isHovered || !el.devProfileModal.hidden) return;
      inactivityTimer = setTimeout(() => {
        if (!isExpanded && !isHovered && el.devProfileModal.hidden) {
          el.devFloatingWidget.classList.remove('is-visible');
          if (el.backToTopBtn) {
            el.backToTopBtn.classList.remove('is-visible');
          }
        }
      }, 3200);
    }

    function wakeFloatingControls() {
      el.devFloatingWidget.classList.add('is-visible');
      updateBackToTopVisibility();
      scheduleAutoHide();
    }

    function openDevProfileModal() {
      devModalTrigger = document.activeElement;
      el.devProfileModal.hidden = false;
      document.body.classList.add('modal-open');
      clearTimeout(inactivityTimer);
      refreshIcons();
      if (el.closeDevProfileBtn) {
        el.closeDevProfileBtn.focus();
      }
    }

    closeDevProfileModal = function () {
      el.devProfileModal.hidden = true;
      document.body.classList.remove('modal-open');
      if (devModalTrigger && typeof devModalTrigger.focus === 'function') {
        devModalTrigger.focus();
        devModalTrigger = null;
      }
      scheduleAutoHide();
    };

    el.devFabBtn.addEventListener('click', () => {
      setExpanded(!isExpanded);
    });

    if (el.devCollapseBtn) {
      el.devCollapseBtn.addEventListener('click', () => {
        setExpanded(false);
        el.devFabBtn.focus();
      });
    }

    if (el.devOpenProfileBtn) {
      el.devOpenProfileBtn.addEventListener('click', () => {
        openDevProfileModal();
      });
    }

    document.querySelectorAll('[data-open-dev-profile]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        openDevProfileModal();
      });
    });

    document.querySelectorAll('.dev-logo-img, .dev-profile-logo-img').forEach((imgEl) => {
      imgEl.addEventListener('error', () => {
        imgEl.hidden = true;
        if (imgEl.nextElementSibling) {
          imgEl.nextElementSibling.hidden = false;
        }
      });
    });

    if (el.closeDevProfileBtn) {
      el.closeDevProfileBtn.addEventListener('click', closeDevProfileModal);
    }

    el.devProfileModal.addEventListener('click', (e) => {
      if (e.target === el.devProfileModal) {
        closeDevProfileModal();
      }
    });

    if (el.devCopyDiscordBtn) {
      el.devCopyDiscordBtn.addEventListener('click', async () => {
        const handle = '@officialhazim42';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(handle);
          }
          showToast(`Discord username ${handle} copied!`, 'success');
        } catch (err) {
          showToast(`Discord username: ${handle}`, 'info');
        }
      });
    }

    if (el.backToTopBtn) {
      el.backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      el.backToTopBtn.addEventListener('mouseenter', () => {
        isHovered = true;
        clearTimeout(inactivityTimer);
      });
      el.backToTopBtn.addEventListener('mouseleave', () => {
        isHovered = false;
        scheduleAutoHide();
      });
    }

    el.devFloatingWidget.addEventListener('mouseenter', () => {
      isHovered = true;
      clearTimeout(inactivityTimer);
    });
    el.devFloatingWidget.addEventListener('mouseleave', () => {
      isHovered = false;
      scheduleAutoHide();
    });

    document.addEventListener('click', (e) => {
      if (isExpanded && !el.devFloatingWidget.contains(e.target)) {
        setExpanded(false);
      }
    });

    window.addEventListener('scroll', wakeFloatingControls, { passive: true });
    window.addEventListener('mousemove', wakeFloatingControls, { passive: true });
    window.addEventListener('touchstart', wakeFloatingControls, { passive: true });
    window.addEventListener('keydown', wakeFloatingControls, { passive: true });

    wakeFloatingControls();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
