import { useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/EmptyState';
import FloatingButton from '../components/FloatingButton';
import NoteCard from '../components/NoteCard';
import Screen from '../components/Screen';
import { useNotes } from '../notes/NotesContext';
import { useTheme } from '../theme/ThemeContext';

function getGreeting(date) {
  const hour = date.getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

function formatDate(date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export default function HomeScreen({ navigation }) {
  const { colors, spacing, hairline, screenPadding } = useTheme();
  const { notes, togglePin } = useNotes();
  const today = new Date();

  const sortedNotes = useMemo(
    () =>
      [...notes].sort((a, b) => {
        if (a.pinned !== b.pinned) {
          return a.pinned ? -1 : 1;
        }
        return b.updatedAt - a.updatedAt;
      }),
    [notes],
  );

  return (
    <Screen>
      <AppHeader
        title="Notes"
        subtitle={`${getGreeting(today)} · ${formatDate(today)}`}
        rightLabel="Settings"
        rightAccessibilityLabel="Open settings"
        onRightPress={() => navigation.navigate('Settings')}
      />

      <View
        style={{
          height: hairline,
          marginHorizontal: screenPadding,
          backgroundColor: colors.border,
        }}
      />

      {sortedNotes.length === 0 ? (
        <View style={styles.emptyBody}>
          <EmptyState />
        </View>
      ) : (
        <FlatList
          style={styles.list}
          data={sortedNotes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NoteCard
              note={item}
              onPress={() =>
                navigation.navigate('Editor', { noteId: item.id })
              }
              onTogglePin={() => togglePin(item.id)}
            />
          )}
          ItemSeparatorComponent={() => (
            <View style={{ height: spacing.md }} />
          )}
          contentContainerStyle={{
            paddingHorizontal: screenPadding,
            paddingTop: spacing.lg,
            paddingBottom: 112,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}

      <FloatingButton
        accessibilityLabel="Create a new note"
        onPress={() => navigation.navigate('Editor')}
        style={{
          position: 'absolute',
          right: screenPadding,
          bottom: spacing.xxl,
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 56,
  },
  list: {
    flex: 1,
  },
});
