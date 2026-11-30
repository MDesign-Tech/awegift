import Link from "next/link";
import Image from "next/image";
import type { CategoryType, ProductType } from "../../../../type";
import { getCatalogCategories, getCatalogProducts } from "@/lib/firebase/catalogCache";
import { isProductAvailable } from "@/lib/productLimits";
import { isProductPubliclyVisible } from "@/lib/productPricing";

export default async function DynamicFeaturedCategories() {
  let categories: CategoryType[] = [];

  try {
    const [allCategories, products] = await Promise.all([
      getCatalogCategories<CategoryType>(),
      getCatalogProducts<ProductType>(),
    ]);
    const activeCounts = new Map<string, number>();

    for (const product of products) {
      if (!isProductPubliclyVisible(product) || !isProductAvailable(product)) continue;
      for (const name of new Set(product.categories || [])) {
        const key = name.trim().toLocaleLowerCase();
        if (key) activeCounts.set(key, (activeCounts.get(key) || 0) + 1);
      }
    }

    const seenNames = new Set<string>();
    const seenSlugs = new Set<string>();
      categories = allCategories.flatMap((category) => {
      const name = category.name.trim().toLocaleLowerCase();
      const slug = category.slug.trim().toLocaleLowerCase();
      if (
        category.isFeatured !== true ||
        !activeCounts.has(name) ||
        seenNames.has(name) ||
        seenSlugs.has(slug)
      ) {
        return [];
      }
      seenNames.add(name);
      seenSlugs.add(slug);
      return [{ ...category, productCount: activeCounts.get(name) || 0 }];
    });
  } catch (error) {
    console.error("Error fetching homepage featured categories:", error);
  }

  return (
    <section className="bg-gradient-to-b from-gray-50 to-white py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center md:mb-12">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">Shop by Category</h2>
          <p className="mx-auto max-w-2xl text-gray-600">
            Discover our diverse range of products across various categories
          </p>
        </div>
        {categories.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {categories.map((category) => (
              <Link
                key={category.id || category.slug}
                href={`/products?category=${encodeURIComponent(category.slug)}`}
                className="group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-theme-color"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 20vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-gray-400">AweGift</div>
                  )}
                </div>
                <div className="p-3 sm:p-4">
                  <h3 className="font-semibold text-gray-900 group-hover:text-theme-color">{category.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">{category.productCount} products</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-lg text-gray-500">No categories available at the moment.</p>
        )}
      </div>
    </section>
  );
}
