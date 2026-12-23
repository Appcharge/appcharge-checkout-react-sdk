type Cleanup = () => void;

const OVERLAY_CONFIRMATION_TIMEOUT_MS = 1500;

export function open3DSOverlay(slot: HTMLElement, frame: HTMLIFrameElement, port: MessagePort) {
  let exitFullscreen: Cleanup | undefined;
  let confirmationTimeout: number | undefined;
  let pendingReadyReplies = 0;

  requestReady();
  return { verifyConnection, close };

  function verifyConnection(onDisconnect: () => void) {
    confirmationTimeout = window.setTimeout(onDisconnect, OVERLAY_CONFIRMATION_TIMEOUT_MS);
    requestReady();
  }

  function requestReady() {
    pendingReadyReplies++;
    port.onmessage = handleReady;
    port.postMessage({ ...measureSlot(slot), prepare: true });
  }

  function handleReady({ data }: MessageEvent) {
    if (data !== 'ready') return;

    // A reply queued before navigation cannot confirm the post-load request.
    pendingReadyReplies--;
    if (pendingReadyReplies > 0) return;

    port.onmessage = null;
    window.clearTimeout(confirmationTimeout);
    exitFullscreen ??= enterFullscreen(slot, frame, port);
  }

  function close() {
    window.clearTimeout(confirmationTimeout);
    port.onmessage = null;
    port.close();
    exitFullscreen?.();
  }
}

function enterFullscreen(slot: HTMLElement, frame: HTMLIFrameElement, port: MessagePort): Cleanup {
  const restoreScroll = lockAncestorScroll(frame);
  Object.assign(frame.style, { position: 'fixed', inset: '0', zIndex: '2147483647' });
  showInTopLayer(frame);
  const stopTracking = trackSlotBounds(slot, port);

  return () => {
    stopTracking();
    frame.removeAttribute('popover');
    Object.assign(frame.style, { position: 'static', inset: '', zIndex: '' });
    restoreScroll();
  };
}

// The top layer escapes clipped or transformed carts without reloading the iframe.
function showInTopLayer(frame: HTMLIFrameElement & { showPopover?: () => void }) {
  if (!frame.showPopover) return;
  frame.setAttribute('popover', 'manual');
  try {
    frame.showPopover();
  } catch {
    frame.removeAttribute('popover');
  }
}

function trackSlotBounds(slot: HTMLElement, port: MessagePort): Cleanup {
  const reportBounds = () => port.postMessage(measureSlot(slot));
  reportBounds();
  window.addEventListener('resize', reportBounds);
  window.addEventListener('scroll', reportBounds, true);

  return () => {
    window.removeEventListener('resize', reportBounds);
    window.removeEventListener('scroll', reportBounds, true);
  };
}

function measureSlot(slot: HTMLElement) {
  const { left, top, width, height } = slot.getBoundingClientRect();
  return { left, top, width, height };
}

function lockAncestorScroll(frame: HTMLIFrameElement): Cleanup {
  const restoreStyles: Cleanup[] = [];
  for (let ancestor = frame.parentElement; ancestor; ancestor = ancestor.parentElement) {
    if (!isScrollContainer(ancestor)) continue;
    const { style } = ancestor;
    const { overflow, overflowX, overflowY } = style;
    restoreStyles.push(() => Object.assign(style, { overflow, overflowX, overflowY }));
    style.overflow = 'hidden';
  }
  return () => restoreStyles.forEach(restore => restore());
}

function isScrollContainer(element: HTMLElement) {
  if (element === document.documentElement) return true;
  const { overflow, overflowY } = getComputedStyle(element);
  return /auto|scroll/.test(`${overflow} ${overflowY}`);
}
