import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export default function FloatingButton({
  onPress,
  accessibilityLabel = 'Create a new note',
  style,
}) {
  const { colors, radii } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={10}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.accent,
          borderRadius: radii.full,
          shadowColor: colors.shadow,
        },
        style,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.plus}>
        <View style={[styles.barHorizontal, { backgroundColor: colors.onAccent }]} />
        <View style={[styles.barVertical, { backgroundColor: colors.onAccent }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
  plus: {
    width: 22,
    height: 22,
  },
  barHorizontal: {
    position: 'absolute',
    top: 10,
    left: 0,
    width: 22,
    height: 2.5,
    borderRadius: 2,
  },
  barVertical: {
    position: 'absolute',
    top: 0,
    left: 10,
    width: 2.5,
    height: 22,
    borderRadius: 2,
  },
});
