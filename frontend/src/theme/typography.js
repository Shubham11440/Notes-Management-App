import { Platform } from 'react-native';

const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

const sans = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

export const typography = {
  display: {
    fontFamily: serif,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
  },
  title: {
    fontFamily: serif,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  subtitle: {
    fontFamily: serif,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  body: {
    fontFamily: sans,
    fontSize: 16,
    lineHeight: 24,
  },
  caption: {
    fontFamily: sans,
    fontSize: 13,
    lineHeight: 19,
  },
  label: {
    fontFamily: sans,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
};
