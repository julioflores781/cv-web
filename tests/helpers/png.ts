import { PNG } from 'pngjs';

/** Decodes a PNG (tests only). */
export function decodePng(png: Uint8Array): PNG {
  return PNG.sync.read(Buffer.from(png));
}

/** Largest channel difference between the pixel at (x, y) and `#RRGGBB`. */
export function distance(image: PNG, { x, y }: { x: number; y: number }, hex: string): number {
  const offset = (y * image.width + x) * 4;
  const want = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  return Math.max(...want.map((channel, index) => Math.abs((image.data[offset + index] as number) - channel)));
}
