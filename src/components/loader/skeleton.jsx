export default function SkeletonLoader() {
  return (
    <div className="animate-pulse bg-white/50 dark:bg-neutral-800/40 backdrop-blur-md 
                    border border-neutral-300/30 dark:border-neutral-700/30 
                    shadow-md rounded-2xl p-6 flex flex-col gap-4">

      <div className="h-6 w-2/3 bg-neutral-300/50 dark:bg-neutral-700/50 rounded"></div>
      <div className="h-4 w-full bg-neutral-300/50 dark:bg-neutral-700/50 rounded"></div>
      <div className="h-4 w-5/6 bg-neutral-300/50 dark:bg-neutral-700/50 rounded"></div>

      <div className="h-4 w-1/3 bg-neutral-300/50 dark:bg-neutral-700/50 rounded mt-4"></div>
    </div>
  );
}
