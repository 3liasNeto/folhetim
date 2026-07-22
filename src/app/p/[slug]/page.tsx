import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EventPageView } from "@/components/event-page-view";

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await prisma.page.findUnique({ where: { slug } });

  if (!page) {
    notFound();
  }

  return <EventPageView page={page} />;
}
