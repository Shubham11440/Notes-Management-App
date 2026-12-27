import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

const OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'auto', label: 'Auto' },
  { value: 'dark', label: 'Dark' },
];

export default function ThemeSelector() {
  const {
    colors,
    typography,
    spacing,
    radii,
    hairline,
    preference,
    setPreference,
  } = useTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Theme preference"
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderRadius: radii.lg,
          padding: spacing.xs,
        },
      ]}
    >
      {OPTIONS.map((option) => {
        const selected = preference === option.value;

        return (
          <Pressable
            key={option.value}
            onPress={() => setPreference(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${option.label} theme`}
            style={({ pressed }) => [
              styles.option,
              {
                borderRadius: radii.md,
                backgroundColor: selected ? colors.accent : 'transparent',
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text
              style={[
                typography.label,
                {
                  color: selected ? colors.onAccent : colors.textSecondary,
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderWidth: 1,
  },
  option: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
});
