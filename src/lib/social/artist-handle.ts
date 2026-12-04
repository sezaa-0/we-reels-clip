export function normalizeHandleInput(input: string): string {
  return input.trim().replace(/^@+/, "");
}

export function isValidSocialHandle(handle: string): boolean {
  const clean = normalizeHandleInput(handle);
  if (!clean) return false;
  return /^[a-zA-Z0-9._]{2,30}$/.test(clean);
}

export type ArtistHandlePreview = {
  clean: string;
  valid: boolean;
  tiktokUrl: string | null;
  instagramUrl: string | null;
  tiktokDisplay: string | null;
  instagramDisplay: string | null;
};

export function buildArtistHandlePreview(input: string): ArtistHandlePreview {
  const clean = normalizeHandleInput(input);
  if (!clean) {
    return {
      clean: "",
      valid: false,
      tiktokUrl: null,
      instagramUrl: null,
      tiktokDisplay: null,
      instagramDisplay: null,
    };
  }

  const valid = isValidSocialHandle(clean);
  return {
    clean,
    valid,
    tiktokUrl: `https://www.tiktok.com/@${clean}`,
    instagramUrl: `https://www.instagram.com/${clean}`,
    tiktokDisplay: `tiktok.com/@${clean}`,
    instagramDisplay: `instagram.com/${clean}`,
  };
}
