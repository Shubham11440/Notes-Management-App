import { Pressable, StyleSheet, View } from 'react-native';
import { getNoteColor, NOTE_COLORS } from '../notes/noteColors';
import { useTheme } from '../theme/ThemeContext';

export default function NoteColorPicker({ value, onChange }) {
  const { colors, radii, resolvedScheme } = useTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Note color"
      style={styles.row}
    >
      {NOTE_COLORS.map((option) => {
        const selected = value === option.id;
        const swatch = getNoteColor(option.id, resolvedScheme);

        return (
          <Pressable
            key={option.id}
            onPress={() => onChange(option.id)}
            accessibilityRole="radio"
            accessibilityLabel={`${option.label} note color`}
            accessibilityState={{ checked: selected }}
            hitSlop={4}
            style={({ pressed }) => [
              styles.wrapper,
              {
                borderColor: selected ? colors.accent : 'transparent',
                borderRadius: radii.full,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.swatch,
                {
                  backgroundColor: swatch.background,
                  borderColor: swatch.border,
                  borderRadius: radii.full,
                },
              ]}
            >
              {selected ? (
                <View
                  style={[
                    styles.selectedDot,
                    {
                      backgroundColor: colors.accent,
                      borderRadius: radii.full,
                    },
                  ]}
                />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wrapper: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  swatch: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  selectedDot: {
    width: 8,
    height: 8,
  },
});
