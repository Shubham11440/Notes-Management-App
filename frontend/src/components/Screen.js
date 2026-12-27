import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';

export default function Screen({ children, keyboardAvoiding = false, style }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const useKeyboardAvoiding = keyboardAvoiding && Platform.OS === 'ios';
  const Container = useKeyboardAvoiding ? KeyboardAvoidingView : View;

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: colors.background, paddingTop: insets.top },
      ]}
    >
      <Container
        behavior={useKeyboardAvoiding ? 'padding' : undefined}
        style={[styles.flex, { paddingBottom: insets.bottom }, style]}
      >
        {children}
      </Container>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
});
