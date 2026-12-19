(function (root) {
  'use strict';

  const { MSG, STATUS, REPLAY_MODES, STORAGE_KEYS } = root.WAR_CONSTANTS;

  const els = {
    statusBadge: document.getElementById('status-badge'),
    errorBanner: document.getElementById('error-banner'),
    errorText: document.getElementById('error-text'),
    clearErrorBtn: document.getElementById('clear-error-btn'),

    recordCount: document.getElementById('record-count'),
    startRecordBtn: document.getElementById('start-record-btn'),
    stopRecordBtn: document.getElementById('stop-record-btn'),
    saveFlowBox: document.getElementById('save-flow-box'),
    flowNameInput: document.getElementById('flow-name-input'),
    confirmSaveBtn: document.getElementById('confirm-save-btn'),

    replayProgress: document.getElementById('replay-progress'),
    flowSelect: document.getElementById('flow-select'),
    modeRadios: document.querySelectorAll('input[name="replay-mode"]'),
    loopOptions: document.getElementById('loop-options'),
    repeatCountWrap: document.getElementById('repeat-count-wrap'),
    repeatCountInput: document.getElementById('repeat-count-input'),
    loopDelayInput: document.getElementById('loop-delay-input'),
    startReplayBtn: document.getElementById('start-replay-btn'),
    stopReplayBtn: document.getElementById('stop-replay-btn'),

    flowsTotal: document.getElementById('flows-total'),
    flowsList: document.getElementById('flows-list'),

    flowEditor: document.getElementById('flow-editor'),
    closeEditorBtn: document.getElementById('close-editor-btn'),
    editFlowName: document.getElementById('edit-flow-name'),
    stepsList: document.getElementById('steps-list'),
    saveEditorBtn: document.getElementById('save-editor-btn'),
  };

  let currentState = null;
  let flows = [];
  let pendingSavedFlow = null;
  let editingFlow = null;

  function sendMessage(type, payload = {}) {
    return chrome.runtime.sendMessage({ type, payload });
  }

  async function getActiveTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab || null;
  }

  function showError(msg) {
    els.errorText.textContent = msg;
    els.errorBanner.classList.remove('hidden');
  }

  function hideError() {
    els.errorBanner.classList.add('hidden');
    els.errorText.textContent = '';
  }

  function getSelectedMode() {
    const checked = Array.from(els.modeRadios).find((r) => r.checked);
    return checked ? checked.value : REPLAY_MODES.ONCE;
  }

  function setSelectedMode(mode) {
    els.modeRadios.forEach((r) => {
      r.checked = r.value === mode;
    });
    updateLoopOptionsVisibility();
  }

  function updateLoopOptionsVisibility() {
    const mode = getSelectedMode();
    if (mode === REPLAY_MODES.ONCE) {
      els.loopOptions.classList.add('hidden');
    } else {
      els.loopOptions.classList.remove('hidden');
      if (mode === REPLAY_MODES.COUNT) {
        els.repeatCountWrap.classList.remove('hidden');
      } else {
        els.repeatCountWrap.classList.add('hidden');
      }
    }
  }

  function renderState(state) {
    currentState = state;
    const isRecording = state.status === STATUS.RECORDING;
    const isReplaying = state.status === STATUS.REPLAYING;
    const isError = state.status === STATUS.ERROR;

    els.statusBadge.className = `badge badge-${state.status}`;
    if (isRecording) els.statusBadge.textContent = 'Đang ghi';
    else if (isReplaying) els.statusBadge.textContent = 'Đang phát';
    else if (isError) els.statusBadge.textContent = 'Lỗi';
    else els.statusBadge.textContent = 'Sẵn sàng';

    if (isError && state.errorMessage) {
      showError(state.errorMessage);
    }

    els.recordCount.textContent = `${(state.recordingBuffer || []).length} bước`;
    els.startRecordBtn.classList.toggle('hidden', isRecording);
    els.stopRecordBtn.classList.toggle('hidden', !isRecording);
    els.startRecordBtn.disabled = isReplaying;

    els.startReplayBtn.classList.toggle('hidden', isReplaying);
    els.stopReplayBtn.classList.toggle('hidden', !isReplaying);
    els.startReplayBtn.disabled = isRecording || flows.length === 0;

    if (isReplaying) {
      const cfg = state.replayConfig || {};
      const loopLabel =
        cfg.mode === REPLAY_MODES.COUNT
          ? `Vòng ${state.currentLoop}/${cfg.repeatCount}`
          : cfg.mode === REPLAY_MODES.INFINITE
            ? `Vòng ${state.currentLoop} · ∞`
            : '1 lần';
      els.replayProgress.textContent = `${loopLabel} · Bước ${state.currentStepIndex + 1}/${state.totalSteps}`;
    } else {
      els.replayProgress.textContent = '';
    }
  }

  function renderFlows() {
    const prevSelected = els.flowSelect.value;
    els.flowSelect.innerHTML = '';
    els.flowsList.innerHTML = '';
    els.flowsTotal.textContent = String(flows.length);

    if (flows.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = '-- Chưa có kịch bản nào --';
      els.flowSelect.appendChild(opt);

      const emptyLi = document.createElement('li');
      emptyLi.className = 'muted';
      emptyLi.textContent = 'Hãy nhấn "Bắt đầu ghi" để tạo kịch bản đầu tiên.';
      els.flowsList.appendChild(emptyLi);
      els.startReplayBtn.disabled = true;
      return;
    }

    flows.forEach((flow) => {
      const opt = document.createElement('option');
      opt.value = flow.id;
      opt.textContent = `${flow.name} (${flow.actions.length} bước)`;
      els.flowSelect.appendChild(opt);

      const li = document.createElement('li');
      li.className = 'flow-item';

      const meta = document.createElement('div');
      meta.className = 'flow-meta';

      const nameDiv = document.createElement('div');
      nameDiv.className = 'flow-name';
      nameDiv.textContent = flow.name;

      const subDiv = document.createElement('div');
      subDiv.className = 'flow-sub';
      subDiv.textContent = `${flow.actions.length} bước`;

      meta.appendChild(nameDiv);
      meta.appendChild(subDiv);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'flow-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-icon';
      editBtn.title = 'Xem / Sửa';
      editBtn.textContent = '✎';
      editBtn.addEventListener('click', () => openFlowEditor(flow));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-icon';
      delBtn.title = 'Xóa kịch bản';
      delBtn.textContent = '🗑';
      delBtn.addEventListener('click', () => handleDeleteFlow(flow));

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(delBtn);

      li.appendChild(meta);
      li.appendChild(actionsDiv);
      els.flowsList.appendChild(li);
    });

    if (prevSelected && flows.some((f) => f.id === prevSelected)) {
      els.flowSelect.value = prevSelected;
    } else {
      els.flowSelect.value = flows[0].id;
    }

    if (currentState) {
      els.startReplayBtn.disabled = currentState.status !== STATUS.IDLE && currentState.status !== STATUS.ERROR;
    }
  }

  function openFlowEditor(flow) {
    editingFlow = JSON.parse(JSON.stringify(flow));
    els.editFlowName.value = editingFlow.name;
    renderEditorSteps();
    els.flowEditor.classList.remove('hidden');
  }

  function renderEditorSteps() {
    els.stepsList.innerHTML = '';
    if (!editingFlow) return;
    if (editingFlow.actions.length === 0) {
      const li = document.createElement('li');
      li.className = 'muted';
      li.textContent = 'Không còn bước nào.';
      els.stepsList.appendChild(li);
      return;
    }

    editingFlow.actions.forEach((step, idx) => {
      const li = document.createElement('li');
      li.className = 'step-item';

      const labelSpan = document.createElement('span');
      labelSpan.className = 'step-label';
      labelSpan.textContent = `${idx + 1}. ${step.label || step.type}`;
      labelSpan.title = labelSpan.textContent;

      const delayInput = document.createElement('input');
      delayInput.type = 'number';
      delayInput.min = '0';
      delayInput.step = '50';
      delayInput.className = 'step-delay';
      delayInput.title = 'Độ trễ (ms)';
      delayInput.value = String(step.delayMs ?? 300);
      delayInput.addEventListener('change', () => {
        const val = Math.max(0, parseInt(delayInput.value, 10) || 0);
        step.delayMs = val;
        delayInput.value = String(val);
      });

      const delStepBtn = document.createElement('button');
      delStepBtn.type = 'button';
      delStepBtn.className = 'btn-icon';
      delStepBtn.title = 'Xóa bước';
      delStepBtn.textContent = '✕';
      delStepBtn.addEventListener('click', () => {
        editingFlow.actions.splice(idx, 1);
        renderEditorSteps();
      });

      li.appendChild(labelSpan);
      li.appendChild(delayInput);
      li.appendChild(delStepBtn);
      els.stepsList.appendChild(li);
    });
  }

  async function handleDeleteFlow(flow) {
    const res = await sendMessage(MSG.DELETE_FLOW, { flowId: flow.id });
    if (res && res.ok) {
      flows = res.flows || [];
      if (editingFlow && editingFlow.id === flow.id) {
        editingFlow = null;
        els.flowEditor.classList.add('hidden');
      }
      renderFlows();
    }
  }

  async function init() {
    const res = await sendMessage(MSG.GET_STATE);
    if (!res || !res.ok) {
      showError('Không thể tải trạng thái tiện ích.');
      return;
    }

    flows = res.flows || [];
    if (res.defaultConfig) {
      setSelectedMode(res.defaultConfig.mode || REPLAY_MODES.ONCE);
      els.repeatCountInput.value = String(res.defaultConfig.repeatCount || 3);
      els.loopDelayInput.value = String(res.defaultConfig.loopDelayMs ?? 1000);
    }
    renderFlows();
    renderState(res.state);
  }

  els.clearErrorBtn.addEventListener('click', async () => {
    hideError();
    await sendMessage(MSG.CLEAR_ERROR);
  });

  els.startRecordBtn.addEventListener('click', async () => {
    hideError();
    els.saveFlowBox.classList.add('hidden');
    const tab = await getActiveTab();
    if (!tab) {
      showError('Không tìm thấy tab đang hoạt động.');
      return;
    }
    const res = await sendMessage(MSG.START_RECORDING, { tabId: tab.id, url: tab.url });
    if (!res || !res.ok) {
      showError(res?.error || 'Không thể bắt đầu ghi.');
      return;
    }
    renderState(res.state);
  });

  els.stopRecordBtn.addEventListener('click', async () => {
    hideError();
    const res = await sendMessage(MSG.STOP_RECORDING, { save: true });
    if (!res || !res.ok) {
      showError(res?.error || 'Không thể dừng ghi.');
      return;
    }
    renderState(res.state);
    if (res.flow) {
      pendingSavedFlow = res.flow;
      els.flowNameInput.value = res.flow.name;
      els.saveFlowBox.classList.remove('hidden');
      const stateRes = await sendMessage(MSG.GET_STATE);
      if (stateRes && stateRes.ok) {
        flows = stateRes.flows || [];
        renderFlows();
        els.flowSelect.value = res.flow.id;
      }
    } else if (res.recordedCount === 0) {
      showError('Chưa có thao tác nào được ghi lại.');
    }
  });

  els.confirmSaveBtn.addEventListener('click', async () => {
    if (!pendingSavedFlow) return;
    const newName = els.flowNameInput.value.trim();
    if (!newName) {
      showError('Vui lòng nhập tên kịch bản.');
      return;
    }
    const res = await sendMessage(MSG.SAVE_FLOW, {
      flow: { ...pendingSavedFlow, name: newName },
    });
    if (!res || !res.ok) {
      showError(res?.error || 'Không thể lưu tên kịch bản.');
      return;
    }
    flows = res.flows || [];
    pendingSavedFlow = null;
    els.saveFlowBox.classList.add('hidden');
    renderFlows();
    els.flowSelect.value = res.flow.id;
  });

  els.modeRadios.forEach((radio) => {
    radio.addEventListener('change', updateLoopOptionsVisibility);
  });

  els.startReplayBtn.addEventListener('click', async () => {
    hideError();
    const flowId = els.flowSelect.value;
    if (!flowId) {
      showError('Vui lòng chọn một kịch bản để phát lại.');
      return;
    }
    const mode = getSelectedMode();
    const repeatCount = parseInt(els.repeatCountInput.value, 10);
    const loopDelayMs = parseInt(els.loopDelayInput.value, 10);

    if (mode === REPLAY_MODES.COUNT && (!Number.isInteger(repeatCount) || repeatCount < 1)) {
      showError('Số lần lặp phải là số nguyên dương (>= 1).');
      return;
    }
    if (Number.isNaN(loopDelayMs) || loopDelayMs < 0) {
      showError('Thời gian nghỉ giữa vòng phải >= 0 ms.');
      return;
    }

    const tab = await getActiveTab();
    if (!tab) {
      showError('Không tìm thấy tab đang hoạt động.');
      return;
    }

    const res = await sendMessage(MSG.START_REPLAY, {
      tabId: tab.id,
      flowId,
      config: {
        mode,
        repeatCount: mode === REPLAY_MODES.COUNT ? repeatCount : 1,
        loopDelayMs,
      },
    });

    if (!res || !res.ok) {
      showError(res?.error || 'Không thể bắt đầu phát lại.');
      return;
    }
    renderState(res.state);
  });

  els.stopReplayBtn.addEventListener('click', async () => {
    const res = await sendMessage(MSG.STOP_REPLAY);
    if (res && res.ok && res.state) {
      renderState(res.state);
    }
  });

  els.closeEditorBtn.addEventListener('click', () => {
    editingFlow = null;
    els.flowEditor.classList.add('hidden');
  });

  els.saveEditorBtn.addEventListener('click', async () => {
    if (!editingFlow) return;
    const trimmed = els.editFlowName.value.trim();
    if (!trimmed) {
      showError('Tên kịch bản không được để trống.');
      return;
    }
    editingFlow.name = trimmed;
    const res = await sendMessage(MSG.SAVE_FLOW, { flow: editingFlow });
    if (!res || !res.ok) {
      showError(res?.error || 'Không thể lưu chỉnh sửa.');
      return;
    }
    flows = res.flows || [];
    editingFlow = null;
    els.flowEditor.classList.add('hidden');
    renderFlows();
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (message && message.type === MSG.STATE_UPDATED && message.payload?.state) {
      renderState(message.payload.state);
    }
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' || !changes[STORAGE_KEYS.FLOWS]) return;
    const updatedFlows = Array.isArray(changes[STORAGE_KEYS.FLOWS].newValue)
      ? changes[STORAGE_KEYS.FLOWS].newValue
      : [];
    flows = [...updatedFlows].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    renderFlows();
  });

  init();
})(window);
