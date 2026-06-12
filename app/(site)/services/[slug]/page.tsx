import { ServiceLandingPage } from "@/components/site/service-landing-page";
import { fetchPublishedDoctors } from "@/lib/doctors-server";
import { metadataForPath } from "@/lib/page-seo-server";
import { fetchServiceLandingPrices } from "@/lib/service-landing-prices";
import {
  getServiceBySlug,
  SERVICE_SLUGS,
} from "@/lib/services-catalog";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return SERVICE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  if (!getServiceBySlug(slug)) return { title: "Услуга" };
  return metadataForPath(`/services/${slug}`);
}

export default async function ServiceDetailRoute({ params }: PageProps) {
  const { slug } = await params;
  const content = getServiceBySlug(slug);
  if (!content) notFound();

  const [doctorsResult, pricesResult] = await Promise.allSettled([
    fetchPublishedDoctors(),
    fetchServiceLandingPrices(slug),
  ]);

  if (doctorsResult.status === "rejected") {
    console.error("[services] Failed to load doctors:", doctorsResult.reason);
  }
  if (pricesResult.status === "rejected") {
    console.error("[services] Failed to load prices:", pricesResult.reason);
  }

  const doctors =
    doctorsResult.status === "fulfilled" ? doctorsResult.value : [];
  const livePrices =
    pricesResult.status === "fulfilled" ? pricesResult.value : null;

  const pageContent = {
    ...content,
    priceFrom: livePrices?.priceFrom ?? content.priceFrom,
    diagnostics:
      livePrices && livePrices.diagnostics.length > 0
        ? livePrices.diagnostics
        : content.diagnostics,
  };

  return <ServiceLandingPage content={pageContent} doctors={doctors} />;
}
