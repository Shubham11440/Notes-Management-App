import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { palettes } from './colors';
import { hairline, radii, screenPadding, spacing } from './spacing';
import {
  loadThemePreference,
  saveThemePreference,
  THEME_PREFERENCES,
} from './themeStorage';
import { typography } from './typography';

const ThemeContext = createContext(null);

export function resolveAutoScheme(date = new Date()) {
  const hour = date.getHours();
  return hour >= 7 && hour < 19 ? 'light' : 'dark';
}

export function msUntilNextThemeBoundary(date = new Date()) {
  const next = new Date(date);
  next.setMinutes(0, 0, 0);

  const hour = date.getHours();
  if (hour < 7) {
    next.setHours(7);
  } else if (hour < 19) {
    next.setHours(19);
  } else {
    next.setDate(next.getDate() + 1);
    next.setHours(7);
  }

  return Math.max(next.getTime() - date.getTime(), 1000);
}

export function ThemeProvider({ children }) {
  const [preference, setPreferenceState] = useState('auto');
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let cancelled = false;

    loadThemePreference().then((stored) => {
      if (cancelled) {
        return;
      }
      if (stored) {
        setPreferenceState(stored);
      }
      setHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || preference !== 'auto') {
      return undefined;
    }

    let timerId;

    const tick = () => {
      const current = new Date();
      setNow(current);
      timerId = setTimeout(tick, msUntilNextThemeBoundary(current));
    };

    tick();

    return () => clearTimeout(timerId);
  }, [hydrated, preference]);

  useEffect(() => {
    if (!hydrated || preference !== 'auto') {
      return undefined;
    }

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNow(new Date());
      }
    });

    return () => subscription.remove();
  }, [hydrated, preference]);

  const setPreference = useCallback((nextPreference) => {
    if (!THEME_PREFERENCES.includes(nextPreference)) {
      return;
    }
    setPreferenceState(nextPreference);
    saveThemePreference(nextPreference);
  }, []);

  const resolvedScheme =
    preference === 'auto' ? resolveAutoScheme(now) : preference;

  const value = useMemo(
    () => ({
      preference,
      resolvedScheme,
      isAuto: preference === 'auto',
      colors: palettes[resolvedScheme],
      typography,
      spacing,
      radii,
      hairline,
      screenPadding,
      setPreference,
    }),
    [preference, resolvedScheme, setPreference],
  );

  if (!hydrated) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
