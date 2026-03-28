"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function FileUploadControl({
  label,
  name,
  value,
  onChange,
  accept = "application/pdf,image/*",
  required = true,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  required?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    setUploading(false);
    e.target.value = "";
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Échec du téléversement");
      return;
    }
    const j = await res.json();
    if (j.url) onChange(j.url);
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`${name}-url`}>{label}</Label>
      <Input
        id={`${name}-url`}
        name={name}
        type="text"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://… ou téléversez un fichier"
      />
      <div className="flex flex-wrap items-center gap-2">
        <label
          className={cn(
            "inline-flex cursor-pointer items-center justify-center rounded-full border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent",
            uploading && "pointer-events-none opacity-50"
          )}
        >
          {uploading ? "Téléversement…" : "Choisir un fichier"}
          <input type="file" className="sr-only" accept={accept} onChange={onFile} />
        </label>
      </div>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
