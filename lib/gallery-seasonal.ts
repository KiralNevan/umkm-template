export type GallerySeasonalInput = {
  seasonalEnabled: boolean;
  submitted: boolean;
  existing?: boolean;
};

/**
 * Nilai `isSeasonal` untuk create/update.
 * `undefined` berarti field tidak boleh diubah (update item lama saat modul mati).
 */
export function resolveGallerySeasonalValue({
  seasonalEnabled,
  submitted,
  existing,
}: GallerySeasonalInput): boolean | undefined {
  if (!seasonalEnabled) {
    return existing === undefined ? false : undefined;
  }

  return submitted;
}
