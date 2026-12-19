importScripts('../shared/constants.js', '../shared/storage.js');

const {
  MSG,
  STATUS,
  REPLAY_MODES,
  DEFAULT_REPLAY_CONFIG,
  createIdleState,
  isRestrictedUrl,
} = globalThis.WAR_CONSTANTS;

const {
  getFlows,
  getFlowById,
  saveFlow,
  deleteFlow,
  getDefaultReplayConfig,
  saveDefaultReplayConfig,
  getExecutionState,
  saveExecutionState,
} = globalThis.WAR_STORAGE;

let loopTimerId = null;
let stateQueue = Promise.resolve();

function enqueueStateOp(fn) {
  const next = stateQueue.then(() => fn());
  stateQueue = next.catch(() => {});
  return next;
}

function configureSidePanel() {
  if (chrome.sidePanel && typeof chrome.sidePanel.setPanelBehavior === 'function') {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
}

configureSidePanel();
chrome.runtime.onInstalled.addListener(() => {
  configureSidePanel();
});

function clearLoopTimer() {
  if (loopTimerId !== null) {
    clearTimeout(loopTimerId);
    loopTimerId = null;
  }
}

async function broadcastState(state) {
  try {
    await chrome.runtime.sendMessage({
      type: MSG.STATE_UPDATED,
      payload: { state },
    });
  } catch (_) {
    // Popup is not open; ignore
  }
}

async function setState(nextState) {
  const saved = await saveExecutionState(nextState);
  await broadcastState(saved);
  return saved;
}

async function sendToTab(tabId, message) {
  if (!tabId) return null;
  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch (_) {
    return null;
  }
}

async function ensureContentScript(tabId) {
  try {
    const ping = await chrome.tabs.sendMessage(tabId, { type: 'PING', payload: {} });
    if (ping && ping.ok) return true;
  } catch (_) {
    // Not injected yet, inject manually
  }
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: [
        'shared/constants.js',
        'content/selector.js',
        'content/hud.js',
        'content/recorder.js',
        'content/replayer.js',
        'content/index.js',
      ],
    });
    return true;
  } catch (_) {
    return false;
  }
}

function getTargetLoops(config) {
  if (!config) return 1;
  if (config.mode === REPLAY_MODES.COUNT) return Math.max(1, Number(config.repeatCount) || 1);
  if (config.mode === REPLAY_MODES.INFINITE) return null;
  return 1;
}

async function stopAndSaveRecording(options = {}) {
  const state = await getExecutionState();
  if (state.tabId) {
    await sendToTab(state.tabId, {
      type: MSG.SET_RECORDING_MODE,
      payload: { active: false },
    });
  }
  const actions = state.recordingBuffer || [];
  let savedFlow = null;
  if (actions.length > 0 && options.save !== false) {
    const defaultName = `Kịch bản ${new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })}`;
    const flowName =
      typeof options.name === 'string' && options.name.trim()
        ? options.name.trim()
        : defaultName;
    savedFlow = await saveFlow({
      id: `flow-${Date.now()}`,
      name: flowName,
      startUrl: state.recordingStartUrl || actions[0].url || 'https://example.com',
      actions,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }
  const idle = await setState(createIdleState());
  return { ok: true, state: idle, flow: savedFlow, recordedCount: actions.length };
}

async function stopActiveSession() {
  clearLoopTimer();
  const state = await getExecutionState();
  if (state.tabId) {
    if (state.status === STATUS.RECORDING) {
      await sendToTab(state.tabId, {
        type: MSG.SET_RECORDING_MODE,
        payload: { active: false },
      });
    } else if (state.status === STATUS.REPLAYING) {
      await sendToTab(state.tabId, {
        type: MSG.ABORT_REPLAY,
        payload: {},
      });
    }
  }
  return setState(createIdleState());
}

async function dispatchCurrentStep(state, flow) {
  const action = flow.actions[state.currentStepIndex];
  if (!action) {
    return setState(createIdleState());
  }

  const ready = await ensureContentScript(state.tabId);
  if (!ready) {
    return setState({
      ...createIdleState(),
      status: STATUS.ERROR,
      errorMessage: 'Không thể kết nối với trang web hiện tại để phát lại.',
    });
  }

  const cfg = state.replayConfig || DEFAULT_REPLAY_CONFIG;
  await sendToTab(state.tabId, {
    type: MSG.EXECUTE_STEP,
    payload: {
      action,
      stepIndex: state.currentStepIndex,
      totalSteps: flow.actions.length,
      currentLoop: state.currentLoop,
      targetLoops: getTargetLoops(cfg),
      timeoutMs: cfg.elementTimeoutMs || 10000,
      speedMultiplier: cfg.speedMultiplier || 1,
    },
  });
  return state;
}

chrome.tabs.onRemoved.addListener(async (closedTabId) => {
  const state = await getExecutionState();
  if (state.tabId === closedTabId && state.status !== STATUS.IDLE) {
    clearLoopTimer();
    await setState(createIdleState());
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete') return;
  const state = await getExecutionState();
  if (state.tabId !== tabId) return;
  if (state.status === STATUS.RECORDING && tab.url && isRestrictedUrl(tab.url)) {
    await stopActiveSession();
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.type) return false;

  handleMessage(message, sender)
    .then((result) => sendResponse(result))
    .catch((err) => sendResponse({ ok: false, error: err?.message || 'Lỗi không xác định.' }));

  return true;
});

async function handleMessage(message, sender) {
  const { type, payload = {} } = message;

  switch (type) {
    case MSG.GET_STATE: {
      const [state, flows, defaultConfig] = await Promise.all([
        getExecutionState(),
        getFlows(),
        getDefaultReplayConfig(),
      ]);
      return { ok: true, state, flows, defaultConfig };
    }

    case MSG.GET_TAB_STATE: {
      const state = await getExecutionState();
      const senderTabId = sender?.tab?.id;
      if (!senderTabId || state.tabId !== senderTabId) {
        return { ok: true, state: createIdleState() };
      }
      let nextAction = null;
      if (state.status === STATUS.REPLAYING && state.activeFlowId && loopTimerId === null) {
        const flow = await getFlowById(state.activeFlowId);
        if (flow && flow.actions[state.currentStepIndex]) {
          nextAction = flow.actions[state.currentStepIndex];
        }
      }
      return { ok: true, state, nextAction };
    }

    case MSG.START_RECORDING: {
      const { tabId, url } = payload;
      if (!tabId || isRestrictedUrl(url)) {
        return {
          ok: false,
          error: 'Trang hiện tại không hỗ trợ ghi thao tác (chỉ hỗ trợ trang HTTP/HTTPS).',
        };
      }
      clearLoopTimer();
      const ready = await ensureContentScript(tabId);
      if (!ready) {
        return {
          ok: false,
          error: 'Không thể khởi tạo trình ghi trên trang này. Hãy tải lại trang và thử lại.',
        };
      }
      const nextState = await setState({
        ...createIdleState(),
        status: STATUS.RECORDING,
        tabId,
        recordingStartUrl: url,
        recordingBuffer: [],
      });
      await sendToTab(tabId, {
        type: MSG.SET_RECORDING_MODE,
        payload: { active: true, count: 0 },
      });
      return { ok: true, state: nextState };
    }

    case MSG.RECORD_ACTION: {
      return enqueueStateOp(async () => {
        const state = await getExecutionState();
        if (state.status !== STATUS.RECORDING) {
          return { ok: false, error: 'Không ở trạng thái ghi.' };
        }
        if (sender?.tab?.id && sender.tab.id !== state.tabId) {
          return { ok: false, error: 'Tab không khớp phiên ghi.' };
        }
        const updatedBuffer = [...(state.recordingBuffer || []), payload.action];
        const nextState = await setState({
          ...state,
          recordingBuffer: updatedBuffer,
        });
        return { ok: true, totalRecorded: nextState.recordingBuffer.length };
      });
    }

    case MSG.STOP_RECORDING: {
      return enqueueStateOp(() => stopAndSaveRecording({ save: payload.save, name: payload.name }));
    }

    case MSG.START_REPLAY: {
      const { tabId, flowId, config } = payload;
      const tab = tabId ? await chrome.tabs.get(tabId).catch(() => null) : null;
      if (!tab || isRestrictedUrl(tab.url)) {
        return {
          ok: false,
          error: 'Trang hiện tại không hỗ trợ phát lại (chỉ hỗ trợ trang HTTP/HTTPS).',
        };
      }
      const flow = await getFlowById(flowId);
      if (!flow || !flow.actions.length) {
        return { ok: false, error: 'Kịch bản không tồn tại hoặc không có bước nào.' };
      }

      const mode = config?.mode || REPLAY_MODES.ONCE;
      const repeatCount = mode === REPLAY_MODES.COUNT ? parseInt(config?.repeatCount, 10) : 1;
      if (mode === REPLAY_MODES.COUNT && (!Number.isInteger(repeatCount) || repeatCount < 1)) {
        return { ok: false, error: 'Số lần lặp phải là số nguyên dương (>= 1).' };
      }

      const loopDelayMs = Math.max(0, parseInt(config?.loopDelayMs ?? 1000, 10) || 0);
      const mergedConfig = {
        ...DEFAULT_REPLAY_CONFIG,
        ...config,
        mode,
        repeatCount,
        loopDelayMs,
      };
      await saveDefaultReplayConfig(mergedConfig);

      clearLoopTimer();
      const nextState = await setState({
        ...createIdleState(),
        status: STATUS.REPLAYING,
        tabId,
        activeFlowId: flow.id,
        replayConfig: mergedConfig,
        currentStepIndex: 0,
        totalSteps: flow.actions.length,
        currentLoop: 1,
      });

      await dispatchCurrentStep(nextState, flow);
      return { ok: true, state: nextState };
    }

    case MSG.STEP_COMPLETED: {
      const state = await getExecutionState();
      if (state.status !== STATUS.REPLAYING || !state.activeFlowId) {
        return { ok: true, command: 'STOPPED' };
      }
      const flow = await getFlowById(state.activeFlowId);
      if (!flow || !flow.actions.length) {
        await setState(createIdleState());
        return { ok: true, command: 'STOPPED' };
      }

      const nextIndex = (payload.stepIndex ?? state.currentStepIndex) + 1;
      const cfg = state.replayConfig || DEFAULT_REPLAY_CONFIG;

      if (nextIndex < flow.actions.length) {
        const updated = await setState({
          ...state,
          currentStepIndex: nextIndex,
        });
        return {
          ok: true,
          command: 'NEXT_STEP',
          nextAction: flow.actions[nextIndex],
          nextStepIndex: nextIndex,
          totalSteps: flow.actions.length,
          currentLoop: updated.currentLoop,
          targetLoops: getTargetLoops(cfg),
        };
      }

      // End of current loop iteration
      const targetLoops = getTargetLoops(cfg);
      const shouldContinue =
        cfg.mode === REPLAY_MODES.INFINITE ||
        (cfg.mode === REPLAY_MODES.COUNT && state.currentLoop < targetLoops);

      if (!shouldContinue) {
        await setState(createIdleState());
        return { ok: true, command: 'DONE' };
      }

      const nextLoop = state.currentLoop + 1;
      const loopDelayMs = Math.max(0, cfg.loopDelayMs ?? 1000);
      const waitingState = await setState({
        ...state,
        currentLoop: nextLoop,
        currentStepIndex: 0,
      });

      await sendToTab(state.tabId, {
        type: MSG.SHOW_HUD,
        payload: {
          mode: 'replaying',
          status: 'Đang chờ vòng tiếp theo...',
          detail: targetLoops
            ? `Chuẩn bị vòng ${nextLoop}/${targetLoops}`
            : `Chuẩn bị vòng ${nextLoop} · ∞`,
        },
      });

      clearLoopTimer();
      loopTimerId = setTimeout(async () => {
        loopTimerId = null;
        const latestState = await getExecutionState();
        if (latestState.status !== STATUS.REPLAYING || latestState.activeFlowId !== flow.id) {
          return;
        }
        await dispatchCurrentStep(waitingState, flow);
      }, loopDelayMs);

      return { ok: true, command: 'LOOP_WAIT', loopDelayMs };
    }

    case MSG.STEP_ERROR: {
      clearLoopTimer();
      const stepNum = (payload.stepIndex ?? 0) + 1;
      const errMsg = `Lỗi tại bước ${stepNum}: ${payload.message || 'Không xác định'}`;
      const errState = await setState({
        ...createIdleState(),
        status: STATUS.ERROR,
        errorMessage: errMsg,
      });
      return { ok: true, state: errState };
    }

    case MSG.STOP_REPLAY: {
      return enqueueStateOp(async () => {
        const idle = await stopActiveSession();
        return { ok: true, state: idle };
      });
    }

    case MSG.REQUEST_STOP: {
      return enqueueStateOp(async () => {
        const state = await getExecutionState();
        if (state.status === STATUS.RECORDING) {
          return stopAndSaveRecording({ save: true });
        }
        const idle = await stopActiveSession();
        return { ok: true, state: idle };
      });
    }

    case MSG.SAVE_FLOW: {
      const saved = await saveFlow(payload.flow);
      const flows = await getFlows();
      return { ok: true, flow: saved, flows };
    }

    case MSG.DELETE_FLOW: {
      await deleteFlow(payload.flowId);
      const flows = await getFlows();
      return { ok: true, flows };
    }

    case MSG.CLEAR_ERROR: {
      clearLoopTimer();
      const idle = await setState(createIdleState());
      return { ok: true, state: idle };
    }

    default:
      return { ok: false, error: `Unsupported message type: ${type}` };
  }
}
