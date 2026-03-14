import { prisma } from "@/lib/database/prisma";
import { ProductsPageClient } from "@/components/admin/ProductsPageClient";

export const dynamic = "force-dynamic";

export default async function AdminShopPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" }
  });

  return <ProductsPageClient products={products} />;
}
