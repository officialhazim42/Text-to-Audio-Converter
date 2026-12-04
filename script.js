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
    a11y: 'voicecraft_a11y_v1',
  };

  const TTS_PRESETS = {
    natural: { label: 'Natural Reading', rate: 1.0, pitch: 1.0 },
    narration: { label: 'Professional Narration', rate: 0.95, pitch: 0.95 },
    educational: { label: 'Educational Reading', rate: 0.9, pitch: 1.02 },
    storytelling: { label: 'Storytelling', rate: 0.92, pitch: 1.05 },
    fast: { label: 'Fast Reading', rate: 1.35, pitch: 1.0 },
    slow: { label: 'Slow Reading', rate: 0.75, pitch: 0.98 },
    presentation: { label: 'Presentation', rate: 1.05, pitch: 1.04 },
    accessibility: { label: 'Accessibility Reading', rate: 0.8, pitch: 1.0 },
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
    { id: 'en/en-us', label: 'English (US)', langPrefixes: ['en-us', 'en'], sizeBytes: 114974, license: 'GPL-3.0' },
    { id: 'en/en-rp', label: 'English (UK)', langPrefixes: ['en-gb'], sizeBytes: 114838, license: 'GPL-3.0' },
    { id: 'en/en', label: 'English (Standard)', langPrefixes: ['en-in', 'en-au', 'en-ca', 'en'], sizeBytes: 114763, license: 'GPL-3.0' },
    { id: 'en/en-sc', label: 'English (Scottish)', langPrefixes: ['en-gb'], sizeBytes: 114926, license: 'GPL-3.0' },
    { id: 'en/en-n', label: 'English (Northern)', langPrefixes: ['en-gb'], sizeBytes: 114869, license: 'GPL-3.0' },
    { id: 'fr', label: 'French', langPrefixes: ['fr'], sizeBytes: 28300, license: 'GPL-3.0' },
    { id: 'de', label: 'German', langPrefixes: ['de'], sizeBytes: 28000, license: 'GPL-3.0' },
    { id: 'es', label: 'Spanish (Spain)', langPrefixes: ['es-es', 'es'], sizeBytes: 8156, license: 'GPL-3.0' },
    { id: 'es-la', label: 'Spanish (Latin America)', langPrefixes: ['es-419', 'es-mx', 'es-ar'], sizeBytes: 8303, license: 'GPL-3.0' },
    { id: 'it', label: 'Italian', langPrefixes: ['it'], sizeBytes: 57996, license: 'GPL-3.0' },
    { id: 'pt', label: 'Portuguese (Brazil)', langPrefixes: ['pt-br', 'pt'], sizeBytes: 19856, license: 'GPL-3.0' },
    { id: 'pt-pt', label: 'Portuguese (Portugal)', langPrefixes: ['pt-pt'], sizeBytes: 19883, license: 'GPL-3.0' },
    { id: 'zh', label: 'Chinese (Mandarin)', langPrefixes: ['zh-cn', 'zh-hans', 'zh'], sizeBytes: 56632, license: 'GPL-3.0' },
    { id: 'zh-yue', label: 'Chinese (Cantonese)', langPrefixes: ['zh-hk', 'zh-yue'], sizeBytes: 56000, license: 'GPL-3.0' },
    { id: 'tr', label: 'Turkish', langPrefixes: ['tr'], sizeBytes: 8060, license: 'GPL-3.0' },
    { id: 'nl', label: 'Dutch', langPrefixes: ['nl'], sizeBytes: 24556, license: 'GPL-3.0' },
    { id: 'pl', label: 'Polish', langPrefixes: ['pl'], sizeBytes: 52712, license: 'GPL-3.0' },
    { id: 'cs', label: 'Czech', langPrefixes: ['cs'], sizeBytes: 18000, license: 'GPL-3.0' },
    { id: 'fi', label: 'Finnish', langPrefixes: ['fi'], sizeBytes: 14000, license: 'GPL-3.0' },
    { id: 'hu', label: 'Hungarian', langPrefixes: ['hu'], sizeBytes: 16000, license: 'GPL-3.0' },
    { id: 'ro', label: 'Romanian', langPrefixes: ['ro'], sizeBytes: 15000, license: 'GPL-3.0' },
    { id: 'sk', label: 'Slovak', langPrefixes: ['sk'], sizeBytes: 15000, license: 'GPL-3.0' },
    { id: 'sv', label: 'Swedish', langPrefixes: ['sv'], sizeBytes: 12532, license: 'GPL-3.0' },
    { id: 'el', label: 'Greek', langPrefixes: ['el'], sizeBytes: 18000, license: 'GPL-3.0' },
    { id: 'ca', label: 'Catalan', langPrefixes: ['ca'], sizeBytes: 12000, license: 'GPL-3.0' },
    { id: 'lv', label: 'Latvian', langPrefixes: ['lv'], sizeBytes: 14000, license: 'GPL-3.0' },
    { id: 'la', label: 'Latin', langPrefixes: ['la'], sizeBytes: 12000, license: 'GPL-3.0' },
    { id: 'eo', label: 'Esperanto', langPrefixes: ['eo'], sizeBytes: 12000, license: 'GPL-3.0' },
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
    docSearchQuery: '',
    docSortBy: 'recent',
    focusMode: false,
    waPendingText: null,
    compareVoices: [],
    audioLibrary: [],
    activeSidebarTab: 'history',

    findState: {
      open: false,
      replaceOpen: false,
      matchCase: false,
      matches: [],
      activeIndex: -1,
    },

    voiceTab: 'all',
    voiceSearch: '',
    voiceLangFilter: 'all',
    voiceGenderFilter: 'all',
    voiceSourceFilter: 'all',
    cachedOfflinePacks: new Set(),

    readingMode: false,
    readingGrouping: 'sentence',

    undoStack: [''],
    redoStack: [],
    undoTimer: null,

    playback: {
      status: 'idle', // idle | playing | paused | completed | stopped | error
      sessionId: 0,
      chunks: [],
      currentIndex: -1,
      activeCharIndex: -1,
      currentUtterance: null,
      startTimeMs: 0,
      accumulatedMs: 0,
      timerHandle: null,
      mode: 'editor', // editor | batch
      batchItemId: null,
    },

    batchItems: [],
    editingBatchId: null,
    batchRunning: false,
    batchAbort: false,

    exportState: {
      busy: false,
      cancelled: false,
      meSpeak: null,
      configLoaded: false,
      loadedVoices: new Set(),
      lastObjectUrl: null,
      previewObjectUrl: null,
      previewAudio: null,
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
      'pwaInstallBtn', 'themeMenuWrap', 'themeToggleBtn', 'themeToggleLabel', 'themeDropdownMenu', 'mobileMenuBtn', 'mobileNavDrawer',
      'a11yToggleBtn',
      'heroStartBtn', 'heroSampleBtn', 'heroWaveform',
      'kpiVoiceCount', 'kpiSpeechStatus', 'kpiExportSupport', 'kpiStorageStatus',
      'globalAlertBanner', 'globalAlertTitle', 'globalAlertMessage',
      'workbenchGrid', 'focusModeBtn', 'readingModeToggleBtn', 'addToBatchFromEditorBtn',
      'docSelect', 'docSaveStatus', 'newDocBtn', 'duplicateDocBtn', 'renameDocBtn', 'saveDocBtn', 'deleteDocBtn',
      'docSearchInput', 'docSortSelect',
      'docRenameBar', 'docTitleInput', 'confirmRenameDocBtn', 'cancelRenameDocBtn',
      'editorDropZone', 'dropOverlay', 'sampleTextSelect', 'txtFileInput',
      'undoBtn', 'redoBtn', 'selectAllBtn', 'pasteBtn', 'copyBtn',
      'toggleFindBtn', 'toggleReplaceBtn', 'clearTextBtn', 'ttsTextInput',
      'toggleWritingAssistantBtn', 'writingAssistantBar', 'waPrepareSpeechBtn', 'waInsertPauseBtn',
      'waPronunciationBtn', 'waPreviewChunksBtn', 'waPreviewBox', 'waPreviewTitle', 'waPreviewText',
      'waApplyPreviewBtn', 'waDismissPreviewBtn',
      'findReplaceBar', 'findInput', 'findMatchCaseBtn', 'findMatchCount',
      'findPrevBtn', 'findNextBtn', 'closeFindBarBtn',
      'replaceInputRow', 'replaceInput', 'replaceOneBtn', 'replaceAllBtn',
      'charLimitFill', 'charLimitText', 'editorValidationMsg',
      'statChars', 'statCharsNoSpaces', 'statWords', 'statSentences', 'statParagraphs', 'statReadTime', 'statDuration',
      'caseConvertSelect', 'playBtnLabel', 'editorPreviewBtn', 'editorSaveBtn', 'editorClearQuickBtn',
      'readingPanel', 'sectionSizeSelect', 'readingFontSizeSelect', 'readingLineSpaceSelect',
      'readingDarkToggleBtn', 'readingPlayBtn', 'readingPauseBtn', 'readingStopBtn',
      'closeReadingModeBtn', 'readingContent',
      'playerStatusIndicator', 'playerStatusText', 'playerVoiceMeta', 'playerVisualizer',
      'liveTranscriptBox', 'transcriptPlaceholder', 'transcriptActive',
      'playerProgressTrack', 'playerProgressFill', 'progressChunkLabel', 'progressTimeLabel',
      'playerPlayBtn', 'playerPlayLabel', 'playerEmptyHint', 'playBtn', 'pauseResumeBtn', 'pauseResumeLabel', 'stopBtn', 'replayBtn',
      'muteToggleBtn', 'playerVolumeRange', 'playerVolumeValue',
      'resetSettingsBtn', 'ttsPresetSelect', 'quickLangSelect', 'quickVoiceSelect', 'previewVoiceBtn', 'selectedVoiceHint',
      'speedRange', 'speedValue', 'pitchRange', 'pitchValue', 'volumeRange', 'volumeValue',
      'savePresetBtn',
      'exportFormatSelect', 'exportVariantSelect', 'exportVoiceSelect', 'exportCompatHint',
      'previewExportVoiceBtn', 'generateAudioBtn', 'exportProgressWrap', 'exportProgressText', 'cancelExportBtn', 'exportProgressFill',
      'exportResultCard', 'exportResultFilename', 'exportResultDetails', 'exportPreviewAudio',
      'exportDownloadLink', 'exportDownloadLabel',
      'tabHistoryBtn', 'tabPresetsBtn', 'tabAudioLibraryBtn', 'clearHistoryBtn',
      'historyTabPanel', 'historyList', 'historyEmptyState',
      'presetsTabPanel', 'presetsList', 'presetsEmptyState',
      'audioLibraryTabPanel', 'audioLibraryList', 'audioLibraryEmptyState',
      'refreshVoicesBtn', 'voiceSearchInput', 'libraryLangSelect', 'libraryGenderSelect', 'librarySourceSelect',
      'voiceFilterSummary', 'voiceComparePanel', 'voiceCompareSampleInput', 'voiceCompareGrid', 'clearVoiceCompareBtn',
      'voiceLibraryGrid', 'voiceLibraryEmpty',
      'offlineVoicePacksGrid', 'offlineStorageSummary', 'clearOfflinePacksBtn',
      'voiceEmptyTitle', 'voiceEmptyDesc', 'resetVoiceFiltersBtn',
      'batchTxtImport', 'clearBatchBtn', 'batchAddForm', 'batchTitleInput', 'batchTextInput',
      'batchVoiceSelect', 'batchSubmitBtn', 'batchSubmitLabel', 'batchCancelEditBtn', 'batchQueueStatus', 'batchPlayAllBtn', 'batchStopBtn', 'batchExportAllBtn',
      'batchTableBody', 'batchEmptyState',
      'shareModal', 'closeShareModalBtn', 'shareUrlInput', 'shareCopyLinkBtn', 'shareCopyLabel',
      'shareNativeBtn', 'shareWhatsAppLink', 'shareTelegramLink', 'shareFacebookLink', 'shareXLink',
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

  function announceStatus(message) {
    if (!message) return;
    const region = document.getElementById('a11yLiveRegion');
    if (!region) return;
    region.textContent = '';
    setTimeout(() => {
      region.textContent = message;
    }, 30);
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
    document.querySelectorAll('[data-theme-option]').forEach((btn) => {
      const isSelected = btn.getAttribute('data-theme-option') === themeMode;
      btn.setAttribute('aria-checked', String(isSelected));
    });
    try {
      localStorage.setItem(STORAGE_KEYS.theme, themeMode);
    } catch (err) {
      // Ignore storage errors
    }
  }

  /* ------------------------------------------------------------------------
     Text Analysis, Undo/Redo, Cleanup & Reading Mode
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
    const readWpm = 200;
    const speakBaseWpm = 155;
    const readSeconds = words > 0 ? Math.max(1, Math.round((words / readWpm) * 60)) : 0;
    const estSeconds = words > 0 ? Math.max(1, Math.round((words / (speakBaseWpm * state.settings.rate)) * 60)) : 0;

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

    if (state.findState.open) {
      updateFindMatches({ scrollToActive: false });
    }

    if (state.readingMode) {
      renderReadingMode();
    }

    const hasText = Boolean(text.trim());
    if (!hasText && (state.playback.status === 'playing' || state.playback.status === 'paused')) {
      stopSpeechPlayback({ silent: true, nextStatus: 'idle' });
    } else if (state.playback.status !== 'playing' && state.playback.status !== 'paused') {
      const nextStatus = !hasText ? 'idle' : state.playback.status;
      const nextLabel = !hasText ? 'Ready' : (el.playerStatusText ? el.playerStatusText.textContent : 'Ready');
      setPlayerStatus(nextStatus, nextLabel);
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

  function setEditorText(newText, { recordUndo = true, keepDirty = true } = {}) {
    el.ttsTextInput.value = newText;
    if (recordUndo) {
      pushUndoSnapshot(newText);
    }
    updateEditorStats();
    if (keepDirty) {
      syncDirtyStateFromEditor();
    }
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
     Document Workspace Organization & Local Persistence
     ------------------------------------------------------------------------ */
  function getActiveDocument() {
    return state.documents.find((d) => d.id === state.activeDocId) || null;
  }

  function setDocSaveStatus(dirty) {
    state.docDirty = Boolean(dirty);
    if (!el.docSaveStatus) return;
    el.docSaveStatus.textContent = state.docDirty ? 'Unsaved changes' : 'Saved locally';
    el.docSaveStatus.classList.toggle('is-unsaved', state.docDirty);
  }

  function syncDirtyStateFromEditor() {
    const active = getActiveDocument();
    if (!active) return;
    setDocSaveStatus(el.ttsTextInput.value !== active.content);
  }

  function renderDocumentSelect() {
    if (!el.docSelect) return;
    el.docSelect.innerHTML = '';
    const q = (state.docSearchQuery || '').trim().toLowerCase();
    let docs = [...state.documents];
    if (q) {
      docs = docs.filter(
        (d) =>
          d.id === state.activeDocId ||
          (d.title || '').toLowerCase().includes(q) ||
          (d.content || '').toLowerCase().includes(q)
      );
    }
    if (state.docSortBy === 'title') {
      docs.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else {
      docs.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    }

    docs.forEach((doc) => {
      const opt = document.createElement('option');
      opt.value = doc.id;
      opt.textContent = doc.title || 'Untitled Script';
      el.docSelect.appendChild(opt);
    });
    if (state.activeDocId) {
      el.docSelect.value = state.activeDocId;
    }
  }

  function duplicateActiveDocument() {
    const active = getActiveDocument();
    if (!active) return;
    if (state.docDirty && el.ttsTextInput.value.trim()) {
      saveActiveDocument({ silent: true });
    }
    const baseTitle = `${active.title || 'Untitled Script'} (Copy)`;
    let candidate = baseTitle;
    let idx = 2;
    while (state.documents.some((d) => d.title === candidate)) {
      candidate = `${active.title || 'Untitled Script'} (Copy ${idx++})`;
    }
    const copy = {
      id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: candidate,
      content: el.ttsTextInput.value,
      updatedAt: Date.now(),
    };
    state.documents.unshift(copy);
    if (state.documents.length > 30) {
      state.documents = state.documents.slice(0, 30);
    }
    loadDocumentIntoEditor(copy);
    showToast(`Duplicated as "${copy.title}".`, 'success');
  }

  function persistDocuments() {
    safeWriteJSON(STORAGE_KEYS.documents, state.documents);
    try {
      localStorage.setItem(STORAGE_KEYS.activeDocId, state.activeDocId);
    } catch (err) {
      // Ignore storage error
    }
  }

  function loadDocumentIntoEditor(doc) {
    if (!doc) return;
    state.activeDocId = doc.id;
    state.undoStack = [doc.content || ''];
    state.redoStack = [];
    updateUndoRedoButtons();
    setEditorText(doc.content || '', { recordUndo: false, keepDirty: false });
    setDocSaveStatus(false);
    renderDocumentSelect();
    persistDocuments();
  }

  function initDocumentsWorkspace() {
    const storedDocs = safeReadJSON(STORAGE_KEYS.documents, []);
    if (Array.isArray(storedDocs) && storedDocs.length > 0) {
      state.documents = storedDocs.filter((d) => d && typeof d.id === 'string');
    }

    if (state.documents.length === 0) {
      state.documents = [
        {
          id: `doc_${Date.now()}`,
          title: 'Untitled Script',
          content: '',
          updatedAt: Date.now(),
        },
      ];
    }

    let savedActiveId = '';
    try {
      savedActiveId = localStorage.getItem(STORAGE_KEYS.activeDocId) || '';
    } catch (err) {
      savedActiveId = '';
    }

    const active =
      state.documents.find((d) => d.id === savedActiveId) || state.documents[0];
    loadDocumentIntoEditor(active);
  }

  function saveActiveDocument({ silent = false } = {}) {
    const active = getActiveDocument();
    if (!active) return;
    active.content = el.ttsTextInput.value;
    active.updatedAt = Date.now();
    persistDocuments();
    setDocSaveStatus(false);
    if (!silent) {
      showToast(`Saved "${active.title}" locally.`, 'success');
    }
  }

  function createNewDocument() {
    if (state.docDirty && el.ttsTextInput.value.trim()) {
      saveActiveDocument({ silent: true });
    }
    let idx = state.documents.length + 1;
    let candidate = `Untitled Script ${idx}`;
    while (state.documents.some((d) => d.title === candidate)) {
      idx++;
      candidate = `Untitled Script ${idx}`;
    }
    const doc = {
      id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: candidate,
      content: '',
      updatedAt: Date.now(),
    };
    state.documents.unshift(doc);
    if (state.documents.length > 30) {
      state.documents = state.documents.slice(0, 30);
    }
    loadDocumentIntoEditor(doc);
    el.sampleTextSelect.value = '';
    el.ttsTextInput.focus();
    showToast(`Created "${doc.title}".`, 'info');
  }

  function openRenameDocumentBar() {
    const active = getActiveDocument();
    if (!active || !el.docRenameBar) return;
    el.docTitleInput.value = active.title || '';
    el.docRenameBar.hidden = false;
    el.docTitleInput.focus();
    el.docTitleInput.select();
  }

  function closeRenameDocumentBar() {
    if (!el.docRenameBar) return;
    el.docRenameBar.hidden = true;
  }

  function commitRenameDocument() {
    const active = getActiveDocument();
    if (!active) return;
    const nextTitle = el.docTitleInput.value.trim();
    if (!nextTitle) {
      showToast('Enter a script title before applying.', 'warning');
      return;
    }
    active.title = nextTitle;
    active.updatedAt = Date.now();
    persistDocuments();
    renderDocumentSelect();
    closeRenameDocumentBar();
    showToast(`Renamed script to "${nextTitle}".`, 'success');
  }

  function deleteActiveDocument() {
    const active = getActiveDocument();
    if (!active) return;
    openConfirmModal({
      title: state.documents.length <= 1 ? 'Reset Current Script?' : 'Delete Saved Script?',
      message:
        state.documents.length <= 1
          ? `Reset "${active.title}" to a blank script?`
          : `Permanently remove "${active.title}" from your local browser scripts?`,
      confirmLabel: state.documents.length <= 1 ? 'Reset' : 'Delete',
      onConfirm: () => {
        const wasActiveEngine =
      window.speechSynthesis.speaking ||
      window.speechSynthesis.pending ||
      window.speechSynthesis.paused;

    stopSpeechPlayback({ silent: true });
        if (state.documents.length <= 1) {
          active.title = 'Untitled Script';
          active.content = '';
          active.updatedAt = Date.now();
          loadDocumentIntoEditor(active);
          showToast('Script reset.', 'info');
          return;
        }
        const idx = state.documents.findIndex((d) => d.id === active.id);
        state.documents.splice(idx, 1);
        const nextDoc = state.documents[Math.max(0, idx - 1)] || state.documents[0];
        loadDocumentIntoEditor(nextDoc);
        showToast('Saved script deleted.', 'info');
      },
    });
  }

  /* ------------------------------------------------------------------------
     Inline Find & Replace
     ------------------------------------------------------------------------ */
  function openFindReplaceBar(withReplace = false) {
    if (!el.findReplaceBar) return;
    state.findState.open = true;
    state.findState.replaceOpen = Boolean(withReplace);
    el.findReplaceBar.hidden = false;
    if (el.replaceInputRow) {
      el.replaceInputRow.hidden = !state.findState.replaceOpen;
    }
    if (el.toggleFindBtn) {
      el.toggleFindBtn.setAttribute('aria-expanded', 'true');
      el.toggleFindBtn.classList.toggle('btn-active-state', !state.findState.replaceOpen);
    }
    if (el.toggleReplaceBtn) {
      el.toggleReplaceBtn.setAttribute('aria-expanded', String(state.findState.replaceOpen));
      el.toggleReplaceBtn.classList.toggle('btn-active-state', state.findState.replaceOpen);
    }

    const selectedText = el.ttsTextInput.value.slice(
      el.ttsTextInput.selectionStart || 0,
      el.ttsTextInput.selectionEnd || 0
    );
    if (selectedText && !selectedText.includes('\n') && selectedText.length <= 80 && !el.findInput.value) {
      el.findInput.value = selectedText;
    }

    updateFindMatches({ scrollToActive: false });
    el.findInput.focus();
    el.findInput.select();
  }

  function closeFindReplaceBar() {
    if (!el.findReplaceBar) return;
    state.findState.open = false;
    state.findState.replaceOpen = false;
    state.findState.matches = [];
    state.findState.activeIndex = -1;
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

  function updateFindMatches({ scrollToActive = false } = {}) {
    if (!el.findInput || !el.findMatchCount) return;
    const query = el.findInput.value;
    const text = el.ttsTextInput.value;
    const matches = [];

    if (query) {
      const hay = state.findState.matchCase ? text : text.toLowerCase();
      const needle = state.findState.matchCase ? query : query.toLowerCase();
      let from = 0;
      while (from <= hay.length) {
        const pos = hay.indexOf(needle, from);
        if (pos === -1) break;
        matches.push({ start: pos, end: pos + query.length });
        from = pos + Math.max(1, needle.length);
      }
    }

    state.findState.matches = matches;
    if (matches.length === 0) {
      state.findState.activeIndex = -1;
      el.findMatchCount.textContent = '0 of 0';
      return;
    }

    if (state.findState.activeIndex < 0 || state.findState.activeIndex >= matches.length) {
      state.findState.activeIndex = 0;
    }
    el.findMatchCount.textContent = `${state.findState.activeIndex + 1} of ${matches.length}`;

    if (scrollToActive) {
      selectMatchInTextarea(matches[state.findState.activeIndex]);
    }
  }

  function selectMatchInTextarea(match) {
    if (!match || !el.ttsTextInput) return;
    el.ttsTextInput.focus();
    el.ttsTextInput.setSelectionRange(match.start, match.end);
  }

  function jumpFindMatch(step) {
    if (state.findState.matches.length === 0) {
      updateFindMatches({ scrollToActive: true });
      return;
    }
    const len = state.findState.matches.length;
    state.findState.activeIndex = (state.findState.activeIndex + step + len) % len;
    el.findMatchCount.textContent = `${state.findState.activeIndex + 1} of ${len}`;
    selectMatchInTextarea(state.findState.matches[state.findState.activeIndex]);
  }

  function replaceCurrentMatch() {
    if (state.findState.matches.length === 0) {
      showToast('No matching text found to replace.', 'warning');
      return;
    }
    const activeMatch = state.findState.matches[state.findState.activeIndex] || state.findState.matches[0];
    const replacement = el.replaceInput ? el.replaceInput.value : '';
    const current = el.ttsTextInput.value;
    const nextText =
      current.slice(0, activeMatch.start) + replacement + current.slice(activeMatch.end);
    setEditorText(nextText, { recordUndo: true });
    updateFindMatches({ scrollToActive: true });
  }

  function replaceAllMatches() {
    const query = el.findInput ? el.findInput.value : '';
    if (!query) {
      showToast('Enter text to find before replacing.', 'warning');
      return;
    }
    const matches = state.findState.matches;
    if (matches.length === 0) {
      showToast('No matches found.', 'info');
      return;
    }
    const replacement = el.replaceInput ? el.replaceInput.value : '';
    const raw = el.ttsTextInput.value;
    let out = '';
    let cursor = 0;
    matches.forEach((m) => {
      out += raw.slice(cursor, m.start) + replacement;
      cursor = m.end;
    });
    out += raw.slice(cursor);

    setEditorText(out, { recordUndo: true });
    updateFindMatches({ scrollToActive: false });
    showToast(`Replaced ${matches.length} ${matches.length === 1 ? 'occurrence' : 'occurrences'}.`, 'success');
  }

  /* ------------------------------------------------------------------------
     Focus Mode
     ------------------------------------------------------------------------ */
  function toggleFocusMode(forceState) {
    if (!el.workbenchGrid || !el.focusModeBtn) return;
    state.focusMode = typeof forceState === 'boolean' ? forceState : !state.focusMode;
    el.workbenchGrid.classList.toggle('is-focus-mode', state.focusMode);
    el.focusModeBtn.setAttribute('aria-pressed', String(state.focusMode));
    el.focusModeBtn.classList.toggle('btn-active-state', state.focusMode);
    showToast(state.focusMode ? 'Focus Mode enabled.' : 'Focus Mode disabled.', 'info');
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
        state.playback.status === 'playing' &&
        state.playback.mode === 'editor' &&
        activeChunkText &&
        (state.readingGrouping === 'paragraph'
          ? sectionText === activeChunkText || sectionText.includes(activeChunkText)
          : idx === state.playback.currentIndex && sectionText === activeChunkText)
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
    // Only use explicit verified metadata; never guess gender from personal names.
    const explicit = typeof voice.gender === 'string' ? voice.gender.trim().toLowerCase() : '';
    if (explicit === 'female' || explicit === 'male' || explicit === 'neutral') {
      return explicit;
    }
    const meta = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
    if (/\bfemale\b|\(female\)/i.test(meta)) return 'female';
    if (/\bmale\b|\(male\)/i.test(meta)) return 'male';
    if (/\bneutral\b|\(neutral\)/i.test(meta)) return 'neutral';
    return 'unknown';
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
    announceStatus(`${state.voices.length} browser speech ${state.voices.length === 1 ? 'voice' : 'voices'} loaded.`);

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

    if (state.voiceSourceFilter === 'offline') {
      list = list.filter((v) => v.localService);
    } else if (state.voiceSourceFilter === 'browser') {
      list = list.filter((v) => !v.localService);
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
      if (voice.isDefault || voice.localService) {
        const badge = document.createElement('span');
        badge.className = 'voice-badge-recommended';
        badge.textContent = voice.isDefault ? 'Default' : 'Local';
        title.appendChild(badge);
      }

      const meta = document.createElement('p');
      meta.className = 'voice-card-meta';
      meta.textContent = `${voice.langDisplay} (${voice.lang || 'n/a'})`;

      const badgesRow = document.createElement('div');
      badgesRow.className = 'voice-badges-row';

      const genderMap = {
        male: { label: 'Male', icon: 'user' },
        female: { label: 'Female', icon: 'user-check' },
        neutral: { label: 'Neutral', icon: 'users' },
        unknown: { label: 'Unknown', icon: 'help-circle' },
      };
      const gInfo = genderMap[voice.gender] || genderMap.unknown;
      const genderBadge = document.createElement('span');
      genderBadge.className = 'voice-badge';
      genderBadge.innerHTML = `<i data-lucide="${gInfo.icon}" aria-hidden="true"></i><span>${gInfo.label}</span>`;

      const sourceBadge = document.createElement('span');
      sourceBadge.className = `voice-badge${voice.localService ? ' voice-badge-offline' : ''}`;
      sourceBadge.innerHTML = voice.localService
        ? '<i data-lucide="hard-drive" aria-hidden="true"></i><span>Local / Offline</span>'
        : '<i data-lucide="globe" aria-hidden="true"></i><span>Browser Voice</span>';

      badgesRow.appendChild(genderBadge);
      badgesRow.appendChild(sourceBadge);

      info.appendChild(title);
      info.appendChild(meta);
      info.appendChild(badgesRow);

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

      const isCompared = state.compareVoices.includes(voice.voiceURI);
      const compareBtn = document.createElement('button');
      compareBtn.type = 'button';
      compareBtn.className = `btn btn-xs ${isCompared ? 'btn-active-state' : 'btn-ghost'}`;
      compareBtn.textContent = isCompared ? 'Comparing' : 'Compare';
      compareBtn.setAttribute('aria-pressed', String(isCompared));
      compareBtn.addEventListener('click', () => toggleCompareVoice(voice.voiceURI));

      actions.appendChild(selectBtn);
      actions.appendChild(previewBtn);
      actions.appendChild(compareBtn);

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
    renderVoiceComparison();
  }

  function toggleCompareVoice(voiceURI) {
    const idx = state.compareVoices.indexOf(voiceURI);
    if (idx !== -1) {
      state.compareVoices.splice(idx, 1);
    } else {
      if (state.compareVoices.length >= 2) {
        state.compareVoices.shift();
      }
      state.compareVoices.push(voiceURI);
    }
    renderVoiceLibrary();
    renderVoiceComparison();
  }

  function renderVoiceComparison() {
    if (!el.voiceComparePanel || !el.voiceCompareGrid) return;
    const items = state.compareVoices
      .map((uri) => state.voices.find((v) => v.voiceURI === uri))
      .filter(Boolean);

    if (items.length === 0) {
      el.voiceComparePanel.hidden = true;
      el.voiceCompareGrid.innerHTML = '';
      return;
    }

    el.voiceComparePanel.hidden = false;
    el.voiceCompareGrid.innerHTML = '';
    const slotLabels = ['Voice A', 'Voice B'];
    items.forEach((v, idx) => {
      const card = document.createElement('div');
      card.className = 'voice-compare-card';

      const slotTag = document.createElement('span');
      slotTag.className = 'voice-badge';
      slotTag.textContent = slotLabels[idx] || `Voice ${idx + 1}`;

      const name = document.createElement('strong');
      name.textContent = v.name;

      const meta = document.createElement('span');
      meta.className = 'field-hint';
      const gLabel = v.gender === 'unknown' ? 'Unknown' : v.gender.charAt(0).toUpperCase() + v.gender.slice(1);
      meta.textContent = `${v.langDisplay} (${v.lang || 'n/a'}) · ${gLabel} · ${v.localService ? 'Local / Offline' : 'Browser Voice'}`;

      const row = document.createElement('div');
      row.className = 'voice-card-actions';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'btn btn-outline btn-xs';
      prevBtn.innerHTML = `<i data-lucide="volume-2" aria-hidden="true"></i><span>Preview ${slotLabels[idx] || 'Voice'}</span>`;
      prevBtn.addEventListener('click', () => {
        const sample = el.voiceCompareSampleInput ? el.voiceCompareSampleInput.value.trim() : '';
        previewVoice(v, sample || undefined);
      });

      const useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn btn-primary btn-xs';
      useBtn.textContent = 'Use Voice';
      useBtn.addEventListener('click', () => selectVoice(v.voiceURI));

      row.appendChild(prevBtn);
      row.appendChild(useBtn);
      card.appendChild(slotTag);
      card.appendChild(name);
      card.appendChild(meta);
      card.appendChild(row);
      el.voiceCompareGrid.appendChild(card);
    });
    refreshIcons();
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

  function previewVoice(voiceObj, customText) {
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
      const utt = new SpeechSynthesisUtterance(customText || getPreviewSentenceForLang(voice.lang));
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

    const hasText = Boolean(el.ttsTextInput && el.ttsTextInput.value.trim());
    const isPlaying = status === 'playing';
    const isPaused = status === 'paused';
    const isCompleted = status === 'completed';
    const isStopped = status === 'stopped';
    const isActive = isPlaying || isPaused;

    if (el.playerPlayBtn) {
      el.playerPlayBtn.hidden = isActive || isCompleted;
      el.playerPlayBtn.disabled = !hasText;
      el.playerPlayBtn.title = hasText
        ? 'Start speech playback (Ctrl+Enter)'
        : 'Enter some text to start playback.';
    }
    if (el.playerPlayLabel) {
      el.playerPlayLabel.textContent = isStopped && hasText ? 'Play Again' : 'Play';
    }
    if (el.playerEmptyHint) {
      el.playerEmptyHint.hidden = hasText || isActive || isCompleted;
    }

    if (el.pauseResumeBtn) {
      el.pauseResumeBtn.hidden = !isActive;
      el.pauseResumeBtn.disabled = !isActive;
      el.pauseResumeBtn.title = isPaused ? 'Resume paused speech (Space)' : 'Pause playback (Space)';
      const iconEl = el.pauseResumeBtn.querySelector('svg, i');
      if (iconEl) {
        const nextIcon = isPaused ? 'play' : 'pause';
        if (iconEl.getAttribute('data-lucide') !== nextIcon) {
          const fresh = document.createElement('i');
          fresh.setAttribute('data-lucide', nextIcon);
          fresh.setAttribute('aria-hidden', 'true');
          iconEl.replaceWith(fresh);
          refreshIcons();
        }
      }
    }
    if (el.pauseResumeLabel) {
      el.pauseResumeLabel.textContent = isPaused ? 'Resume' : 'Pause';
    }

    if (el.stopBtn) {
      el.stopBtn.hidden = !isActive;
      el.stopBtn.disabled = !isActive;
    }

    if (el.replayBtn) {
      el.replayBtn.hidden = !isCompleted;
      el.replayBtn.disabled = !hasText;
    }

    el.playBtn.disabled = !hasText || isPlaying;
    el.playBtn.title = hasText
      ? 'Convert editor text to speech (Ctrl+Enter)'
      : 'Enter some text to start playback.';
    if (el.playBtnLabel) {
      el.playBtnLabel.textContent = isPlaying
        ? 'PLAYING...'
        : isPaused
          ? 'RESUME SPEECH'
          : isStopped && hasText
            ? 'PLAY AGAIN'
            : isCompleted && hasText
              ? 'REPLAY SPEECH'
              : 'CONVERT TO SPEECH';
    }

    if (el.readingPlayBtn) {
      el.readingPlayBtn.hidden = isActive;
      el.readingPlayBtn.disabled = !hasText;
    }
    if (el.readingPauseBtn) {
      el.readingPauseBtn.hidden = !isActive;
      el.readingPauseBtn.disabled = !isActive;
      el.readingPauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
    }
    if (el.readingStopBtn) {
      el.readingStopBtn.hidden = !isActive;
      el.readingStopBtn.disabled = !isActive;
    }

    el.playerVisualizer.classList.toggle('is-active', isPlaying);
    if (el.heroWaveform) {
      el.heroWaveform.classList.toggle('is-playing', isPlaying);
    }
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
      (state.playback.status === 'playing' ? Date.now() - state.playback.startTimeMs : 0);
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

    const wasActiveEngine =
      window.speechSynthesis.speaking ||
      window.speechSynthesis.pending ||
      window.speechSynthesis.paused;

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

    setPlayerStatus('playing', 'Playing');
    announceStatus('Speech playback started.');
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
          state.playback.currentUtterance = null;
          state.playback.accumulatedMs += Date.now() - state.playback.startTimeMs;
          setPlayerStatus('completed', 'Completed');
          announceStatus('Speech playback completed.');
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
            state.playback.currentUtterance = null;
            speakChunkAt(index + 1);
          };

          utt.onerror = (event) => {
            if (sessionId !== state.playback.sessionId) return;
            state.playback.currentUtterance = null;
            if (event.error === 'interrupted' || event.error === 'canceled') {
              resolve(false);
              return;
            }
            clearPlaybackTimer();
            setPlayerStatus('error', `Error (${event.error || 'playback failed'})`);
            showToast(`Speech synthesis error: ${event.error || 'unknown error'}`, 'error');
            resolve(false);
          };

          state.playback.currentUtterance = utt;
          window.speechSynthesis.speak(utt);
        } catch (err) {
          state.playback.currentUtterance = null;
          clearPlaybackTimer();
          setPlayerStatus('error', 'Playback Error');
          showToast('Unable to start speech synthesis.', 'error');
          resolve(false);
        }
      }

      if (wasActiveEngine) {
        setTimeout(() => {
          if (sessionId !== state.playback.sessionId) {
            resolve(false);
            return;
          }
          speakChunkAt(0);
        }, 35);
      } else {
        speakChunkAt(0);
      }
    });
  }

  function pauseOrResumePlayback() {
    if (!state.speechSupported) return;
    if (state.playback.status === 'playing') {
      try {
        window.speechSynthesis.pause();
        state.playback.accumulatedMs += Date.now() - state.playback.startTimeMs;
        clearPlaybackTimer();
        setPlayerStatus('paused', 'Paused');
        announceStatus('Speech playback paused.');
      } catch (err) {
        showToast('Pause is not supported by this voice engine.', 'warning');
      }
    } else if (state.playback.status === 'paused') {
      try {
        window.speechSynthesis.resume();
        startPlaybackTimer();
        setPlayerStatus('playing', 'Playing');
        announceStatus('Speech playback resumed.');
      } catch (err) {
        showToast('Could not resume playback.', 'warning');
      }
    }
  }

  function stopSpeechPlayback({ silent = false, nextStatus } = {}) {
    state.playback.sessionId++;
    state.playback.currentUtterance = null;
    clearPlaybackTimer();
    if (state.speechSupported) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.cancel();
      } catch (err) {
        // Ignore browser cancel quirk
      }
    }
    state.playback.chunks = [];
    state.playback.currentIndex = -1;
    state.playback.accumulatedMs = 0;
    renderActiveTranscript('');
    const targetStatus = nextStatus || (silent ? 'idle' : 'stopped');
    setPlayerStatus(targetStatus, targetStatus === 'stopped' ? 'Stopped' : 'Ready');
    if (!silent) announceStatus('Speech playback stopped.');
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

  function getSuggestedExportVoice(bcp47Lang) {
    if (!bcp47Lang) return null;
    const norm = bcp47Lang.toLowerCase().replace('_', '-');
    const base = norm.split('-')[0];
    return (
      MESPEAK_VOICES.find((v) => v.langPrefixes.includes(norm)) ||
      MESPEAK_VOICES.find((v) => v.langPrefixes.includes(base)) ||
      null
    );
  }

  function syncSuggestedExportVoice(bcp47Lang) {
    if (!bcp47Lang) {
      el.exportCompatHint.textContent = '';
      return;
    }
    const match = getSuggestedExportVoice(bcp47Lang);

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

  const OFFLINE_MODEL_DB = 'voicecraftx_offline_models_db';
  const OFFLINE_MODEL_STORE = 'models';

  function openOfflineModelDB() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(OFFLINE_MODEL_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(OFFLINE_MODEL_STORE)) {
          db.createObjectStore(OFFLINE_MODEL_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Failed to open offline model DB'));
    });
  }

  async function getCachedModelJson(id) {
    try {
      const db = await openOfflineModelDB();
      const tx = db.transaction(OFFLINE_MODEL_STORE, 'readonly');
      const rec = await new Promise((res, rej) => {
        const r = tx.objectStore(OFFLINE_MODEL_STORE).get(id);
        r.onsuccess = () => res(r.result || null);
        r.onerror = () => rej(r.error);
      });
      db.close();
      return rec ? rec.data : null;
    } catch (err) {
      return null;
    }
  }

  async function putCachedModelJson(id, data) {
    try {
      const db = await openOfflineModelDB();
      const tx = db.transaction(OFFLINE_MODEL_STORE, 'write' === 'readwrite' ? 'readwrite' : 'readwrite');
      tx.objectStore(OFFLINE_MODEL_STORE).put({ id, data, savedAt: Date.now() });
      await new Promise((res, rej) => {
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
      db.close();
      if (id !== '__config__') {
        state.cachedOfflinePacks.add(id);
        renderOfflineVoicePacks();
      }
    } catch (err) {
      // Degrade gracefully if storage is restricted
    }
  }

  async function loadCachedOfflinePackList() {
    try {
      const db = await openOfflineModelDB();
      const tx = db.transaction(OFFLINE_MODEL_STORE, 'readonly');
      const keys = await new Promise((res, rej) => {
        const r = tx.objectStore(OFFLINE_MODEL_STORE).getAllKeys();
        r.onsuccess = () => res(r.result || []);
        r.onerror = () => rej(r.error);
      });
      db.close();
      state.cachedOfflinePacks = new Set(keys.filter((k) => k !== '__config__'));
    } catch (err) {
      state.cachedOfflinePacks = new Set();
    }
    renderOfflineVoicePacks();
  }

  async function deleteOfflinePack(voiceId) {
    try {
      const db = await openOfflineModelDB();
      const tx = db.transaction(OFFLINE_MODEL_STORE, 'readwrite');
      tx.objectStore(OFFLINE_MODEL_STORE).delete(voiceId);
      await new Promise((res, rej) => {
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
      db.close();
      state.cachedOfflinePacks.delete(voiceId);
      renderOfflineVoicePacks();
      showToast('Removed offline voice pack from local storage.', 'info');
    } catch (err) {
      showToast('Could not remove offline voice pack.', 'error');
    }
  }

  async function clearAllOfflinePacks() {
    try {
      const db = await openOfflineModelDB();
      const tx = db.transaction(OFFLINE_MODEL_STORE, 'readwrite');
      tx.objectStore(OFFLINE_MODEL_STORE).clear();
      await new Promise((res, rej) => {
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
      db.close();
      state.cachedOfflinePacks.clear();
      renderOfflineVoicePacks();
      showToast('Cleared all cached offline voice packs.', 'info');
    } catch (err) {
      showToast('Could not clear offline voice packs.', 'error');
    }
  }

  function renderOfflineVoicePacks() {
    if (!el.offlineVoicePacksGrid) return;
    el.offlineVoicePacksGrid.innerHTML = '';

    if (el.offlineStorageSummary) {
      const count = state.cachedOfflinePacks.size;
      const totalBytes = MESPEAK_VOICES.filter((v) => state.cachedOfflinePacks.has(v.id))
        .reduce((sum, v) => sum + (v.sizeBytes || 0), 0);
      el.offlineStorageSummary.textContent = `${count} of ${MESPEAK_VOICES.length} cached (${formatBytes(totalBytes)})`;
    }

    const fragment = document.createDocumentFragment();
    MESPEAK_VOICES.forEach((pack) => {
      const isCached = state.cachedOfflinePacks.has(pack.id);
      const isSelectedForExport = el.exportVoiceSelect && el.exportVoiceSelect.value === pack.id;

      const card = document.createElement('article');
      card.className = `voice-card${isSelectedForExport ? ' is-selected' : ''}`;

      const head = document.createElement('div');
      head.className = 'voice-card-head';

      const info = document.createElement('div');
      const title = document.createElement('h4');
      title.className = 'voice-card-name';
      title.textContent = `${pack.label} (meSpeak)`;

      const meta = document.createElement('p');
      meta.className = 'voice-card-meta';
      meta.textContent = `Model: meSpeak · ${formatBytes(pack.sizeBytes)} · License: ${pack.license}`;

      const badges = document.createElement('div');
      badges.className = 'voice-badges-row';

      const statusBadge = document.createElement('span');
      statusBadge.className = `voice-badge${isCached ? ' voice-badge-offline' : ''}`;
      statusBadge.innerHTML = isCached
        ? '<i data-lucide="check-circle-2" aria-hidden="true"></i><span>Cached Offline</span>'
        : '<i data-lucide="cloud-download" aria-hidden="true"></i><span>Downloadable Pack</span>';

      const presBadge = document.createElement('span');
      presBadge.className = 'voice-badge';
      presBadge.innerHTML = '<i data-lucide="sliders-horizontal" aria-hidden="true"></i><span>Supports Male/Female/Neutral Variants</span>';

      badges.appendChild(statusBadge);
      badges.appendChild(presBadge);
      info.appendChild(title);
      info.appendChild(meta);
      info.appendChild(badges);
      head.appendChild(info);

      const actions = document.createElement('div');
      actions.className = 'voice-card-actions';

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = `btn btn-xs ${isCached ? 'btn-outline' : 'btn-secondary'}`;
      dlBtn.innerHTML = isCached
        ? '<i data-lucide="volume-2" aria-hidden="true"></i><span>Preview Offline</span>'
        : '<i data-lucide="download" aria-hidden="true"></i><span>Download &amp; Cache</span>';
      dlBtn.addEventListener('click', async () => {
        dlBtn.disabled = true;
        try {
          await ensureMeSpeakReady(pack.id);
          if (el.exportVoiceSelect) el.exportVoiceSelect.value = pack.id;
          await previewExportVoice();
        } catch (err) {
          showToast(err.message || `Failed to load ${pack.label} offline pack.`, 'error');
        } finally {
          dlBtn.disabled = false;
        }
      });

      const useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = `btn btn-xs ${isSelectedForExport ? 'btn-primary' : 'btn-outline'}`;
      useBtn.textContent = isSelectedForExport ? 'Active Export Voice' : 'Use for Export';
      useBtn.addEventListener('click', () => {
        if (el.exportVoiceSelect) el.exportVoiceSelect.value = pack.id;
        renderOfflineVoicePacks();
        showToast(`Selected ${pack.label} for offline audio export.`, 'success');
      });

      actions.appendChild(dlBtn);
      actions.appendChild(useBtn);

      if (isCached) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-ghost btn-xs btn-danger-text';
        delBtn.setAttribute('aria-label', `Delete ${pack.label} offline pack`);
        delBtn.innerHTML = '<i data-lucide="trash-2" aria-hidden="true"></i><span>Delete</span>';
        delBtn.addEventListener('click', () => deleteOfflinePack(pack.id));
        actions.appendChild(delBtn);
      }

      card.appendChild(head);
      card.appendChild(actions);
      fragment.appendChild(card);
    });

    el.offlineVoicePacksGrid.appendChild(fragment);
    refreshIcons();
  }

  async function ensureMeSpeakReady(voiceId) {
    if (!state.exportState.meSpeak) {
      const mod = await import(`${MESPEAK_CDN_BASE}/+esm`);
      state.exportState.meSpeak = mod.default || mod;
    }

    const ms = state.exportState.meSpeak;
    if (!state.exportState.configLoaded && !ms.isConfigLoaded()) {
      let cfgJson = await getCachedModelJson('__config__');
      if (!cfgJson) {
        const cfgResp = await fetch(`${MESPEAK_CDN_BASE}/src/mespeak_config.json`);
        if (!cfgResp.ok) throw new Error('Could not load speech synthesizer configuration.');
        cfgJson = await cfgResp.json();
        await putCachedModelJson('__config__', cfgJson);
      }
      ms.loadConfig(cfgJson);
      state.exportState.configLoaded = true;
    }

    if (!state.exportState.loadedVoices.has(voiceId)) {
      let vJson = await getCachedModelJson(voiceId);
      if (!vJson) {
        const vResp = await fetch(`${MESPEAK_CDN_BASE}/voices/${voiceId}.json`);
        if (!vResp.ok) throw new Error(`Could not load export voice "${voiceId}".`);
        vJson = await vResp.json();
        await putCachedModelJson(voiceId, vJson);
      }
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

  async function previewExportVoice() {
    if (state.exportState.busy) {
      showToast('Wait for the current export operation to finish.', 'warning');
      return;
    }

    if (state.exportState.previewAudio) {
      try {
        state.exportState.previewAudio.pause();
      } catch (e) {}
      state.exportState.previewAudio = null;
    }

    state.exportState.busy = true;
    state.exportState.cancelled = false;
    announceStatus('Audio export started.');
    if (el.previewExportVoiceBtn) el.previewExportVoiceBtn.disabled = true;
    if (el.generateAudioBtn) el.generateAudioBtn.disabled = true;

    try {
      const voiceId = el.exportVoiceSelect ? el.exportVoiceSelect.value || 'en/en-us' : 'en/en-us';
      const sampleText = 'Hello! This is a preview of the offline export synthesizer voice.';
      const result = await synthesizeTextToAudioBlob(sampleText, {
        format: 'wav',
        voiceId,
      });

      if (state.exportState.previewObjectUrl) {
        URL.revokeObjectURL(state.exportState.previewObjectUrl);
      }
      const url = URL.createObjectURL(result.blob);
      state.exportState.previewObjectUrl = url;

      const audio = new Audio(url);
      state.exportState.previewAudio = audio;
      audio.addEventListener('ended', () => {
        state.exportState.previewAudio = null;
      });
      await audio.play();
      showToast('Playing offline export voice preview.', 'info');
    } catch (err) {
      const msg = err && err.message ? err.message : 'Could not preview export voice.';
      showToast(msg, 'error');
    } finally {
      state.exportState.busy = false;
      state.exportState.cancelled = false;
      if (el.previewExportVoiceBtn) el.previewExportVoiceBtn.disabled = false;
      if (el.generateAudioBtn) el.generateAudioBtn.disabled = false;
    }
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
    announceStatus('Audio export started.');
    if (el.previewExportVoiceBtn) el.previewExportVoiceBtn.disabled = true;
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
      if (state.exportState.previewObjectUrl) {
        URL.revokeObjectURL(state.exportState.previewObjectUrl);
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
      saveAudioToLibrary({
        id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        filename,
        format: result.ext,
        size: result.blob.size,
        durationSec: result.durationSec,
        createdAt: Date.now(),
        blob: result.blob,
      });
      showToast(`Generated playable ${result.ext.toUpperCase()} audio (${formatBytes(result.blob.size)}).`, 'success');
      announceStatus(`Audio export completed: ${filename}.`);
    } catch (err) {
      const msg = err && err.message ? err.message : 'Audio generation failed.';
      if (msg !== 'Export cancelled.') {
        showToast(msg, 'error');
        announceStatus(`Audio export failed: ${msg}`);
      } else {
        showToast('Audio export cancelled.', 'info');
        announceStatus('Audio export cancelled.');
      }
    } finally {
      state.exportState.busy = false;
      state.exportState.cancelled = false;
      if (el.previewExportVoiceBtn) el.previewExportVoiceBtn.disabled = false;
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
      statusSpan.setAttribute('data-batch-status-id', item.id);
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

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-outline btn-xs';
      editBtn.textContent = 'Edit';
      editBtn.disabled = state.batchRunning;
      editBtn.addEventListener('click', () => startEditBatchItem(item));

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
        if (state.editingBatchId === item.id) {
          cancelEditBatchItem();
        }
        state.batchItems = state.batchItems.filter((b) => b.id !== item.id);
        renderBatchTable();
      });

      const idx = state.batchItems.indexOf(item);
      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'btn btn-ghost btn-xs';
      upBtn.setAttribute('aria-label', `Move ${item.title} up`);
      upBtn.innerHTML = '<i data-lucide="arrow-up" aria-hidden="true"></i>';
      upBtn.disabled = state.batchRunning || idx <= 0;
      upBtn.addEventListener('click', () => moveBatchItem(idx, -1));

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'btn btn-ghost btn-xs';
      downBtn.setAttribute('aria-label', `Move ${item.title} down`);
      downBtn.innerHTML = '<i data-lucide="arrow-down" aria-hidden="true"></i>';
      downBtn.disabled = state.batchRunning || idx >= state.batchItems.length - 1;
      downBtn.addEventListener('click', () => moveBatchItem(idx, 1));

      actionWrap.appendChild(upBtn);
      actionWrap.appendChild(downBtn);
      actionWrap.appendChild(playBtn);
      actionWrap.appendChild(editBtn);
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

  function moveBatchItem(index, delta) {
    const target = index + delta;
    if (index < 0 || target < 0 || target >= state.batchItems.length) return;
    const [moved] = state.batchItems.splice(index, 1);
    state.batchItems.splice(target, 0, moved);
    renderBatchTable();
    announceStatus(`Moved ${moved.title} to position ${target + 1} of ${state.batchItems.length}.`);
  }

  function startEditBatchItem(item) {
    if (!item || !el.batchAddForm) return;
    state.editingBatchId = item.id;
    el.batchTitleInput.value = item.title;
    el.batchTextInput.value = item.text;
    if (el.batchVoiceSelect) {
      const hasOpt = Array.from(el.batchVoiceSelect.options).some((o) => o.value === item.voiceURI);
      el.batchVoiceSelect.value = hasOpt ? item.voiceURI : 'current';
    }
    if (el.batchSubmitLabel) {
      el.batchSubmitLabel.textContent = 'Save Batch Changes';
    }
    if (el.batchCancelEditBtn) {
      el.batchCancelEditBtn.hidden = false;
    }
    el.batchTitleInput.focus();
  }

  function cancelEditBatchItem() {
    state.editingBatchId = null;
    if (el.batchAddForm) el.batchAddForm.reset();
    if (el.batchSubmitLabel) {
      el.batchSubmitLabel.textContent = 'Add to Batch Queue';
    }
    if (el.batchCancelEditBtn) {
      el.batchCancelEditBtn.hidden = true;
    }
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
    if (state.exportState.busy) {
      showToast('An audio export is already in progress.', 'warning');
      return;
    }

    state.exportState.busy = true;
    item.status = 'exporting';
    item.statusLabel = 'Synthesizing...';
    renderBatchTable();

    state.exportState.cancelled = false;
    try {
      const voiceObj =
        item.voiceURI && item.voiceURI !== 'current'
          ? getSelectedVoice(item.voiceURI)
          : getSelectedVoice();
      const matchedExportVoice = voiceObj ? getSuggestedExportVoice(voiceObj.lang) : null;

      const result = await synthesizeTextToAudioBlob(item.text, {
        voiceId: matchedExportVoice ? matchedExportVoice.id : undefined,
        onProgress: (msg) => {
          item.statusLabel = msg;
          const liveCell = el.batchTableBody.querySelector(`[data-batch-status-id="${item.id}"]`);
          if (liveCell) liveCell.textContent = msg;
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
    } finally {
      state.exportState.busy = false;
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
    const wasActiveEngine =
      window.speechSynthesis.speaking ||
      window.speechSynthesis.pending ||
      window.speechSynthesis.paused;

    stopSpeechPlayback({ silent: true });
    renderBatchTable();
    showToast('Batch processing stopped.', 'info');
  }

  /* ------------------------------------------------------------------------
     History, Saved Configurations & Audio Library (IndexedDB)
     ------------------------------------------------------------------------ */
  const AUDIO_DB_NAME = 'voicecraftx_audio_db';
  const AUDIO_STORE_NAME = 'exports';

  function openAudioDB() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(AUDIO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
          db.createObjectStore(AUDIO_STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Failed to open Audio DB'));
    });
  }

  async function loadAudioLibrary() {
    try {
      const db = await openAudioDB();
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const store = tx.objectStore(AUDIO_STORE_NAME);
      const all = await new Promise((res, rej) => {
        const r = store.getAll();
        r.onsuccess = () => res(r.result || []);
        r.onerror = () => rej(r.error);
      });
      db.close();
      state.audioLibrary = all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      renderAudioLibraryList();
    } catch (err) {
      state.audioLibrary = [];
      renderAudioLibraryList();
    }
  }

  async function saveAudioToLibrary(entry) {
    try {
      const db = await openAudioDB();
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      const store = tx.objectStore(AUDIO_STORE_NAME);
      store.put(entry);
      await new Promise((res, rej) => {
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
      db.close();
      await loadAudioLibrary();
      // Cap at 15 most recent items to keep storage lean
      if (state.audioLibrary.length > 15) {
        const toDelete = state.audioLibrary.slice(15);
        for (const old of toDelete) {
          await deleteAudioFromLibrary(old.id, { silent: true });
        }
      }
    } catch (err) {
      // Degrade gracefully if IndexedDB is restricted
    }
  }

  async function deleteAudioFromLibrary(id, { silent = false } = {}) {
    try {
      const db = await openAudioDB();
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).delete(id);
      await new Promise((res, rej) => {
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
      db.close();
      await loadAudioLibrary();
      if (!silent) showToast('Removed audio file from Audio Library.', 'info');
    } catch (err) {
      if (!silent) showToast('Could not remove audio entry.', 'error');
    }
  }

  async function clearAudioLibrary() {
    try {
      const db = await openAudioDB();
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).clear();
      await new Promise((res, rej) => {
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
      db.close();
      state.audioLibrary = [];
      renderAudioLibraryList();
      showToast('Audio Library cleared.', 'info');
    } catch (err) {
      showToast('Could not clear Audio Library.', 'error');
    }
  }

  function renderAudioLibraryList() {
    if (!el.audioLibraryList || !el.audioLibraryEmptyState) return;
    el.audioLibraryList.innerHTML = '';
    el.audioLibraryEmptyState.hidden = state.audioLibrary.length > 0;

    state.audioLibrary.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'compact-list-item';

      const main = document.createElement('div');
      main.className = 'compact-item-main';

      const title = document.createElement('div');
      title.className = 'compact-item-title';
      title.textContent = item.filename;

      const meta = document.createElement('div');
      meta.className = 'compact-item-meta';
      const dateStr = new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
      meta.textContent = `${String(item.format || '').toUpperCase()} · ${formatTime(item.durationSec)} · ${formatBytes(item.size)} · ${dateStr}`;

      main.appendChild(title);
      main.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'compact-item-actions';

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn btn-outline btn-xs';
      playBtn.textContent = 'Play';
      playBtn.addEventListener('click', () => {
        if (!item.blob) return;
        const url = URL.createObjectURL(item.blob);
        const audio = new Audio(url);
        audio.addEventListener('ended', () => URL.revokeObjectURL(url));
        audio.play().catch(() => showToast('Could not play audio preview.', 'error'));
      });

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'btn btn-outline btn-xs';
      dlBtn.textContent = 'Save';
      dlBtn.addEventListener('click', () => {
        if (!item.blob) return;
        const url = URL.createObjectURL(item.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost btn-xs btn-danger-text';
      delBtn.setAttribute('aria-label', `Delete ${item.filename}`);
      delBtn.innerHTML = '<i data-lucide="trash-2" aria-hidden="true"></i>';
      delBtn.addEventListener('click', () => deleteAudioFromLibrary(item.id));

      actions.appendChild(playBtn);
      actions.appendChild(dlBtn);
      actions.appendChild(delBtn);
      li.appendChild(main);
      li.appendChild(actions);
      el.audioLibraryList.appendChild(li);
    });
    refreshIcons();
  }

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
    el.speedRange.setAttribute('aria-valuetext', `${state.settings.rate.toFixed(2)}x speed`);
    el.speedValue.textContent = `${state.settings.rate.toFixed(2)}x`;

    document.querySelectorAll('[data-speed-preset]').forEach((btn) => {
      const val = parseFloat(btn.getAttribute('data-speed-preset'));
      btn.classList.toggle('active', Math.abs(val - state.settings.rate) < 0.01);
    });

    el.pitchRange.value = String(state.settings.pitch);
    el.pitchRange.setAttribute('aria-valuetext', `Pitch ${state.settings.pitch.toFixed(2)}`);
    el.pitchValue.textContent = state.settings.pitch.toFixed(2);

    const volPct = Math.round((state.muted ? 0 : state.settings.volume) * 100);
    el.volumeRange.value = String(volPct);
    el.volumeRange.setAttribute('aria-valuetext', `${volPct}% volume`);
    el.volumeValue.textContent = `${volPct}%`;
    el.playerVolumeRange.value = String(volPct);
    el.playerVolumeRange.setAttribute('aria-valuetext', `${volPct}% volume`);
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
     Social Share Modal & Event Binding
     ------------------------------------------------------------------------ */
  let closeShareModal = function () {};

  function getCanonicalShareUrl() {
    const loc = window.location;
    if (
      loc &&
      loc.protocol === 'https:' &&
      loc.hostname !== 'localhost' &&
      loc.hostname !== '127.0.0.1'
    ) {
      return `${loc.origin}/`;
    }
    return 'https://voicecraftx.surge.sh/';
  }

  function initShareModal() {
    if (!el.shareModal) return;

    let shareTrigger = null;
    const shareUrl = getCanonicalShareUrl();
    const shareTitle = 'VoiceCraftX – Free Online Text-to-Speech Studio';
    const shareText = 'Give Your Text a Voice. Free browser-based Text-to-Speech studio with WAV/MP3/WebM export.';

    if (el.shareUrlInput) {
      el.shareUrlInput.value = shareUrl;
    }

    const encUrl = encodeURIComponent(shareUrl);
    const encText = encodeURIComponent(`VoiceCraftX – Give Your Text a Voice.`);
    if (el.shareWhatsAppLink) {
      el.shareWhatsAppLink.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareTitle} ${shareUrl}`)}`;
    }
    if (el.shareTelegramLink) {
      el.shareTelegramLink.href = `https://t.me/share/url?url=${encUrl}&text=${encText}`;
    }
    if (el.shareFacebookLink) {
      el.shareFacebookLink.href = `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`;
    }
    if (el.shareXLink) {
      el.shareXLink.href = `https://twitter.com/intent/tweet?url=${encUrl}&text=${encText}`;
    }

    if (el.shareNativeBtn) {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        el.shareNativeBtn.hidden = false;
        el.shareNativeBtn.addEventListener('click', async () => {
          try {
            await navigator.share({
              title: shareTitle,
              text: shareText,
              url: shareUrl,
            });
          } catch (err) {
            if (err && err.name !== 'AbortError') {
              showToast('Could not open native share sheet. Use Copy Link below.', 'warning');
            }
          }
        });
      } else {
        el.shareNativeBtn.hidden = true;
      }
    }

    function openShareModal(triggerEl) {
      shareTrigger = triggerEl || document.activeElement;
      el.shareModal.hidden = false;
      document.body.classList.add('modal-open');
      refreshIcons();
      if (el.shareCopyLinkBtn) {
        el.shareCopyLinkBtn.focus();
      }
    }

    closeShareModal = function () {
      if (el.shareModal.hidden) return;
      el.shareModal.hidden = true;
      document.body.classList.remove('modal-open');
      if (shareTrigger && typeof shareTrigger.focus === 'function') {
        shareTrigger.focus();
        shareTrigger = null;
      }
    };

    document.querySelectorAll('[data-share-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => openShareModal(btn));
    });

    if (el.closeShareModalBtn) {
      el.closeShareModalBtn.addEventListener('click', closeShareModal);
    }

    el.shareModal.addEventListener('click', (e) => {
      if (e.target === el.shareModal) closeShareModal();
    });

    if (el.shareCopyLinkBtn) {
      el.shareCopyLinkBtn.addEventListener('click', async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
          } else if (el.shareUrlInput) {
            el.shareUrlInput.select();
            document.execCommand('copy');
          }
          if (el.shareCopyLabel) {
            el.shareCopyLabel.textContent = 'Copied!';
            setTimeout(() => {
              el.shareCopyLabel.textContent = 'Copy Link';
            }, 2000);
          }
          showToast('VoiceCraftX link copied to clipboard.', 'success');
        } catch (err) {
          if (el.shareUrlInput) el.shareUrlInput.select();
          showToast('Select the URL above and press Ctrl+C to copy.', 'info');
        }
      });
    }
  }

  function trapModalFocus(modalEl, e) {
    if (!modalEl || modalEl.hidden || e.key !== 'Tab') return;
    const focusables = Array.from(
      modalEl.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((node) => node.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  let closeA11yCenterModal = function () {};

  function initA11yTools() {
    const DEFAULT_A11Y = {
      preset: 'standard',
      fontSize: 'default',      // small | default | large | xlarge
      contrast: 'default',      // default | high | dark | light
      dyslexia: false,
      lineSpacing: 'normal',    // compact | normal | relaxed | xrelaxed
      letterSpacing: 'default', // default | slight | wide
      focusHighlight: false,
      readingRuler: false,
      hideImages: false,
      reduceDistractions: false,
      reducedMotion:
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      highlightLinks: false,
      highlightButtons: false,
      focusMode: false,
      textAlign: 'left',        // left | justify
      readingWidth: 'normal',   // normal | narrow
      linkDescriptions: false,
    };

    const PRESET_MAP = {
      standard: { ...DEFAULT_A11Y, reducedMotion: false },
      'low-vision': {
        ...DEFAULT_A11Y,
        preset: 'low-vision',
        fontSize: 'large',
        contrast: 'high',
        lineSpacing: 'relaxed',
        focusHighlight: true,
        highlightLinks: true,
        highlightButtons: true,
      },
      'reading-friendly': {
        ...DEFAULT_A11Y,
        preset: 'reading-friendly',
        dyslexia: true,
        lineSpacing: 'relaxed',
        letterSpacing: 'slight',
        readingWidth: 'narrow',
        readingRuler: true,
      },
      'high-contrast': {
        ...DEFAULT_A11Y,
        preset: 'high-contrast',
        contrast: 'high',
        focusHighlight: true,
        highlightLinks: true,
        highlightButtons: true,
      },
      'reduced-motion': {
        ...DEFAULT_A11Y,
        preset: 'reduced-motion',
        reducedMotion: true,
        reduceDistractions: true,
      },
      'keyboard-nav': {
        ...DEFAULT_A11Y,
        preset: 'keyboard-nav',
        focusHighlight: true,
        highlightLinks: true,
        highlightButtons: true,
        focusMode: true,
      },
    };

    const rawSaved = safeReadJSON(STORAGE_KEYS.a11y, null);
    let prefs = {
      ...DEFAULT_A11Y,
      ...(rawSaved && typeof rawSaved === 'object' ? rawSaved : {}),
    };

    // Normalize legacy boolean contrast
    if (typeof prefs.contrast === 'boolean') {
      prefs.contrast = prefs.contrast ? 'high' : 'default';
    }
    if (!['small', 'default', 'large', 'xlarge'].includes(prefs.fontSize)) prefs.fontSize = 'default';
    if (!['default', 'high', 'dark', 'light'].includes(prefs.contrast)) prefs.contrast = 'default';
    if (!['compact', 'normal', 'relaxed', 'xrelaxed'].includes(prefs.lineSpacing)) prefs.lineSpacing = 'normal';
    if (!['default', 'slight', 'wide'].includes(prefs.letterSpacing)) prefs.letterSpacing = 'default';
    if (!['left', 'justify'].includes(prefs.textAlign)) prefs.textAlign = 'left';
    if (!['normal', 'narrow'].includes(prefs.readingWidth)) prefs.readingWidth = 'normal';

    // Build floating FAB, Reading Ruler, Live Region & Accessibility Center Modal dynamically (works on all pages)
    const liveRegion = document.createElement('div');
    liveRegion.id = 'a11yLiveRegion';
    liveRegion.className = 'sr-only';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');

    const ruler = document.createElement('div');
    ruler.id = 'a11yReadingRuler';
    ruler.className = 'a11y-reading-ruler';
    ruler.hidden = true;
    ruler.setAttribute('aria-hidden', 'true');

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'a11yFabBtn';
    fab.className = 'a11y-fab-btn';
    fab.setAttribute('aria-label', 'Open Accessibility Center');
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-controls', 'a11yCenterModal');
    fab.title = 'Accessibility Settings';
    fab.innerHTML = '<i data-lucide="accessibility" aria-hidden="true"></i>';

    const modal = document.createElement('div');
    modal.id = 'a11yCenterModal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'a11yCenterTitle');
    modal.hidden = true;

    const card = document.createElement('div');
    card.className = 'a11y-modal-card';

    const header = document.createElement('div');
    header.className = 'a11y-modal-header';
    header.innerHTML = `
      <div class="a11y-modal-title-wrap">
        <span class="a11y-modal-icon"><i data-lucide="accessibility" aria-hidden="true"></i></span>
        <div>
          <h2 id="a11yCenterTitle" class="modal-title">Accessibility Center</h2>
          <p class="a11y-modal-subtitle">Customize your browsing experience.</p>
        </div>
      </div>
      <div class="a11y-header-actions">
        <button type="button" id="a11yResetAllBtn" class="btn btn-outline btn-xs">Reset All Settings</button>
        <button type="button" id="a11yCloseModalBtn" class="btn btn-ghost btn-xs" aria-label="Close Accessibility Center" title="Close (Esc)">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
    `;
    card.appendChild(header);

    const modalBody = document.createElement('div');
    modalBody.className = 'a11y-modal-body';
    modalBody.setAttribute('tabindex', '0');
    modalBody.setAttribute('aria-label', 'Accessibility settings list');

    // 1. Accessibility Presets Section
    const presetSec = document.createElement('section');
    presetSec.className = 'a11y-section';
    const presetTitle = document.createElement('h3');
    presetTitle.className = 'a11y-section-title';
    presetTitle.innerHTML = '<i data-lucide="sliders" aria-hidden="true"></i><span>Accessibility Presets</span>';
    const presetGrid = document.createElement('div');
    presetGrid.className = 'a11y-presets-grid';

    const presetDefs = [
      { id: 'standard', label: 'Standard', icon: 'rotate-ccw' },
      { id: 'low-vision', label: 'Low Vision', icon: 'scan-eye' },
      { id: 'reading-friendly', label: 'Reading Friendly', icon: 'book-open' },
      { id: 'high-contrast', label: 'High Contrast', icon: 'contrast' },
      { id: 'reduced-motion', label: 'Reduced Motion', icon: 'accessibility' },
      { id: 'keyboard-nav', label: 'Keyboard Navigation', icon: 'keyboard' },
    ];
    const presetBtns = {};
    presetDefs.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'a11y-preset-btn';
      btn.setAttribute('data-a11y-preset', p.id);
      btn.innerHTML = `<i data-lucide="${p.icon}" aria-hidden="true"></i><span>${p.label}</span>`;
      btn.addEventListener('click', () => {
        prefs = { ...PRESET_MAP[p.id] };
        applyAll(`Applied ${p.label} accessibility preset.`);
      });
      presetBtns[p.id] = btn;
      presetGrid.appendChild(btn);
    });
    presetSec.appendChild(presetTitle);
    presetSec.appendChild(presetGrid);
    modalBody.appendChild(presetSec);

    function createSelectCard({ id, label, icon, hint, options, getVal, onChange }) {
      const box = document.createElement('div');
      box.className = 'a11y-tool-card';
      const head = document.createElement('div');
      head.className = 'a11y-tool-head';
      const lbl = document.createElement('label');
      lbl.className = 'a11y-tool-label';
      lbl.setAttribute('for', id);
      lbl.innerHTML = `<i data-lucide="${icon}" aria-hidden="true"></i><span>${label}</span>`;
      const sel = document.createElement('select');
      sel.id = id;
      sel.className = 'select-input select-xs';
      options.forEach((o) => {
        const opt = document.createElement('option');
        opt.value = o.value;
        opt.textContent = o.label;
        sel.appendChild(opt);
      });
      sel.value = getVal();
      sel.addEventListener('change', (e) => {
        prefs.preset = '';
        onChange(e.target.value);
        applyAll(`${label} updated.`);
      });
      head.appendChild(lbl);
      head.appendChild(sel);
      const p = document.createElement('p');
      p.className = 'a11y-tool-hint';
      p.textContent = hint;
      box.appendChild(head);
      box.appendChild(p);
      return { box, sync: () => { sel.value = getVal(); } };
    }

    function createToggleCard({ id, label, icon, hint, getVal, onToggle }) {
      const box = document.createElement('div');
      box.className = 'a11y-tool-card';
      const head = document.createElement('div');
      head.className = 'a11y-tool-head';
      const lbl = document.createElement('span');
      lbl.className = 'a11y-tool-label';
      lbl.innerHTML = `<i data-lucide="${icon}" aria-hidden="true"></i><span>${label}</span>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = id;
      btn.className = 'a11y-toggle-btn';
      btn.setAttribute('aria-label', label);
      btn.addEventListener('click', () => {
        prefs.preset = '';
        onToggle(!getVal());
        applyAll(`${label} ${getVal() ? 'enabled' : 'disabled'}.`);
      });
      head.appendChild(lbl);
      head.appendChild(btn);
      const p = document.createElement('p');
      p.className = 'a11y-tool-hint';
      p.textContent = hint;
      box.appendChild(head);
      box.appendChild(p);
      return {
        box,
        sync: () => {
          const on = Boolean(getVal());
          btn.setAttribute('aria-pressed', String(on));
          btn.textContent = on ? 'On' : 'Off';
        },
      };
    }

    const syncers = [];

    // 2. Visual Accessibility Section
    const visSec = document.createElement('section');
    visSec.className = 'a11y-section';
    visSec.innerHTML = '<h3 class="a11y-section-title"><i data-lucide="eye" aria-hidden="true"></i><span>Visual Accessibility</span></h3>';
    const visGrid = document.createElement('div');
    visGrid.className = 'a11y-tools-grid';

    const visualControls = [
      createSelectCard({
        id: 'a11yFontSizeCtrl',
        label: 'Text Size',
        icon: 'type',
        hint: 'Scale base interface text without breaking layout.',
        options: [
          { value: 'small', label: 'Decrease (90%)' },
          { value: 'default', label: 'Default (100%)' },
          { value: 'large', label: 'Increase (112%)' },
          { value: 'xlarge', label: 'Extra Large (125%)' },
        ],
        getVal: () => prefs.fontSize,
        onChange: (v) => { prefs.fontSize = v; },
      }),
      createSelectCard({
        id: 'a11yContrastCtrl',
        label: 'Contrast Controls',
        icon: 'contrast',
        hint: 'Choose Default, High, Dark, or Light contrast.',
        options: [
          { value: 'default', label: 'Default Contrast' },
          { value: 'high', label: 'High Contrast' },
          { value: 'dark', label: 'Dark Contrast' },
          { value: 'light', label: 'Light Contrast' },
        ],
        getVal: () => prefs.contrast,
        onChange: (v) => { prefs.contrast = v; },
      }),
      createToggleCard({
        id: 'a11yHideImagesBtn',
        label: 'Hide Decorative Images',
        icon: 'image-off',
        hint: 'Hide decorative graphics while preserving essential icons.',
        getVal: () => prefs.hideImages,
        onToggle: (v) => { prefs.hideImages = v; },
      }),
    ];
    visualControls.forEach((c) => { visGrid.appendChild(c.box); syncers.push(c.sync); });
    visSec.appendChild(visGrid);
    modalBody.appendChild(visSec);

    // 3. Reading Assistance Section
    const readSec = document.createElement('section');
    readSec.className = 'a11y-section';
    readSec.innerHTML = '<h3 class="a11y-section-title"><i data-lucide="book-open" aria-hidden="true"></i><span>Reading Assistance</span></h3>';
    const readGrid = document.createElement('div');
    readGrid.className = 'a11y-tools-grid';

    const readingControls = [
      createToggleCard({
        id: 'a11yDyslexiaBtn',
        label: 'Dyslexia-Friendly Reading',
        icon: 'book-open',
        hint: 'Optional readable font stack and wider word/paragraph spacing.',
        getVal: () => prefs.dyslexia,
        onToggle: (v) => { prefs.dyslexia = v; },
      }),
      createSelectCard({
        id: 'a11yLineSpaceCtrl',
        label: 'Line Spacing',
        icon: 'align-justify',
        hint: 'Adjust vertical spacing between lines of text.',
        options: [
          { value: 'compact', label: 'Compact' },
          { value: 'normal', label: 'Normal' },
          { value: 'relaxed', label: 'Relaxed' },
          { value: 'xrelaxed', label: 'Extra Relaxed' },
        ],
        getVal: () => prefs.lineSpacing,
        onChange: (v) => { prefs.lineSpacing = v; },
      }),
      createSelectCard({
        id: 'a11yLetterSpaceCtrl',
        label: 'Letter Spacing',
        icon: 'between-horizontal-start',
        hint: 'Adjust horizontal spacing between characters.',
        options: [
          { value: 'default', label: 'Default' },
          { value: 'slight', label: 'Slightly Increased' },
          { value: 'wide', label: 'Increased' },
        ],
        getVal: () => prefs.letterSpacing,
        onChange: (v) => { prefs.letterSpacing = v; },
      }),
      createToggleCard({
        id: 'a11yRulerBtn',
        label: 'Reading Ruler',
        icon: 'ruler',
        hint: 'Non-blocking horizontal guide that follows pointer and focus.',
        getVal: () => prefs.readingRuler,
        onToggle: (v) => { prefs.readingRuler = v; },
      }),
      createSelectCard({
        id: 'a11yAlignCtrl',
        label: 'Text Alignment',
        icon: 'align-left',
        hint: 'Choose Left or Justified reading alignment.',
        options: [
          { value: 'left', label: 'Left Aligned' },
          { value: 'justify', label: 'Justified' },
        ],
        getVal: () => prefs.textAlign,
        onChange: (v) => { prefs.textAlign = v; },
      }),
      createSelectCard({
        id: 'a11yWidthCtrl',
        label: 'Reading Width',
        icon: 'maximize',
        hint: 'Switch between standard and narrow reading columns.',
        options: [
          { value: 'normal', label: 'Standard Width' },
          { value: 'narrow', label: 'Narrow Reading Column' },
        ],
        getVal: () => prefs.readingWidth,
        onChange: (v) => { prefs.readingWidth = v; },
      }),
    ];
    readingControls.forEach((c) => { readGrid.appendChild(c.box); syncers.push(c.sync); });
    readSec.appendChild(readGrid);
    modalBody.appendChild(readSec);

    // 4. Navigation Assistance Section
    const navSec = document.createElement('section');
    navSec.className = 'a11y-section';
    navSec.innerHTML = '<h3 class="a11y-section-title"><i data-lucide="compass" aria-hidden="true"></i><span>Navigation Assistance</span></h3>';
    const navGrid = document.createElement('div');
    navGrid.className = 'a11y-tools-grid';

    const navControls = [
      createToggleCard({
        id: 'a11yHighlightLinksBtn',
        label: 'Highlight Links',
        icon: 'link',
        hint: 'Add clear underlines and contrast tint to links.',
        getVal: () => prefs.highlightLinks,
        onToggle: (v) => { prefs.highlightLinks = v; },
      }),
      createToggleCard({
        id: 'a11yHighlightBtnsBtn',
        label: 'Highlight Buttons',
        icon: 'mouse-pointer-click',
        hint: 'Make interactive buttons easier to distinguish.',
        getVal: () => prefs.highlightButtons,
        onToggle: (v) => { prefs.highlightButtons = v; },
      }),
      createToggleCard({
        id: 'a11yLinkDescBtn',
        label: 'Link Descriptions',
        icon: 'info',
        hint: 'Display accessible link titles inline where provided.',
        getVal: () => prefs.linkDescriptions,
        onToggle: (v) => { prefs.linkDescriptions = v; },
      }),
    ];
    navControls.forEach((c) => { navGrid.appendChild(c.box); syncers.push(c.sync); });

    const skipCard = document.createElement('div');
    skipCard.className = 'a11y-tool-card';
    skipCard.innerHTML = `
      <div class="a11y-tool-head">
        <span class="a11y-tool-label"><i data-lucide="corner-down-right" aria-hidden="true"></i><span>Skip to Main Content</span></span>
        <button type="button" id="a11ySkipMainBtn" class="btn btn-outline btn-xs">Jump Now</button>
      </div>
      <p class="a11y-tool-hint">Move keyboard focus directly to the primary page content.</p>
    `;
    navGrid.appendChild(skipCard);

    const kbdCard = document.createElement('div');
    kbdCard.className = 'a11y-tool-card';
    kbdCard.innerHTML = `
      <div class="a11y-tool-head">
        <span class="a11y-tool-label"><i data-lucide="keyboard" aria-hidden="true"></i><span>Keyboard Navigation</span></span>
        <button type="button" id="a11yKbdHelpToggle" class="btn btn-outline btn-xs" aria-expanded="false" aria-controls="a11yKbdHelpBox">View Keys</button>
      </div>
      <p class="a11y-tool-hint">Inspect supported shortcuts and keyboard navigation tips.</p>
    `;
    navGrid.appendChild(kbdCard);
    navSec.appendChild(navGrid);

    const kbdBox = document.createElement('div');
    kbdBox.id = 'a11yKbdHelpBox';
    kbdBox.className = 'a11y-kbd-box';
    kbdBox.hidden = true;
    kbdBox.innerHTML = `
      <div><strong>Tab / Shift+Tab:</strong> Move between interactive controls</div>
      <div><strong>Escape:</strong> Close active dialog or stop speech</div>
      <div><strong>Space:</strong> Play/Pause (when converter is active)</div>
      <div><strong>Ctrl/Cmd + Enter:</strong> Start speech playback</div>
      <div><strong>Ctrl/Cmd + S:</strong> Save active local script</div>
      <div><strong>Ctrl/Cmd + Shift + C:</strong> Clear editor (with confirm)</div>
    `;
    navSec.appendChild(kbdBox);
    modalBody.appendChild(navSec);

    // 5. Focus & Attention Section
    const focusSec = document.createElement('section');
    focusSec.className = 'a11y-section';
    focusSec.innerHTML = '<h3 class="a11y-section-title"><i data-lucide="scan-eye" aria-hidden="true"></i><span>Focus &amp; Attention</span></h3>';
    const focusGrid = document.createElement('div');
    focusGrid.className = 'a11y-tools-grid';

    const focusControls = [
      createToggleCard({
        id: 'a11yFocusHighlightBtn',
        label: 'Focus Highlight',
        icon: 'focus',
        hint: 'Show a high-visibility outline on the focused control.',
        getVal: () => prefs.focusHighlight,
        onToggle: (v) => { prefs.focusHighlight = v; },
      }),
      createToggleCard({
        id: 'a11yFocusModeBtn',
        label: 'Focus Mode',
        icon: 'scan-eye',
        hint: 'Emphasize the active workspace and dim secondary chrome.',
        getVal: () => prefs.focusMode,
        onToggle: (v) => {
          prefs.focusMode = v;
          if (el.workbenchGrid && el.focusModeBtn) {
            toggleFocusMode(v);
          }
        },
      }),
    ];
    focusControls.forEach((c) => { focusGrid.appendChild(c.box); syncers.push(c.sync); });
    focusSec.appendChild(focusGrid);
    modalBody.appendChild(focusSec);

    // 6. Motion & Animation Section
    const motionSec = document.createElement('section');
    motionSec.className = 'a11y-section';
    motionSec.innerHTML = '<h3 class="a11y-section-title"><i data-lucide="activity" aria-hidden="true"></i><span>Motion &amp; Animation</span></h3>';
    const motionGrid = document.createElement('div');
    motionGrid.className = 'a11y-tools-grid';

    const motionControls = [
      createToggleCard({
        id: 'a11yDistractionsBtn',
        label: 'Reduce Distractions',
        icon: 'eye-off',
        hint: 'Tone down decorative animations and waveform motion.',
        getVal: () => prefs.reduceDistractions,
        onToggle: (v) => { prefs.reduceDistractions = v; },
      }),
      createToggleCard({
        id: 'a11yMotionBtn',
        label: 'Reduced Motion',
        icon: 'accessibility',
        hint: 'Disable transitions and animations across the interface.',
        getVal: () => prefs.reducedMotion,
        onToggle: (v) => { prefs.reducedMotion = v; },
      }),
    ];
    motionControls.forEach((c) => { motionGrid.appendChild(c.box); syncers.push(c.sync); });
    motionSec.appendChild(motionGrid);
    modalBody.appendChild(motionSec);

    card.appendChild(modalBody);
    modal.appendChild(card);
    document.body.appendChild(liveRegion);
    document.body.appendChild(ruler);
    document.body.appendChild(fab);
    document.body.appendChild(modal);

    el.a11yFabBtn = fab;
    el.a11yCenterModal = modal;

    let a11yTrigger = null;

    function announce(msg) {
      if (!msg) return;
      liveRegion.textContent = '';
      setTimeout(() => { liveRegion.textContent = msg; }, 30);
    }

    function applyAll(announcement) {
      const root = document.documentElement;
      root.classList.toggle('a11y-font-small', prefs.fontSize === 'small');
      root.classList.toggle('a11y-font-large', prefs.fontSize === 'large');
      root.classList.toggle('a11y-font-xlarge', prefs.fontSize === 'xlarge');

      root.classList.toggle('a11y-high-contrast', prefs.contrast === 'high');
      root.classList.toggle('a11y-contrast-dark', prefs.contrast === 'dark');
      root.classList.toggle('a11y-contrast-light', prefs.contrast === 'light');

      root.classList.toggle('a11y-dyslexia', Boolean(prefs.dyslexia));

      root.classList.toggle('a11y-line-compact', prefs.lineSpacing === 'compact');
      root.classList.toggle('a11y-line-relaxed', prefs.lineSpacing === 'relaxed');
      root.classList.toggle('a11y-line-xrelaxed', prefs.lineSpacing === 'xrelaxed');

      root.classList.toggle('a11y-letter-slight', prefs.letterSpacing === 'slight');
      root.classList.toggle('a11y-letter-wide', prefs.letterSpacing === 'wide');

      root.classList.toggle('a11y-focus-highlight', Boolean(prefs.focusHighlight));
      root.classList.toggle('a11y-hide-images', Boolean(prefs.hideImages));
      root.classList.toggle('a11y-reduce-distractions', Boolean(prefs.reduceDistractions));
      root.classList.toggle('a11y-reduced-motion', Boolean(prefs.reducedMotion));
      root.classList.toggle('a11y-highlight-links', Boolean(prefs.highlightLinks));
      root.classList.toggle('a11y-highlight-buttons', Boolean(prefs.highlightButtons));
      root.classList.toggle('a11y-focus-mode', Boolean(prefs.focusMode));
      root.classList.toggle('a11y-align-justify', prefs.textAlign === 'justify');
      root.classList.toggle('a11y-width-narrow', prefs.readingWidth === 'narrow');
      root.classList.toggle('a11y-link-desc', Boolean(prefs.linkDescriptions));

      ruler.hidden = !prefs.readingRuler;

      Object.keys(presetBtns).forEach((k) => {
        presetBtns[k].classList.toggle('is-active', prefs.preset === k);
      });

      const hasCustom =
        prefs.fontSize !== 'default' ||
        prefs.contrast !== 'default' ||
        prefs.dyslexia ||
        prefs.lineSpacing !== 'normal' ||
        prefs.letterSpacing !== 'default' ||
        prefs.focusHighlight ||
        prefs.readingRuler ||
        prefs.hideImages ||
        prefs.reduceDistractions ||
        prefs.reducedMotion ||
        prefs.highlightLinks ||
        prefs.highlightButtons ||
        prefs.focusMode ||
        prefs.textAlign !== 'left' ||
        prefs.readingWidth !== 'normal' ||
        prefs.linkDescriptions;

      fab.classList.toggle('has-active-a11y', hasCustom);
      syncers.forEach((fn) => fn());
      safeWriteJSON(STORAGE_KEYS.a11y, prefs);
      if (announcement) {
        announce(announcement);
      }
    }

    function openA11yModal(trigger) {
      a11yTrigger = trigger || document.activeElement;
      modal.hidden = false;
      document.body.classList.add('modal-open');
      refreshIcons();
      const closeBtn = document.getElementById('a11yCloseModalBtn');
      if (closeBtn) closeBtn.focus();
    }

    closeA11yCenterModal = function () {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (a11yTrigger && typeof a11yTrigger.focus === 'function') {
        a11yTrigger.focus();
        a11yTrigger = null;
      }
    };

    fab.addEventListener('click', () => openA11yModal(fab));
    if (el.a11yToggleBtn) {
      el.a11yToggleBtn.addEventListener('click', () => openA11yModal(el.a11yToggleBtn));
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeA11yCenterModal();
    });

    const closeBtn = document.getElementById('a11yCloseModalBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeA11yCenterModal);

    const resetBtn = document.getElementById('a11yResetAllBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        prefs = { ...PRESET_MAP.standard };
        applyAll('All accessibility settings reset to default.');
        showToast('Accessibility settings reset.', 'info');
      });
    }

    const skipBtn = document.getElementById('a11ySkipMainBtn');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        closeA11yCenterModal();
        const mainEl = document.getElementById('mainContent') || document.querySelector('main');
        if (mainEl) {
          mainEl.focus({ preventScroll: false });
          mainEl.scrollIntoView({ behavior: prefs.reducedMotion ? 'auto' : 'smooth' });
        }
      });
    }

    const kbdToggle = document.getElementById('a11yKbdHelpToggle');
    if (kbdToggle) {
      kbdToggle.addEventListener('click', () => {
        const nextOpen = kbdBox.hidden;
        kbdBox.hidden = !nextOpen;
        kbdToggle.setAttribute('aria-expanded', String(nextOpen));
      });
    }

    // Reading Ruler follows pointer and keyboard focus
    window.addEventListener('mousemove', (e) => {
      if (prefs.readingRuler && !ruler.hidden) {
        const top = Math.max(0, Math.min(window.innerHeight - 36, e.clientY - 18));
        ruler.style.top = `${top}px`;
      }
    }, { passive: true });

    document.addEventListener('focusin', (e) => {
      if (prefs.readingRuler && !ruler.hidden && e.target && typeof e.target.getBoundingClientRect === 'function') {
        const rect = e.target.getBoundingClientRect();
        if (rect.height > 0 && rect.top >= 0 && rect.top <= window.innerHeight) {
          ruler.style.top = `${Math.max(0, Math.min(window.innerHeight - 36, rect.top - 4))}px`;
        }
      }
    });

    applyAll('');
    refreshIcons();
  }

  function bindSharedEvents() {
    initA11yTools();

    // Three-Option Theme Selector Dropdown (Light / Dark / System)
    if (el.themeToggleBtn && el.themeDropdownMenu) {
      function setThemeMenuOpen(open) {
        el.themeDropdownMenu.hidden = !open;
        el.themeToggleBtn.setAttribute('aria-expanded', String(open));
      }

      el.themeToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextOpen = el.themeDropdownMenu.hidden;
        setThemeMenuOpen(nextOpen);
        if (nextOpen) {
          const activeOpt =
            el.themeDropdownMenu.querySelector('[aria-checked="true"]') ||
            el.themeDropdownMenu.querySelector('[data-theme-option]');
          if (activeOpt) activeOpt.focus();
        }
      });

      const themeOptions = Array.from(el.themeDropdownMenu.querySelectorAll('[data-theme-option]'));
      themeOptions.forEach((optBtn) => {
        optBtn.addEventListener('click', () => {
          const chosen = optBtn.getAttribute('data-theme-option') || 'system';
          applyTheme(chosen);
          setThemeMenuOpen(false);
          el.themeToggleBtn.focus();
          showToast(`Theme set to ${chosen.charAt(0).toUpperCase() + chosen.slice(1)}.`, 'info');
        });
      });

      el.themeDropdownMenu.addEventListener('keydown', (e) => {
        const idx = themeOptions.indexOf(document.activeElement);
        if (e.key === 'Escape') {
          e.preventDefault();
          setThemeMenuOpen(false);
          el.themeToggleBtn.focus();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          themeOptions[(idx + 1) % themeOptions.length].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          themeOptions[(idx - 1 + themeOptions.length) % themeOptions.length].focus();
        }
      });

      document.addEventListener('click', (e) => {
        if (!el.themeDropdownMenu.hidden && el.themeMenuWrap && !el.themeMenuWrap.contains(e.target)) {
          setThemeMenuOpen(false);
        }
      });
    }

    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (state.theme === 'system') applyTheme('system');
      });
    }

    // Mobile Menu (with body scroll lock)
    if (el.mobileMenuBtn && el.mobileNavDrawer) {
      function setMobileNavOpen(open) {
        el.mobileNavDrawer.hidden = !open;
        el.mobileMenuBtn.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('modal-open', open);
      }

      el.mobileMenuBtn.addEventListener('click', () => {
        setMobileNavOpen(el.mobileNavDrawer.hidden);
      });
      el.mobileNavDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          setMobileNavOpen(false);
        });
      });
    }

    initShareModal();

    // Arrow-key navigation for all ARIA tablists
    document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
      tablist.addEventListener('keydown', (e) => {
        const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx !== -1) {
          e.preventDefault();
          tabs[nextIdx].focus();
          tabs[nextIdx].click();
        }
      });
    });

    // Escape & Tab Focus Trap for Share & Developer Profile Modals globally on all pages
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        if (el.a11yCenterModal && !el.a11yCenterModal.hidden) {
          trapModalFocus(el.a11yCenterModal, e);
          return;
        }
        if (el.confirmModal && !el.confirmModal.hidden) {
          trapModalFocus(el.confirmModal, e);
          return;
        }
        if (el.shareModal && !el.shareModal.hidden) {
          trapModalFocus(el.shareModal, e);
          return;
        }
        if (el.devProfileModal && !el.devProfileModal.hidden) {
          trapModalFocus(el.devProfileModal, e);
          return;
        }
      }
      if (e.key !== 'Escape') return;
      if (el.themeDropdownMenu && !el.themeDropdownMenu.hidden) {
        el.themeDropdownMenu.hidden = true;
        if (el.themeToggleBtn) {
          el.themeToggleBtn.setAttribute('aria-expanded', 'false');
          el.themeToggleBtn.focus();
        }
        return;
      }
      if (el.mobileNavDrawer && !el.mobileNavDrawer.hidden) {
        el.mobileNavDrawer.hidden = true;
        document.body.classList.remove('modal-open');
        if (el.mobileMenuBtn) {
          el.mobileMenuBtn.setAttribute('aria-expanded', 'false');
          el.mobileMenuBtn.focus();
        }
        return;
      }
      if (el.a11yCenterModal && !el.a11yCenterModal.hidden) {
        closeA11yCenterModal();
        return;
      }
      if (el.shareModal && !el.shareModal.hidden) {
        closeShareModal();
        return;
      }
      if (el.devProfileModal && !el.devProfileModal.hidden) {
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

    // Document Workspace Controls
    if (el.docSelect) {
      el.docSelect.addEventListener('change', (e) => {
        if (state.docDirty && el.ttsTextInput.value.trim()) {
          saveActiveDocument({ silent: true });
        }
        const target = state.documents.find((d) => d.id === e.target.value);
        if (target) {
          loadDocumentIntoEditor(target);
          showToast(`Opened "${target.title}".`, 'info');
        }
      });
    }
    if (el.newDocBtn) el.newDocBtn.addEventListener('click', createNewDocument);
    if (el.duplicateDocBtn) el.duplicateDocBtn.addEventListener('click', duplicateActiveDocument);
    if (el.docSearchInput) {
      el.docSearchInput.addEventListener('input', (e) => {
        state.docSearchQuery = e.target.value;
        renderDocumentSelect();
      });
    }
    if (el.docSortSelect) {
      el.docSortSelect.addEventListener('change', (e) => {
        state.docSortBy = e.target.value;
        renderDocumentSelect();
      });
    }
    if (el.renameDocBtn) el.renameDocBtn.addEventListener('click', openRenameDocumentBar);
    if (el.confirmRenameDocBtn) el.confirmRenameDocBtn.addEventListener('click', commitRenameDocument);
    if (el.cancelRenameDocBtn) el.cancelRenameDocBtn.addEventListener('click', closeRenameDocumentBar);
    if (el.docTitleInput) {
      el.docTitleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitRenameDocument();
        } else if (e.key === 'Escape') {
          closeRenameDocumentBar();
        }
      });
    }
    if (el.saveDocBtn) el.saveDocBtn.addEventListener('click', () => saveActiveDocument());
    if (el.editorSaveBtn) el.editorSaveBtn.addEventListener('click', () => saveActiveDocument());
    if (el.deleteDocBtn) el.deleteDocBtn.addEventListener('click', deleteActiveDocument);

    // Focus Mode
    if (el.focusModeBtn) {
      el.focusModeBtn.addEventListener('click', () => toggleFocusMode());
    }

    // Editor Typing & Undo/Redo
    el.ttsTextInput.addEventListener('input', () => {
      updateEditorStats();
      syncDirtyStateFromEditor();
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
          showToast('Editor is empty.', 'warning');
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

    function triggerClearEditorConfirm() {
      if (!el.ttsTextInput.value) return;
      openConfirmModal({
        title: 'Clear Text Editor?',
        message: 'This will remove all text currently in the editor. You can still undo immediately afterward.',
        confirmLabel: 'Clear Editor',
        onConfirm: () => {
          const wasActiveEngine =
      window.speechSynthesis.speaking ||
      window.speechSynthesis.pending ||
      window.speechSynthesis.paused;

    stopSpeechPlayback({ silent: true });
          setEditorText('', { recordUndo: true });
          el.sampleTextSelect.value = '';
          showToast('Editor cleared.', 'info');
        },
      });
    }

    el.clearTextBtn.addEventListener('click', triggerClearEditorConfirm);
    if (el.editorClearQuickBtn) {
      el.editorClearQuickBtn.addEventListener('click', triggerClearEditorConfirm);
    }
    if (el.editorPreviewBtn) {
      el.editorPreviewBtn.addEventListener('click', () => previewVoice());
    }

    // Inline Find & Replace Controls
    if (el.toggleFindBtn) {
      el.toggleFindBtn.addEventListener('click', () => {
        if (state.findState.open && !state.findState.replaceOpen) {
          closeFindReplaceBar();
        } else {
          openFindReplaceBar(false);
        }
      });
    }
    if (el.toggleReplaceBtn) {
      el.toggleReplaceBtn.addEventListener('click', () => {
        if (state.findState.open && state.findState.replaceOpen) {
          closeFindReplaceBar();
        } else {
          openFindReplaceBar(true);
        }
      });
    }
    if (el.closeFindBarBtn) {
      el.closeFindBarBtn.addEventListener('click', closeFindReplaceBar);
    }
    if (el.findInput) {
      el.findInput.addEventListener('input', () => {
        state.findState.activeIndex = 0;
        updateFindMatches({ scrollToActive: false });
      });
      el.findInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          jumpFindMatch(e.shiftKey ? -1 : 1);
        } else if (e.key === 'Escape') {
          closeFindReplaceBar();
        }
      });
    }
    if (el.findMatchCaseBtn) {
      el.findMatchCaseBtn.addEventListener('click', () => {
        state.findState.matchCase = !state.findState.matchCase;
        el.findMatchCaseBtn.setAttribute('aria-pressed', String(state.findState.matchCase));
        el.findMatchCaseBtn.classList.toggle('btn-active-state', state.findState.matchCase);
        state.findState.activeIndex = 0;
        updateFindMatches({ scrollToActive: false });
      });
    }
    if (el.findPrevBtn) el.findPrevBtn.addEventListener('click', () => jumpFindMatch(-1));
    if (el.findNextBtn) el.findNextBtn.addEventListener('click', () => jumpFindMatch(1));
    if (el.replaceOneBtn) el.replaceOneBtn.addEventListener('click', replaceCurrentMatch);
    if (el.replaceAllBtn) el.replaceAllBtn.addEventListener('click', replaceAllMatches);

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

    // Client-Side Writing Assistant & Speech Preparation
    function showWaPreview(title, previewText, applyable) {
      if (!el.waPreviewBox || !el.waPreviewText || !el.waPreviewTitle) return;
      el.waPreviewTitle.textContent = title;
      el.waPreviewText.textContent = previewText;
      state.waPendingText = applyable ? previewText : null;
      if (el.waApplyPreviewBtn) el.waApplyPreviewBtn.hidden = !applyable;
      el.waPreviewBox.hidden = false;
    }

    if (el.toggleWritingAssistantBtn && el.writingAssistantBar) {
      el.toggleWritingAssistantBtn.addEventListener('click', () => {
        const nextOpen = el.writingAssistantBar.hidden;
        el.writingAssistantBar.hidden = !nextOpen;
        el.toggleWritingAssistantBtn.setAttribute('aria-expanded', String(nextOpen));
        el.toggleWritingAssistantBtn.classList.toggle('btn-active-state', nextOpen);
      });
    }

    if (el.waPrepareSpeechBtn) {
      el.waPrepareSpeechBtn.addEventListener('click', () => {
        const raw = el.ttsTextInput.value;
        if (!raw.trim()) {
          showToast('Enter text first before preparing for speech.', 'warning');
          return;
        }
        const cleaned = raw
          .replace(/[\u200B-\u200D\uFEFF]/g, '')
          .replace(/\r\n/g, '\n')
          .replace(/[^\S\r\n]+/g, ' ')
          .replace(/\.{4,}/g, '...')
          .replace(/!{2,}/g, '!')
          .replace(/\?{2,}/g, '?')
          .replace(/\s+([,.;:!?])/g, '$1')
          .replace(/([,.;:!?])([^\s\d"'”’)\]])/g, '$1 $2')
          .split(/\n{2,}/)
          .map((p) => p.replace(/\n+/g, ' ').trim())
          .filter(Boolean)
          .join('\n\n');
        showWaPreview('Clean-Text Preview (Natural Speech)', cleaned, true);
      });
    }

    if (el.waInsertPauseBtn) {
      el.waInsertPauseBtn.addEventListener('click', () => {
        const ed = el.ttsTextInput;
        const start = ed.selectionStart || 0;
        const end = ed.selectionEnd || 0;
        const val = ed.value;
        const next = val.slice(0, start) + ' ... ' + val.slice(end);
        setEditorText(next, { recordUndo: true });
        ed.focus();
        ed.setSelectionRange(start + 5, start + 5);
        showToast('Inserted spoken pause (...).', 'info');
      });
    }

    if (el.waPronunciationBtn) {
      el.waPronunciationBtn.addEventListener('click', () => {
        const raw = el.ttsTextInput.value;
        if (!raw.trim()) {
          showToast('Enter text first to expand abbreviations.', 'warning');
          return;
        }
        const expanded = raw
          .replace(/\bDr\./g, 'Doctor')
          .replace(/\bMr\./g, 'Mister')
          .replace(/\bMrs\./g, 'Missus')
          .replace(/\bMs\./g, 'Miss')
          .replace(/\bProf\./g, 'Professor')
          .replace(/\be\.g\./gi, 'for example')
          .replace(/\bi\.e\./gi, 'that is')
          .replace(/\betc\./gi, 'and so on')
          .replace(/\bvs\./gi, 'versus');
        if (expanded === raw) {
          showToast('No common abbreviations found to expand.', 'info');
          return;
        }
        showWaPreview('Pronunciation Preview (Expanded Abbreviations)', expanded, true);
      });
    }

    if (el.waPreviewChunksBtn) {
      el.waPreviewChunksBtn.addEventListener('click', () => {
        const raw = el.ttsTextInput.value.trim();
        if (!raw) {
          showToast('Enter text first to preview speech chunks.', 'warning');
          return;
        }
        const chunks = splitIntoSpeakableChunks(raw, 190);
        const preview = chunks.map((c, i) => `[Chunk ${i + 1}] ${c}`).join('\n');
        showWaPreview(`Speech Chunks (${chunks.length} total)`, preview, false);
      });
    }

    if (el.waApplyPreviewBtn) {
      el.waApplyPreviewBtn.addEventListener('click', () => {
        if (typeof state.waPendingText === 'string') {
          setEditorText(state.waPendingText, { recordUndo: true });
          state.waPendingText = null;
          if (el.waPreviewBox) el.waPreviewBox.hidden = true;
          showToast('Applied Writing Assistant changes.', 'success');
        }
      });
    }

    if (el.waDismissPreviewBtn) {
      el.waDismissPreviewBtn.addEventListener('click', () => {
        state.waPendingText = null;
        if (el.waPreviewBox) el.waPreviewBox.hidden = true;
      });
    }

    // Reading Mode Controls
    if (el.readingPlayBtn) {
      el.readingPlayBtn.addEventListener('click', () => {
        if (state.playback.status === 'paused') pauseOrResumePlayback();
        else startSpeechPlayback();
      });
    }
    if (el.readingPauseBtn) el.readingPauseBtn.addEventListener('click', pauseOrResumePlayback);
    if (el.readingStopBtn) el.readingStopBtn.addEventListener('click', () => stopSpeechPlayback({ silent: false }));
    if (el.readingFontSizeSelect) {
      el.readingFontSizeSelect.addEventListener('change', (e) => {
        el.readingContent.classList.remove('is-font-large', 'is-font-xlarge');
        if (e.target.value === 'large') el.readingContent.classList.add('is-font-large');
        if (e.target.value === 'xlarge') el.readingContent.classList.add('is-font-xlarge');
      });
    }
    if (el.readingLineSpaceSelect) {
      el.readingLineSpaceSelect.addEventListener('change', (e) => {
        el.readingContent.classList.toggle('is-spacing-relaxed', e.target.value === 'relaxed');
      });
    }
    if (el.readingDarkToggleBtn) {
      el.readingDarkToggleBtn.addEventListener('click', () => {
        const next = !el.readingPanel.classList.contains('is-dark-reader');
        el.readingPanel.classList.toggle('is-dark-reader', next);
        el.readingDarkToggleBtn.setAttribute('aria-pressed', String(next));
      });
    }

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
    if (el.playerPlayBtn) {
      el.playerPlayBtn.addEventListener('click', () => {
        if (state.playback.status === 'paused') {
          pauseOrResumePlayback();
        } else {
          startSpeechPlayback();
        }
      });
    }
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

    if (el.ttsPresetSelect) {
      el.ttsPresetSelect.addEventListener('change', (e) => {
        const preset = TTS_PRESETS[e.target.value];
        if (!preset) return;
        state.settings.rate = preset.rate;
        state.settings.pitch = preset.pitch;
        saveSettings();
        syncControlsFromSettings();
        showToast(`Applied "${preset.label}" preset.`, 'success');
      });
    }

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
    if (el.previewExportVoiceBtn) {
      el.previewExportVoiceBtn.addEventListener('click', previewExportVoice);
    }
    el.generateAudioBtn.addEventListener('click', handleGenerateAudioClick);
    el.cancelExportBtn.addEventListener('click', () => {
      state.exportState.cancelled = true;
    });

    // History, Presets & Audio Library Tabs
    function switchSidebarTab(tabKey) {
      state.activeSidebarTab = tabKey;
      const map = [
        { key: 'history', btn: el.tabHistoryBtn, panel: el.historyTabPanel },
        { key: 'presets', btn: el.tabPresetsBtn, panel: el.presetsTabPanel },
        { key: 'audio', btn: el.tabAudioLibraryBtn, panel: el.audioLibraryTabPanel },
      ];
      map.forEach((item) => {
        if (!item.btn || !item.panel) return;
        const active = item.key === tabKey;
        item.btn.classList.toggle('active', active);
        item.btn.setAttribute('aria-selected', String(active));
        item.panel.hidden = !active;
      });
    }

    el.tabHistoryBtn.addEventListener('click', () => switchSidebarTab('history'));
    el.tabPresetsBtn.addEventListener('click', () => switchSidebarTab('presets'));
    if (el.tabAudioLibraryBtn) {
      el.tabAudioLibraryBtn.addEventListener('click', () => switchSidebarTab('audio'));
    }

    el.clearHistoryBtn.addEventListener('click', () => {
      if (state.activeSidebarTab === 'audio') {
        if (state.audioLibrary.length === 0) return;
        openConfirmModal({
          title: 'Clear Audio Library?',
          message: 'This will remove all locally saved exported audio files from IndexedDB.',
          confirmLabel: 'Clear Audio',
          onConfirm: clearAudioLibrary,
        });
        return;
      }
      if (state.activeSidebarTab === 'presets') {
        if (state.presets.length === 0) return;
        openConfirmModal({
          title: 'Clear Saved Configs?',
          message: 'This will remove all saved voice configurations from localStorage.',
          confirmLabel: 'Clear Configs',
          onConfirm: () => {
            state.presets = [];
            safeWriteJSON(STORAGE_KEYS.presets, []);
            renderPresetsList();
            showToast('Saved configs cleared.', 'info');
          },
        });
        return;
      }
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

    if (el.clearVoiceCompareBtn) {
      el.clearVoiceCompareBtn.addEventListener('click', () => {
        state.compareVoices = [];
        renderVoiceLibrary();
        renderVoiceComparison();
      });
    }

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

    if (el.librarySourceSelect) {
      el.librarySourceSelect.addEventListener('change', (e) => {
        state.voiceSourceFilter = e.target.value;
        renderVoiceLibrary();
      });
    }

    if (el.clearOfflinePacksBtn) {
      el.clearOfflinePacksBtn.addEventListener('click', () => {
        if (state.cachedOfflinePacks.size === 0) return;
        openConfirmModal({
          title: 'Clear Cached Offline Voice Packs?',
          message: 'This removes downloaded meSpeak voice packs from local IndexedDB storage. You can re-download them anytime.',
          confirmLabel: 'Clear Packs',
          onConfirm: clearAllOfflinePacks,
        });
      });
    }

    el.resetVoiceFiltersBtn.addEventListener('click', () => {
      state.voiceSearch = '';
      state.voiceLangFilter = 'all';
      state.voiceGenderFilter = 'all';
      state.voiceSourceFilter = 'all';
      state.voiceTab = 'all';
      el.voiceSearchInput.value = '';
      el.libraryLangSelect.value = 'all';
      el.libraryGenderSelect.value = 'all';
      if (el.librarySourceSelect) el.librarySourceSelect.value = 'all';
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
      if (state.editingBatchId) {
        const target = state.batchItems.find((b) => b.id === state.editingBatchId);
        if (target) {
          target.title = title;
          target.text = text;
          target.voiceURI = el.batchVoiceSelect.value;
          target.status = 'queued';
          target.statusLabel = 'Queued';
          showToast(`Updated "${title}" in batch queue.`, 'success');
        }
        cancelEditBatchItem();
      } else {
        state.batchItems.push(createBatchItem(title, text, el.batchVoiceSelect.value));
        el.batchAddForm.reset();
        showToast(`Added "${title}" to batch queue.`, 'success');
      }
      renderBatchTable();
    });

    if (el.batchCancelEditBtn) {
      el.batchCancelEditBtn.addEventListener('click', cancelEditBatchItem);
    }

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
          cancelEditBatchItem();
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
      if (e.key === 'Escape') {
        if (el.a11yCenterModal && !el.a11yCenterModal.hidden) {
          closeA11yCenterModal();
          return;
        }
        if (el.shareModal && !el.shareModal.hidden) {
          closeShareModal();
          return;
        }
        if (!el.confirmModal.hidden) {
          closeConfirmModal();
          return;
        }
        if (el.devProfileModal && !el.devProfileModal.hidden) {
          closeDevProfileModal();
          return;
        }
        if (el.docRenameBar && !el.docRenameBar.hidden) {
          closeRenameDocumentBar();
          return;
        }
        if (state.findState.open) {
          closeFindReplaceBar();
          return;
        }
        if (state.playback.status === 'playing' || state.playback.status === 'paused') {
          stopSpeechPlayback({ silent: false });
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        startSpeechPlayback();
        return;
      }

      const converterSection = document.getElementById('converter');
      const inConverterView = converterSection && !converterSection.hidden;

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f' && inConverterView) {
        e.preventDefault();
        toggleFocusMode();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'f' && inConverterView) {
        e.preventDefault();
        openFindReplaceBar(false);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h' && inConverterView) {
        e.preventDefault();
        openFindReplaceBar(true);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && inConverterView) {
        e.preventDefault();
        saveActiveDocument();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'c' && inConverterView) {
        if (el.ttsTextInput.value) {
          e.preventDefault();
          el.clearTextBtn.click();
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'Backspace' && document.activeElement === el.ttsTextInput) {
        if (el.ttsTextInput.value) {
          e.preventDefault();
          el.clearTextBtn.click();
        }
        return;
      }

      if (e.code === 'Space' && (inConverterView || state.playback.status === 'playing' || state.playback.status === 'paused')) {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        const interactiveTags = ['TEXTAREA', 'INPUT', 'SELECT', 'BUTTON', 'A'];
        if (!interactiveTags.includes(tag) && !document.activeElement?.isContentEditable) {
          e.preventDefault();
          if (state.playback.status === 'playing' || state.playback.status === 'paused') {
            pauseOrResumePlayback();
          } else {
            startSpeechPlayback();
          }
        }
      }
    });

    // Clean up speech on page unload so audio doesn't linger
    window.addEventListener('beforeunload', () => {
      if (state.speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch (err) {}
      }
      if (state.exportState.lastObjectUrl) {
        URL.revokeObjectURL(state.exportState.lastObjectUrl);
      }
      if (state.exportState.previewObjectUrl) {
        URL.revokeObjectURL(state.exportState.previewObjectUrl);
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

    populateExportVoices();
    detectExportCodecs();
    syncControlsFromSettings();
    initDocumentsWorkspace();
    renderHistoryList();
    renderPresetsList();
    loadAudioLibrary();
    loadCachedOfflinePackList();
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
        navigator.serviceWorker
          .register(swPath)
          .then((reg) => {
            reg.addEventListener('updatefound', () => {
              const newWorker = reg.installing;
              if (!newWorker) return;
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  showToast('A new version of VoiceCraftX is ready. Refresh to update.', 'info');
                }
              });
            });
          })
          .catch(() => {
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
      const a11yOpen = el.a11yCenterModal && !el.a11yCenterModal.hidden;
      if (isExpanded || isHovered || !el.devProfileModal.hidden || a11yOpen) return;
      inactivityTimer = setTimeout(() => {
        const stillOpen = el.a11yCenterModal && !el.a11yCenterModal.hidden;
        if (!isExpanded && !isHovered && el.devProfileModal.hidden && !stillOpen) {
          el.devFloatingWidget.classList.remove('is-visible');
          if (el.backToTopBtn) {
            el.backToTopBtn.classList.remove('is-visible');
          }
          if (el.a11yFabBtn) {
            el.a11yFabBtn.classList.remove('is-visible');
          }
        }
      }, 3200);
    }

    function wakeFloatingControls() {
      el.devFloatingWidget.classList.add('is-visible');
      if (el.a11yFabBtn) {
        el.a11yFabBtn.classList.add('is-visible');
      }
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
