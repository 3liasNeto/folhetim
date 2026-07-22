"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";
import { FileText, ImageIcon, Loader2, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

function validateFile(file: File): string | null {
  if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
    return "Formato não suportado. Envie uma imagem (JPG, PNG, WEBP) ou PDF.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Arquivo muito grande. O tamanho máximo é 8MB.";
  }
  return null;
}

export function UploadDropzone() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  function handleFile(selected: File | undefined | null) {
    if (!selected) return;
    const error = validateFile(selected);
    if (error) {
      toast.error(error);
      return;
    }
    setFile(selected);
    setPreviewUrl(selected.type.startsWith("image/") ? URL.createObjectURL(selected) : null);
  }

  function clearFile() {
    setFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  async function handleGenerate() {
    if (!file) return;
    setIsGenerating(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error ?? "Não foi possível gerar a página.");
        return;
      }

      router.push(`/p/${data.slug}`);
    } catch {
      toast.error("Falha de conexão. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Card className="w-full max-w-xl p-8">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-10 text-center transition-colors cursor-pointer ${
          isDragging ? "border-primary bg-accent" : "border-border hover:bg-accent/50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_MIME_TYPES.join(",")}
          className="hidden"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />

        {!file && (
          <>
            <UploadCloud className="size-10 text-muted-foreground" />
            <p className="font-medium">Arraste o folheto aqui ou clique para escolher</p>
            <p className="text-sm text-muted-foreground">Imagem (JPG, PNG, WEBP) ou PDF, até 8MB</p>
          </>
        )}

        {file && previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt={file.name}
            className="max-h-64 rounded-md object-contain"
          />
        )}

        {file && !previewUrl && (
          <div className="flex items-center gap-2 text-sm">
            <FileText className="size-5" />
            {file.name}
          </div>
        )}

        {file && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              clearFile();
            }}
          >
            <X className="size-4" /> Escolher outro arquivo
          </Button>
        )}
      </div>

      <Button
        className="mt-6 w-full"
        size="lg"
        disabled={!file || isGenerating}
        onClick={handleGenerate}
      >
        {isGenerating ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Lendo o folheto...
          </>
        ) : (
          <>
            <ImageIcon className="size-4" /> Gerar página
          </>
        )}
      </Button>
    </Card>
  );
}
