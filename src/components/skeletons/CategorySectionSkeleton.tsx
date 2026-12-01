const CategorySectionSkeleton = ({ title, subtitle }: { title?: string; subtitle?: string }) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 dark:text-gray-100">
            {title || "Loading..."}
          </h2>
          {subtitle && (
            <p className="text-gray-600 text-sm md:text-base dark:text-gray-300">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-5">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="w-40 max-w-full animate-pulse">
            <div className="relative mb-3 aspect-[3/4] rounded-lg border border-gray-200 bg-gray-200 shadow-md dark:border-gray-700 dark:bg-gray-800">
              <div className="absolute top-2 right-2 rounded-full bg-gray-300 px-2 py-1 text-xs dark:bg-gray-700">
                <div className="h-3 w-6 rounded bg-gray-300 dark:bg-gray-700"></div>
              </div>
            </div>
            <div className="text-center space-y-1 px-2">
              <div className="mx-auto h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategorySectionSkeleton;