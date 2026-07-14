import prisma from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";

export const CategoryGridHomeAsync = async () => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: "desc" },
      take: 8,
    });

    if (categories.length === 0) return null;

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.id}`}
            className="group relative overflow-hidden rounded-md aspect-[4/3] bg-slate-100 border border-slate-200/50 shadow-sm flex items-end p-4 transition-all hover:shadow-md"
          >
            {/* Background Image with Scale Effect */}
            {category.imageUrl ? (
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 25vw"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-tr from-primary-100 to-slate-50 transition-transform duration-700 group-hover:scale-105" />
            )}

            {/* Dark Overlay that fades out on hover */}
            <div className="absolute inset-0 bg-black/20 transition-opacity duration-700 group-hover:opacity-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80 group-hover:opacity-50 transition-opacity duration-700" />

            {/* Category Name */}
            <div className="relative z-10 w-full">
              <h3 className="text-white font-bold text-sm md:text-base tracking-wide drop-shadow-sm transition-transform duration-700 group-hover:translate-x-1">
                {category.name}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    );
  } catch (error) {
    console.error("Error al cargar categorías en el home:", error);
    return null;
  }
};
