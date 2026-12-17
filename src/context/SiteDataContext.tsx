import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchSiteSettings } from '../firebase/services';
import type { SiteSetting } from '../types/models';

interface SiteDataContextValue {
  settings: Record<string, SiteSetting>;
  loadingSettings: boolean;
  refreshSettings: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Record<string, SiteSetting>>({});
  const [loadingSettings, setLoadingSettings] = useState(true);

  const refreshSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const data = await fetchSiteSettings();
      setSettings(data);
    } catch {
      // Non-fatal: pages fall back to clearly labeled official placeholders
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const value = useMemo(
    () => ({ settings, loadingSettings, refreshSettings }),
    [settings, loadingSettings, refreshSettings],
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within SiteDataProvider');
  return ctx;
}
