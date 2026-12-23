import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { open3DSOverlay } from './threeDSOverlay';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

interface ActiveOverlay {
  close: () => void;
  verifyConnection: (onDisconnect: () => void) => void;
  pendingHeight?: number;
}

export function useCheckoutLayout(
  src: string,
  onDimensionsChanged?: (params: { height: number }) => void
) {
  const slotRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const overlay = useRef<ActiveOverlay>();
  const lastInlineHeight = useRef<number>();
  const onDimensionsChangedRef = useRef(onDimensionsChanged);

  useBrowserLayoutEffect(() => {
    onDimensionsChangedRef.current = onDimensionsChanged;
  }, [onDimensionsChanged]);

  useBrowserLayoutEffect(() => {
    const headlessFrame = slotRef.current ? frameRef.current : null;
    let isFirstLoad = true;

    const discardOverlay = () => {
      overlay.current?.close();
      overlay.current = undefined;
    };

    const handleFrameLoad = () => {
      if (isFirstLoad) {
        isFirstLoad = false;
        // Hydration may have missed the initial load, so this could already be a reload.
        overlay.current?.verifyConnection(discardOverlay);
        return;
      }

      discardOverlay();
    };

    headlessFrame?.addEventListener('load', handleFrameLoad);
    return () => {
      headlessFrame?.removeEventListener('load', handleFrameLoad);
      discardOverlay();
      lastInlineHeight.current = undefined;
    };
  }, [src]);

  const updateHeight = useCallback((height: number) => {
    if (!Number.isFinite(height) || height <= 0) return;
    const pixels = Math.ceil(height);
    if (overlay.current) {
      overlay.current.pendingHeight = pixels;
      return;
    }
    if (pixels === lastInlineHeight.current) return;
    lastInlineHeight.current = pixels;
    if (slotRef.current) slotRef.current.style.height = `${pixels}px`;
    onDimensionsChangedRef.current?.({ height: pixels });
  }, []);

  const updateOverlay = useCallback((active: boolean, port?: MessagePort) => {
    const slot = slotRef.current;
    const frame = frameRef.current;
    if (!slot || !frame) return;

    if (active === true && port) {
      const pendingHeight = overlay.current?.pendingHeight;
      overlay.current?.close();
      overlay.current = { ...open3DSOverlay(slot, frame, port), pendingHeight };
      return;
    }
    if (active !== false || !overlay.current) return;
    const { close, pendingHeight } = overlay.current;
    close();
    overlay.current = undefined;
    if (pendingHeight !== undefined) updateHeight(pendingHeight);
  }, [updateHeight]);

  return { frameRef, slotRef, updateHeight, updateOverlay };
}
