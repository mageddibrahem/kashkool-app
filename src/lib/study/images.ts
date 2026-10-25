const MAX_EDGE = 1280;
const MAX_CHARS = 900_000;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("الصورة دي مش مدعومة. جرّب JPEG أو PNG."));
    };
    img.src = url;
  });
}

function draw(img: HTMLImageElement, edge: number, quality: number): string {
  const scale = Math.min(1, edge / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("تعذر تجهيز الصورة");
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}

export async function compressImage(file: File): Promise<string> {
  if (file.size > 12_000_000) {
    throw new Error("الصورة كبيرة أوي. اختار صورة أصغر.");
  }
  const img = await loadImage(file);
  let dataUrl = draw(img, MAX_EDGE, 0.72);
  if (dataUrl.length > MAX_CHARS) dataUrl = draw(img, 1024, 0.58);
  if (dataUrl.length > MAX_CHARS) {
    throw new Error("الصورة لسه كبيرة بعد التصغير. جرّب صورة أقرب.");
  }
  return dataUrl;
}
