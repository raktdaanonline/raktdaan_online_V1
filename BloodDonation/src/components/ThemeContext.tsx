import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type AppThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'appThemeMode';

interface AppThemeContextValue {
  themeMode: AppThemeMode;
  isLightTheme: boolean;
  setThemeMode: (mode: AppThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const AppThemeContext = createContext<AppThemeContextValue | undefined>(undefined);

export const AppThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [themeMode, setThemeModeState] = useState<AppThemeMode>('light');

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then(value => {
      if (value === 'light' || value === 'dark') {
        setThemeModeState(value);
      } else {
        setThemeModeState('light');
      }
    });
  }, []);

  const setThemeMode = useCallback(async (mode: AppThemeMode) => {
    setThemeModeState(mode);
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  }, []);

  const toggleTheme = useCallback(async () => {
    await setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
  }, [setThemeMode, themeMode]);

  const value = useMemo(
    () => ({
      themeMode,
      isLightTheme: themeMode === 'light',
      setThemeMode,
      toggleTheme,
    }),
    [setThemeMode, themeMode, toggleTheme],
  );

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
};

export const useAppTheme = () => {
  const context = useContext(AppThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used inside AppThemeProvider');
  }
  return context;
};
