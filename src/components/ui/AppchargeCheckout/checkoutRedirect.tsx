import { useEffect } from 'react';

interface CheckoutRedirectProps {
  url: string;
}

export function CheckoutRedirect({ url }: CheckoutRedirectProps) {
  useEffect(() => {
    window.location.assign(url);
  }, [url]);

  return null;
}
