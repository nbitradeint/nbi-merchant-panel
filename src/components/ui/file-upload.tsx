"use client";

import { ImagePlus, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { DEFAULT_MAX_IMAGE_BYTES, IMAGE_TYPES, formatBytes, typeNames, validateImage } from "@/lib/files";
import { Thumb } from "@/components/ui/thumb";

type CommonProps = {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string; // error from the form (for example "Choose an image")
  disabled?: boolean;
  accept?: readonly string[];
  maxBytes?: number; // per file
};

// ---------- internals ----------

function usePreviewUrl(file: File) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next); // frees the memory when the file changes or the form closes
  }, [file]);
  return url;
}

function FilePreview({ file, className }: { file: File; className?: string }) {
  const url = usePreviewUrl(file);
  if (!url) return <span className={cn("block animate-pulse rounded-lg bg-hover", className)} />;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" title="Click to view full image" className="block size-full">
      <img src={url} alt={file.name} className={cn("cursor-pointer rounded-lg border border-line object-cover", className)} />
    </a>
  );
}

const labelButton =
  "inline-flex h-8 cursor-pointer items-center rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink " +
  "transition-colors hover:border-muted/40 hover:bg-hover peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand";

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      {children}
    </div>
  );
}

function Message({ error, hint }: { error?: string | null; hint: string }) {
  return error ? <p className="text-xs text-danger">{error}</p> : <p className="text-xs text-muted">{hint}</p>;
}

function DropArea({
  htmlFor,
  disabled,
  onFiles,
  children,
}: {
  htmlFor: string;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  children: React.ReactNode;
}) {
  const [dragging, setDragging] = useState(false);
  return (
    <label
      htmlFor={htmlFor}
      onDragOver={(e) => {
        if (disabled) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled) onFiles(Array.from(e.dataTransfer.files));
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 sm:py-10 text-center transition-colors",
        "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
        dragging ? "border-brand bg-brand-soft" : "border-line hover:border-brand/40 hover:bg-hover",
        disabled && "cursor-not-allowed opacity-60"
      )}
    >
      {children}
    </label>
  );
}

// function DropContent({ accept, maxBytes, multiple }: { accept: readonly string[]; maxBytes: number; multiple?: boolean }) {
//   return (
//     <>
//       <div className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
//         <ImagePlus size={24} />
//       </div>
//       <span className="text-sm font-medium text-ink">
//         <span className="text-brand underline underline-offset-2">Click to upload</span> or drag and drop
//       </span>
//       <span className="text-xs text-muted">
//         {typeNames(accept)} · up to {formatBytes(maxBytes)}
//         {multiple ? " each" : ""}
//       </span>
//     </>
//   );
// }
function DropContent({ accept: _accept, maxBytes: _maxBytes, multiple: _multiple }: { accept: readonly string[]; maxBytes: number; multiple?: boolean }) {
  return (
    <>
      <div className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
        <ImagePlus size={24} />
      </div>
      <span className="text-sm font-medium text-ink">
        <span className="text-brand underline underline-offset-2">Click to upload</span> or drag and drop
      </span>
    </>
  );
}

function HiddenInput({
  id,
  multiple,
  accept,
  disabled,
  onFiles,
}: {
  id: string;
  multiple?: boolean;
  accept: readonly string[];
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}) {
  return (
    <input
      id={id}
      type="file"
      className="peer sr-only"
      multiple={multiple}
      accept={accept.join(",")}
      disabled={disabled}
      onChange={(e) => {
        onFiles(Array.from(e.target.files ?? []));
        e.target.value = ""; // lets the same file be chosen again
      }}
    />
  );
}

// ---------- single file ----------

type SingleProps = CommonProps & {
  value: File | null;
  onChange: (file: File | null) => void;
  currentUrl?: string | null; // image already saved on the server (edit forms)
};

export function SingleFileUpload({
  label,
  required,
  hint,
  error,
  disabled,
  accept = IMAGE_TYPES,
  maxBytes = DEFAULT_MAX_IMAGE_BYTES,
  currentUrl,
  value,
  onChange,
}: SingleProps) {
  const id = useId();
  const [localError, setLocalError] = useState<string | null>(null);

  const pick = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const problem = validateImage(file, { types: accept, maxBytes });
    if (problem) {
      setLocalError(problem);
      return;
    }
    setLocalError(null);
    onChange(file);
  };

  return (
    <Field label={label} required={required}>
      <HiddenInput id={id} accept={accept} disabled={disabled} onFiles={pick} />
      {value ? (
        <div className="relative space-y-2 overflow-hidden rounded-xl border border-line bg-surface p-2.5">
          <div className="relative mx-auto flex size-24 items-center justify-center overflow-hidden rounded-lg border border-line/60 bg-black/5">
            <FilePreview file={value} className="size-full object-cover" />
            <button
              type="button"
              aria-label={`Remove ${value.name}`}
              disabled={disabled}
              onClick={() => {
                setLocalError(null);
                onChange(null);
              }}
              className="absolute right-1 top-1 cursor-pointer rounded-full bg-slate-900/75 p-1 text-white transition-colors hover:bg-red-600"
            >
              <X size={12} />
            </button>
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-medium text-ink" title={value.name}>
              {value.name}
            </p>
            <label htmlFor={id} className={labelButton}>
              Change
            </label>
          </div>
        </div>
      ) : currentUrl ? (
        <div className="relative space-y-2 overflow-hidden rounded-xl border border-line bg-surface p-2.5">
          <a
            href={currentUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Click to view full image"
            className="relative mx-auto flex size-24 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-line/60 bg-black/5 transition-opacity hover:opacity-90"
          >
            <Thumb src={currentUrl} name={label} className="size-full object-cover" />
          </a>
          <div className="flex items-center justify-between gap-2">
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-emerald-700 underline"
            >
              View image
            </a>
            <label htmlFor={id} className={labelButton}>
              Replace
            </label>
          </div>
        </div>
      ) : (
        <DropArea htmlFor={id} disabled={disabled} onFiles={pick}>
          <DropContent accept={accept} maxBytes={maxBytes} />
        </DropArea>
      )}
      <Message error={error ?? localError} 
      hint={hint ?? "Choose one image."} 
      />
    </Field>
  );
}
// ---------- multiple files ----------

type MultiProps = CommonProps & {
  value: File[];
  onChange: (files: File[]) => void;
  max?: number; // how many files at most
  maxTotalBytes?: number; // all files together (hosting limits apply to one request)
};

const sameFile = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

export function MultiFileUpload({
  label,
  required,
  hint,
  error,
  disabled,
  accept = IMAGE_TYPES,
  maxBytes = DEFAULT_MAX_IMAGE_BYTES,
  value,
  onChange,
  max = 8,
  maxTotalBytes = 4 * 1024 * 1024, // Vercel rejects requests above about 4.5 MB
}: MultiProps) {
  const id = useId();
  const [localError, setLocalError] = useState<string | null>(null);
  const total = value.reduce((sum, f) => sum + f.size, 0);

  const pick = (incoming: File[]) => {
    if (incoming.length === 0) return;
    const problems: string[] = [];
    const next = [...value];
    let running = total;

    for (const file of incoming) {
      if (next.length >= max) {
        problems.push(`You can add up to ${max} images.`);
        break;
      }
      if (next.some((f) => sameFile(f, file))) continue; // already added
      const problem = validateImage(file, { types: accept, maxBytes });
      if (problem) {
        problems.push(problem);
        continue;
      }
      if (running + file.size > maxTotalBytes) {
        problems.push(`${file.name}: all images together must stay under ${formatBytes(maxTotalBytes)}.`);
        continue;
      }
      next.push(file);
      running += file.size;
    }

    setLocalError(problems.length ? problems.join(" ") : null);
    if (next.length !== value.length) onChange(next);
  };

  const remove = (index: number) => {
    setLocalError(null);
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <Field label={label} required={required}>
      <HiddenInput id={id} multiple accept={accept} disabled={disabled} onFiles={pick} />

      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2.5">
          {value.map((file, index) => (
            <li key={`${file.name}-${file.size}-${file.lastModified}`} className="group relative size-20">
              <FilePreview file={file} className="size-20" />
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                disabled={disabled}
                onClick={() => remove(index)}
                className="absolute right-1 top-1 cursor-pointer rounded-full bg-slate-900/70 p-1 text-white transition-colors hover:bg-slate-900"
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {value.length < max && (
        <DropArea htmlFor={id} disabled={disabled} onFiles={pick}>
          <DropContent accept={accept} maxBytes={maxBytes} multiple />
        </DropArea>
      )}

      <Message
        error={error ?? localError}
        hint={hint ?? `${value.length} of ${max} images · ${formatBytes(total)} of ${formatBytes(maxTotalBytes)} used`}
      />
    </Field>
  );
}