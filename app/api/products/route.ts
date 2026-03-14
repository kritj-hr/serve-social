import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const ProductSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().int().min(0),
  stock: z.number().int().min(0).default(0),
  image: z.string().url().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  category: z.string().default("general"),
  active: z.boolean().default(true)
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const active = searchParams.get("active");

  const where: any = {};
  if (category) where.category = category;
  if (active !== null) where.active = active === "true";

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" }
  });

  return Response.json({ products });
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const data = ProductSchema.parse(json);

    const product = await prisma.product.create({ data });
    return Response.json({ product }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Invalid data", details: error.errors }, { status: 400 });
    }
    console.error("Error creating product:", error);
    return Response.json({ error: "Failed to create product" }, { status: 500 });
  }
}
