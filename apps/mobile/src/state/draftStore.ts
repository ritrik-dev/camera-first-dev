/**
 * Draft tray state (Zustand). The draft is a STRICT media tray — no caption
 * field lives here, matching the locked product decision. The caption is only
 * supplied at publish time.
 */
import { create } from 'zustand';
import { MAX_MEDIA_PER_POST, type CaptureCoordinates, type MediaKind } from '@camerafirst/shared-types';

/** A capture that has been taken but not yet uploaded/attached. */
export interface PendingCapture {
  /** Local file URI from the in-app camera. */
  localUri: string;
  kind: MediaKind;
  capturedAt: string;
  coordinates: CaptureCoordinates | null;
  /** Server media id once request-upload succeeds. */
  mediaId?: string;
  /** Upload progress 0..1. */
  progress?: number;
}

interface DraftState {
  captures: PendingCapture[];
  addCapture: (capture: PendingCapture) => void;
  removeCapture: (localUri: string) => void;
  setMediaId: (localUri: string, mediaId: string) => void;
  setProgress: (localUri: string, progress: number) => void;
  reorder: (from: number, to: number) => void;
  clear: () => void;
  canAddMore: () => boolean;
}

export const useDraftStore = create<DraftState>((set, get) => ({
  captures: [],

  addCapture: (capture) =>
    set((s) =>
      s.captures.length >= MAX_MEDIA_PER_POST ? s : { captures: [...s.captures, capture] },
    ),

  removeCapture: (localUri) =>
    set((s) => ({ captures: s.captures.filter((c) => c.localUri !== localUri) })),

  setMediaId: (localUri, mediaId) =>
    set((s) => ({
      captures: s.captures.map((c) => (c.localUri === localUri ? { ...c, mediaId } : c)),
    })),

  setProgress: (localUri, progress) =>
    set((s) => ({
      captures: s.captures.map((c) => (c.localUri === localUri ? { ...c, progress } : c)),
    })),

  reorder: (from, to) =>
    set((s) => {
      const next = [...s.captures];
      const [moved] = next.splice(from, 1);
      if (moved) next.splice(to, 0, moved);
      return { captures: next };
    }),

  clear: () => set({ captures: [] }),

  canAddMore: () => get().captures.length < MAX_MEDIA_PER_POST,
}));
