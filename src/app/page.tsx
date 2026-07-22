import { UploadDropzone } from "@/components/upload-dropzone";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-10 bg-zinc-50 px-6 py-24 dark:bg-black">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Folhetim</h1>
        <p className="max-w-md text-muted-foreground">
          Envie a foto ou o PDF de um folheto de evento — igreja, show, festa, palestra — e
          transforme em uma página web legível em segundos.
        </p>
      </div>
      <UploadDropzone />
    </div>
  );
}
