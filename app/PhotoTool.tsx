"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Cropper, { type Area } from "react-easy-crop";
import type { PDFPage, RGB } from "pdf-lib";
import {
  PRESETS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  type PhotoPreset,
} from "./presets";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const DPI = 300;
const PT_PER_INCH = 72;
const MAX_FILE_BYTES = 25 * 1024 * 1024;

const TOP_PRESET_IDS = [
  "us-passport",
  "uk-passport",
  "india-passport",
  "ssc-exam-photo",
  "indian-pan-card",
  "schengen-visa",
];

const CHIP_LABELS: Record<string, string> = {
  "us-passport": "US 2×2",
  "uk-passport": "UK 35×45",
  "india-passport": "India 2×2",
  "ssc-exam-photo": "SSC 50KB",
  "indian-pan-card": "PAN Card",
  "schengen-visa": "Schengen",
};

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ToolError = {
  title: string;
  detail?: string;
  retry?: () => void;
};

type OutputInfo = {
  spec: string;
  filename: string;
};

type CompressionResult = {
  blob: Blob;
  sizeKb: number;
  quality: number;
  metTarget: boolean;
};

/* ------------------------------------------------------------------ */
/*  Small utilities                                                    */
/* ------------------------------------------------------------------ */

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", () =>
      reject(new Error("Could not decode this image. Try a JPG or PNG."))
    );
    img.src = url;
  });
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("The browser could not encode this image."));
      },
      "image/jpeg",
      quality
    );
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function captionStripHeight(photoHeightPx: number): number {
  return Math.max(48, Math.round(photoHeightPx * 0.16));
}

function formatDateForCaption(iso: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  if (!y || !m || !d) return iso;
  return `${d}-${m}-${y}`;
}

/* ------------------------------------------------------------------ */
/*  Canvas pipeline — official pixel size is a hard invariant          */
/* ------------------------------------------------------------------ */

async function generateCroppedCanvas(
  imageSrc: string,
  pixelCrop: Area,
  targetWidth: number,
  targetHeight: number
): Promise<HTMLCanvasElement> {
  const image = await createImage(imageSrc);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable in this browser.");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const scale = Math.max(
    pixelCrop.width / targetWidth,
    pixelCrop.height / targetHeight
  );

  if (scale > 2) {
    let source: CanvasImageSource = image;
    let sx = pixelCrop.x;
    let sy = pixelCrop.y;
    let sw = pixelCrop.width;
    let sh = pixelCrop.height;

    while (sw / 2 >= targetWidth && sh / 2 >= targetHeight) {
      const step = document.createElement("canvas");
      step.width = Math.round(sw / 2);
      step.height = Math.round(sh / 2);
      const stepCtx = step.getContext("2d");
      if (!stepCtx) break;
      stepCtx.imageSmoothingEnabled = true;
      stepCtx.imageSmoothingQuality = "high";
      stepCtx.drawImage(source, sx, sy, sw, sh, 0, 0, step.width, step.height);
      source = step;
      sx = 0;
      sy = 0;
      sw = step.width;
      sh = step.height;
    }

    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
  } else {
    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      targetWidth,
      targetHeight
    );
  }

  return canvas;
}

function toGrayscaleCanvas(source: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = source.width;
  out.height = source.height;
  const ctx = out.getContext("2d");
  if (!ctx) return source;

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(source, 0, 0);

  try {
    const data = ctx.getImageData(0, 0, out.width, out.height);
    const px = data.data;
    for (let i = 0; i < px.length; i += 4) {
      const y = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
      px[i] = y;
      px[i + 1] = y;
      px[i + 2] = y;
    }
    ctx.putImageData(data, 0, 0);
  } catch {
    return source;
  }

  return out;
}

function addCaptionStrip(
  base: HTMLCanvasElement,
  rawName: string,
  isoDate: string
): HTMLCanvasElement {
  const strip = captionStripHeight(base.height);
  const out = document.createElement("canvas");
  out.width = base.width;
  out.height = base.height + strip;

  const ctx = out.getContext("2d");
  if (!ctx) return base;

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(base, 0, 0);

  ctx.strokeStyle = "#111827";
  ctx.lineWidth = Math.max(1, Math.round(base.width / 400));
  ctx.beginPath();
  ctx.moveTo(0, base.height);
  ctx.lineTo(out.width, base.height);
  ctx.stroke();

  const name = rawName.trim();
  const date = formatDateForCaption(isoDate);
  const label = [name, date].filter(Boolean).join("  ·  ");

  if (label) {
    const padding = Math.round(out.width * 0.04);
    const maxWidth = out.width - padding * 2;
    let fontSize = Math.round(strip * 0.42);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#000000";

    do {
      ctx.font = `600 ${fontSize}px Helvetica, Arial, sans-serif`;
      if (ctx.measureText(label).width <= maxWidth) break;
      fontSize -= 1;
    } while (fontSize > 8);

    ctx.fillText(label, out.width / 2, base.height + strip / 2);
  }

  return out;
}

/* ------------------------------------------------------------------ */
/*  Compression — never shrinks pixels, only quality (0.92 → 0.35)     */
/* ------------------------------------------------------------------ */

async function compressToTarget(
  canvas: HTMLCanvasElement,
  maxKb: number
): Promise<CompressionResult> {
  if (!maxKb || maxKb <= 0) {
    const blob = await canvasToJpegBlob(canvas, 0.95);
    return { blob, sizeKb: blob.size / 1024, quality: 0.95, metTarget: true };
  }

  const targetBytes = maxKb * 1024;

  const first = await canvasToJpegBlob(canvas, 0.92);
  if (first.size <= targetBytes) {
    return { blob: first, sizeKb: first.size / 1024, quality: 0.92, metTarget: true };
  }

  const MIN_Q = 0.35;
  const MAX_Q = 0.92;

  const floorBlob = await canvasToJpegBlob(canvas, MIN_Q);
  if (floorBlob.size > targetBytes) {
    return {
      blob: floorBlob,
      sizeKb: floorBlob.size / 1024,
      quality: MIN_Q,
      metTarget: false,
    };
  }

  let lo = MIN_Q;
  let hi = MAX_Q;
  let bestBlob = floorBlob;
  let bestQuality = MIN_Q;

  for (let i = 0; i < 6; i++) {
    const mid = (lo + hi) / 2;
    const candidate = await canvasToJpegBlob(canvas, mid);
    if (candidate.size <= targetBytes) {
      bestBlob = candidate;
      bestQuality = mid;
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return {
    blob: bestBlob,
    sizeKb: bestBlob.size / 1024,
    quality: bestQuality,
    metTarget: true,
  };
}

async function applyJpegDpi(blob: Blob, dpi: number): Promise<Blob> {
  try {
    const bytes = new Uint8Array(await blob.arrayBuffer());

    if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return blob;

    let offset = 2;
    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];

      if (marker === 0xda) break;

      const length = (bytes[offset + 2] << 8) | bytes[offset + 3];

      const isJfifApp0 =
        marker === 0xe0 &&
        length >= 16 &&
        bytes[offset + 4] === 0x4a &&
        bytes[offset + 5] === 0x46 &&
        bytes[offset + 6] === 0x49 &&
        bytes[offset + 7] === 0x46 &&
        bytes[offset + 8] === 0x00;

      if (isJfifApp0) {
        const units = offset + 11;
        bytes[units] = 1;
        bytes[units + 1] = (dpi >> 8) & 0xff;
        bytes[units + 2] = dpi & 0xff;
        bytes[units + 3] = (dpi >> 8) & 0xff;
        bytes[units + 4] = dpi & 0xff;
        return new Blob([bytes.buffer as ArrayBuffer], { type: "image/jpeg" });
      }

      offset += 2 + length;
    }

    return blob;
  } catch {
    return blob;
  }
}

/* ------------------------------------------------------------------ */
/*  Signature clean-up — threshold + percentile contrast, no AI model  */
/* ------------------------------------------------------------------ */

async function cleanSignatureCanvas(
  sourceSrc: string,
  strength: number
): Promise<string> {
  const img = await createImage(sourceSrc);

  const maxDim = 1600;
  let w = img.width;
  let h = img.height;

  if (w > maxDim || h > maxDim) {
    if (w >= h) {
      h = Math.round((h * maxDim) / w);
      w = maxDim;
    } else {
      w = Math.round((w * maxDim) / h);
      h = maxDim;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable in this browser.");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const px = imageData.data;
  const total = w * h;

  const histogram = new Uint32Array(256);
  const luminance = new Uint8ClampedArray(total);

  for (let i = 0, p = 0; i < px.length; i += 4, p++) {
    const y = Math.round(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
    luminance[p] = y;
    histogram[y]++;
  }

  const lowTarget = Math.max(1, Math.floor(total * 0.02));
  const highTarget = Math.max(1, Math.floor(total * 0.9));

  let black = 0;
  let white = 255;
  let acc = 0;

  for (let v = 0; v < 256; v++) {
    acc += histogram[v];
    if (acc >= lowTarget) {
      black = v;
      break;
    }
  }

  acc = 0;
  for (let v = 0; v < 256; v++) {
    acc += histogram[v];
    if (acc >= highTarget) {
      white = v;
      break;
    }
  }

  if (white - black < 8) {
    black = 0;
    white = 255;
  }

  const bias = Math.min(1, Math.max(0, strength / 100));
  const range = white - black;

  const whiteCut = white - range * (0.02 + 0.12 * bias);
  const blackCut = black + range * (0.3 + 0.3 * bias);

  for (let i = 0, p = 0; i < px.length; i += 4, p++) {
    const y = luminance[p];
    let value: number;

    if (y >= whiteCut) {
      value = 255;
    } else if (y <= blackCut) {
      value = 0;
    } else {
      value = Math.round(((y - blackCut) / (whiteCut - blackCut)) * 255);
    }

    px[i] = value;
    px[i + 1] = value;
    px[i + 2] = value;
    px[i + 3] = 255;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/png");
}

/* ------------------------------------------------------------------ */
/*  PDF print sheet — exact physical size, cut marks, no DPI guessing  */
/* ------------------------------------------------------------------ */

function drawCutMarks(
  page: PDFPage,
  x: number,
  y: number,
  w: number,
  h: number,
  color: RGB
) {
  const gap = 2;
  const len = 7;
  const thickness = 0.5;

  const line = (x1: number, y1: number, x2: number, y2: number) => {
    page.drawLine({
      start: { x: x1, y: y1 },
      end: { x: x2, y: y2 },
      thickness,
      color,
    });
  };

  line(x - gap - len, y + h, x - gap, y + h);
  line(x, y + h + gap, x, y + h + gap + len);
  line(x + w + gap, y + h, x + w + gap + len, y + h);
  line(x + w, y + h + gap, x + w, y + h + gap + len);
  line(x - gap - len, y, x - gap, y);
  line(x, y - gap - len, x, y - gap);
  line(x + w + gap, y, x + w + gap + len, y);
  line(x + w, y - gap - len, x + w, y - gap);
}

async function buildPrintSheetPdf(options: {
  photoCanvas: HTMLCanvasElement;
  paper: "4x6" | "a4";
  widthPx: number;
  heightPx: number;
}): Promise<{ blob: Blob; count: number }> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");

  const doc = await PDFDocument.create();
  const jpegBlob = await canvasToJpegBlob(options.photoCanvas, 0.95);
  const image = await doc.embedJpg(new Uint8Array(await jpegBlob.arrayBuffer()));
  const font = await doc.embedFont(StandardFonts.Helvetica);

  const pageW = options.paper === "4x6" ? 4 * PT_PER_INCH : (210 * PT_PER_INCH) / 25.4;
  const pageH = options.paper === "4x6" ? 6 * PT_PER_INCH : (297 * PT_PER_INCH) / 25.4;

  const page = doc.addPage([pageW, pageH]);

  const photoW = (options.widthPx / DPI) * PT_PER_INCH;
  const photoH = (options.heightPx / DPI) * PT_PER_INCH;

  const margin = options.paper === "4x6" ? 12 : 20;
  const gap = 10;

  const cols = Math.max(1, Math.floor((pageW - margin * 2 + gap) / (photoW + gap)));
  const rows = Math.max(1, Math.floor((pageH - margin * 2 + gap - 14) / (photoH + gap)));

  const gridW = cols * photoW + (cols - 1) * gap;
  const gridH = rows * photoH + (rows - 1) * gap;
  const startX = (pageW - gridW) / 2;
  const startY = (pageH - gridH) / 2 + 4;

  const markColor = rgb(0.55, 0.58, 0.62);
  const hairColor = rgb(0.85, 0.87, 0.9);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = startX + col * (photoW + gap);
      const y = startY + (rows - 1 - row) * (photoH + gap);

      page.drawImage(image, { x, y, width: photoW, height: photoH });
      page.drawRectangle({
        x,
        y,
        width: photoW,
        height: photoH,
        borderColor: hairColor,
        borderWidth: 0.4,
      });
      drawCutMarks(page, x, y, photoW, photoH, markColor);
    }
  }

  const footer = `${options.widthPx} x ${options.heightPx} px | ${DPI} DPI | print at 100% | CropMyID`;
  page.drawText(footer, {
    x: margin,
    y: 7,
    size: 6,
    font,
    color: rgb(0.5, 0.5, 0.5),
  });

  const bytes = await doc.save();
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
    count: cols * rows,
  };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function PhotoTool({ initialPreset }: { initialPreset?: PhotoPreset }) {
  const defaultPreset = initialPreset ?? PRESETS[0];

  const [selectedPreset, setSelectedPreset] = useState<PhotoPreset>(defaultPreset);
  const [maxKb, setMaxKb] = useState<number>(defaultPreset.defaultMaxKb ?? 0);

  const [originalImageSrc, setOriginalImageSrc] = useState<string | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [isBuildingPdf, setIsBuildingPdf] = useState(false);
  const [bgRemoved, setBgRemoved] = useState(false);

  const [signatureCleaned, setSignatureCleaned] = useState(false);
  const [signatureStrength, setSignatureStrength] = useState(60);

  const [grayscale, setGrayscale] = useState(false);

  const [captionOn, setCaptionOn] = useState(Boolean(defaultPreset.requiresNameDate));
  const [captionName, setCaptionName] = useState("");
  const [captionDate, setCaptionDate] = useState("");

  const [isDragging, setIsDragging] = useState(false);

  const [error, setError] = useState<ToolError | null>(null);
  const [sizeWarning, setSizeWarning] = useState<{ achievedKb: number; targetKb: number } | null>(
    null
  );
  const [lastOutput, setLastOutput] = useState<OutputInfo | null>(null);

  const isBusy = isProcessing || isRemovingBg || isBuildingPdf;

  /* ---------------- derived ---------------- */

  const topPresets = useMemo(
    () =>
      TOP_PRESET_IDS.map((id) => PRESETS.find((p) => p.id === id)).filter(
        (p): p is PhotoPreset => Boolean(p)
      ),
    []
  );

  const presetGroups = useMemo(
    () =>
      CATEGORY_ORDER.map((category) => ({
        label: CATEGORY_LABELS[category],
        items: PRESETS.filter((p) => p.category === category),
      })).filter((group) => group.items.length > 0),
    []
  );

  const outputHeightPx = useMemo(() => {
    if (selectedPreset.isSignature || !captionOn) return selectedPreset.heightPx;
    return selectedPreset.heightPx + captionStripHeight(selectedPreset.heightPx);
  }, [selectedPreset, captionOn]);

  /* ---------------- file loading ---------------- */

  const loadFile = useCallback((file: File) => {
    setError(null);
    setSizeWarning(null);
    setLastOutput(null);

    if (!file.type.startsWith("image/")) {
      setError({
        title: "That file isn't an image.",
        detail: "Use a JPG, PNG, WebP or HEIC photo.",
      });
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setError({
        title: "That file is too large.",
        detail: "Keep it under 25 MB — a phone photo is usually 2–6 MB.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setOriginalImageSrc(result);
      setImageSrc(result);
      setBgRemoved(false);
      setSignatureCleaned(false);
      setGrayscale(false);
      setSizeWarning(null);
      setLastOutput(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
    };
    reader.onerror = () => {
      setError({
        title: "Couldn't read that file.",
        detail: "Try re-saving it as a JPG and uploading again.",
      });
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) loadFile(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) loadFile(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            loadFile(file);
          }
          return;
        }
      }
    };

    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [loadFile]);

  /* ---------------- crop ---------------- */

  const onCropComplete = useCallback((_area: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const selectPreset = (preset: PhotoPreset) => {
    setSelectedPreset(preset);
    setMaxKb(preset.defaultMaxKb ?? 0);
    setCaptionOn(Boolean(preset.requiresNameDate));
    setSizeWarning(null);
    setLastOutput(null);
    setGrayscale(false);
  };

  const handlePresetSelect = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const found = PRESETS.find((p) => p.id === event.target.value);
    if (found) selectPreset(found);
  };

  /* ---------------- background removal (AI) ---------------- */

  const handleRemoveBackground = async () => {
    if (!originalImageSrc || isRemovingBg) return;
    setError(null);
    setIsRemovingBg(true);

    try {
      const origImg = await createImage(originalImageSrc);
      const maxDim = 1200;
      let w = origImg.width;
      let h = origImg.height;

      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }

      const resizeCanvas = document.createElement("canvas");
      resizeCanvas.width = w;
      resizeCanvas.height = h;

      const rCtx = resizeCanvas.getContext("2d");
      if (!rCtx) throw new Error("Canvas 2D context is unavailable in this browser.");

      rCtx.imageSmoothingEnabled = true;
      rCtx.imageSmoothingQuality = "high";
      rCtx.drawImage(origImg, 0, 0, w, h);

      const resizedBlob = await new Promise<Blob | null>((resolve) =>
        resizeCanvas.toBlob(resolve, "image/png")
      );
      if (!resizedBlob) throw new Error("Resize failed");

      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(resizedBlob, { model: "isnet_quint8" });

      const url = URL.createObjectURL(blob);
      const img = await createImage(url);

      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        setImageSrc(canvas.toDataURL("image/png"));
        setBgRemoved(true);
        setLastOutput(null);
      }

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Background removal failed:", err);
      setError({
        title: "Background removal didn't finish.",
        detail:
          "This usually means the photo is blurry, very dark, or the model download was interrupted. Try again, or use a photo with a plain wall behind you.",
        retry: () => void handleRemoveBackground(),
      });
    } finally {
      setIsRemovingBg(false);
    }
  };

  const handleResetBackground = () => {
    if (!originalImageSrc) return;
    setImageSrc(originalImageSrc);
    setBgRemoved(false);
    setLastOutput(null);
  };

  /* ---------------- signature clean-up ---------------- */

  const handleCleanSignature = async () => {
    if (!originalImageSrc) return;
    setError(null);
    setSizeWarning(null);
    setIsProcessing(true);

    try {
      const cleaned = await cleanSignatureCanvas(originalImageSrc, signatureStrength);
      setImageSrc(cleaned);
      setSignatureCleaned(true);
      setLastOutput(null);
    } catch (err) {
      console.error("Signature clean-up failed:", err);
      setError({
        title: "Couldn't clean up the signature.",
        detail:
          "Use a sharp scan or a well-lit photo of the signature on plain white paper.",
        retry: () => void handleCleanSignature(),
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleResetSignature = () => {
    if (!originalImageSrc) return;
    setImageSrc(originalImageSrc);
    setSignatureCleaned(false);
    setLastOutput(null);
  };

  /* ---------------- shared canvas build ---------------- */

  const buildPhotoCanvas = async (): Promise<HTMLCanvasElement | null> => {
    if (!imageSrc || !croppedAreaPixels) return null;

    const base = await generateCroppedCanvas(
      imageSrc,
      croppedAreaPixels,
      selectedPreset.widthPx,
      selectedPreset.heightPx
    );

    if (captionOn && !selectedPreset.isSignature) {
      return addCaptionStrip(base, captionName, captionDate);
    }

    return base;
  };

  /* ---------------- digital download ---------------- */

  const downloadDigital = async (options?: { forceGrayscale?: boolean }) => {
    if (!imageSrc || !croppedAreaPixels) return;

    const useGrayscale = options?.forceGrayscale ?? grayscale;

    setError(null);
    setSizeWarning(null);
    setLastOutput(null);
    setIsProcessing(true);

    try {
      const photoCanvas = await buildPhotoCanvas();
      if (!photoCanvas) return;

      const working = useGrayscale ? toGrayscaleCanvas(photoCanvas) : photoCanvas;
      const result = await compressToTarget(working, maxKb);

      if (!result.metTarget) {
        setSizeWarning({ achievedKb: result.sizeKb, targetKb: maxKb });
        if (!useGrayscale) return;
      }

      const finalBlob = await applyJpegDpi(result.blob, DPI);
      const finalKb = finalBlob.size / 1024;

      const filename = maxKb
        ? `${selectedPreset.id}-${working.width}x${working.height}-under-${maxKb}kb.jpg`
        : `${selectedPreset.id}-${working.width}x${working.height}.jpg`;

      triggerDownload(finalBlob, filename);

      setLastOutput({
        spec: `${working.width}×${working.height} px · ${DPI} DPI · ${finalKb.toFixed(
          1
        )} KB · JPEG`,
        filename,
      });

      if (useGrayscale && grayscale !== true) setGrayscale(true);
    } catch (err) {
      console.error("Digital download failed:", err);
      setError({
        title: "Couldn't create the file.",
        detail: "Your browser blocked the canvas step. Try a smaller or simpler photo.",
        retry: () => void downloadDigital(options),
      });
    } finally {
      setIsProcessing(false);
    }
  };

  /* ---------------- PDF print sheet ---------------- */

  const downloadPdf = async (paper: "4x6" | "a4") => {
    if (!imageSrc || !croppedAreaPixels) return;

    setError(null);
    setLastOutput(null);
    setIsBuildingPdf(true);

    try {
      const photoCanvas = await buildPhotoCanvas();
      if (!photoCanvas) return;

      const { blob, count } = await buildPrintSheetPdf({
        photoCanvas,
        paper,
        widthPx: photoCanvas.width,
        heightPx: photoCanvas.height,
      });

      const paperLabel = paper === "4x6" ? "4×6 in" : "A4";
      const filename = `cropmyid-${selectedPreset.id}-${paperLabel.replace(
        / /g,
        ""
      )}-sheet.pdf`;

      triggerDownload(blob, filename);

      setLastOutput({
        spec: `${photoCanvas.width}×${photoCanvas.height} px · ${DPI} DPI · ${count} photos per ${paperLabel} page · PDF`,
        filename,
      });
    } catch (err) {
      console.error("PDF generation failed:", err);
      setError({
        title: "Couldn't build the print sheet.",
        detail: "The PDF library failed to load. Check your connection and retry.",
        retry: () => void downloadPdf(paper),
      });
    } finally {
      setIsBuildingPdf(false);
    }
  };

  /* ---------------- render ---------------- */

  const stepBase = selectedPreset.isSignature ? 3 : 4;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
          <Link className="flex items-center gap-2.5" href="/">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              fill="none"
              className="h-8 w-8 shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="headerBgGrad"
                  x1="0"
                  y1="0"
                  x2="64"
                  y2="64"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#2563EB" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" rx="14" fill="url(#headerBgGrad)" />
              <path
                d="M44 13H24C17.925 13 13 17.925 13 24V40C13 46.075 17.925 51 24 51H44"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M44 13H51V22"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M44 51H51V42"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M39 18.5H45.5V25"
                stroke="#F97316"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="22"
                y="21"
                width="20"
                height="23"
                rx="3.5"
                stroke="#FFFFFF"
                strokeWidth="2.6"
              />
              <rect x="29" y="18.5" width="6" height="4" rx="1.2" fill="#FFFFFF" />
              <circle cx="32" cy="29.5" r="3.2" fill="#FFFFFF" />
              <path
                d="M25.8 40.5C26.4 36.8 28.8 35 32 35C35.2 35 37.6 36.8 38.2 40.5"
                fill="#FFFFFF"
              />
            </svg>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              CropMy<span className="text-blue-600">ID</span>
            </span>
          </Link>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            100% Private • Runs in Browser
          </span>
        </div>
      </header>

      {/* Trust strip */}
      <div className="border-b bg-white/70">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-[11px] font-medium text-slate-500 sm:text-xs">
          <span>No upload</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>No sign-up</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>No watermark</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>Runs entirely in your browser</span>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {initialPreset ? initialPreset.title : "Free Passport, Visa & Exam Photo Maker"}
          </h1>
          <p className="mt-2 text-slate-600">
            {initialPreset
              ? initialPreset.description
              : "Crop and compress your photo or signature to exact official dimensions & KB limits in seconds. Your photo never leaves your device."}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
          >
            <p className="font-semibold">{error.title}</p>
            {error.detail && <p className="mt-1 text-rose-800">{error.detail}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {error.retry && (
                <button
                  type="button"
                  onClick={() => {
                    const retry = error.retry;
                    setError(null);
                    retry?.();
                  }}
                  className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-800"
                >
                  Try again
                </button>
              )}
              <button
                type="button"
                onClick={() => setError(null)}
                className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-12">
          {/* ---------------- Controls ---------------- */}
          <div className="space-y-5 rounded-2xl border bg-white p-6 shadow-sm md:col-span-5">
            <div>
              <label
                htmlFor="preset-select"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                1. Select Country / Exam / Document
              </label>

              <div className="mb-2 flex flex-wrap gap-2">
                {topPresets.map((preset) => {
                  const active = selectedPreset.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectPreset(preset)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:border-blue-500 hover:text-blue-600"
                      }`}
                    >
                      {CHIP_LABELS[preset.id] ?? preset.name}
                    </button>
                  );
                })}
              </div>

              <select
                id="preset-select"
                aria-label="Select Country, Exam, or Document"
                value={selectedPreset.id}
                onChange={handlePresetSelect}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                {presetGroups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.items.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <p className="mt-2 text-xs text-slate-500">{selectedPreset.note}</p>
            </div>

            <div>
              <label
                htmlFor="photo-upload"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                2. Upload Your {selectedPreset.isSignature ? "Signature" : "Photo"}
              </label>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`rounded-xl border border-dashed p-3 transition ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-300 bg-slate-50"
                }`}
              >
                <input
                  id="photo-upload"
                  aria-label="Upload Your Photo or Signature"
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="block w-full cursor-pointer rounded-lg text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                />
                <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                  Drag &amp; drop a file here, or press{" "}
                  <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] font-semibold text-slate-700">
                    Ctrl
                  </kbd>
                  {" + "}
                  <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] font-semibold text-slate-700">
                    V
                  </kbd>{" "}
                  to paste a screenshot.
                </p>
              </div>
            </div>

            {imageSrc && (
              <>
                {selectedPreset.isSignature ? (
                  <div>
                    <p className="mb-2 block text-sm font-semibold text-slate-700">
                      3. Clean Signature Background
                    </p>

                    <label
                      htmlFor="signature-strength"
                      className="mb-1 flex justify-between text-xs font-medium text-slate-600"
                    >
                      <span>Clean-up strength</span>
                      <span className="tabular-nums text-slate-500">
                        {signatureStrength}%
                      </span>
                    </label>
                    <input
                      id="signature-strength"
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={signatureStrength}
                      onChange={(e) => setSignatureStrength(Number(e.target.value))}
                      className="w-full accent-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    />

                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCleanSignature()}
                        disabled={isProcessing || isRemovingBg}
                        className="flex-1 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                      >
                        {signatureCleaned
                          ? "Re-apply clean-up"
                          : "Make background pure white"}
                      </button>
                      {signatureCleaned && (
                        <button
                          type="button"
                          onClick={handleResetSignature}
                          className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                          Undo
                        </button>
                      )}
                    </div>

                    {signatureCleaned && (
                      <p className="mt-2 text-xs font-medium text-emerald-700">
                        ✓ Pen strokes darkened, paper pushed to pure white
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="mb-2 block text-sm font-semibold text-slate-700">
                      3. Clean White Background (Optional)
                    </p>
                    {!bgRemoved ? (
                      <button
                        type="button"
                        onClick={() => void handleRemoveBackground()}
                        disabled={isRemovingBg}
                        className="w-full rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                      >
                        {isRemovingBg
                          ? "AI Removing Background… (takes ~10s first time)"
                          : "✨ Make Background Pure White (Free AI)"}
                      </button>
                    ) : (
                      <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                        <span>✓ Pure white background applied</span>
                        <button
                          type="button"
                          onClick={handleResetBackground}
                          className="font-semibold text-slate-600 underline hover:text-slate-900"
                        >
                          Undo
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {!selectedPreset.isSignature && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                    <label
                      htmlFor="caption-toggle"
                      className="flex cursor-pointer items-start gap-2 text-sm font-semibold text-slate-700"
                    >
                      <input
                        id="caption-toggle"
                        type="checkbox"
                        checked={captionOn}
                        onChange={(e) => {
                          setCaptionOn(e.target.checked);
                          setLastOutput(null);
                        }}
                        className="mt-0.5 h-4 w-4 accent-blue-600"
                      />
                      <span>
                        Add Name &amp; Date of Photo strip
                        <span className="block text-[11px] font-normal text-slate-500">
                          Required by several Indian exam portals.
                        </span>
                      </span>
                    </label>

                    {captionOn && (
                      <>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <input
                            aria-label="Candidate name for the photo caption"
                            type="text"
                            placeholder="Candidate name"
                            value={captionName}
                            onChange={(e) => setCaptionName(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          />
                          <input
                            aria-label="Date of photo"
                            type="date"
                            value={captionDate}
                            onChange={(e) => setCaptionDate(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          />
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                          Output becomes {selectedPreset.widthPx}×{outputHeightPx} px. The
                          official photo area stays exactly {selectedPreset.widthPx}×
                          {selectedPreset.heightPx} px — the strip is added below it.
                        </p>
                      </>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="zoom-slider"
                    className="mb-1 flex justify-between text-sm font-semibold text-slate-700"
                  >
                    <span>
                      {selectedPreset.isSignature ? stepBase : 4}. Zoom &amp; Position
                    </span>
                    <span className="text-xs font-normal tabular-nums text-slate-500">
                      {zoom.toFixed(1)}x
                    </span>
                  </label>
                  <input
                    id="zoom-slider"
                    aria-label="Zoom and Position"
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="max-kb-select"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    {selectedPreset.isSignature ? 4 : 5}. Target File Size (For Online
                    Portals)
                  </label>
                  <select
                    id="max-kb-select"
                    aria-label="Target Maximum File Size in KB"
                    value={maxKb}
                    onChange={(e) => {
                      setMaxKb(Number(e.target.value));
                      setSizeWarning(null);
                      setLastOutput(null);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <option value={0}>Original HD (No Size Limit)</option>
                    <option value={20}>Under 20 KB (Signature / Strict Portals)</option>
                    <option value={50}>Under 50 KB (SSC / RRB / TNPSC / PAN)</option>
                    <option value={100}>Under 100 KB (UPSC / NEET / IBPS)</option>
                    <option value={200}>Under 200 KB (Visa / General Portals)</option>
                  </select>

                  <label
                    htmlFor="grayscale-toggle"
                    className="mt-2 flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600"
                  >
                    <input
                      id="grayscale-toggle"
                      type="checkbox"
                      checked={grayscale}
                      onChange={(e) => {
                        setGrayscale(e.target.checked);
                        setSizeWarning(null);
                      }}
                      className="h-3.5 w-3.5 accent-blue-600"
                    />
                    Convert to grayscale (smaller file, same dimensions)
                  </label>
                </div>

                {sizeWarning && (
                  <div
                    role="status"
                    className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900"
                  >
                    <p className="font-semibold">
                      Can&apos;t reach {sizeWarning.targetKb} KB without shrinking the
                      official {selectedPreset.widthPx}×{selectedPreset.heightPx} px size.
                    </p>
                    <p className="mt-1">
                      At full resolution the smallest JPEG this browser can produce is{" "}
                      {sizeWarning.achievedKb.toFixed(1)} KB. A portal that rejects it for
                      size is easier to satisfy than one that rejects it for wrong
                      dimensions — we never shrink the photo to win the KB limit.
                    </p>
                    {!grayscale && (
                      <button
                        type="button"
                        onClick={() => void downloadDigital({ forceGrayscale: true })}
                        className="mt-2 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-800"
                      >
                        Convert to grayscale &amp; retry
                      </button>
                    )}
                  </div>
                )}

                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={() => void downloadDigital()}
                    disabled={isBusy}
                    className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isProcessing
                      ? "Compressing…"
                      : maxKb
                        ? `Download Digital File (Under ${maxKb} KB)`
                        : "Download Digital Photo (Free)"}
                  </button>

                  {lastOutput && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-center"
                    >
                      <p className="text-xs font-semibold text-emerald-800">
                        ✓ {lastOutput.spec}
                      </p>
                      <p className="mt-0.5 break-all text-[11px] text-emerald-700">
                        {lastOutput.filename}
                      </p>
                    </div>
                  )}

                  {!selectedPreset.isSignature && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => void downloadPdf("4x6")}
                        disabled={isBusy}
                        className="rounded-xl border-2 border-slate-900 bg-slate-900 px-3 py-3 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                      >
                        {isBuildingPdf ? "Building PDF…" : "Print Sheet PDF (4×6 in)"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void downloadPdf("a4")}
                        disabled={isBusy}
                        className="rounded-xl border-2 border-slate-900 px-3 py-3 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 disabled:opacity-50"
                      >
                        {isBuildingPdf ? "Building PDF…" : "Print Sheet PDF (A4)"}
                      </button>
                    </div>
                  )}

                  <p className="text-center text-[11px] leading-relaxed text-slate-500">
                    PDFs place every photo at exact physical size with cut marks — print at
                    100% scale, never &ldquo;fit to page&rdquo;.
                  </p>
                </div>
              </>
            )}
          </div>

          {/* ---------------- Preview ---------------- */}
          <div className="flex flex-col items-center justify-center rounded-2xl border bg-white p-4 shadow-sm md:col-span-7">
            {imageSrc ? (
              <div className="relative h-[420px] w-full overflow-hidden rounded-xl bg-slate-900">
                <Cropper
                  aspect={selectedPreset.aspect}
                  crop={crop}
                  image={imageSrc}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  zoom={zoom}
                  showGrid={false}
                  objectFit="contain"
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {selectedPreset.isSignature ? (
                    <div className="h-28 w-64 rounded-lg border-2 border-dashed border-emerald-400/80" />
                  ) : (
                    <div className="h-52 w-40 rounded-full border-2 border-dashed border-emerald-400/80" />
                  )}
                </div>
              </div>
            ) : (
              <div className="flex h-[420px] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                <p className="text-base font-semibold text-slate-700">
                  No {selectedPreset.isSignature ? "signature" : "photo"} uploaded yet
                </p>
                <p className="mt-1 max-w-xs text-sm text-slate-500">
                  Upload, drag &amp; drop, or paste a clear{" "}
                  {selectedPreset.isSignature
                    ? "signature on white paper"
                    : "front-facing photo"}{" "}
                  from the left panel to crop and download.
                </p>
              </div>
            )}

            {imageSrc && (
              <p className="mt-3 text-center text-[11px] text-slate-500">
                Output: {selectedPreset.widthPx}×{outputHeightPx} px · {DPI} DPI
                {maxKb ? ` · target under ${maxKb} KB` : " · no size limit"}
              </p>
            )}
          </div>
        </div>

        {/* Official Requirements & Rejection Reasons (Unique SEO content) */}
        <section className="mt-10 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            {selectedPreset.name} — Official Requirements
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
            {selectedPreset.rules.map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>

          {selectedPreset.rejectionReasons.length > 0 && (
            <>
              <h3 className="mt-8 text-lg font-bold text-slate-900">
                Why {selectedPreset.name} Applications Get Rejected
              </h3>
              <ul className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600">
                {selectedPreset.rejectionReasons.map((reason, idx) => (
                  <li key={idx}>{reason}</li>
                ))}
              </ul>
            </>
          )}
        </section>

        {/* Per-preset FAQ */}
        <section className="mt-10 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            {selectedPreset.name} — Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-4 text-sm text-slate-600">
            {selectedPreset.faqs.map((faq, idx) => (
              <div key={idx}>
                <h3 className="font-semibold text-slate-900">{faq.q}</h3>
                <p className="mt-1">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Internal links */}
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Supported Countries, Exams &amp; ID Photo Tools
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {PRESETS.map((preset) => (
              <Link
                key={preset.slug}
                href={`/${preset.slug}`}
                className="rounded-xl border bg-white p-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-blue-500 hover:text-blue-600"
              >
                {preset.name} →
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t bg-white py-8 text-center text-sm text-slate-500">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <p>© 2026 CropMyID. All rights reserved.</p>
          <div className="flex gap-6">
            <Link className="hover:text-slate-900" href="/about">
              About &amp; Contact
            </Link>
            <Link className="hover:text-slate-900" href="/privacy">
              Privacy Policy
            </Link>
            <Link className="hover:text-slate-900" href="/terms">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}