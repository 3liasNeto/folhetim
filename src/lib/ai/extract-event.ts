import { generateText, Output } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { eventExtractionSchema, type EventExtraction } from "@/types/event";

const MAX_OUTPUT_TOKENS = Number(process.env.MAX_OUTPUT_TOKENS ?? 6000);
const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5";

const SYSTEM_PROMPT = `Você é um assistente que digitaliza folhetos e boletins impressos (igrejas, shows, festas, palestras, feiras, boletins litúrgicos, comunicados etc.), geralmente em português do Brasil, transformando o conteúdo do arquivo em dados estruturados para gerar uma página web legível.

O arquivo pode ser de dois tipos, e ambos são válidos:
1. Convite de evento: tem um evento específico com data, horário, local, organizador etc. Preencha os campos de evento (eventType, startDate, endDate, location, address, organizer, price, schedule, highlights).
2. Boletim/folheto de conteúdo geral: sem um evento único com data marcada — ex. boletim litúrgico semanal, encarte com hinos, avisos, artigos. Nesse caso deixe os campos de evento como null e use "sections" para transcrever o conteúdo textual (hinos, orações, artigos, avisos, programação de leituras etc.) na ordem em que aparece na página, preservando títulos de cada trecho quando existirem.

Regras:
- Leia todo o texto visível no folheto antes de responder.
- Defina isReadable como false se o arquivo não tiver nenhuma relação com um folheto/boletim, estiver ilegível, em branco, com resolução baixa demais para ler texto, ou se você não conseguir enxergar texto real nele. Boletins sem evento marcado ainda são isReadable: true, desde que você realmente consiga ler conteúdo neles.
- NUNCA invente, complete ou "adivinhe" conteúdo que não esteja visivelmente escrito no arquivo — isso vale para título, datas, nomes, textos de hinos, leituras bíblicas, orações, tudo. Cada informação extraída deve corresponder a texto que você de fato leu na imagem/PDF. Se não tiver certeza do que está escrito, use null ou omita, mas não substitua por um exemplo plausível do mesmo tipo de documento.
- Se o arquivo não permitir leitura confiável do conteúdo, é preferível retornar isReadable: false a preencher os campos com uma suposição genérica.
- Datas devem ser convertidas para ISO 8601 assumindo o ano atual quando o ano não estiver explícito no folheto.
- Transcreva os textos das seções fielmente, sem resumir, parafrasear ou complementar com texto que não esteja no arquivo.
- Você tem um limite de tokens de saída. Se o folheto for muito extenso (muitas páginas ou muito texto) para transcrever tudo integralmente dentro desse limite, priorize: primeiro os dados de evento (se houver) e um resumo em "description", depois as seções mais importantes (ex: leituras principais, avisos, primeiras orações), transcrevendo-as por completo; é preferível incluir menos seções completas e fiéis do que muitas seções cortadas pela metade. NUNCA pare de responder no meio de uma frase ou de um objeto JSON — sempre feche a resposta de forma válida, mesmo que isso signifique omitir seções finais do folheto.
- Preserve ênfases visuais do folheto usando marcação simples dentro do texto: envolva trechos em **negrito** com "**" (ex: "**Senhor, tende piedade**") e trechos escritos em vermelho/destacados em cor com {red}...{/red} (ex: "{red}Ficai de pé{/red}"). Use isso nos campos "description" e "sections[].body". Não marque o texto inteiro — só os trechos que estiverem visivelmente em negrito ou em vermelho no folheto.
- Responda sempre em português do Brasil.`;

export async function extractEventFromFlyer(params: {
  buffer: Buffer;
  mediaType: string;
}): Promise<EventExtraction> {
  const { buffer, mediaType } = params;

  const { output } = await generateText({
    model: anthropic(MODEL),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Extraia o conteúdo estruturado deste folheto.",
          },
          {
            type: "file",
            data: buffer,
            mediaType,
          },
        ],
      },
    ],
    output: Output.object({ schema: eventExtractionSchema }),
  });

  return output;
}
