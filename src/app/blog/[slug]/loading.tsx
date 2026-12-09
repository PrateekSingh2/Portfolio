import { Skeleton } from "@/components/ui/skeleton";

export default function BlogArticleLoading() {
  return (
    <div className="min-h-screen pt-[76px] sm:pt-24 font-sans">
      <div className="max-w-5xl mx-auto w-full px-3.5 sm:px-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-48 rounded-md" />
          <Skeleton className="h-7 w-20 rounded-lg" />
        </div>

        <div className="space-y-4 pb-6 border-b border-black/[0.08] dark:border-white/[0.08]">
          <Skeleton className="h-9 w-4/5 rounded-lg" />
          <Skeleton className="h-7 w-3/5 rounded-lg" />
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Skeleton className="h-6 w-32 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-lg" />
            <Skeleton className="h-6 w-20 rounded-lg" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6 lg:gap-10">
          <div className="space-y-4">
            <Skeleton className="h-5 w-full rounded" />
            <Skeleton className="h-5 w-11/12 rounded" />
            <Skeleton className="h-5 w-10/12 rounded" />
            <Skeleton className="h-52 w-full rounded-2xl my-4" />
            <Skeleton className="h-5 w-full rounded" />
            <Skeleton className="h-5 w-9/12 rounded" />
          </div>
          <div className="hidden lg:block">
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
