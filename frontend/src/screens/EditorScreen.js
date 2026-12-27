import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import AppHeader from '../components/AppHeader';
import Screen from '../components/Screen';
import { useTheme } from '../theme/ThemeContext';

export default function EditorScreen({ navigation }) {
  const { colors, typography, spacing, screenPadding, hairline } = useTheme();

  return (
    <Screen keyboardAvoiding>
      <AppHeader onBack={() => navigation.goBack()} />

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
          placeholder="Title"
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.accent}
          autoFocus
          returnKeyType="next"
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
    minHeight: 280,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
});
