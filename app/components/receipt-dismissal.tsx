"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { StreamedReaderChildren } from "./streamed-reader-children";

// Closing a receipt closes the dialog immediately while router.push(closeUrl)
// re-checks server eligibility. This context lets ordinary ResearchLink clicks
// strip the closing receipt while that navigation is still in flight, and wraps
// streamed RSC children via StreamedReaderChildren to guard against React #37584.
const ReceiptDismissalContext = createContext({
  dismissedUrl: null as string | null,
  dismiss: (_url: string) => {},
  clear: (_url: string) => {},
});

export function ReceiptDismissalProvider({ children }: { children: ReactNode }) {
  const [dismissedUrl, setDismissedUrl] = useState<string | null>(null);
  const dismiss = useCallback((url: string) => setDismissedUrl(url), []);
  // Cleanup for an older inspector must not clear a newer close intent.
  const clear = useCallback(
    (url: string) => setDismissedUrl(current => (current === url ? null : current)),
    [],
  );
  const value = useMemo(() => ({ dismissedUrl, dismiss, clear }), [dismissedUrl, dismiss, clear]);
  return (
    <ReceiptDismissalContext.Provider value={value}>
      <StreamedReaderChildren>{children}</StreamedReaderChildren>
    </ReceiptDismissalContext.Provider>
  );
}

export const useReceiptDismissal = () => useContext(ReceiptDismissalContext);
