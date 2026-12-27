import AsyncStorage from '@react-native-async-storage/async-storage';

export const THEME_PREFERENCES = ['light', 'dark', 'auto'];

const STORAGE_KEY = '@notes-management/theme-preference';

function isValidPreference(value) {
  return THEME_PREFERENCES.includes(value);
}

export async function loadThemePreference() {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return isValidPreference(stored) ? stored : null;
  } catch {
    return null;
  }
}

export async function saveThemePreference(preference) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, preference);
  } catch {
    return false;
  }
  return true;
}
