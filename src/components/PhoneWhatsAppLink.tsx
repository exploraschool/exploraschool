import type { ReactNode } from "react";
import { site } from "@/data/site";

type Props = {
  className?: string;
  href?: string;
  children?: ReactNode;
};

/** Public phone numbers open WhatsApp instead of the phone dialer. */
export function PhoneWhatsAppLink({
  className,
  href = site.whatsappUrl,
  children = site.phoneDisplay,
}: Props) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
