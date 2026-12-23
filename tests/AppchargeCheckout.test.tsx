/** @jest-environment jsdom */
import { StrictMode } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import AppchargeCheckout, { Mode } from '../src/components/ui/AppchargeCheckout';

jest.mock('../src/components/ui/AppchargeCheckout/styles.scss', () => ({}));

const origin = 'https://checkout.example';
const checkoutUrl = `${origin}/session?locale=fr#boot=test`;
const dimensions = 'appcharge_checkout_dimensions_changed';
const overlay = 'appcharge_checkout_overlay_changed';

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  jest.restoreAllMocks();
});

function renderCheckout(mode?: Mode, {
  url = checkoutUrl,
  onOpen = jest.fn(),
  onDimensionsChanged = jest.fn(),
  onPaymentIntentFailed = jest.fn(),
  onPaymentIntentSuccess = jest.fn(),
  onOrderCompletedSuccessfully = jest.fn(),
} = {}) {
  act(() => {
    root.render(
      <StrictMode>
        <AppchargeCheckout
          checkoutUrl={url}
          referrerUrl={location.href}
          mode={mode}
          onOpen={onOpen}
          onDimensionsChanged={onDimensionsChanged}
          onPaymentIntentFailed={onPaymentIntentFailed}
          onPaymentIntentSuccess={onPaymentIntentSuccess}
          onOrderCompletedSuccessfully={onOrderCompletedSuccessfully}
        />
      </StrictMode>
    );
  });
  const frame = host.querySelector('iframe')!;
  const send = (event: string, params = {}, overrides: MessageEventInit = {}) => {
    window.dispatchEvent(new MessageEvent('message', {
      origin, source: frame.contentWindow, data: { event, params }, ...overrides,
    }));
  };
  return {
    frame, send, onOpen, onDimensionsChanged,
    onPaymentIntentFailed, onPaymentIntentSuccess, onOrderCompletedSuccessfully,
  };
}

it.each([undefined, 'mobile-sdk'] as const)('keeps normal iframe behavior for mode %s', (mode) => {
  const { frame, send, onOpen, onDimensionsChanged, onOrderCompletedSuccessfully } = renderCheckout(mode);
  expect(frame.parentElement).toBe(host);
  expect(new URL(frame.src).searchParams.get('mode')).toBe(mode ?? null);
  expect(frame.getAttribute('allow')).toBe('payment *');
  send(dimensions, { height: 170 });
  expect(onDimensionsChanged).toHaveBeenCalledWith({ height: 170 });
  expect(host.style.height).toBe('');
  send('appcharge_checkout_opened');
  send('appcharge_order_completed_success', { orderId: 'order' });
  expect(onOpen).toHaveBeenCalledTimes(1);
  expect(onOrderCompletedSuccessfully).toHaveBeenCalledWith({ orderId: 'order' });
});

it.each([undefined, 'mobile-sdk', 'headless'] as const)('updates only the dimensions callback without resubscribing in mode %s', (mode) => {
  const first = renderCheckout(mode);
  const add = jest.spyOn(window, 'addEventListener');
  const remove = jest.spyOn(window, 'removeEventListener');
  const next = renderCheckout(mode, { ...first, onDimensionsChanged: jest.fn() });
  expect(next.frame).toBe(first.frame);
  expect(add.mock.calls.filter(([event]) => event === 'message')).toHaveLength(0);
  expect(remove.mock.calls.filter(([event]) => event === 'message')).toHaveLength(0);
  next.send(dimensions, { height: 175 });
  expect(first.onDimensionsChanged).not.toHaveBeenCalled();
  expect(next.onDimensionsChanged).toHaveBeenCalledTimes(1);
});

it('forwards each payment attempt once across rerenders and 3DS', () => {
  const first = mountHeadless();
  first.send('appcharge_payment_intent_failed', { reason: 'declined' });
  first.open();
  first.ready();
  const retry = renderCheckout('headless');
  first.close();
  retry.send('appcharge_payment_intent_failed', { reason: 'declined' });
  retry.send('appcharge_payment_intent_success', { orderId: 'order' });
  expect(first.onPaymentIntentFailed).toHaveBeenCalledTimes(1);
  expect(first.onPaymentIntentSuccess).not.toHaveBeenCalled();
  expect(retry.onPaymentIntentFailed).toHaveBeenCalledTimes(1);
  expect(retry.onPaymentIntentSuccess).toHaveBeenCalledTimes(1);
  expect(retry.onPaymentIntentSuccess).toHaveBeenCalledWith({ orderId: 'order' });
});

it('discards a pending height and closes the old overlay when the session changes', () => {
  const first = mountHeadless();
  first.open();
  first.ready();
  first.send(dimensions, { height: 175 });
  const next = renderCheckout('headless', { url: `${origin}/next` });
  first.close();
  expect(first.port.close).toHaveBeenCalledTimes(1);
  expect(next.frame.style.position).toBe('static');
  expect(first.onDimensionsChanged).not.toHaveBeenCalled();
  expect(next.onDimensionsChanged).not.toHaveBeenCalled();
  next.send(dimensions, { height: 175 });
  expect(next.onDimensionsChanged).toHaveBeenCalledTimes(1);
});

it('restores the cart on a 3DS iframe reload without applying the old pending height', () => {
  host.style.overflow = 'auto';
  const { frame, slot, port, send, open, ready, onDimensionsChanged } = mountHeadless();
  frame.dispatchEvent(new Event('load'));
  send(dimensions, { height: 110 });
  open();
  ready();
  send(dimensions, { height: 300 });
  expect(frame.style.position).toBe('fixed');
  expect(host.style.overflow).toBe('hidden');

  frame.dispatchEvent(new Event('load'));
  expect(port.close).toHaveBeenCalledTimes(1);
  expect(frame.style.position).toBe('static');
  expect(host.style.overflow).toBe('auto');
  expect(document.documentElement.style.overflow).toBe('');
  expect(slot.style.height).toBe('110px');
  send(dimensions, { height: 140 });
  expect(slot.style.height).toBe('140px');
  expect(onDimensionsChanged.mock.calls).toEqual([[{ height: 110 }], [{ height: 140 }]]);
});

it('keeps an early challenge on first load but ignores late ready after reload', () => {
  const { frame, port, open, ready } = mountHeadless();
  open();
  frame.dispatchEvent(new Event('load'));
  expect(port.close).not.toHaveBeenCalled();
  frame.dispatchEvent(new Event('load'));
  ready();
  expect(port.close).toHaveBeenCalledTimes(1);
  expect(frame.style.position).toBe('static');
});

it('reports a rounded height once per change and resets for a new checkout', () => {
  const { send, onDimensionsChanged } = renderCheckout('headless');
  send(dimensions, { height: 99.5 });
  send(dimensions, { height: 100 });
  send(dimensions, { height: 120 });
  send(dimensions, { height: 100 });
  const next = renderCheckout('headless', { url: `${origin}/next`, onDimensionsChanged });
  next.send(dimensions, { height: 100 });
  expect(onDimensionsChanged.mock.calls).toEqual([
    [{ height: 100 }], [{ height: 120 }], [{ height: 100 }], [{ height: 100 }],
  ]);
});

function mountHeadless() {
  const checkout = renderCheckout('headless');
  const { frame, send } = checkout;
  const port = { postMessage: jest.fn(), close: jest.fn() } as unknown as MessagePort;
  const open = (overrides?: MessageEventInit) =>
    send(overlay, { reason: '3ds', active: true }, { ports: [port], ...overrides });
  const ready = () => port.onmessage?.(new MessageEvent('message', { data: 'ready' }));
  const close = () => send(overlay, { reason: '3ds', active: false });
  return { ...checkout, slot: frame.parentElement!, port, open, ready, close };
}

it('passes headless mode through the URL and sizes the slot to valid checkout heights', () => {
  const { frame, slot, send, onDimensionsChanged } = mountHeadless();
  const url = new URL(frame.src);
  expect(url.searchParams.get('mode')).toBe('headless');
  expect(url.searchParams.get('locale')).toBe('fr');
  expect(url.hash).toBe('#boot=test');
  expect(frame.style.position).toBe('static');
  send(dimensions, { height: 150.3 });
  expect(slot.style.height).toBe('151px');
  send(dimensions, { height: Infinity });
  send(dimensions, { height: -1 });
  send(dimensions, { height: 200 }, { source: window });
  send(dimensions, { height: 200 }, { origin: 'https://other.example' });
  expect(slot.style.height).toBe('151px');
  expect(onDimensionsChanged).toHaveBeenCalledTimes(1);
  expect(onDimensionsChanged).toHaveBeenCalledWith({ height: 151 });
});

it('ignores foreign overlay requests and late acknowledgements after cancellation', () => {
  const { frame, port, open, ready, close } = mountHeadless();
  open({ origin: 'https://other.example' });
  open({ source: window });
  open({ ports: [] });
  expect(port.postMessage).not.toHaveBeenCalled();
  open();
  close();
  ready();
  expect(port.close).toHaveBeenCalledTimes(1);
  expect(frame.style.position).toBe('static');
  expect(document.documentElement.style.overflow).toBe('');
});

it('defers height changes from the initial request and applies only the last valid height on close', () => {
  const { slot, send, open, ready, close, onDimensionsChanged } = mountHeadless();
  send(dimensions, { height: 90 });
  onDimensionsChanged.mockClear();
  open();
  send(dimensions, { height: 120 });
  expect(slot.style.height).toBe('90px');
  expect(onDimensionsChanged).not.toHaveBeenCalled();
  ready();
  send(dimensions, { height: 135.4 });
  send(dimensions, { height: 0 });
  expect(slot.style.height).toBe('90px');
  expect(onDimensionsChanged).not.toHaveBeenCalled();
  close();
  expect(slot.style.height).toBe('136px');
  expect(onDimensionsChanged).toHaveBeenCalledTimes(1);
  expect(onDimensionsChanged).toHaveBeenCalledWith({ height: 136 });
  send(dimensions, { height: 80 });
  expect(slot.style.height).toBe('80px');
  expect(onDimensionsChanged).toHaveBeenLastCalledWith({ height: 80 });
});

it('reports the first measured height after close even if it matches the placeholder', () => {
  const { send, open, ready, close, onDimensionsChanged } = mountHeadless();
  open();
  ready();
  send(dimensions, { height: 120 });
  expect(onDimensionsChanged).not.toHaveBeenCalled();
  close();
  expect(onDimensionsChanged).toHaveBeenCalledWith({ height: 120 });
});

it('does not notify on close when the inline height is unchanged', () => {
  const { send, open, ready, close, onDimensionsChanged } = mountHeadless();
  send(dimensions, { height: 100 });
  open();
  ready();
  send(dimensions, { height: 180 });
  send(dimensions, { height: 100 });
  close();
  expect(onDimensionsChanged).toHaveBeenCalledTimes(1);
});

it('keeps the overlay active across callback changes and notifies the latest listener after close', () => {
  const { frame, port, send, open, ready, close, onDimensionsChanged } = mountHeadless();
  open();
  ready();
  send(dimensions, { height: 180 });
  const nextListener = jest.fn();
  renderCheckout('headless', { onDimensionsChanged: nextListener });
  expect(frame.style.position).toBe('fixed');
  expect(nextListener).not.toHaveBeenCalled();
  close();
  close();
  send(dimensions, { height: 180 });
  expect(port.close).toHaveBeenCalledTimes(1);
  expect(onDimensionsChanged).not.toHaveBeenCalled();
  expect(nextListener).toHaveBeenCalledTimes(1);
  expect(nextListener).toHaveBeenCalledWith({ height: 180 });
});

it('reports updated cart bounds only while the overlay is expanded', () => {
  const { slot, port, open, ready, close } = mountHeadless();
  open();
  window.dispatchEvent(new Event('resize'));
  expect(port.postMessage).toHaveBeenCalledTimes(1);
  ready();
  const bounds = { left: 0, top: 250, width: 375, height: 100 };
  jest.spyOn(slot, 'getBoundingClientRect').mockReturnValue(bounds as DOMRect);
  window.dispatchEvent(new Event('resize'));
  expect(port.postMessage).toHaveBeenLastCalledWith(bounds);
  host.dispatchEvent(new Event('scroll'));
  expect(port.postMessage).toHaveBeenCalledTimes(4);
  close();
  window.dispatchEvent(new Event('resize'));
  host.dispatchEvent(new Event('scroll'));
  expect(port.postMessage).toHaveBeenCalledTimes(4);
});

it('falls back to a fixed iframe when the browser rejects top-layer promotion', () => {
  const { frame, open, ready, close } = mountHeadless();
  Object.defineProperty(frame, 'showPopover', {
    value: () => { throw new DOMException('Popover unavailable', 'InvalidStateError'); },
  });
  open();
  ready();
  expect(frame.hasAttribute('popover')).toBe(false);
  expect(frame.style.position).toBe('fixed');
  close();
  expect(frame.style.position).toBe('static');
  expect(document.documentElement.style.overflow).toBe('');
});

it('expands the same frame only after ready and restores the latest height without reopening checkout', () => {
  const { frame, slot, port, open, ready, close, send, onOpen, onOrderCompletedSuccessfully } = mountHeadless();
  const bounds = { left: 750, top: 200, width: 400, height: 100 };
  jest.spyOn(slot, 'getBoundingClientRect').mockReturnValue(bounds as DOMRect);
  send('appcharge_checkout_opened');
  send(dimensions, { height: 100 });
  open();
  expect(port.postMessage).toHaveBeenCalledWith({ ...bounds, prepare: true });
  expect(frame.style.position).toBe('static');
  ready();
  expect(port.postMessage).toHaveBeenLastCalledWith(bounds);
  expect(frame.style.position).toBe('fixed');
  expect(document.documentElement.style.overflow).toBe('hidden');
  send(dimensions, { height: 180 });
  expect(slot.style.height).toBe('100px');
  close();
  expect(host.querySelector('iframe')).toBe(frame);
  expect(frame.style.position).toBe('static');
  expect(slot.style.height).toBe('180px');
  expect(document.documentElement.style.overflow).toBe('');
  send('appcharge_order_completed_success', { orderId: 'order' });
  expect(onOrderCompletedSuccessfully).toHaveBeenCalledWith({ orderId: 'order' });
  expect(onOpen).toHaveBeenCalledTimes(1);
});

it('restores the publisher scroll container if unmounted during a challenge', () => {
  host.style.overflow = 'auto';
  const { open, ready, port, send, onDimensionsChanged } = mountHeadless();
  open();
  ready();
  send(dimensions, { height: 175 });
  expect(host.style.overflow).toBe('hidden');
  act(() => root.render(null));
  expect(onDimensionsChanged).not.toHaveBeenCalled();
  expect(host.style.overflow).toBe('auto');
  expect(document.documentElement.style.overflow).toBe('');
  expect(port.close).toHaveBeenCalledTimes(1);
});
