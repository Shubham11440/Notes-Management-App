import { ScrollView, StyleSheet, Text, View } from 'react-native';
import appConfig from '../../app.json';
import AppHeader from '../components/AppHeader';
import Screen from '../components/Screen';
import ThemeSelector from '../components/ThemeSelector';
import { useTheme } from '../theme/ThemeContext';

export default function SettingsScreen({ navigation }) {
  const {
    colors,
    typography,
    spacing,
    radii,
    hairline,
    screenPadding,
    preference,
    resolvedScheme,
  } = useTheme();
  const resolvedLabel = resolvedScheme === 'dark' ? 'Dark' : 'Light';
  const statusText =
    preference === 'auto'
      ? `Auto is on — currently ${resolvedLabel}. Light runs 7:00 AM to 7:00 PM, dark runs 7:00 PM to 7:00 AM.`
      : `${resolvedLabel} is locked in manually. Choose Auto to follow daylight hours again.`;

  return (
    <Screen>
      <AppHeader
        title="Settings"
        variant="compact"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: screenPadding,
          paddingBottom: spacing.xxxl,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={[
            typography.label,
            { color: colors.textSecondary, marginBottom: spacing.sm },
          ]}
        >
          Appearance
        </Text>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              padding: spacing.lg,
            },
          ]}
        >
          <Text style={[typography.subtitle, { color: colors.text }]}>
            Theme
          </Text>
          <Text
            style={[
              typography.body,
              styles.description,
              {
                color: colors.textSecondary,
                marginTop: spacing.xs,
                marginBottom: spacing.lg,
              },
            ]}
          >
            Pick a look or let the app follow daylight automatically.
          </Text>

          <ThemeSelector />

          <View
            style={[
              styles.statusRow,
              {
                borderTopColor: colors.border,
                marginTop: spacing.md,
                paddingTop: spacing.md,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: colors.accent,
                  borderRadius: radii.full,
                  marginRight: spacing.sm,
                },
              ]}
            />
            <Text
              style={[
                typography.caption,
                { color: colors.textSecondary, flex: 1 },
              ]}
            >
              {statusText}
            </Text>
          </View>
        </View>

        <Text
          style={[
            typography.label,
            {
              color: colors.textSecondary,
              marginTop: spacing.xxl,
              marginBottom: spacing.sm,
            },
          ]}
        >
          About
        </Text>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              paddingHorizontal: spacing.lg,
              paddingVertical: spacing.md,
            },
          ]}
        >
          <View style={styles.infoRow}>
            <Text style={[typography.body, { color: colors.text }]}>App</Text>
            <Text
              style={[typography.caption, { color: colors.textSecondary }]}
            >
              {appConfig.expo.name}
            </Text>
          </View>

          <View
            style={{
              height: hairline,
              marginVertical: spacing.md,
              backgroundColor: colors.border,
            }}
          />

          <View style={styles.infoRow}>
            <Text style={[typography.body, { color: colors.text }]}>
              Version
            </Text>
            <Text
              style={[typography.caption, { color: colors.textSecondary }]}
            >
              {appConfig.expo.version}
            </Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  description: {
    maxWidth: 320,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderTopWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    marginTop: 7,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
