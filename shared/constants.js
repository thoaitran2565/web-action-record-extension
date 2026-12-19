(function (root) {
  'use strict';

  const MSG = {
    // Popup -> Service Worker
    GET_STATE: 'GET_STATE',
    START_RECORDING: 'START_RECORDING',
    STOP_RECORDING: 'STOP_RECORDING',
    START_REPLAY: 'START_REPLAY',
    STOP_REPLAY: 'STOP_REPLAY',
    SAVE_FLOW: 'SAVE_FLOW',
    DELETE_FLOW: 'DELETE_FLOW',
    CLEAR_ERROR: 'CLEAR_ERROR',

    // Content Script -> Service Worker
    GET_TAB_STATE: 'GET_TAB_STATE',
    RECORD_ACTION: 'RECORD_ACTION',
    STEP_COMPLETED: 'STEP_COMPLETED',
    STEP_ERROR: 'STEP_ERROR',
    REQUEST_STOP: 'REQUEST_STOP',

    // Service Worker -> Content Script
    SET_RECORDING_MODE: 'SET_RECORDING_MODE',
    EXECUTE_STEP: 'EXECUTE_STEP',
    ABORT_REPLAY: 'ABORT_REPLAY',
    SHOW_HUD: 'SHOW_HUD',

    // Service Worker -> Popup
    STATE_UPDATED: 'STATE_UPDATED',
  };

  const ACTION_TYPES = {
    CLICK: 'click',
    INPUT: 'input',
    CHANGE: 'change',
    SELECT: 'select',
    KEYDOWN: 'keydown',
    SCROLL: 'scroll',
    NAVIGATE: 'navigate',
  };

  const STATUS = {
    IDLE: 'idle',
    RECORDING: 'recording',
    REPLAYING: 'replaying',
    ERROR: 'error',
  };

  const REPLAY_MODES = {
    ONCE: 'once',
    COUNT: 'count',
    INFINITE: 'infinite',
  };

  const DEFAULT_REPLAY_CONFIG = {
    mode: REPLAY_MODES.ONCE,
    repeatCount: 1,
    loopDelayMs: 1000,
    elementTimeoutMs: 10000,
    speedMultiplier: 1,
  };

  const STORAGE_KEYS = {
    FLOWS: 'flows',
    DEFAULT_REPLAY_CONFIG: 'defaultReplayConfig',
    EXECUTION_STATE: 'executionState',
  };

  const RESTRICTED_URL_PREFIXES = [
    'chrome://',
    'edge://',
    'about:',
    'chrome-extension://',
    'devtools://',
    'view-source:',
  ];

  const RESTRICTED_HOSTS = ['chromewebstore.google.com', 'chrome.google.com'];

  function createIdleState() {
    return {
      status: STATUS.IDLE,
      tabId: null,
      activeFlowId: null,
      recordingBuffer: [],
      recordingStartUrl: null,
      replayConfig: null,
      currentStepIndex: 0,
      totalSteps: 0,
      currentLoop: 0,
      errorMessage: null,
    };
  }

  function isRestrictedUrl(url) {
    if (!url || typeof url !== 'string') return true;
    const lower = url.toLowerCase();
    if (RESTRICTED_URL_PREFIXES.some((prefix) => lower.startsWith(prefix))) {
      return true;
    }
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return true;
      }
      if (RESTRICTED_HOSTS.includes(parsed.hostname.toLowerCase())) {
        return true;
      }
    } catch (_) {
      return true;
    }
    return false;
  }

  root.WAR_CONSTANTS = {
    MSG,
    ACTION_TYPES,
    STATUS,
    REPLAY_MODES,
    DEFAULT_REPLAY_CONFIG,
    STORAGE_KEYS,
    createIdleState,
    isRestrictedUrl,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
