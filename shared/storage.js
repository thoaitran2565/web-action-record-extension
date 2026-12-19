(function (root) {
  'use strict';

  const { STORAGE_KEYS, DEFAULT_REPLAY_CONFIG, createIdleState } = root.WAR_CONSTANTS;

  function validateFlow(flow) {
    if (!flow || typeof flow !== 'object') {
      throw new Error('Kịch bản không hợp lệ.');
    }
    if (!flow.id || typeof flow.id !== 'string') {
      throw new Error('Thiếu mã định danh kịch bản (id).');
    }
    const trimmedName = typeof flow.name === 'string' ? flow.name.trim() : '';
    if (!trimmedName || trimmedName.length > 100) {
      throw new Error('Tên kịch bản phải từ 1 đến 100 ký tự.');
    }
    if (!flow.startUrl || typeof flow.startUrl !== 'string') {
      throw new Error('Thiếu URL bắt đầu (startUrl).');
    }
    if (!Array.isArray(flow.actions)) {
      throw new Error('Danh sách bước thao tác không hợp lệ.');
    }
    return {
      ...flow,
      name: trimmedName,
      createdAt: typeof flow.createdAt === 'number' ? flow.createdAt : Date.now(),
      updatedAt: Date.now(),
    };
  }

  async function getFlows() {
    const data = await chrome.storage.local.get(STORAGE_KEYS.FLOWS);
    const flows = Array.isArray(data[STORAGE_KEYS.FLOWS]) ? data[STORAGE_KEYS.FLOWS] : [];
    return flows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  async function getFlowById(flowId) {
    const flows = await getFlows();
    return flows.find((f) => f.id === flowId) || null;
  }

  async function saveFlow(flow) {
    const validated = validateFlow(flow);
    const flows = await getFlows();
    const index = flows.findIndex((f) => f.id === validated.id);
    if (index >= 0) {
      flows[index] = validated;
    } else {
      flows.unshift(validated);
    }
    flows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    await chrome.storage.local.set({ [STORAGE_KEYS.FLOWS]: flows });
    return validated;
  }

  async function deleteFlow(flowId) {
    const flows = await getFlows();
    const filtered = flows.filter((f) => f.id !== flowId);
    await chrome.storage.local.set({ [STORAGE_KEYS.FLOWS]: filtered });
    return true;
  }

  async function getDefaultReplayConfig() {
    const data = await chrome.storage.local.get(STORAGE_KEYS.DEFAULT_REPLAY_CONFIG);
    return {
      ...DEFAULT_REPLAY_CONFIG,
      ...(data[STORAGE_KEYS.DEFAULT_REPLAY_CONFIG] || {}),
    };
  }

  async function saveDefaultReplayConfig(config) {
    const merged = {
      ...DEFAULT_REPLAY_CONFIG,
      ...config,
    };
    await chrome.storage.local.set({ [STORAGE_KEYS.DEFAULT_REPLAY_CONFIG]: merged });
    return merged;
  }

  async function getExecutionState() {
    const data = await chrome.storage.session.get(STORAGE_KEYS.EXECUTION_STATE);
    const state = data[STORAGE_KEYS.EXECUTION_STATE];
    if (!state || typeof state !== 'object') {
      return createIdleState();
    }
    return {
      ...createIdleState(),
      ...state,
    };
  }

  async function saveExecutionState(state) {
    await chrome.storage.session.set({ [STORAGE_KEYS.EXECUTION_STATE]: state });
    return state;
  }

  root.WAR_STORAGE = {
    validateFlow,
    getFlows,
    getFlowById,
    saveFlow,
    deleteFlow,
    getDefaultReplayConfig,
    saveDefaultReplayConfig,
    getExecutionState,
    saveExecutionState,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
