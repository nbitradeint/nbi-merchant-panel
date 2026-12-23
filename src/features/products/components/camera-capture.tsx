"use client";

import { Camera, SwitchCamera, X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  width: number;
  height: number;
  fileName: string;
  buttonLabel?: string;
  disabled?: boolean;
  onCapture: (file: File) => void;
};

type Shot = { canvas: HTMLCanvasElement; url: string };

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export function CameraCapture({
  width, height, fileName, buttonLabel = "Take photo", disabled, onCapture,
}: Props) {
  const [open, setOpen] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [shot, setShot] = useState<Shot | null>(null);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ x: 0, y: 0 });
  const videoRef = useRef<HTMLVideoElement>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const ratio = width / height;

  useEffect(() => {
    if (!open || shot) return;
    let cancelled = false;
    let stream: MediaStream | null = null;
    setReady(false);
    setError("");

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Camera needs HTTPS (or localhost) and a supported browser.");
        return;
      }
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1920 } },
          audio: false,
        });
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      } catch {
        if (!cancelled) setError("Could not open the camera. Allow camera permission and try again.");
      }
    })();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open, facing, shot]);

  // Crop area, measured in photo pixels
  const getCrop = (s: Shot, z: number, c: { x: number; y: number }) => {
    const { width: W, height: H } = s.canvas;
    const w = Math.min(W, H * ratio) / z;
    const h = w / ratio;
    const x = clamp(c.x, w / 2, W - w / 2) - w / 2;
    const y = clamp(c.y, h / 2, H - h / 2) - h / 2;
    return { x, y, w, h };
  };

  const crop = shot ? getCrop(shot, zoom, center) : null;

  const close = () => {
    setOpen(false);
    setShot(null);
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    setZoom(1);
    setCenter({ x: canvas.width / 2, y: canvas.height / 2 });
    setShot({ canvas, url: canvas.toDataURL("image/jpeg", 0.95) });
  };

  const usePhoto = () => {
    if (!shot || !crop) return;
    const out = document.createElement("canvas");
    out.width = width;
    out.height = height;
    out.getContext("2d")?.drawImage(shot.canvas, crop.x, crop.y, crop.w, crop.h, 0, 0, width, height);
    out.toBlob(
      (blob) => {
        if (!blob) return;
        onCapture(new File([blob], `${fileName}-${Date.now()}.jpg`, { type: "image/jpeg" }));
        close();
      },
      "image/jpeg",
      0.85
    );
  };

  const onDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !crop) return;
    const scale = crop.w / e.currentTarget.clientWidth;
    const dx = (e.clientX - dragRef.current.x) * scale;
    const dy = (e.clientY - dragRef.current.y) * scale;
    dragRef.current = { x: e.clientX, y: e.clientY };
    setCenter({ x: crop.x + crop.w / 2 - dx, y: crop.y + crop.h / 2 - dy });
  };

  return (
    <>
      <Button type="button" size="sm" variant="secondary" disabled={disabled} onClick={() => setOpen(true)}>
        <Camera size={14} /> {buttonLabel}
      </Button>

      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md space-y-3 rounded-xl bg-surface p-4">
            <div className="flex items-center justify-between text-sm font-semibold text-ink">
              <span>{shot ? "Drag to move, use slider to zoom" : `${width} × ${height} px`}</span>
              <button type="button" aria-label="Close camera" onClick={close} className="cursor-pointer p-1">
                <X size={18} />
              </button>
            </div>

            <div
              className="relative mx-auto overflow-hidden rounded-lg bg-black"
              style={{ aspectRatio: `${width} / ${height}`, width: `min(100%, ${55 * ratio}vh)` }}
            >
              {shot && crop ? (
                <div
                  className="absolute inset-0 cursor-move touch-none select-none"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    dragRef.current = { x: e.clientX, y: e.clientY };
                  }}
                  onPointerMove={onDrag}
                  onPointerUp={() => (dragRef.current = null)}
                  onPointerCancel={() => (dragRef.current = null)}
                >
                  <img
                    src={shot.url}
                    alt="Crop preview"
                    draggable={false}
                    className="absolute max-w-none"
                    style={{
                      width: `${(shot.canvas.width / crop.w) * 100}%`,
                      left: `${(-crop.x / crop.w) * 100}%`,
                      top: `${(-crop.y / crop.h) * 100}%`,
                    }}
                  />
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  onLoadedMetadata={() => setReady(true)}
                  className="size-full object-cover"
                />
              )}
            </div>

            {shot && (
              <label className="flex items-center gap-2 text-xs text-muted">
                Zoom
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-[#16a34a]"
                />
              </label>
            )}

            {error && <p className="text-xs text-red-600">{error}</p>}

            <div className="flex justify-center gap-2">
              {shot ? (
                <>
                  <Button type="button" variant="secondary" onClick={() => setShot(null)}>
                    Retake
                  </Button>
                  <Button type="button" onClick={usePhoto}>
                    Crop & use
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))}
                  >
                    <SwitchCamera size={16} /> Switch
                  </Button>
                  <Button type="button" disabled={!ready || !!error} onClick={takePhoto}>
                    <Camera size={16} /> Capture
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}