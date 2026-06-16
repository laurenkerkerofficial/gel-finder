import { Suspense } from "react";
import { GelsPage } from "@/components/gels-page";

export default function GelsRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm uppercase tracking-[0.2em] text-neutral-400">
            Loading
          </p>
        </div>
      }
    >
      <GelsPage />
    </Suspense>
  );
}
