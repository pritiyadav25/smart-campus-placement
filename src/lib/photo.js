// Crops a picture to a small square so it fits comfortably in browser storage.
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export async function readPhoto(file, size = 256) {
  if (!TYPES.includes(file.type)) throw new Error('Choose a JPG, PNG or WEBP image.');
  if (file.size > MAX_PHOTO_BYTES) throw new Error('The image is larger than 5 MB.');
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('That image could not be read.');
  }
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff'; // transparent areas would otherwise turn black in JPEG
  context.fillRect(0, 0, size, size);
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.86);
}
