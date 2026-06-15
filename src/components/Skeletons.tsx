import React from "react";
import { motion } from "motion/react";

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 w-full animate-pulse">
      <div className="w-full aspect-[4/5] bg-stone-200 rounded-2xl" />
      <div className="flex flex-col gap-2 mt-2">
        <div className="h-3 bg-stone-200 rounded-full w-1/3" />
        <div className="h-4 bg-stone-200 rounded-full w-3/4" />
        <div className="h-4 bg-stone-200 rounded-full w-1/4 mt-1" />
      </div>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="flex flex-col w-full">
      <div className="relative w-full h-[260px] sm:h-[280px] md:h-[320px] lg:h-[500px] xl:h-[600px] bg-stone-200 animate-pulse" />
      <section className="py-12 md:py-16 px-4 md:px-8 bg-white border-t border-[#F5EFE6]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 border-b border-[#F0EAE1] pb-6">
            <div className="w-full animate-pulse">
              <div className="h-3 bg-stone-200 rounded-full w-24 mb-3" />
              <div className="h-8 bg-stone-200 rounded-full w-64 mb-3" />
              <div className="h-3 bg-stone-200 rounded-full w-48" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="py-12 md:py-16 px-4 md:px-8 bg-[#FAF9F6] w-full animate-pulse">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">
          <div className="w-full aspect-[4/5] bg-stone-200 rounded-2xl" />
          <div className="flex flex-col gap-6 pt-4">
            <div className="h-3 bg-stone-200 rounded-full w-32" />
            <div className="h-10 bg-stone-200 rounded-full w-3/4" />
            <div className="h-6 bg-stone-200 rounded-full w-1/4" />
            <div className="space-y-3 mt-4">
              <div className="h-3 bg-stone-200 rounded-full w-full" />
              <div className="h-3 bg-stone-200 rounded-full w-full" />
              <div className="h-3 bg-stone-200 rounded-full w-5/6" />
            </div>
            <div className="flex gap-4 mt-8">
              <div className="h-12 bg-stone-200 rounded-full w-32" />
              <div className="h-12 bg-stone-200 rounded-full flex-1" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
