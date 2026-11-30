import { NextResponse } from "next/server";

/**
 * Firebase Auth helper fetches `/__/firebase/init.json` when authDomain is the
 * custom site domain. This project has no Firebase Hosting site, so the upstream
 * URL 404s ("Site Not Found") and Google login ends on a blank screen.
 */
export function GET() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "";
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
    // Keep Auth on *.firebaseapp.com — custom domain Hosting is not configured.
    authDomain: projectId ? `${projectId}.firebaseapp.com` : "",
    projectId,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ?? undefined,
  };

  if (!config.apiKey || !config.projectId || !config.appId) {
    return NextResponse.json({ error: "firebase_config_missing" }, { status: 503 });
  }

  return NextResponse.json(config, {
    headers: {
      "Cache-Control": "public, max-age=300",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
