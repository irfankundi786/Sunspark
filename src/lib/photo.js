const MAX_SIDE = 1600;
const MAX_BASE64 = 2_000_000; // the server accepts slightly more

/**
 * Shrinks a phone photo in the browser and returns it as base64 JPEG.
 * Redrawing it also drops hidden data such as the GPS position. Throws if the file is not a readable image.
 */
export async function shrinkPhoto(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff'; // JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.82, 0.65, 0.45]) {
    const base64 = canvas.toDataURL('image/jpeg', quality).split(',')[1];
    if (base64 && base64.length <= MAX_BASE64) return base64;
  }
  throw new Error('too_large');
}
