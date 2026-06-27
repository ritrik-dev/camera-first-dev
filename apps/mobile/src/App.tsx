import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '@camerafirst/ui';
import { RootNavigator } from './navigation/RootNavigator';

/**
 * App root. Order matters: gesture handler must wrap everything; ThemeProvider
 * supplies the design tokens to every screen and to @camerafirst/ui components.
 *
 * NOTE: in production this tree is additionally wrapped by Clerk's
 * <ClerkProvider> (phone OTP). It is omitted here until Clerk keys are wired.
 */
export function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StatusBar style="auto" />
          <RootNavigator />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
