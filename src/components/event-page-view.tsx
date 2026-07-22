import Link from "next/link";
import type { ReactNode } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarDays, Mail, MapPin, Phone, Globe, Ticket, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ReadingProgress } from "@/components/reading-progress";
import { renderRichText } from "@/lib/rich-text";
import type { ContentSection, ScheduleItem } from "@/types/event";

export type EventPageData = {
  title: string;
  subtitle: string | null;
  description: string | null;
  eventType: string | null;
  startDate: Date | null;
  endDate: Date | null;
  location: string | null;
  address: string | null;
  organizer: string | null;
  contact: string | null;
  price: string | null;
  schedule: unknown;
  highlights: unknown;
  sections: unknown;
  themeColor: string | null;
};

function hasMeaningfulTime(date: Date): boolean {
  return date.getHours() !== 0 || date.getMinutes() !== 0 || date.getSeconds() !== 0;
}

function formatDateRange(start: Date | null, end: Date | null): string | null {
  if (!start) return null;
  const startLabel = format(
    start,
    hasMeaningfulTime(start) ? "EEEE, d 'de' MMMM 'às' HH:mm" : "EEEE, d 'de' MMMM",
    { locale: ptBR },
  );
  if (!end || !hasMeaningfulTime(end)) return startLabel;
  const endLabel = format(end, "HH:mm", { locale: ptBR });
  return `${startLabel} até ${endLabel}`;
}

function mapsUrl(location: string | null, address: string | null): string | null {
  const query = [location, address].filter(Boolean).join(", ");
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function classifyContactLine(line: string): { icon: LucideIcon; href: string | null } {
  if (/@/.test(line)) {
    return { icon: Mail, href: `mailto:${line.trim()}` };
  }
  if (/^https?:\/\/|\.[a-z]{2,}(\/|$)/i.test(line)) {
    const href = line.trim().startsWith("http") ? line.trim() : `https://${line.trim()}`;
    return { icon: Globe, href };
  }
  return { icon: Phone, href: null };
}

function HeroInfoRow({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 size-4 shrink-0" />
      <span className="leading-snug">{children}</span>
    </div>
  );
}

export function EventPageView({ page }: { page: EventPageData }) {
  const dateLabel = formatDateRange(page.startDate, page.endDate);
  const maps = mapsUrl(page.location, page.address);
  const schedule = Array.isArray(page.schedule) ? (page.schedule as ScheduleItem[]) : null;
  const highlights = Array.isArray(page.highlights) ? (page.highlights as string[]) : null;
  const sections = Array.isArray(page.sections) ? (page.sections as ContentSection[]) : null;
  const accent = page.themeColor ?? "var(--primary)";
  const accentSoft = `color-mix(in srgb, ${accent} 14%, transparent)`;

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 px-3 py-6 dark:bg-zinc-950 sm:px-6 sm:py-12">
      <ReadingProgress accentColor={accent} />

      <div className="flex w-full max-w-2xl flex-col gap-5 sm:gap-6">
        <div
          className="relative w-full overflow-hidden rounded-2xl px-5 py-7 text-white shadow-md sm:px-10 sm:py-12"
          style={{
            background: `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 55%, black))`,
          }}
        >
          {page.eventType && (
            <Badge className="border border-white/25 bg-white/15 text-white backdrop-blur-sm">
              {page.eventType}
            </Badge>
          )}
          <h1 className="font-heading mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
            {page.title}
          </h1>
          {page.subtitle && <p className="mt-2 text-white/80">{page.subtitle}</p>}

          <div className="mt-6 flex flex-col gap-2.5 text-white/90">
            {dateLabel && (
              <HeroInfoRow icon={CalendarDays}>
                <span className="capitalize">{dateLabel}</span>
              </HeroInfoRow>
            )}
            {(page.location || page.address) && (
              <HeroInfoRow icon={MapPin}>
                {maps ? (
                  <Link href={maps} target="_blank" className="underline underline-offset-4">
                    {[page.location, page.address].filter(Boolean).join(" — ")}
                  </Link>
                ) : (
                  [page.location, page.address].filter(Boolean).join(" — ")
                )}
              </HeroInfoRow>
            )}
            {page.price && <HeroInfoRow icon={Ticket}>{page.price}</HeroInfoRow>}
          </div>
        </div>

        {page.description && (
          <Card className="border-l-4 py-5" style={{ borderLeftColor: accent }}>
            <CardContent className="leading-relaxed whitespace-pre-line">
              {renderRichText(page.description)}
            </CardContent>
          </Card>
        )}

        {sections && sections.length > 0 && (
          <div className="flex flex-col gap-4">
            {sections.map((section, index) => (
              <Card key={index} className="border-l-4 py-5" style={{ borderLeftColor: accent }}>
                {section.heading && (
                  <CardHeader>
                    <CardTitle className="text-lg">{renderRichText(section.heading)}</CardTitle>
                  </CardHeader>
                )}
                <CardContent className="leading-loose whitespace-pre-line">
                  {renderRichText(section.body)}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {schedule && schedule.length > 0 && (
          <Card className="border-l-4 py-5" style={{ borderLeftColor: accent }}>
            <CardHeader>
              <CardTitle className="text-lg">Programação</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {schedule.map((item, index) => (
                <div key={index} className="flex gap-4">
                  <span
                    className="w-20 shrink-0 rounded-full px-2 py-0.5 text-center text-sm font-medium"
                    style={{ backgroundColor: accentSoft, color: accent }}
                  >
                    {item.time}
                  </span>
                  <span className="text-muted-foreground">{item.activity}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {highlights && highlights.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {highlights.map((highlight, index) => (
              <Badge
                key={index}
                variant="outline"
                style={{ borderColor: accentSoft, color: accent, backgroundColor: accentSoft }}
              >
                {highlight}
              </Badge>
            ))}
          </div>
        )}

        {(page.organizer || page.contact) && (
          <Card className="border-l-4 py-5" style={{ borderLeftColor: accent }}>
            <CardHeader>
              <CardTitle className="text-lg">Organização e contato</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {page.organizer && <p className="font-medium">{page.organizer}</p>}
              {page.contact && (
                <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                  {page.contact
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, index) => {
                      const { icon: Icon, href } = classifyContactLine(line);
                      return (
                        <div key={index} className="flex items-center gap-2">
                          <Icon className="size-4 shrink-0" />
                          {href ? (
                            <Link href={href} target="_blank" className="underline underline-offset-4">
                              {line}
                            </Link>
                          ) : (
                            <span>{line}</span>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Separator />

        <div className="flex justify-center pb-6">
          <Link href="/" className="text-sm text-muted-foreground underline underline-offset-4">
            Gerar outra página no Folhetim
          </Link>
        </div>
      </div>
    </div>
  );
}
