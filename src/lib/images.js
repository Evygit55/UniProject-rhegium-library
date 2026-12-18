function toBlob(canvas, type = 'image/webp', quality = 0.82) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Impossibile elaborare l’immagine.')), type, quality);
  });
}

async function resizeImage(file, maxWidth, maxHeight) {
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(maxWidth / bitmap.width, maxHeight / bitmap.height, 1);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  const context = canvas.getContext('2d');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return toBlob(canvas);
}

export async function uploadBookImages(client, userId, bookId, file) {
  if (!file.type.startsWith('image/')) throw new Error('Seleziona un file immagine.');
  if (file.size > 8 * 1024 * 1024) throw new Error('L’immagine deve essere inferiore a 8 MB.');

  const cover = await resizeImage(file, 1000, 1400);
  const thumb = await resizeImage(file, 280, 380);
  const coverPath = `${userId}/${bookId}-cover.webp`;
  const thumbPath = `${userId}/${bookId}-thumb.webp`;

  const [coverUpload, thumbUpload] = await Promise.all([
    client.storage.from('covers').upload(coverPath, cover, { contentType: 'image/webp', upsert: true }),
    client.storage.from('covers').upload(thumbPath, thumb, { contentType: 'image/webp', upsert: true }),
  ]);
  if (coverUpload.error) throw coverUpload.error;
  if (thumbUpload.error) throw thumbUpload.error;

  const coverUrl = client.storage.from('covers').getPublicUrl(coverPath).data.publicUrl;
  const thumbUrl = client.storage.from('covers').getPublicUrl(thumbPath).data.publicUrl;
  return { coverUrl, thumbUrl };
}
