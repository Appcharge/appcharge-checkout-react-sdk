/**
 * @jest-environment jsdom
 */
import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import AppchargeCheckout, { AppchargeCheckoutProps, EFEEvent } from '.';

jest.mock('./styles.scss', () => ({}));

const CHECKOUT_URL = 'https://checkout.example.com/session?token=abc';

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function render(props: Partial<AppchargeCheckoutProps> = {}) {
  act(() => {
    root.render(<AppchargeCheckout checkoutUrl={CHECKOUT_URL} referrerUrl="https://store.example.com" {...props} />);
  });
}

function getFrame() {
  return container.querySelector('iframe');
}

function getFrameParams() {
  return new URL(getFrame()!.src).searchParams;
}

function postFromCheckout(event: EFEEvent, params: unknown) {
  act(() => {
    window.dispatchEvent(
      new MessageEvent('message', { origin: new URL(CHECKOUT_URL).origin, data: { event, params } })
    );
  });
}

describe('iframe checkout', () => {
  it('renders the checkout URL with the configured params', () => {
    render({
      sourceVersion: '1.2.3',
      locale: 'fr',
      playerId: 'player-1',
      checkoutStyle: { overlayBackgroundColor: 'red' },
      customization: { expandProductList: true },
    });

    expect(getFrame()!.src.startsWith('https://checkout.example.com/session?')).toBe(true);
    expect(Object.fromEntries(getFrameParams())).toEqual({
      token: 'abc',
      'sdk-version': 'react-process.env.sdkVersion',
      'source-version': '1.2.3',
      locale: 'fr',
      player_id: 'player-1',
      'overlay-background-color': 'red',
      customization: '{"expandProductList":true}',
    });
  });

  it('renders without a slot and omits mode by default', () => {
    render();

    expect(getFrame()!.parentElement).toBe(container);
    expect(getFrameParams().has('mode')).toBe(false);
  });

  it('renders inside a slot and sends the mode when headless', () => {
    render({ mode: 'headless' });

    expect(getFrame()!.parentElement).not.toBe(container);
    expect(getFrameParams().get('mode')).toBe('headless');
  });

  it('forwards checkout events to the callbacks', () => {
    const onClose = jest.fn();
    render({ onClose });

    postFromCheckout(EFEEvent.CLOSE_CHECKOUT, { orderId: 'order-1' });

    expect(onClose).toHaveBeenCalledWith({ orderId: 'order-1' });
  });
});

describe('redirect checkout', () => {
  const originalLocation = window.location;
  const assign = jest.fn();

  beforeEach(() => {
    assign.mockClear();
    delete (window as any).location;
    (window as any).location = { assign };
  });

  afterEach(() => {
    (window as any).location = originalLocation;
  });

  function getAssignedParams() {
    return new URL(assign.mock.calls[0][0]).searchParams;
  }

  it('navigates to checkout without rendering an iframe', () => {
    render({ mode: 'redirect', locale: 'fr' });

    expect(getFrame()).toBeNull();
    expect(assign).toHaveBeenCalledTimes(1);
    expect(Object.fromEntries(getAssignedParams())).toEqual({
      token: 'abc',
      'sdk-version': 'react-process.env.sdkVersion',
      locale: 'fr',
      mode: 'redirect',
    });
  });

  it('does not navigate again on re-render with the same URL', () => {
    render({ mode: 'redirect' });
    render({ mode: 'redirect' });

    expect(assign).toHaveBeenCalledTimes(1);
  });
});
