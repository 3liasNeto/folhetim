import sharp from "sharp";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractEventFromFlyer } from "@/lib/ai/extract-event";
import { checkAndConsumeRateLimit, getClientIp } from "@/lib/rate-limit";
import { buildPageSlug } from "@/lib/slug";

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MIN_IMAGE_DIMENSION_PX = 200;

function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  // const rateLimit = await checkAndConsumeRateLimit(ip);
  // if (!rateLimit.allowed) {
  //   const message =
  //     rateLimit.reason === "ip"
  //       ? "Você atingiu o limite diário de gerações. Tente novamente amanhã."
  //       : "O limite diário de gerações do Folhetim foi atingido. Tente novamente mais tarde.";
  //   return NextResponse.json({ error: message }, { status: 429 });
  // }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  }
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  }

  if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Formato de arquivo não suportado. Envie uma imagem (JPG, PNG, WEBP) ou PDF." },
      { status: 400 },
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Arquivo muito grande. O tamanho máximo é 8MB." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (file.type.startsWith("image/")) {
    let width: number | undefined;
    let height: number | undefined;
    try {
      ({ width, height } = await sharp(buffer).metadata());
    } catch {
      return NextResponse.json(
        { error: "Não foi possível ler o arquivo de imagem enviado." },
        { status: 400 },
      );
    }
    if (!width || !height || width < MIN_IMAGE_DIMENSION_PX || height < MIN_IMAGE_DIMENSION_PX) {
      return NextResponse.json(
        {
          error:
            "A imagem está com resolução muito baixa para ser lida. Envie uma foto ou digitalização mais nítida.",
        },
        { status: 400 },
      );
    }
  }

  let extraction;
  try {
    extraction = await extractEventFromFlyer({ buffer, mediaType: file.type });
  } catch (error) {
    console.error("Falha ao extrair evento do folheto:", error);
    const isTooLong =
      error instanceof Error && error.name === "AI_NoOutputGeneratedError";
    return NextResponse.json(
      {
        error: isTooLong
          ? "Este folheto é muito extenso para ser processado por completo. Tente enviar menos páginas por vez."
          : "Não foi possível processar o folheto. Tente novamente.",
      },
      { status: 502 },
    );
  }

  if (!extraction.isReadable) {
    return NextResponse.json(
      { error: "Não conseguimos ler o conteúdo deste arquivo. Envie um folheto ou boletim válido." },
      { status: 422 },
    );
  }

  const slug = buildPageSlug(extraction.title);

  const page = await prisma.page.create({
    data: {
      slug,
      title: extraction.title,
      subtitle: extraction.subtitle,
      description: extraction.description,
      eventType: extraction.eventType,
      startDate: parseDate(extraction.startDate),
      endDate: parseDate(extraction.endDate),
      location: extraction.location,
      address: extraction.address,
      organizer: extraction.organizer,
      contact: extraction.contact,
      price: extraction.price,
      schedule: extraction.schedule ?? undefined,
      highlights: extraction.highlights ?? undefined,
      sections: extraction.sections ?? undefined,
      themeColor: extraction.themeColor,
      rawExtraction: extraction,
    },
  });

  return NextResponse.json({ slug: page.slug });
}
