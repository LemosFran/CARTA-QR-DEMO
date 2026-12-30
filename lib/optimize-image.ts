export async function optimizedWebp(file: File) {
  if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) throw new Error("Elegí una imagen de hasta 10 MB.");
  const image = new Image();
  const source = URL.createObjectURL(file);
  try {
    await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error("No pudimos abrir esa imagen.")); image.src = source; });
    if (image.naturalWidth < 400 || image.naturalHeight < 300) throw new Error("La imagen debe medir al menos 400 × 300 px.");
    const scale = Math.min(1, 1600 / image.naturalWidth, 1200 / image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No pudimos procesar esa imagen.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("No pudimos optimizar esa imagen.")), "image/webp", 0.82));
    if (blob.size > 5 * 1024 * 1024) throw new Error("La imagen optimizada supera 5 MB.");
    return blob;
  } finally { URL.revokeObjectURL(source); }
}
