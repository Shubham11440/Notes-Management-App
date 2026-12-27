import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export default function AppHeader({
  title,
  subtitle,
  onBack,
  rightLabel,
  onRightPress,
  rightAccessibilityLabel,
  variant = 'large',
}) {
  const { colors, typography, spacing, screenPadding } = useTheme();
  const showActions = Boolean(onBack || (rightLabel && onRightPress));
  const titleStyle = variant === 'large' ? typography.display : typography.title;

  return (
    <View
      style={[
        styles.container,
        {
          paddingHorizontal: screenPadding,
          paddingTop: spacing.md,
          paddingBottom: title ? spacing.xl : spacing.sm,
        },
      ]}
    >
      {showActions ? (
        <View style={styles.actionRow}>
          <View style={styles.actionSide}>
            {onBack ? (
              <Pressable
                onPress={onBack}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={({ pressed }) => [
                  styles.action,
                  { opacity: pressed ? 0.55 : 1 },
                ]}
              >
                <Text style={[typography.label, { color: colors.text }]}>
                  Back
                </Text>
              </Pressable>
            ) : null}
          </View>
          <View style={[styles.actionSide, styles.actionRight]}>
            {rightLabel && onRightPress ? (
              <Pressable
                onPress={onRightPress}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={rightAccessibilityLabel || rightLabel}
                style={({ pressed }) => [
                  styles.action,
                  { opacity: pressed ? 0.55 : 1 },
                ]}
              >
                <Text style={[typography.label, { color: colors.accent }]}>
                  {rightLabel}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      {title ? (
        <Text
          accessibilityRole="header"
          style={[
            titleStyle,
            {
              color: colors.text,
              marginTop: showActions ? spacing.md : 0,
            },
          ]}
        >
          {title}
        </Text>
      ) : null}

      {subtitle ? (
        <Text
          style={[
            typography.caption,
            {
              color: colors.textSecondary,
              marginTop: spacing.xs + 2,
            },
          ]}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 24,
  },
  actionSide: {
    flex: 1,
    alignItems: 'flex-start',
  },
  actionRight: {
    alignItems: 'flex-end',
  },
  action: {
    paddingVertical: 2,
  },
});
