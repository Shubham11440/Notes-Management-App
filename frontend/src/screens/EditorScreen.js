import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AppHeader from '../components/AppHeader';
import NoteColorPicker from '../components/NoteColorPicker';
import Screen from '../components/Screen';
import { DEFAULT_NOTE_COLOR, NOTE_COLORS } from '../notes/noteColors';
import { useNotes } from '../notes/NotesContext';
import { useTheme } from '../theme/ThemeContext';

export default function EditorScreen({ navigation, route }) {
  const noteId = route.params?.noteId;
  const hasNoteId = typeof noteId === 'string' && noteId.length > 0;

  const { colors, typography, spacing, screenPadding, hairline } = useTheme();
  const {
    notes,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
    setNoteColor,
  } = useNotes();

  const existingNote = hasNoteId
    ? notes.find((note) => note.id === noteId) || null
    : null;
  const missingNote = hasNoteId && !existingNote;

  const isExistingRef = useRef(Boolean(existingNote));
  const originalRef = useRef({
    title: existingNote ? existingNote.title : '',
    body: existingNote ? existingNote.body : '',
  });
  const savedRef = useRef(false);
  const skipSaveRef = useRef(false);
  const bodyInputRef = useRef(null);

  const [title, setTitle] = useState(() =>
    existingNote ? existingNote.title : '',
  );
  const [body, setBody] = useState(() =>
    existingNote ? existingNote.body : '',
  );
  const [draftColor, setDraftColor] = useState(DEFAULT_NOTE_COLOR);
  const [draftPinned, setDraftPinned] = useState(false);

  const activeColor = existingNote ? existingNote.color : draftColor;
  const activePinned = existingNote ? existingNote.pinned : draftPinned;
  const activeColorLabel = (
    NOTE_COLORS.find((option) => option.id === activeColor) || NOTE_COLORS[0]
  ).label;

  const draftRef = useRef({
    title,
    body,
    color: draftColor,
    pinned: draftPinned,
  });
  draftRef.current = {
    title,
    body,
    color: draftColor,
    pinned: draftPinned,
  };

  const saveDraft = useCallback(() => {
    if (savedRef.current || skipSaveRef.current) {
      return;
    }
    savedRef.current = true;

    const draft = draftRef.current;

    if (isExistingRef.current && noteId) {
      if (
        draft.title !== originalRef.current.title ||
        draft.body !== originalRef.current.body
      ) {
        updateNote(noteId, { title: draft.title, body: draft.body });
      }
      return;
    }

    if (!hasNoteId && (draft.title.trim() || draft.body.trim())) {
      createNote({
        title: draft.title,
        body: draft.body,
        color: draft.color,
        pinned: draft.pinned,
      });
    }
  }, [createNote, hasNoteId, noteId, updateNote]);

  const handleBack = useCallback(() => {
    saveDraft();
    navigation.goBack();
  }, [navigation, saveDraft]);

  const handleTogglePin = () => {
    if (existingNote) {
      togglePin(existingNote.id);
      return;
    }
    setDraftPinned((current) => !current);
  };

  const handleColorChange = (nextColor) => {
    if (existingNote) {
      setNoteColor(existingNote.id, nextColor);
      return;
    }
    setDraftColor(nextColor);
  };

  const handleDelete = useCallback(() => {
    if (!existingNote) {
      return;
    }

    Alert.alert(
      'Delete note?',
      'This note will be permanently removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            skipSaveRef.current = true;
            savedRef.current = true;
            deleteNote(noteId);
            navigation.goBack();
          },
        },
      ],
      { cancelable: true },
    );
  }, [deleteNote, existingNote, navigation, noteId]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', saveDraft);
    return unsubscribe;
  }, [navigation, saveDraft]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          handleBack();
          return true;
        },
      );
      return () => subscription.remove();
    }, [handleBack]),
  );

  if (missingNote) {
    return (
      <Screen>
        <AppHeader
          title="Note unavailable"
          variant="compact"
          onBack={handleBack}
        />
        <View
          style={{
            paddingHorizontal: screenPadding,
            paddingTop: spacing.xl,
          }}
        >
          <Text style={[typography.title, { color: colors.text }]}>
            This note is gone
          </Text>
          <Text
            style={[
              typography.body,
              { color: colors.textSecondary, marginTop: spacing.sm },
            ]}
          >
            It may have been deleted. Go back to your notes to continue.
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen keyboardAvoiding>
      <AppHeader onBack={handleBack} />

      <View
        style={{
          height: hairline,
          marginHorizontal: screenPadding,
          backgroundColor: colors.border,
        }}
      />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={{
          paddingHorizontal: screenPadding,
          paddingTop: spacing.xl,
          paddingBottom: spacing.huge,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Title"
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.accent}
          autoFocus
          returnKeyType="next"
          onSubmitEditing={() => bodyInputRef.current?.focus()}
          style={[
            typography.display,
            styles.titleInput,
            { color: colors.text },
          ]}
        />

        <View
          style={{
            height: hairline,
            marginTop: spacing.md,
            marginBottom: spacing.lg,
            backgroundColor: colors.border,
          }}
        />

        <TextInput
          ref={bodyInputRef}
          value={body}
          onChangeText={setBody}
          placeholder="Start writing..."
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.accent}
          multiline
          textAlignVertical="top"
          style={[
            typography.body,
            styles.bodyInput,
            { color: colors.text },
          ]}
        />

        <View
          style={[
            styles.section,
            {
              marginTop: spacing.xxl,
              paddingTop: spacing.lg,
              borderTopWidth: hairline,
              borderTopColor: colors.border,
            },
          ]}
        >
          <Text style={[typography.label, { color: colors.textSecondary }]}>
            Note color · {activeColorLabel}
          </Text>
          <View style={{ marginTop: spacing.md }}>
            <NoteColorPicker
              value={activeColor}
              onChange={handleColorChange}
            />
          </View>
        </View>

        <View
          style={[
            styles.actionsRow,
            {
              marginTop: spacing.xxl,
              paddingTop: spacing.lg,
              borderTopWidth: hairline,
              borderTopColor: colors.border,
            },
          ]}
        >
          <Pressable
            onPress={handleTogglePin}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={activePinned ? 'Unpin note' : 'Pin note'}
            style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1 })}
          >
            <Text
              style={[
                typography.label,
                { color: activePinned ? colors.accent : colors.text },
              ]}
            >
              {activePinned ? 'Unpin note' : 'Pin note'}
            </Text>
          </Pressable>

          {existingNote ? (
            <Pressable
              onPress={handleDelete}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Delete note"
              style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1 })}
            >
              <Text style={[typography.label, { color: colors.accent }]}>
                Delete note
              </Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  titleInput: {
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  bodyInput: {
    minHeight: 220,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  section: {
    width: '100%',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
