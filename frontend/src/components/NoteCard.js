import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getNoteColor } from '../notes/noteColors';
import { useTheme } from '../theme/ThemeContext';

function formatNoteDate(timestamp) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function NoteCard({ note, onPress, onTogglePin }) {
  const {
    colors,
    typography,
    spacing,
    radii,
    resolvedScheme,
  } = useTheme();
  const noteColor = getNoteColor(note.color, resolvedScheme);
  const title = note.title.trim() || 'Untitled note';
  const preview = note.body.trim() || 'No additional text';

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: noteColor.background,
          borderColor: noteColor.border,
          borderRadius: radii.lg,
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Open note: ${title}`}
        style={({ pressed }) => [
          styles.content,
          {
            padding: spacing.lg,
            paddingRight: spacing.sm,
            opacity: pressed ? 0.72 : 1,
          },
        ]}
      >
        {note.pinned ? (
          <Text
            style={[
              typography.label,
              {
                color: colors.accent,
                marginBottom: spacing.xs,
              },
            ]}
          >
            Pinned
          </Text>
        ) : null}

        <Text
          numberOfLines={1}
          style={[typography.subtitle, { color: colors.text }]}
        >
          {title}
        </Text>

        <Text
          numberOfLines={2}
          style={[
            typography.body,
            {
              color: colors.textSecondary,
              marginTop: spacing.xs,
            },
          ]}
        >
          {preview}
        </Text>

        <Text
          style={[
            typography.caption,
            {
              color: colors.textSecondary,
              marginTop: spacing.md,
            },
          ]}
        >
          {formatNoteDate(note.updatedAt)}
        </Text>
      </Pressable>

      <Pressable
        onPress={onTogglePin}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={note.pinned ? 'Unpin note' : 'Pin note'}
        style={({ pressed }) => [
          styles.pinAction,
          {
            paddingTop: spacing.lg,
            paddingHorizontal: spacing.md,
            paddingBottom: spacing.md,
            opacity: pressed ? 0.5 : 1,
          },
        ]}
      >
        <Text
          style={[
            typography.label,
            { color: note.pinned ? colors.accent : colors.textSecondary },
          ]}
        >
          {note.pinned ? 'Unpin' : 'Pin'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
  },
  content: {
    flex: 1,
  },
  pinAction: {
    alignSelf: 'flex-start',
    alignItems: 'flex-end',
    minWidth: 44,
  },
});
