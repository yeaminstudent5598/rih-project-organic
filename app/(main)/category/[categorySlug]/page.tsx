// app/(main)/category/[categorySlug]/page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import { ProductService } from '@/modules/product/product.service';
import { CategoryService } from '@/modules/category/category.service';
import { IProduct } from '@/modules/product/product.interface';
import { ICategory } from '@/modules/category/category.interface';
import dbConnect from '@/app/lib/dbConnect';
import { ProductCard } from '@/app/components/shared/ProductCard';

export const revalidate = 3600; // 1 hour

// 🟢 Params-এর টাইপ Promise হিসেবে সেট করা হলো
type Props = {
  params: Promise<{ categorySlug: string }>;
};

async function getCategoryData(slug: string): Promise<{ category: ICategory | null, products: IProduct[] }> {
  try {
    await dbConnect();

    const category = await CategoryService.getCategoryByIdOrSlugFromDB(slug);
    if (!category) return { category: null, products: [] };

    const productResult = await ProductService.getAllProductsFromDB({
      category: category.name,
      status: 'Active',
    });

    // Map Mongoose docs to IProduct
    const products: IProduct[] = productResult.data.map((doc: any) => ({
      _id: doc._id.toString(),
      name: doc.name,
      description: doc.description,
      price: doc.price,
      oldPrice: doc.oldPrice,
      stock: doc.stock,
      category: doc.category,
      imageUrl: doc.imageUrl,
      status: doc.status,
      discount: doc.discount,
      rating: doc.rating,
      reviewsCount: doc.reviewsCount,
      weight: doc.weight,
      ingredients: doc.ingredients,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    }));

    return { category, products };
  } catch (error) {
    console.error(`Error fetching category data for ${slug}:`, error);
    return { category: null, products: [] };
  }
}

// 🟢 Metadata ফাংশনে await params ব্যবহার করা হলো
export async function generateMetadata({ params }: Props) {
  try {
    const { categorySlug } = await params; // <-- Fixed Here
    
    await dbConnect();
    const category = await CategoryService.getCategoryByIdOrSlugFromDB(categorySlug);
    
    if (!category) return { title: 'Category Not Found' };

    return {
      title: `${category.name} | Rihlaal Braka Organic`,
      description: `Browse all products in the ${category.name} category.`,
    };
  } catch (error) {
    console.error("Metadata error:", error);
    return { title: "Error" };
  }
}

// 🟢 Main Page ফাংশনে await params ব্যবহার করা হলো
export default async function CategoryPage({ params }: Props) {
  const { categorySlug } = await params; // <-- Fixed Here
  
  const { category, products } = await getCategoryData(categorySlug);

  if (!category) notFound();

  return (
    <section className="py-12 md:py-20 bg-zinc-50 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        
        {/* Category Header */}
        <div className="mb-10 border-b border-zinc-200 pb-6">
           <h1 className="text-2xl md:text-3xl font-bold text-zinc-900 tracking-tight uppercase">
             Category: <span className="text-emerald-800">{category.name}</span>
           </h1>
           <div className="w-12 h-0.5 bg-emerald-800 mt-4"></div>
        </div>

        <main>
          {products.length === 0 ? (
            <div className="text-center py-20 bg-white border border-dashed border-zinc-200 shadow-sm">
              <p className="text-sm font-medium text-zinc-500 uppercase tracking-widest">
                No products found in this category yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-12">
              {products.map((p) => (
                <ProductCard
                  key={p._id}
                  // আপনার ProductCard যে ফিল্ডগুলো আশা করে ঠিক সেভাবেই পাঠানো হয়েছে
                  product={{
                    id: p._id!,
                    _id: p._id!, 
                    name: p.name,
                    imageUrl: p.imageUrl,
                    price: p.price,
                    newPrice: p.price, 
                    oldPrice: p.oldPrice,
                    discount: p.discount,
                    category: p.category,
                  }}
                />
              ))}
            </div>
          )}
        </main>
        
      </div>
    </section>
  );
}