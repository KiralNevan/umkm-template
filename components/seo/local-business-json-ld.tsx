import { brand } from "@/lib/brand";
import { DAY_KEYS, getSettings, type DayKey } from "@/lib/settings";
import { jsonLdString, siteUrl } from "@/lib/seo";

const schemaDays: Record<DayKey, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

export async function LocalBusinessJsonLd() {
  const settings = await getSettings();
  const url = siteUrl();

  const openingHoursSpecification = DAY_KEYS.filter(
    (day) => !settings.hours[day].closed,
  ).map((day) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: `https://schema.org/${schemaDays[day]}`,
    opens: settings.hours[day].open,
    closes: settings.hours[day].close,
  }));

  const data = {
    "@context": "https://schema.org",
    "@type": brand.schemaType,
    name: brand.name,
    legalName: settings.legal.entity,
    url,
    telephone: settings.contact.phone,
    email: settings.contact.email,
    priceRange: "Rp",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.legal.address,
      addressLocality: brand.location.city,
      addressCountry: "ID",
    },
    openingHoursSpecification,
    sameAs: [
      settings.links.instagram,
      settings.links.tiktok,
      settings.links.maps,
    ].filter(Boolean),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
    />
  );
}
