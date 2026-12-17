"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import Cropper, { Area } from "react-easy-crop";
import { PRESETS, PhotoPreset } from "./presets";

async function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", (err) => reject(err));
    img.src = url;
  });
}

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

  if (!ctx) throw new Error("Canvas context not available");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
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

  return canvas;
}

function getDataUrlSizeKb(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] || "";
  const bytes = Math.ceil((base64.length * 3) / 4);
  return bytes / 1024;
}

function compressCanvasToMaxKb(
  sourceCanvas: HTMLCanvasElement,
  maxKb: number
): { dataUrl: string; sizeKb: number } {
  if (!maxKb || maxKb <= 0) {
    const dataUrl = sourceCanvas.toDataURL("image/jpeg", 0.95);
    return { dataUrl, sizeKb: getDataUrlSizeKb(dataUrl) };
  }

  const initialUrl = sourceCanvas.toDataURL("image/jpeg", 0.92);
  const initialKb = getDataUrlSizeKb(initialUrl);
  if (initialKb <= maxKb) {
    return { dataUrl: initialUrl, sizeKb: initialKb };
  }

  let minQ = 0.1;
  let maxQ = 0.92;
  let bestUrl = initialUrl;
  let bestKb = initialKb;

  for (let i = 0; i < 8; i++) {
    const midQ = (minQ + maxQ) / 2;
    const candidate = sourceCanvas.toDataURL("image/jpeg", midQ);
    const candidateKb = getDataUrlSizeKb(candidate);
    if (candidateKb <= maxKb) {
      bestUrl = candidate;
      bestKb = candidateKb;
      minQ = midQ;
    } else {
      maxQ = midQ;
    }
  }

  if (bestKb <= maxKb) {
    return { dataUrl: bestUrl, sizeKb: bestKb };
  }

  // Fallback: slightly scale down if image still exceeds very tight KB limits (e.g. 20KB)
  let scale = 0.85;
  while (scale >= 0.3) {
    const tmp = document.createElement("canvas");
    tmp.width = Math.max(120, Math.round(sourceCanvas.width * scale));
    tmp.height = Math.max(60, Math.round(sourceCanvas.height * scale));
    const tCtx = tmp.getContext("2d");
    if (tCtx) {
      tCtx.fillStyle = "#FFFFFF";
      tCtx.fillRect(0, 0, tmp.width, tmp.height);
      tCtx.imageSmoothingEnabled = true;
      tCtx.imageSmoothingQuality = "high";
      tCtx.drawImage(sourceCanvas, 0, 0, tmp.width, tmp.height);
      const candidate = tmp.toDataURL("image/jpeg", 0.72);
      const candidateKb = getDataUrlSizeKb(candidate);
      if (candidateKb <= maxKb) {
        return { dataUrl: candidate, sizeKb: candidateKb };
      }
    }
    scale -= 0.15;
  }

  return { dataUrl: bestUrl, sizeKb: bestKb };
}

export default function PhotoTool({ initialPreset }: { initialPreset?: PhotoPreset }) {
  const defaultPreset = initialPreset || PRESETS[0];
  const [selectedPreset, setSelectedPreset] = useState<PhotoPreset>(defaultPreset);
  const [maxKb, setMaxKb] = useState<number>(defaultPreset.defaultMaxKb || 0);
  const [lastDownloadKb, setLastDownloadKb] = useState<number | null>(null);
  const [originalImageSrc, setOriginalImageSrc] = useState<string | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [bgRemoved, setBgRemoved] = useState(false);

  const onCropComplete = useCallback((_: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setOriginalImageSrc(result);
      setImageSrc(result);
      setBgRemoved(false);
      setLastDownloadKb(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveBackground = async () => {
    if (!originalImageSrc || isRemovingBg) return;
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
      if (rCtx) {
        rCtx.imageSmoothingEnabled = true;
        rCtx.imageSmoothingQuality = "high";
        rCtx.drawImage(origImg, 0, 0, w, h);
      }

      const resizedBlob = await new Promise<Blob | null>((resolve) =>
        resizeCanvas.toBlob(resolve, "image/png")
      );
      if (!resizedBlob) throw new Error("Resize failed");

      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(resizedBlob, {
        model: "isnet_quint8",
      });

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
      }

      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Background removal failed:", error);
      alert("Background removal failed. Please try a clearer photo.");
    } finally {
      setIsRemovingBg(false);
    }
  };

  const handleResetBackground = () => {
    if (!originalImageSrc) return;
    setImageSrc(originalImageSrc);
    setBgRemoved(false);
  };

  const downloadSinglePhoto = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    setIsProcessing(true);
    try {
      const canvas = await generateCroppedCanvas(
        imageSrc,
        croppedAreaPixels,
        selectedPreset.widthPx,
        selectedPreset.heightPx
      );
      const { dataUrl, sizeKb } = compressCanvasToMaxKb(canvas, maxKb);
      setLastDownloadKb(sizeKb);

      const link = document.createElement("a");
      link.download = maxKb
        ? `${selectedPreset.id}-under-${maxKb}kb.jpg`
        : `${selectedPreset.id}-digital.jpg`;
      link.href = dataUrl;
      link.click();
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadPrintableSheet = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    setIsProcessing(true);
    try {
      const singleCanvas = await generateCroppedCanvas(
        imageSrc,
        croppedAreaPixels,
        selectedPreset.widthPx,
        selectedPreset.heightPx
      );

      const landscapeCols = Math.floor(1800 / selectedPreset.widthPx);
      const landscapeRows = Math.floor(1200 / selectedPreset.heightPx);
      const portraitCols = Math.floor(1200 / selectedPreset.widthPx);
      const portraitRows = Math.floor(1800 / selectedPreset.heightPx);

      const usePortrait = portraitCols * portraitRows > landscapeCols * landscapeRows;

      const sheet = document.createElement("canvas");
      sheet.width = usePortrait ? 1200 : 1800;
      sheet.height = usePortrait ? 1800 : 1200;
      const ctx = sheet.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, sheet.width, sheet.height);

      const cols = usePortrait ? portraitCols : landscapeCols;
      const rows = usePortrait ? portraitRows : landscapeRows;
      const gapX =
        cols > 1
          ? Math.min(24, Math.floor((sheet.width - cols * selectedPreset.widthPx) / (cols + 1)))
          : 0;
      const gapY =
        rows > 1
          ? Math.min(24, Math.floor((sheet.height - rows * selectedPreset.heightPx) / (rows + 1)))
          : 0;

      const totalW = cols * selectedPreset.widthPx + (cols - 1) * gapX;
      const totalH = rows * selectedPreset.heightPx + (rows - 1) * gapY;
      const startX = (sheet.width - totalW) / 2;
      const startY = (sheet.height - totalH) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * (selectedPreset.widthPx + gapX);
          const y = startY + r * (selectedPreset.heightPx + gapY);
          ctx.drawImage(singleCanvas, x, y);
          ctx.strokeStyle = "#94A3B8";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, selectedPreset.widthPx, selectedPreset.heightPx);
        }
      }

      const link = document.createElement("a");
      link.download = `${selectedPreset.id}-4x6-printable-sheet.jpg`;
      link.href = sheet.toDataURL("image/jpeg", 0.95);
      link.click();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              fill="none"
              className="h-8 w-8 shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="headerBgGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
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

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {initialPreset ? initialPreset.title : "Free Passport, Visa & Exam Photo Maker"}
          </h1>
          <p className="mt-2 text-slate-600">
            {initialPreset
              ? initialPreset.description
              : "Crop and compress your photo or signature to exact official dimensions & KB limits in seconds. Your photo never leaves your device."}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-12">
          <div className="space-y-5 rounded-2xl border bg-white p-6 shadow-sm md:col-span-5">
            <div>
              <label
                htmlFor="preset-select"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                1. Select Country / Exam / Document
              </label>
              <select
                id="preset-select"
                aria-label="Select Country, Exam, or Document"
                value={selectedPreset.id}
                onChange={(e) => {
                  const found = PRESETS.find((p) => p.id === e.target.value);
                  if (found) {
                    setSelectedPreset(found);
                    setMaxKb(found.defaultMaxKb || 0);
                    setLastDownloadKb(null);
                  }
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
              >
                {PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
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
              <input
                id="photo-upload"
                aria-label="Upload Your Photo or Signature"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-blue-700"
              />
            </div>

            {imageSrc && (
              <>
                {!selectedPreset.isSignature && (
                  <div>
                    <p className="mb-2 block text-sm font-semibold text-slate-700">
                      3. Clean White Background (Optional)
                    </p>
                    {!bgRemoved ? (
                      <button
                        type="button"
                        onClick={handleRemoveBackground}
                        disabled={isRemovingBg}
                        className="w-full rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                      >
                        {isRemovingBg
                          ? "AI Removing Background... (takes ~10s first time)"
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

                <div>
                  <label
                    htmlFor="zoom-slider"
                    className="mb-1 flex justify-between text-sm font-semibold text-slate-700"
                  >
                    <span>{selectedPreset.isSignature ? "3" : "4"}. Zoom &amp; Position</span>
                    <span className="text-xs font-normal text-slate-500">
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
                    className="w-full accent-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="max-kb-select"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    {selectedPreset.isSignature ? "4" : "5"}. Target File Size (For Online Portals)
                  </label>
                  <select
                    id="max-kb-select"
                    aria-label="Target Maximum File Size in KB"
                    value={maxKb}
                    onChange={(e) => {
                      setMaxKb(Number(e.target.value));
                      setLastDownloadKb(null);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
                  >
                    <option value={0}>Original HD (No Size Limit)</option>
                    <option value={20}>Under 20 KB (Signature / Strict Portals)</option>
                    <option value={50}>Under 50 KB (SSC / RRB / TNPSC / PAN)</option>
                    <option value={100}>Under 100 KB (UPSC / NEET / IBPS)</option>
                    <option value={200}>Under 200 KB (Visa / General Portals)</option>
                  </select>
                </div>

                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={downloadSinglePhoto}
                    disabled={isProcessing || isRemovingBg}
                    className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {maxKb
                      ? `Download Digital File (Under ${maxKb} KB)`
                      : "Download Digital Photo (Free)"}
                  </button>

                  {lastDownloadKb !== null && (
                    <p className="text-center text-xs font-medium text-emerald-700">
                      ✓ Downloaded file size: {lastDownloadKb.toFixed(1)} KB
                    </p>
                  )}

                  {!selectedPreset.isSignature && (
                    <button
                      type="button"
                      onClick={downloadPrintableSheet}
                      disabled={isProcessing || isRemovingBg}
                      className="w-full rounded-xl border-2 border-slate-900 bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                    >
                      Download 4x6 Printable Sheet (HD)
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border bg-white p-4 shadow-sm md:col-span-7">
            {imageSrc ? (
              <div className="relative h-[420px] w-full overflow-hidden rounded-xl bg-slate-900">
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={selectedPreset.aspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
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
                  Upload a clear {selectedPreset.isSignature ? "signature on white paper" : "front-facing photo"} from the left panel to crop and download.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Official Requirements Section (SEO Content) */}
        <section className="mt-10 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            {selectedPreset.name} — Official Requirements
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
            {selectedPreset.rules.map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>
        </section>

        {/* Step-by-Step Guide & FAQ (SEO + AdSense Content) */}
        <section className="mt-10 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            How to Make a {selectedPreset.name} at Home
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600">
            <li>
              <strong>Take a clear photo:</strong> Stand in front of a well-lit wall (or sign on
              plain white paper for signatures) and capture a sharp, glare-free image.
            </li>
            <li>
              <strong>Upload &amp; adjust:</strong> Upload your image above, use our free AI to make
              the background pure white if needed, and align it inside the green guide.
            </li>
            <li>
              <strong>Compress &amp; download:</strong> Choose your target KB limit (20KB, 50KB, or
              100KB) for online portals, or download the HD 4x6 printable sheet for studio printing.
            </li>
          </ol>

          <h2 className="mt-8 text-xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-4 text-sm text-slate-600">
            <div>
              <h3 className="font-semibold text-slate-900">
                Is my photo uploaded to any server?
              </h3>
              <p className="mt-1">
                No. All cropping, KB compression, and AI background removal run 100% locally inside
                your browser. Your photo never leaves your device.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">
                How do I print the 4x6 photo sheet?
              </h3>
              <p className="mt-1">
                Save the 4x6 printable sheet and print it on standard 4x6 inch glossy or matte
                photo paper at any local photo lab, CVS, Walgreens, or home printer at 100% scale
                (do not use &ldquo;fit to page&rdquo;).
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">
                Is this {selectedPreset.name} tool completely free?
              </h3>
              <p className="mt-1">
                Yes, both the compressed digital download and the HD 4x6 printable sheet are 100%
                free with no watermarks.
              </p>
            </div>
          </div>
        </section>

        {/* Internal Links to All Country & Exam Pages */}
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Supported Countries, Exams &amp; ID Photo Tools
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {PRESETS.map((p) => (
              <Link
                key={p.slug}
                href={`/${p.slug}`}
                className="rounded-xl border bg-white p-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-blue-500 hover:text-blue-600"
              >
                {p.name} →
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t bg-white py-8 text-center text-sm text-slate-500">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <p>© 2026 CropMyID. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/about" className="hover:text-slate-900">
              About &amp; Contact
            </Link>
            <Link href="/privacy" className="hover:text-slate-900">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-900">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}