import { StyleSheet, View } from 'react-native';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/EmptyState';
import FloatingButton from '../components/FloatingButton';
import Screen from '../components/Screen';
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
  const today = new Date();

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

      <View style={styles.body}>
        <EmptyState />
      </View>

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
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 56,
  },
});
