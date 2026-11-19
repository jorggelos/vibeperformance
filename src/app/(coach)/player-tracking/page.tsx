import { TrackingView } from "@/features/player-tracking/tracking-view";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Player Tracking" };

export default function Page() {
  return (
    <Suspense>
      <TrackingView />
    </Suspense>
  );
}
