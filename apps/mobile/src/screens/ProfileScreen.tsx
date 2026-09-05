/**
 * ProfileScreen — the signed-in user's profile. Stubbed counts + grid until
 * GET /v1/users/me and the post grid are wired. Identity and sign-out come
 * from Clerk.
 */
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth, useUser } from '@clerk/expo';
import { Button, Typography, useTheme } from '@camerafirst/ui';

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Typography variant="title3">{value}</Typography>
      <Typography variant="caption" color="textSecondary">
        {label}
      </Typography>
    </View>
  );
}

export function ProfileScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const { user } = useUser();

  const handle =
    user?.username ??
    user?.primaryPhoneNumber?.phoneNumber ??
    user?.primaryEmailAddress?.emailAddress ??
    'you';

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <View style={styles.headerRow}>
        <View style={[styles.avatar, { backgroundColor: theme.colors.surfaceSunken }]} />
        <View style={styles.stats}>
          <Stat label="Posts" value={0} />
          <Stat label="Followers" value={0} />
          <Stat label="Following" value={0} />
        </View>
      </View>
      <View style={styles.body}>
        <Typography variant="bodyStrong">{handle}</Typography>
        <Typography variant="body" color="textSecondary">
          Bio goes here.
        </Typography>
        <Button label="Edit profile" variant="secondary" fullWidth style={{ marginTop: 16 }} />
        <Button
          label="Sign out"
          variant="danger"
          fullWidth
          style={{ marginTop: 8 }}
          onPress={() => signOut()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  stats: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  body: { paddingHorizontal: 16, paddingTop: 16, gap: 4 },
});
