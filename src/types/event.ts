import { z } from "zod";

export const scheduleItemSchema = z.object({
  time: z.string().describe("Horário do item da programação, ex: '19h' ou 'Sábado, 10h'"),
  activity: z.string().describe("Descrição da atividade nesse horário"),
});

export const contentSectionSchema = z.object({
  heading: z
    .string()
    .nullable()
    .describe(
      "Título do trecho, se houver (ex: nome do hino, título do artigo, 'Ritos Finais'). Null se for texto corrido sem título próprio.",
    ),
  body: z
    .string()
    .describe(
      "Conteúdo textual do trecho, transcrito do folheto preservando quebras de linha relevantes (ex: versos de um hino em linhas separadas).",
    ),
});

export const eventExtractionSchema = z.object({
  isReadable: z
    .boolean()
    .describe(
      "true se o arquivo é um folheto/boletim/cartaz com conteúdo legível e extraível (convite de evento, boletim litúrgico, comunicado, programação, folder etc.); false apenas se o arquivo for ilegível ou não tiver nenhuma relação com um folheto",
    ),
  title: z.string().describe("Título principal do folheto, como aparece nele"),
  subtitle: z
    .string()
    .nullable()
    .describe(
      "Subtítulo, nome/edição da publicação ou data de referência, se houver (ex: 'O Domingo - Ano XX - nº 123')",
    ),
  description: z
    .string()
    .nullable()
    .describe("Descrição resumida do conteúdo do folheto, em 1-3 frases, em português"),
  eventType: z
    .string()
    .nullable()
    .describe(
      "Categoria do folheto, ex: 'Culto', 'Show', 'Festa', 'Palestra', 'Feira', 'Boletim Litúrgico', 'Comunicado'",
    ),
  startDate: z
    .string()
    .nullable()
    .describe(
      "Data e hora de início em formato ISO 8601 (ex: 2026-08-15T19:00:00), apenas se o folheto anunciar um evento com data específica",
    ),
  endDate: z
    .string()
    .nullable()
    .describe("Data e hora de término em formato ISO 8601, se identificável"),
  location: z.string().nullable().describe("Nome do local do evento, ex: 'Igreja Batista Central'"),
  address: z.string().nullable().describe("Endereço completo do local, se presente no folheto"),
  organizer: z.string().nullable().describe("Quem organiza/promove o evento ou publica o folheto"),
  contact: z
    .string()
    .nullable()
    .describe(
      "Informações de contato como texto livre, uma por linha, podendo incluir telefone, e-mail e site/rede social, se presentes no folheto",
    ),
  price: z
    .string()
    .nullable()
    .describe("Informação de preço/ingresso como texto livre, ex: 'Gratuito' ou 'R$ 20,00'"),
  schedule: z
    .array(scheduleItemSchema)
    .nullable()
    .describe("Programação com múltiplos horários/atividades, se o folheto tiver uma agenda detalhada de um evento"),
  highlights: z
    .array(z.string())
    .nullable()
    .describe("Lista de destaques/atrações do evento, ex: nomes de bandas, pregadores, atrações"),
  sections: z
    .array(contentSectionSchema)
    .nullable()
    .describe(
      "Trechos de conteúdo do folheto que não são metadados de evento: hinos, orações, artigos, avisos, textos livres — na ordem em que aparecem na página. Use sempre que houver texto para ler além (ou no lugar) dos dados de um evento.",
    ),
  themeColor: z
    .string()
    .nullable()
    .describe("Cor de destaque predominante do folheto em hex (ex: '#7c3aed'), para estilizar a página gerada"),
});

export type EventExtraction = z.infer<typeof eventExtractionSchema>;
export type ScheduleItem = z.infer<typeof scheduleItemSchema>;
export type ContentSection = z.infer<typeof contentSectionSchema>;
