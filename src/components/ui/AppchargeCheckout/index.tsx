import { useEffect } from 'react';
import { enableLiquidGlassFix } from '../../../utils/liquid-glass';
import { CheckoutRedirect } from './checkoutRedirect';
import { CheckoutSlot } from './checkoutSlot';
import { useCheckoutLayout } from './useCheckoutLayout';
import './styles.scss';

export interface Product {
  name: string;
  sku: string;
  amount: string | number;
}

export interface EventParams {
  orderId: string;
  orderExternalId: string;
  date: string;
  sessionId: string;
  purchaseInvoiceId: string;
  appChargePaymentId: string;
  bundleName: string;
  bundleId: string;
  bundleSKU: string;
  products: Product[];
  totalSum: number;
  totalSumCurrency: string;
  paymentMethodName: string;
  previousPaymentMethodName?: string;
  userId?: string;
  userCountry?: string;
  reason?: string;
}

export enum EFEEvent {
  ORDER_CREATED = 'appcharge_order_created',
  PAYMENT_INTENT_SUCCESS = 'appcharge_payment_intent_success',
  PAYMENT_INTENT_FAILED = 'appcharge_payment_intent_failed',
  ORDER_COMPLETED_SUCCESS = 'appcharge_order_completed_success',
  ORDER_COMPLETED_FAILED = 'appcharge_order_completed_failed',
  CLOSE_CHECKOUT = 'appcharge_close_checkout',
  CHECKOUT_OPENED = 'appcharge_checkout_opened',
  DIMENSIONS_CHANGED = 'appcharge_checkout_dimensions_changed',
  OVERLAY_EVENT = 'appcharge_checkout_overlay_changed',
  APPCHARGE_THEME = 'appcharge_theme',
  ON_PAYMENT_INTENT = 'appcharge_on_payment_intent',
  ON_PAYMENT_BUTTON_CLICKED = 'appcharge_on_payment_button_clicked',
  PAYMENT_METHOD_SELECTED = 'appcharge_payment_method_selected',
  PAYMENT_METHOD_READY = 'appcharge_payment_method_ready',
}

interface FEMessage {
  event: EFEEvent;
  params: any;
}

export type Mode = 'headless' | 'redirect';

export type CheckoutStyle = {
  overlayBackgroundColor?: string;
}

export type Customization = {
  expandProductList?: boolean;
}

export interface AppchargeCheckoutProps {
  checkoutUrl: string;
  referrerUrl: string;
  sourceVersion?: string;
  locale?: string;
  playerId?: string;
  mode?: Mode;
  checkoutStyle?: CheckoutStyle;
  customization?: Customization;
  onOpen?: () => void;
  onClose?: (params: Partial<EventParams>) => void;
  onInitialLoad?: () => void;
  /** Headless only. Reports whether the payment method is ready for interaction. */
  onReady?: (params: { paymentMethodName: string; isAvailable: boolean }) => void;
  /** Inline height in pixels. During 3DS, only the final changed height is reported after close. */
  onDimensionsChanged?: (params: { height: number }) => void;
  onOrderCreated?: (params: Partial<EventParams>) => void;
  onPaymentButtonClicked?: (params: Partial<EventParams>) => void;
  onPaymentIntent?: (params: Partial<EventParams>) => void;
  onPaymentMethodSelected?: (params: Partial<EventParams>) => void;
  onPaymentIntentFailed?: (params: Partial<EventParams>) => void;
  onOrderCompletedFailed?: (params: Partial<EventParams>) => void;
  onPaymentIntentSuccess?: (params: Partial<EventParams>) => void;
  onOrderCompletedSuccessfully?: (params: Partial<EventParams>) => void;
}

function AppchargeCheckout(props: AppchargeCheckoutProps) {
  const { checkoutUrl, playerId, sourceVersion, locale, mode, checkoutStyle, customization } = props;
  const sdkVersion = 'process.env.sdkVersion';
  const checkoutUrlWithParams = buildURLWithQueryParams(checkoutUrl, {
    sdkVersion,
    sourceVersion,
    locale,
    playerId,
    mode,
    checkoutStyle,
    customization,
  });

  if (mode === 'redirect') return <CheckoutRedirect url={checkoutUrlWithParams} />;
  return <CheckoutFrame {...props} checkoutUrlWithParams={checkoutUrlWithParams} />;
}

interface CheckoutFrameProps extends AppchargeCheckoutProps {
  checkoutUrlWithParams: string;
}

function CheckoutFrame({
  checkoutUrl,
  checkoutUrlWithParams,
  mode,
  onClose,
  onOpen,
  onInitialLoad,
  onReady,
  onDimensionsChanged,
  onOrderCreated,
  onPaymentButtonClicked,
  onPaymentIntent,
  onPaymentMethodSelected,
  onPaymentIntentFailed,
  onPaymentIntentSuccess,
  onOrderCompletedFailed,
  onOrderCompletedSuccessfully,
}: CheckoutFrameProps) {
  const { frameRef, slotRef, updateHeight, updateOverlay } = useCheckoutLayout(
    checkoutUrlWithParams,
    onDimensionsChanged
  );

  useEffect(() => {
    const checkoutBaseUrl = getCheckoutBaseUrl(checkoutUrl);
    const eventHandler = ({ origin, source, data, ports }: MessageEvent<FEMessage>) => {
      if (origin !== checkoutBaseUrl) return;
      const { params, event } = data;
      switch (event) {
        case EFEEvent.DIMENSIONS_CHANGED:
          if (isFromCheckoutFrame(source, frameRef.current)) updateHeight(params?.height);
          break;
        case EFEEvent.OVERLAY_EVENT:
          if (isFromCheckoutFrame(source, frameRef.current) && params?.reason === '3ds') {
            updateOverlay(params.active, ports[0]);
          }
          break;
        case EFEEvent.ORDER_CREATED:
          onOrderCreated?.(params);
          break;
        case EFEEvent.ORDER_COMPLETED_FAILED:
          onOrderCompletedFailed?.(params);
          break;
        case EFEEvent.ORDER_COMPLETED_SUCCESS:
          onOrderCompletedSuccessfully?.(params);
          break;
        case EFEEvent.PAYMENT_INTENT_FAILED:
          onPaymentIntentFailed?.(params);
          break;
        case EFEEvent.PAYMENT_INTENT_SUCCESS:
          onPaymentIntentSuccess?.(params);
          break;
        case EFEEvent.ON_PAYMENT_BUTTON_CLICKED:
          onPaymentButtonClicked?.(params);
          break;
        case EFEEvent.ON_PAYMENT_INTENT:
          onPaymentIntent?.(params);
          break;
        case EFEEvent.PAYMENT_METHOD_SELECTED:
          onPaymentMethodSelected?.(params);
          break;
        case EFEEvent.PAYMENT_METHOD_READY:
          if (mode !== 'headless' || !isFromCheckoutFrame(source, frameRef.current)) return;
          onReady?.(params);
          break;
        case EFEEvent.CLOSE_CHECKOUT:
          onClose?.(params);
          break;
        case EFEEvent.CHECKOUT_OPENED:
          onOpen?.();
          break;
      }
    };

    window.addEventListener('message', eventHandler);

    return () => {
      window.removeEventListener('message', eventHandler);
    };
  }, [
    checkoutUrl,
    mode,
    frameRef,
    updateHeight,
    updateOverlay,
    onReady,
    onOrderCreated,
    onPaymentButtonClicked,
    onPaymentIntent,
    onPaymentMethodSelected,
    onPaymentIntentFailed,
    onPaymentIntentSuccess,
    onOrderCompletedFailed,
    onOrderCompletedSuccessfully,
  ]);

  // iOS 26 Safari "Liquid Glass": on iOS/iPadOS 26+ only, opt the host page into
  // `viewport-fit=cover` so the full-screen iframe extends behind the translucent
  // toolbar (no white band). Reverted on unmount; a hard no-op everywhere else.
  useEffect(() => enableLiquidGlassFix(), []);

  return (
    <CheckoutSlot
      frameRef={frameRef}
      slotRef={mode === 'headless' ? slotRef : undefined}
      src={checkoutUrlWithParams}
      className="iframe"
      title="checkout"
      allow="payment *"
      onLoad={() => onInitialLoad?.()}
    />
  );
}

function getCheckoutBaseUrl(checkoutUrl: string) {
  const { origin } = new URL(checkoutUrl);
  return origin;
}

function isFromCheckoutFrame(source: MessageEvent['source'], frame: HTMLIFrameElement | null): boolean {
  return source !== null && source === frame?.contentWindow;
}

interface CheckoutURLQueryParams {
  sdkVersion: string;
  sourceVersion?: string;
  locale?: string;
  playerId?: string;
  mode?: Mode;
  checkoutStyle?: CheckoutStyle;
  customization?: Customization;
}

function buildURLWithQueryParams(checkoutUrl: string, params: CheckoutURLQueryParams): string {
  const url = new URL(checkoutUrl);

  // Required params
  url.searchParams.set('sdk-version', `react-${params.sdkVersion}`);

  // Optional params
  if (params.sourceVersion) {
    url.searchParams.set('source-version', params.sourceVersion);
  }
  if (params.locale) {
    url.searchParams.set('locale', params.locale);
  }
  if (params.playerId) {
    url.searchParams.set('player_id', params.playerId);
  }
  if (params.mode === 'headless' || params.mode === 'redirect') {
    url.searchParams.set('mode', params.mode);
  }
  if (params.checkoutStyle?.overlayBackgroundColor) {
    url.searchParams.set('overlay-background-color', params.checkoutStyle.overlayBackgroundColor);
  }
  if (params.customization) {
    try {
      url.searchParams.set('customization', JSON.stringify(params.customization));
    } catch {
      // Silently fail if customization cannot be stringified
    }
  }

  return url.toString();
}

export default AppchargeCheckout;
