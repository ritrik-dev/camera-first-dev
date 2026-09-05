/**
 * PhoneAuthScreen — the signed-out entry point. A single phone-number field
 * drives both sign-in and sign-up: we try to sign an existing user in, and
 * fall back to creating an account when the number is unknown. Either path
 * sends an SMS code (Clerk `phone_code`) which is confirmed on the second step.
 *
 * The instance is configured for phone OTP only (no password), so this is the
 * whole flow.
 */
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isClerkAPIResponseError } from '@clerk/expo';
import { useSignIn, useSignUp } from '@clerk/expo/legacy';
import type { PhoneCodeFactor } from '@clerk/shared/types';
import { Button, TextField, Typography, useTheme } from '@camerafirst/ui';

type Step = 'phone' | 'code';
type Mode = 'signIn' | 'signUp';

function messageFor(err: unknown): string {
  if (isClerkAPIResponseError(err)) {
    const first = err.errors[0];
    return first?.longMessage ?? first?.message ?? 'Something went wrong. Please try again.';
  }
  return 'Something went wrong. Please try again.';
}

export function PhoneAuthScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp();

  const [step, setStep] = useState<Step>('phone');
  const [mode, setMode] = useState<Mode>('signIn');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const ready = signInLoaded && signUpLoaded;

  async function sendCode() {
    if (!ready || busy || phone.trim().length === 0) return;
    setBusy(true);
    setError(null);
    const identifier = phone.trim();

    try {
      // Existing user: sign in with a phone code.
      const attempt = await signIn!.create({ identifier });
      const factor = attempt.supportedFirstFactors?.find(
        (f): f is PhoneCodeFactor => f.strategy === 'phone_code',
      );
      if (!factor) {
        setError('Phone sign-in is unavailable for this number.');
        return;
      }
      await signIn!.prepareFirstFactor({
        strategy: 'phone_code',
        phoneNumberId: factor.phoneNumberId,
      });
      setMode('signIn');
      setStep('code');
    } catch (err) {
      // Unknown number: create an account instead.
      const unknownNumber =
        isClerkAPIResponseError(err) &&
        err.errors.some((e) => e.code === 'form_identifier_not_found');
      if (!unknownNumber) {
        setError(messageFor(err));
        return;
      }
      try {
        await signUp!.create({ phoneNumber: identifier });
        await signUp!.preparePhoneNumberVerification({ strategy: 'phone_code' });
        setMode('signUp');
        setStep('code');
      } catch (signUpErr) {
        setError(messageFor(signUpErr));
      }
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    if (!ready || busy || code.trim().length === 0) return;
    setBusy(true);
    setError(null);
    const smsCode = code.trim();

    try {
      if (mode === 'signIn') {
        const res = await signIn!.attemptFirstFactor({ strategy: 'phone_code', code: smsCode });
        if (res.status === 'complete') {
          await setSignInActive!({ session: res.createdSessionId });
        } else {
          setError('Additional steps are required to sign in.');
        }
      } else {
        const res = await signUp!.attemptPhoneNumberVerification({ code: smsCode });
        if (res.status === 'complete') {
          await setSignUpActive!({ session: res.createdSessionId });
        } else {
          setError('Additional steps are required to finish signing up.');
        }
      }
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setBusy(false);
    }
  }

  function changeNumber() {
    setStep('phone');
    setCode('');
    setError(null);
  }

  const heading = step === 'phone' ? 'Welcome to Camera-First' : 'Enter your code';
  const subheading =
    step === 'phone'
      ? 'Sign in or create an account with your phone number.'
      : `We texted a 6-digit code to ${phone.trim()}.`;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.fill, { backgroundColor: theme.colors.background }]}
    >
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + theme.spacing.xl, paddingBottom: insets.bottom + theme.spacing.lg },
        ]}
      >
        <View style={styles.header}>
          <Typography variant="title1">{heading}</Typography>
          <Typography variant="body" color="textSecondary">
            {subheading}
          </Typography>
        </View>

        {step === 'phone' ? (
          <View style={styles.form}>
            <TextField
              label="Phone number"
              placeholder="+1 555 123 4567"
              helperText="Include your country code."
              errorText={error ?? undefined}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              autoFocus
              editable={!busy}
              returnKeyType="send"
              onSubmitEditing={sendCode}
            />
            <Button
              label="Continue"
              onPress={sendCode}
              loading={busy}
              disabled={!ready || phone.trim().length === 0}
              fullWidth
            />
          </View>
        ) : (
          <View style={styles.form}>
            <TextField
              label="Verification code"
              placeholder="123456"
              errorText={error ?? undefined}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              autoComplete="sms-otp"
              textContentType="oneTimeCode"
              maxLength={6}
              autoFocus
              editable={!busy}
              returnKeyType="done"
              onSubmitEditing={verifyCode}
            />
            <Button
              label="Verify"
              onPress={verifyCode}
              loading={busy}
              disabled={!ready || code.trim().length === 0}
              fullWidth
            />
            <Pressable onPress={changeNumber} disabled={busy} style={styles.linkRow} hitSlop={8}>
              <Typography variant="subhead" color="brand">
                Change number
              </Typography>
            </Pressable>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 24, gap: 32, justifyContent: 'center' },
  header: { gap: 8 },
  form: { gap: 16 },
  linkRow: { alignSelf: 'center', paddingVertical: 8 },
});
