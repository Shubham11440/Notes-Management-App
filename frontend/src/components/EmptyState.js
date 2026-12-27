import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export default function EmptyState() {
  const { colors, typography, spacing, radii } = useTheme();

  return (
    <View style={[styles.container, { paddingHorizontal: spacing.xl }]}>
      <View
        style={[
          styles.paper,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radii.lg,
            shadowColor: colors.shadow,
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.xxl,
          },
        ]}
      >
        <View
          style={[
            styles.headingLine,
            { backgroundColor: colors.accent, borderRadius: radii.sm },
          ]}
        />
        <View
          style={[
            styles.line,
            {
              backgroundColor: colors.border,
              borderRadius: radii.sm,
              width: '82%',
            },
          ]}
        />
        <View
          style={[
            styles.line,
            {
              backgroundColor: colors.border,
              borderRadius: radii.sm,
              width: '66%',
            },
          ]}
        />
        <View
          style={[
            styles.line,
            {
              backgroundColor: colors.border,
              borderRadius: radii.sm,
              width: '74%',
            },
          ]}
        />
      </View>

      <Text
        style={[
          typography.title,
          styles.title,
          { color: colors.text, marginTop: spacing.xxl },
        ]}
      >
        A blank page awaits
      </Text>
      <Text
        style={[
          typography.body,
          styles.message,
          { color: colors.textSecondary, marginTop: spacing.sm },
        ]}
      >
        No notes yet. Tap the button below to begin with your first thought.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  paper: {
    width: 116,
    height: 142,
    borderWidth: 1,
    transform: [{ rotate: '-2deg' }],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  headingLine: {
    width: 34,
    height: 4,
    marginBottom: 14,
  },
  line: {
    height: 4,
    marginBottom: 10,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    maxWidth: 280,
  },
});
