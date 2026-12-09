import { Skeleton } from "@/components/ui/skeleton";
import {
  FullScreenBand,
  HatchedSeparator,
  WidthDimensionRule,
} from "@/components/ui/ArchitecturalLayout";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen pt-[68px] font-sans">
      <WidthDimensionRule />

      <FullScreenBand borderTop>
        <div className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
          <Skeleton className="h-7 w-40 rounded-md" />
          <Skeleton className="h-7 w-28 rounded-md" />
        </div>
      </FullScreenBand>

      <HatchedSeparator />

      <FullScreenBand borderBottom={false}>
        <div className="p-4 sm:p-5 space-y-4">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      </FullScreenBand>
    </div>
  );
}
