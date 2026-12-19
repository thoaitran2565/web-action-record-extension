(function (root) {
  'use strict';

  if (root.__WAR_INITIALIZED__) return;
  root.__WAR_INITIALIZED__ = true;

  const WAR = (root.__WAR__ = root.__WAR__ || {});
  const { MSG, STATUS } = root.WAR_CONSTANTS;

  function formatReplayDetail(stepIndex, totalSteps, currentLoop, targetLoops) {
    const loopPart = targetLoops ? `Vòng ${currentLoop}/${targetLoops}` : `Vòng ${currentLoop} · ∞`;
    return `${loopPart} · Bước ${stepIndex + 1}/${totalSteps}`;
  }

  async function runStep(payload) {
    const {
      action,
      stepIndex,
      totalSteps,
      currentLoop,
      targetLoops,
      timeoutMs,
      speedMultiplier,
    } = payload;

    WAR.hud.showHud(
      'replaying',
      'Đang phát lại...',
      formatReplayDetail(stepIndex, totalSteps, currentLoop, targetLoops)
    );

    try {
      await WAR.replayer.executeStep(action, { timeoutMs, speedMultiplier });
      const res = await chrome.runtime.sendMessage({
        type: MSG.STEP_COMPLETED,
        payload: { stepIndex },
      });

      if (res && res.ok) {
        if (res.command === 'NEXT_STEP' && res.nextAction) {
          await runStep({
            action: res.nextAction,
            stepIndex: res.nextStepIndex,
            totalSteps: res.totalSteps,
            currentLoop: res.currentLoop,
            targetLoops: res.targetLoops,
            timeoutMs,
            speedMultiplier,
          });
        } else if (res.command === 'DONE' || res.command === 'STOPPED') {
          WAR.hud.hideHud();
        }
      }
    } catch (err) {
      if (err && err.message === 'ABORTED') {
        WAR.hud.hideHud();
        return;
      }
      WAR.hud.hideHud();
      await chrome.runtime
        .sendMessage({
          type: MSG.STEP_ERROR,
          payload: {
            stepIndex,
            message: err?.message || 'Không thể thực hiện bước thao tác.',
          },
        })
        .catch(() => {});
    }
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || !message.type) return false;

    if (message.type === 'PING') {
      sendResponse({ ok: true });
      return false;
    }

    const { type, payload = {} } = message;

    switch (type) {
      case MSG.SET_RECORDING_MODE: {
        if (payload.active) {
          WAR.replayer.abort();
          WAR.recorder.start(payload.count || 0);
        } else {
          WAR.recorder.stop();
        }
        sendResponse({ ok: true });
        return false;
      }

      case MSG.EXECUTE_STEP: {
        WAR.recorder.stop();
        runStep(payload);
        sendResponse({ ok: true });
        return false;
      }

      case MSG.ABORT_REPLAY: {
        WAR.replayer.abort();
        sendResponse({ ok: true });
        return false;
      }

      case MSG.SHOW_HUD: {
        WAR.hud.showHud(payload.mode || 'replaying', payload.status, payload.detail);
        sendResponse({ ok: true });
        return false;
      }

      default:
        return false;
    }
  });

  // Hydrate state after page load or navigation
  chrome.runtime
    .sendMessage({ type: MSG.GET_TAB_STATE, payload: {} })
    .then((res) => {
      if (!res || !res.ok || !res.state) return;
      const { state, nextAction } = res;
      if (state.status === STATUS.RECORDING) {
        WAR.recorder.start((state.recordingBuffer || []).length);
      } else if (state.status === STATUS.REPLAYING && nextAction) {
        const cfg = state.replayConfig || {};
        runStep({
          action: nextAction,
          stepIndex: state.currentStepIndex,
          totalSteps: state.totalSteps,
          currentLoop: state.currentLoop,
          targetLoops: cfg.mode === 'count' ? cfg.repeatCount : cfg.mode === 'once' ? 1 : null,
          timeoutMs: cfg.elementTimeoutMs || 10000,
          speedMultiplier: cfg.speedMultiplier || 1,
        });
      }
    })
    .catch(() => {});
})(window);
