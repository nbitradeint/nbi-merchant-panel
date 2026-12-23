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
type Box = { x: number; y: number; w: number }; // in photo pixels
type Drag = { mode: string; px: number; py: number; box: Box };

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

const CORNERS = [
  { mode: "nw", className: "left-0 top-0 cursor-nwse-resize border-l-4 border-t-4" },
  { mode: "ne", className: "right-0 top-0 cursor-nesw-resize border-r-4 border-t-4" },
  { mode: "sw", className: "bottom-0 left-0 cursor-nesw-resize border-b-4 border-l-4" },
  { mode: "se", className: "bottom-0 right-0 cursor-nwse-resize border-b-4 border-r-4" },
];

export function CameraCapture({
  width, height, fileName, buttonLabel = "Take photo", disabled, onCapture,
}: Props) {
  const [open, setOpen] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [shot, setShot] = useState<Shot | null>(null);
  const [box, setBox] = useState<Box>({ x: 0, y: 0, w: 0 });
  const videoRef = useRef<HTMLVideoElement>(null);
  const dragRef = useRef<Drag | null>(null);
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

    // Start with the largest box, centered
    const w = Math.min(canvas.width, canvas.height * ratio);
    setBox({ x: (canvas.width - w) / 2, y: (canvas.height - w / ratio) / 2, w });
    setShot({ canvas, url: canvas.toDataURL("image/jpeg", 0.95) });
  };

  const usePhoto = () => {
    if (!shot) return;
    const out = document.createElement("canvas");
    out.width = width;
    out.height = height;
    out.getContext("2d")?.drawImage(shot.canvas, box.x, box.y, box.w, box.w / ratio, 0, 0, width, height);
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

  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    const mode = (e.target as HTMLElement).dataset.mode;
    if (!mode) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { mode, px: e.clientX, py: e.clientY, box };
  };

  const onDrag = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !shot) return;
    const { width: W, height: H } = shot.canvas;
    const scale = W / e.currentTarget.clientWidth;
    const dx = (e.clientX - drag.px) * scale;
    const dy = (e.clientY - drag.py) * scale;
    const s = drag.box;

    if (drag.mode === "move") {
      setBox({ w: s.w, x: clamp(s.x + dx, 0, W - s.w), y: clamp(s.y + dy, 0, H - s.w / ratio) });
      return;
    }

    // Resize from a corner; the opposite corner stays fixed
    const dirX = drag.mode.includes("e") ? 1 : -1;
    const dirY = drag.mode.includes("s") ? 1 : -1;
    const ax = dirX > 0 ? s.x : s.x + s.w;
    const ay = dirY > 0 ? s.y : s.y + s.w / ratio;
    const gx = dx * dirX;
    const gy = dy * dirY * ratio;
    const grow = Math.abs(gx) > Math.abs(gy) ? gx : gy;
    const maxW = Math.min(dirX > 0 ? W - ax : ax, (dirY > 0 ? H - ay : ay) * ratio);
    const minW = Math.min(W, H * ratio) / 4;
    const w = clamp(s.w + grow, Math.min(minW, maxW), maxW);
    setBox({ w, x: dirX > 0 ? ax : ax - w, y: dirY > 0 ? ay : ay - w / ratio });
  };

  const endDrag = () => {
    dragRef.current = null;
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
              <span>{shot ? "Crop your photo" : `${width} × ${height} px`}</span>
              <button type="button" aria-label="Close camera" onClick={close} className="cursor-pointer p-1">
                <X size={18} />
              </button>
            </div>

            {shot ? (
              <div
                className="relative mx-auto w-fit touch-none select-none overflow-hidden"
                onPointerDown={startDrag}
                onPointerMove={onDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              >
                <img
                  src={shot.url}
                  alt="Photo to crop"
                  draggable={false}
                  className="block max-h-[55vh] max-w-full"
                />
                <div
                  data-mode="move"
                  className="absolute cursor-move border border-white"
                  style={{
                    left: `${(box.x / shot.canvas.width) * 100}%`,
                    top: `${(box.y / shot.canvas.height) * 100}%`,
                    width: `${(box.w / shot.canvas.width) * 100}%`,
                    height: `${(box.w / ratio / shot.canvas.height) * 100}%`,
                    boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)",
                  }}
                >
                  {CORNERS.map((c) => (
                    <span key={c.mode} data-mode={c.mode} className={`absolute size-7 border-white ${c.className}`} />
                  ))}
                </div>
              </div>
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={() => setReady(true)}
                className="mx-auto max-h-[55vh] w-full rounded-lg bg-black object-contain"
              />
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