import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicPublicationById } from "@/lib/data/public";
import { PublicationDetailView } from "@/components/public/publication-detail-view";

export const revalidate = 60;

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const pub = await getPublicPublicationById(id, "scientifique");
  if (!pub) return { title: "Publication introuvable" };
  return {
    title: pub.titre,
    description: pub.description ? pub.description.slice(0, 160) : undefined,
  };
}

export default async function PublicationDetailPage({ params }: PageProps) {
  const { id } = await params;
  const pub = await getPublicPublicationById(id, "scientifique");
  if (!pub) notFound();

  return (
    <PublicationDetailView
      item={pub}
      backHref="/publications"
      backLabel="Retour aux publications"
      variant="scientifique"
    />
  );
}
