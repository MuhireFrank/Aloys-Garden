import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { settingsAPI } from '../services/endpoints.js';
import { DEFAULT_SETTINGS } from '../assets/placeholderImages.js';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await settingsAPI.getPublic();
      if (data.settings) {
        setSettings((prev) => ({
          ...prev,
          ...data.settings,
          homepage: { ...prev.homepage, ...(data.settings.homepage || {}) },
          defaultImages: { ...prev.defaultImages, ...(data.settings.defaultImages || {}) },
        }));
      }
    } catch {
      // Keep defaults until the API is available.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const value = useMemo(() => ({ settings, loading, refreshSettings }), [settings, loading, refreshSettings]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
