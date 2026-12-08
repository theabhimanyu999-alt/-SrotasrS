import { useState, useEffect, useCallback } from 'react';

// In-memory session tracking (no browser storage)
const loadedSessionTabs = new Set<string>();

/**
 * Simulates 600 to 900ms of loading on first open of each tab, once per session.
 * Subsequent tab visits are instantaneous unless manually refreshed.
 */
export function useTabSessionLoading(tabName: string, duration = 750) {
  const [isLoading, setIsLoading] = useState(() => !loadedSessionTabs.has(tabName));

  useEffect(() => {
    if (!loadedSessionTabs.has(tabName)) {
      const timer = setTimeout(() => {
        loadedSessionTabs.add(tabName);
        setIsLoading(false);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [tabName, duration]);

  const refresh = useCallback(async (ms = 600) => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, ms));
    setIsLoading(false);
  }, []);

  return { isLoading, refresh };
}

export default useTabSessionLoading;
