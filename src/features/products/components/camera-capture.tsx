"use client";

import { Camera, SwitchCamera, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  width: number;   // final image width in px
  height: number;  // final image height in px
  fileName: string;
  buttonLabel?: string;
  disabled?: boolean;
  onCapture: (file: File) => void;
};

export function CameraCapture({
  width, height, fileName, buttonLabel = "Take photo", disabled, onCapture,
}: Props) {
  const [open, setOpen] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [shot, setShot] = useState<{ file: File; url: string } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Run the camera while the window is open and no photo is being reviewed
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

  // Free the preview URL
  useEffect(() => {
    return () => {
      if (shot) URL.revokeObjectURL(shot.url);
    };
  }, [shot]);

  const close = () => {
    setOpen(false);
    setShot(null);
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    // Center crop to the target shape (same area the preview shows)
    const ratio = width / height;
    let sw = video.videoWidth;
    let sh = video.videoHeight;
    if (sw / sh > ratio) sw = sh * ratio;
    else sh = sw / ratio;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")?.drawImage(
      video,
      (video.videoWidth - sw) / 2, (video.videoHeight - sh) / 2, sw, sh,
      0, 0, width, height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `${fileName}-${Date.now()}.jpg`, { type: "image/jpeg" });
        setShot({ file, url: URL.createObjectURL(blob) });
      },
      "image/jpeg",
      0.85
    );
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
              <span>{width} × {height} px</span>
              <button type="button" aria-label="Close camera" onClick={close} className="cursor-pointer p-1">
                <X size={18} />
              </button>
            </div>

            <div
              className="mx-auto overflow-hidden rounded-lg bg-black"
              style={{ aspectRatio: `${width} / ${height}`, width: `min(100%, ${(60 * width) / height}vh)` }}
            >
              {shot ? (
                <img src={shot.url} alt="Captured preview" className="size-full object-cover" />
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

            {error && <p className="text-xs text-red-600">{error}</p>}

            <div className="flex justify-center gap-2">
              {shot ? (
                <>
                  <Button type="button" variant="secondary" onClick={() => setShot(null)}>
                    Retake
                  </Button>
                  <Button type="button" onClick={() => { onCapture(shot.file); close(); }}>
                    Use photo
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