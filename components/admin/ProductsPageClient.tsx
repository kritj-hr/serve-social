"use client";

import * as React from "react";
import { Plus, Edit, Trash2, Package } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { DataTable } from "@/components/ui/DataTable";
import { cn } from "@/lib/utils/cn";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string | null;
  category: string;
  active: boolean;
};

type ProductsPageClientProps = {
  products: Product[];
};

export function ProductsPageClient({ products: initial }: ProductsPageClientProps) {
  const [products, setProducts] = React.useState<Product[]>(initial);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [currentProduct, setCurrentProduct] = React.useState<Product | null>(null);

  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredProducts = React.useMemo(() => {
    if (!searchQuery) return products;
    const query = searchQuery.toLowerCase();
    return products.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );
  }, [products, searchQuery]);

  async function refresh() {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const json = await res.json();
      setProducts(json.products || []);
    } catch (e) {
      setError("Failed to refresh products");
    }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!currentProduct) return;

    setLoading(true);
    setError(null);
    try {
      const formData = new FormData(e.currentTarget);
      const data = {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        price: parseInt(formData.get("price") as string),
        stock: parseInt(formData.get("stock") as string),
        category: formData.get("category") as string,
        image: formData.get("image") as string || undefined,
        active: true
      };

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Create failed");

      setShowCreateModal(false);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!currentProduct) return;

    setLoading(true);
    setError(null);
    try {
      const formData = new FormData(e.currentTarget);
      const data = {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        price: parseInt(formData.get("price") as string),
        stock: parseInt(formData.get("stock") as string),
        category: formData.get("category") as string,
        image: formData.get("image") as string || undefined,
        active: formData.get("active") === "on"
      };

      const res = await fetch(`/api/products/${currentProduct.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");

      setShowEditModal(false);
      setCurrentProduct(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!currentProduct) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${currentProduct.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");

      setShowDeleteModal(false);
      setCurrentProduct(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setLoading(false);
    }
  }

  const columns = [
    {
      key: "name" as keyof Product,
      label: "Product",
      render: (value: string, product: Product) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#252525] rounded-lg flex items-center justify-center">
            {product.image ? (
              <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-lg" />
            ) : (
              <Package className="h-5 w-5 text-slate-400 dark:text-[#707070]" />
            )}
          </div>
          <div>
            <div className="font-semibold text-slate-900 dark:text-white">{product.name}</div>
            <div className="text-xs text-slate-500 dark:text-[#707070]">{product.category}</div>
          </div>
        </div>
      )
    },
    {
      key: "price" as keyof Product,
      label: "Price",
      render: (value: number) => (
        <span className="text-[#B22222] font-semibold">{value} pts</span>
      )
    },
    {
      key: "stock" as keyof Product,
      label: "Stock",
      render: (value: number) => (
        <span className={cn(
          "text-sm",
          value <= 5 ? "text-red-700 dark:text-[#B22222]" : "text-slate-600 dark:text-[#A0A0A0]"
        )}>
          {value}
        </span>
      )
    },
    {
      key: "active" as keyof Product,
      label: "Status",
      render: (value: boolean) => (
        <span className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
          value
            ? "border-[#0A2B1F] bg-[#0A2B1F] text-[#34D399]"
            : "border-[#2B1F0A] bg-[#2B1F0A] text-[#FBBF24]"
        )}>
          {value ? "Active" : "Inactive"}
        </span>
      )
    },
    {
      key: "actions" as keyof Product,
      label: "Actions",
      render: (_: any, product: Product) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => { setCurrentProduct(product); setShowEditModal(true); }}
            className="bg-[#252525] hover:bg-[#333] border-0"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => { setCurrentProduct(product); setShowDeleteModal(true); }}
            className="bg-[#B22222]/20 hover:bg-[#B22222]/30 text-[#B22222] border-0"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-primary">Shop Products</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-secondary">Manage products on the shop shelf.</p>
        </div>
        <Button
          onClick={() => { setCurrentProduct({ id: "", name: "", description: "", price: 0, stock: 0, image: null, category: "general", active: true }); setShowCreateModal(true); }}
          className="bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-[#B22222]/30 bg-[#B22222]/10 p-4 text-sm text-[#B22222]">
          {error}
        </div>
      )}

      <DataTable
        data={filteredProducts}
        columns={columns}
        searchable
        searchPlaceholder="Search products..."
        onSearch={setSearchQuery}
        emptyMessage="No products found"
      />

      {/* Create Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Add Product" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <ProductFormFields product={null} />
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)} className="flex-1 bg-[#252525] text-[#F5F5F5] border-0">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0">
              {loading ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={showEditModal} onClose={() => { setShowEditModal(false); setCurrentProduct(null); }} title="Edit Product" size="md">
        <form onSubmit={handleUpdate} className="space-y-4">
          <ProductFormFields product={currentProduct} />
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => { setShowEditModal(false); setCurrentProduct(null); }} className="flex-1 bg-[#252525] text-[#F5F5F5] border-0">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0">
              {loading ? "Saving..." : "Update"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => { setShowDeleteModal(false); setCurrentProduct(null); }}
        onConfirm={handleDelete}
        title="Delete Product"
        message={`Delete "${currentProduct?.name}"? This cannot be undone.`}
        confirmText="Delete"
        loading={loading}
      />
    </div>
  );
}

function ProductFormFields({ product }: { product: Product | null }) {
  return (
    <>
      <div>
        <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Name</label>
        <input
          name="name"
          defaultValue={product?.name || ""}
          required
          className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Description</label>
        <textarea
          name="description"
          defaultValue={product?.description || ""}
          required
          rows={2}
          className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Price (pts)</label>
          <input
            name="price"
            type="number"
            min="0"
            defaultValue={product?.price || 0}
            required
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Stock</label>
          <input
            name="stock"
            type="number"
            min="0"
            defaultValue={product?.stock || 0}
            required
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Category</label>
        <input
          name="category"
          defaultValue={product?.category || "general"}
          className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Image URL</label>
        <input
          name="image"
          type="url"
          defaultValue={product?.image || ""}
          className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
        />
      </div>
      {product && (
        <div className="flex items-center gap-2">
          <input
            name="active"
            type="checkbox"
            defaultChecked={product.active}
            className="w-4 h-4"
          />
          <label className="text-sm text-[#A0A0A0]">Active</label>
        </div>
      )}
    </>
  );
}
