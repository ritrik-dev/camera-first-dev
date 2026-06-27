/**
 * DraftTrayScreen — review captures, then publish with a caption.
 *
 * The tray itself holds NO caption (strict media tray). The caption field
 * appears only at this publish step. Uploads each capture via presigned URL,
 * then publishes the draft.
 */
import { useState } from 'react';
import { FlatList, Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Button, IconButton, TextField, Typography, useTheme } from '@camerafirst/ui';
import { MAX_CAPTION_LENGTH } from '@camerafirst/shared-types';
import { useDraftStore, type PendingCapture } from '../state/draftStore';

export function DraftTrayScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const captures = useDraftStore((s) => s.captures);
  const removeCapture = useDraftStore((s) => s.removeCapture);
  const clear = useDraftStore((s) => s.clear);

  const [caption, setCaption] = useState('');
  const [publishing, setPublishing] = useState(false);

  const onPublish = async () => {
    setPublishing(true);
    try {
      // 1. For each capture: requestUpload → uploadToS3 → mark mediaId.
      // 2. Create draft from media ids, then publish with caption (DB-first).
      // Wired against api.requestUpload / publish in a later phase.
      await new Promise((r) => setTimeout(r, 400));
      clear();
      navigation.goBack();
    } finally {
      setPublishing(false);
    }
  };

  const renderItem = ({ item }: { item: PendingCapture }) => (
    <View style={styles.thumbWrap}>
      <Image source={{ uri: item.localUri }} style={styles.thumb} />
      <View style={styles.thumbRemove}>
        <IconButton
          accessibilityLabel="Remove capture"
          variant="tonal"
          size="sm"
          onPress={() => removeCapture(item.localUri)}
        >
          <Typography variant="label" color="danger">
            ✕
          </Typography>
        </IconButton>
      </View>
    </View>
  );

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.background, paddingTop: insets.top + 8 }]}>
      <FlatList
        horizontal
        data={captures}
        keyExtractor={(c) => c.localUri}
        renderItem={renderItem}
        contentContainerStyle={styles.tray}
        showsHorizontalScrollIndicator={false}
        ListEmptyComponent={
          <Typography variant="body" color="textSecondary">
            No captures in this draft.
          </Typography>
        }
      />

      <View style={styles.form}>
        <TextField
          label="Caption"
          placeholder="Say something about this moment…"
          value={caption}
          onChangeText={setCaption}
          multiline
          maxLength={MAX_CAPTION_LENGTH}
          helperText={`${caption.length}/${MAX_CAPTION_LENGTH}`}
        />
        <Button
          label="Publish"
          fullWidth
          loading={publishing}
          disabled={captures.length === 0}
          onPress={onPublish}
          style={{ marginTop: 16 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tray: { paddingHorizontal: 16, gap: 12, minHeight: 140, alignItems: 'center' },
  thumbWrap: { width: 110, height: 140, borderRadius: 12, overflow: 'hidden' },
  thumb: { width: '100%', height: '100%' },
  thumbRemove: { position: 'absolute', top: 6, right: 6 },
  form: { padding: 16 },
});
