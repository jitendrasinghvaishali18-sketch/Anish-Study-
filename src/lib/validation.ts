export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const LIMITS = {
  siteName: { min: 2, max: 80 },
  tagline: { min: 2, max: 120 },
  welcomeHindi: { min: 5, max: 300 },
  ownerName: { min: 2, max: 80 },
  ownerTitle: { min: 2, max: 120 },
  ownerBio: { min: 0, max: 600 },
  ownerPhotoUrl: { min: 0, max: 300000 },
  announcement: { min: 0, max: 200 },
  displayName: { min: 1, max: 100 },
  email: { min: 3, max: 160 },
  targetTrack: { min: 1, max: 80 },
  photoUrl: { min: 0, max: 500 },
  courseTitle: { min: 2, max: 120 },
  subjectGroup: { min: 2, max: 80 },
  tradeOrClassCode: { min: 1, max: 40 },
  courseDesc: { min: 5, max: 600 },
  lessonTitle: { min: 2, max: 140 },
  lessonSummary: { min: 5, max: 400 },
  lessonContent: { min: 10, max: 8000 },
  keyPoint: { max: 240, maxCount: 12 },
  noteTitle: { min: 2, max: 140 },
  noteContent: { min: 10, max: 10000 },
  quizTitle: { min: 2, max: 140 },
  maxQuestions: 30,
  resourceUrl: { max: 500 },
} as const;

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function slugifyId(prefix: string, label: string): string {
  const clean = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 7);
  const combined = `${prefix}_${clean || 'item'}_${rand}`.slice(0, 120);
  return ID_PATTERN.test(combined) ? combined : `${prefix}_${Date.now()}`;
}

export function isSafeHttpOrDataImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('data:image/')) {
    return url.length <= LIMITS.ownerPhotoUrl.max;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode image file.'));
    el.src = dataUrl;
  });

  const maxDimension = 640;
  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image processing is unavailable in this browser.');
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let quality = 0.85;
  let output = canvas.toDataURL('image/jpeg', quality);
  while (output.length > 260000 && quality > 0.35) {
    quality -= 0.1;
    output = canvas.toDataURL('image/jpeg', quality);
  }

  if (output.length > LIMITS.ownerPhotoUrl.max) {
    throw new Error('Image is still too large after compression. Please choose a smaller photo.');
  }

  return output;
}
