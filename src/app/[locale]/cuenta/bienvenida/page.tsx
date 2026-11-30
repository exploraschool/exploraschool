import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { redirect as intlRedirect } from "@/i18n/routing";
import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/metadata";
import { getStaffSession, staffHomePath } from "@/lib/admin-auth";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "account" });
  return buildPageMetadata({
    locale,
    path: "/cuenta/bienvenida",
    title: t("welcomeMetaTitle"),
    description: t("metaDescription"),
    noIndex: true,
  });
}

export default async function BienvenidaPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const staff = await getStaffSession();
  if (staff) {
    redirect(staffHomePath(staff.role));
  }

  return intlRedirect({ href: "/cuenta", locale: locale === "en" ? "en" : "es" });
}
