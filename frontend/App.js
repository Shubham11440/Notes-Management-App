import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { NotesProvider } from './src/notes/NotesContext';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

function AppContent() {
  const { resolvedScheme } = useTheme();

  return (
    <>
      <StatusBar style={resolvedScheme === 'dark' ? 'light' : 'dark'} />
      <RootNavigator />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NotesProvider>
          <AppContent />
        </NotesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
