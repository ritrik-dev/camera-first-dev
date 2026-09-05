import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ClerkProvider, useAuth } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { Spinner, ThemeProvider, useTheme } from '@camerafirst/ui';
import { RootNavigator } from './navigation/RootNavigator';
import { PhoneAuthScreen } from './screens/auth/PhoneAuthScreen';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

/**
 * Gates the app on Clerk's session state. While Clerk boots we show a themed
 * splash; signed-out users get the phone-OTP screen, signed-in users get the
 * app. Lives under ThemeProvider so every branch has design tokens.
 */
function AuthGate() {
  const theme = useTheme();
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}
      >
        <Spinner size="large" />
      </View>
    );
  }

  return isSignedIn ? <RootNavigator /> : <PhoneAuthScreen />;
}

/**
 * App root. Order matters: gesture handler must wrap everything; ClerkProvider
 * supplies the auth session (phone OTP) with a SecureStore-backed token cache;
 * ThemeProvider supplies the design tokens to every screen and to
 * @camerafirst/ui components.
 */
export function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
        <SafeAreaProvider>
          <ThemeProvider>
            <StatusBar style="auto" />
            <AuthGate />
          </ThemeProvider>
        </SafeAreaProvider>
      </ClerkProvider>
    </GestureHandlerRootView>
  );
}
