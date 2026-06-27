/**
 * FeedScreen — home feed. Renders posts and platform ads interleaved.
 * Stubbed with a placeholder list; wires to GET /v1/feed in a later phase.
 */
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Typography, useTheme } from '@camerafirst/ui';

export function FeedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: theme.colors.divider }]}>
        <Typography variant="title2">Camera-First</Typography>
      </View>
      <FlatList
        data={[]}
        keyExtractor={(_, i) => String(i)}
        renderItem={null}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Typography variant="title3" align="center">
              Nothing here yet
            </Typography>
            <Typography
              variant="body"
              color="textSecondary"
              align="center"
              style={{ marginTop: 8 }}
            >
              Follow people or capture your first post to fill your feed.
            </Typography>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  empty: { paddingTop: 96, paddingHorizontal: 32, alignItems: 'center' },
});
