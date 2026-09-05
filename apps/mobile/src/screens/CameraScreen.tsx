/**
 * CameraScreen — the only entry point for media into Camera-First.
 *
 * There is deliberately NO gallery picker anywhere in the posting pipeline.
 * Every capture comes from react-native-vision-camera here, is tagged with its
 * GPS coordinates + timestamp, and is pushed onto the draft tray. This screen
 * is the product's identity expressed in code.
 */
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useMicrophonePermission,
  usePhotoOutput,
} from 'react-native-vision-camera';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { Button, IconButton, Spinner, Typography, useTheme } from '@camerafirst/ui';
import { MediaKind } from '@camerafirst/shared-types';
import { useDraftStore } from '../state/draftStore';

export function CameraScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const photoOutput = usePhotoOutput();

  const device = useCameraDevice('back');
  const { hasPermission: hasCamera, requestPermission: requestCamera } = useCameraPermission();
  const { hasPermission: hasMic, requestPermission: requestMic } = useMicrophonePermission();

  const addCapture = useDraftStore((s) => s.addCapture);
  const canAddMore = useDraftStore((s) => s.canAddMore);
  const trayCount = useDraftStore((s) => s.captures.length);

  const tagCoordinates = useCallback(async () => {
    try {
      const perm = await Location.getForegroundPermissionsAsync();
      if (perm.status !== 'granted') return null;
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      return {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracyM: pos.coords.accuracy ?? null,
      };
    } catch {
      return null;
    }
  }, []);

  const onCapturePhoto = useCallback(async () => {
    if (!canAddMore()) return;
    const photo = await photoOutput.capturePhotoToFile({ flashMode: 'auto' }, {});
    const coordinates = await tagCoordinates();
    addCapture({
      localUri: `file://${photo.filePath}`,
      kind: MediaKind.Image,
      capturedAt: new Date().toISOString(),
      coordinates,
    });
  }, [addCapture, canAddMore, photoOutput, tagCoordinates]);

  // Permission gate
  if (!hasCamera || !hasMic) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background, padding: 24 }]}>
        <Typography variant="title2" align="center">
          Camera access is required
        </Typography>
        <Typography variant="body" color="textSecondary" align="center" style={{ marginTop: 8 }}>
          Camera-First only posts what you capture in-app — there is no gallery upload.
        </Typography>
        <Button
          label="Grant access"
          style={{ marginTop: 20 }}
          onPress={async () => {
            await requestCamera();
            await requestMic();
          }}
        />
      </View>
    );
  }

  if (!device) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Spinner size="large" />
      </View>
    );
  }

  return (
    <View style={styles.fill}>
      <Camera style={StyleSheet.absoluteFill} device={device} isActive outputs={[photoOutput]} />

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Typography variant="label" color="textOnBrand">
          IN-APP CAMERA ONLY
        </Typography>
      </View>

      {/* Bottom controls */}
      <View style={[styles.controls, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.controlsRow}>
          <View style={styles.sideSlot}>
            {trayCount > 0 ? (
              <Button
                label={`Draft · ${trayCount}`}
                variant="secondary"
                size="sm"
                onPress={() => navigation.navigate('DraftTray')}
              />
            ) : null}
          </View>

          <IconButton
            accessibilityLabel="Capture photo"
            variant="plain"
            size="lg"
            onPress={onCapturePhoto}
          >
            <View style={styles.shutterOuter}>
              <View style={styles.shutterInner} />
            </View>
          </IconButton>

          <View style={styles.sideSlot} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 8,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideSlot: { width: 96, alignItems: 'flex-start' },
  shutterOuter: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#fff',
  },
});
