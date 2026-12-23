import type { CSSProperties, IframeHTMLAttributes, RefObject } from 'react';

const slotStyle: CSSProperties = { width: '100%', height: '120px' };
const inlineFrameStyle: CSSProperties = {
  position: 'static',
  display: 'block',
  width: '100%',
  height: '100%',
  maxWidth: 'none',
  maxHeight: 'none',
  margin: '0',
  padding: '0',
  border: 'none',
  background: 'transparent',
};

interface CheckoutSlotProps extends IframeHTMLAttributes<HTMLIFrameElement> {
  frameRef: RefObject<HTMLIFrameElement>;
  slotRef?: RefObject<HTMLDivElement>;
}

export function CheckoutSlot({ frameRef, slotRef, ...frameProps }: CheckoutSlotProps) {
  if (!slotRef) return <iframe {...frameProps} ref={frameRef} />;
  return (
    <div ref={slotRef} style={slotStyle}>
      <iframe {...frameProps} ref={frameRef} style={inlineFrameStyle} />
    </div>
  );
}
