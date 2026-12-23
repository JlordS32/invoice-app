export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_LOGO_BYTES = 300 * 1024;
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
const START_SIDE = 800;
const MIN_SIDE = 80;
const SHRINK = 0.75;
const WEBP_QUALITY = 0.92;
const BASE64_RATIO = 3 / 4;

const sizeOf = (dataUrl: string) =>
  Math.ceil((dataUrl.length - dataUrl.indexOf(",") - 1) * BASE64_RATIO);

export const fitWithin = (width: number, height: number, side: number) => {
  const scale = Math.min(1, side / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
};

const draw = (image: ImageBitmap, side: number): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, fitWithin(image.width, image.height, side));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't prepare images.");
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
};

const encode = (canvas: HTMLCanvasElement): string | undefined =>
  [canvas.toDataURL("image/png"), canvas.toDataURL("image/webp", WEBP_QUALITY)].find(
    (dataUrl) => sizeOf(dataUrl) <= MAX_LOGO_BYTES,
  );

export const resizeLogo = async (file: File): Promise<string> => {
  if (!LOGO_TYPES.includes(file.type)) throw new Error("Choose a PNG, JPEG or WebP image.");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("That image is larger than 20 MB.");
  const image = await createImageBitmap(file).catch(() => {
    throw new Error("That image could not be opened. Try another file.");
  });
  for (let side = START_SIDE; side >= MIN_SIDE; side = Math.floor(side * SHRINK)) {
    const dataUrl = encode(draw(image, side));
    if (dataUrl) return dataUrl;
  }
  throw new Error("That image could not be made small enough. Try a simpler one.");
};
