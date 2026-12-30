"use client";

import { useEffect } from "react";
import { trackEventWhenReady } from "@/lib/analytics";

type Props = {
  event: "view_rates" | "begin_checkout";
  path: string;
};

/** Records a sales-funnel page view once Analytics is available. */
export function FunnelPageView({ event, path }: Props) {
  useEffect(() => {
    return trackEventWhenReady(event, {
      page_path: typeof window !== "undefined" ? window.location.pathname : path,
    });
  }, [event, path]);

  return null;
}
