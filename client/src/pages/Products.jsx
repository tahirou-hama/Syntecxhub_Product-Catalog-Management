import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Package,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Plus,
  Pencil,
  Trash2,
  Eye,
} from "lucide-react";

import ProductFormModal from "../components/products/ProductFormModal";
import productService from "../services/productService";
import LoadingScreen from "../components/common/LoadingScreen";
import ProductImage from "../components/products/ProductImage";
import DeleteProductModal from "../components/products/DeleteProductModal";
import categoryService from "../services/categoryService";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const numberFormatter = new Intl.NumberFormat("en-US");

const Products = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [sortBy, order] = sort.split(":");

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        const response = await productService.getProducts({
          search,
          category,
          page,
          limit: 5,
          sortBy,
          order,
        });

        if (isMounted) {
          setProducts(response.products);
          setPagination(response.pagination);
          setTotalProducts(response.totalProducts);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to retrieve products. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [search, category, page, sortBy, order, refreshKey]);

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        const response = await categoryService.getCategories();

        if (isMounted) {
          setCategories(response.categories || []);
          setCategoryError("");
        }
      } catch (err) {
        if (isMounted) {
          setCategoryError(
            err.response?.data?.message || "Unable to load categories.",
          );
        }
      } finally {
        if (isMounted) {
          setCategoriesLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
  };

  const handleCreateProduct = async (productData) => {
    await productService.createProduct(productData);

    setShowProductModal(false);
    setPage(1);
    setSearch("");
    setCategory("");
    setSort("createdAt:desc");
    setRefreshKey((current) => current + 1);
  };

  const handleUpdateProduct = async (productData) => {
    await productService.updateProduct(editingProduct._id, productData);

    setEditingProduct(null);
    setRefreshKey((current) => current + 1);
  };

  const handleDeleteProduct = async () => {
    await productService.deleteProduct(deletingProduct._id);

    setDeletingProduct(null);

    // If the deleted product was the only item on this page,
    // return to the previous page when one exists.
    if (products.length === 1 && page > 1) {
      setPage((current) => current - 1);
    } else {
      setRefreshKey((current) => current + 1);
    }
  };

  const handleCloseProductModal = () => {
    setShowProductModal(false);
    setEditingProduct(null);
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Products
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage and monitor your product catalog.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-2">
            <p className="text-xs text-slate-500">Total products</p>
            <p className="text-lg font-bold text-slate-900">
              {numberFormatter.format(totalProducts)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setShowProductModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </section>

      {/* Search and filters */}
      <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search products by name..."
            maxLength={100}
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <select
          value={category}
          onChange={(event) => handleCategoryChange(event.target.value)}
          disabled={categoriesLoading || Boolean(categoryError)}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="">All categories</option>

          {categories.map((item) => (
            <option key={item._id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(event) => handleSortChange(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500"
        >
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="name:asc">Name: A to Z</option>
          <option value="name:desc">Name: Z to A</option>
          <option value="price:asc">Price: Low to high</option>
          <option value="price:desc">Price: High to low</option>
          <option value="stock:asc">Stock: Low to high</option>
          <option value="stock:desc">Stock: High to low</option>
        </select>
      </section>

      {categoryError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {categoryError}
        </div>
      )}

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Product table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-900">Product Catalog</h2>

          <p className="mt-1 text-sm text-slate-500">
            Browse your products and inventory information.
          </p>
        </div>

        {!error && products.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Package size={38} className="mx-auto text-slate-300" />

            <h3 className="mt-4 font-semibold text-slate-800">
              No products found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or category filter.
            </p>
          </div>
        ) : products.length > 0 ? (
          <>
            {/* Mobile and tablet product cards */}
            <div className="space-y-3 p-3 sm:p-4 xl:hidden">
              {products.map((product) => {
                const stockStatus =
                  product.stock === 0
                    ? {
                        label: "Out of stock",
                        style: "bg-red-50 text-red-700",
                      }
                    : product.stock <= 10
                      ? {
                          label: "Low stock",
                          style: "bg-amber-50 text-amber-700",
                        }
                      : {
                          label: "In stock",
                          style: "bg-emerald-50 text-emerald-700",
                        };

                return (
                  <article
                    key={product._id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    {/* Product information */}
                    <div className="flex min-w-0 items-start gap-3">
                      <ProductImage src={product.image} alt={product.name} />

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-semibold text-slate-900">
                          {product.name}
                        </h3>

                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                          {product.description}
                        </p>

                        <span className="mt-2 inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                          {product.category}
                        </span>
                      </div>
                    </div>

                    {/* Price, stock and status */}
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-xs text-slate-500">Price</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {currencyFormatter.format(product.price)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Stock</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {numberFormatter.format(product.stock)}
                        </p>
                      </div>

                      <div className="col-span-2">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${stockStatus.style}`}
                        >
                          {stockStatus.label}
                        </span>
                      </div>
                    </div>

                    {/* Mobile actions */}
                    <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/products/${product._id}`)}
                        aria-label={`View ${product.name}`}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Eye size={16} />
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDeletingProduct(null);
                          setShowProductModal(false);
                          setEditingProduct(product);
                        }}
                        aria-label={`Edit ${product.name}`}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-50"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingProduct(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop product table */}
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[850px] table-fixed text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="w-[32%] px-3 py-4 font-semibold">Product</th>
                    <th className="w-[14%] px-3 py-4 font-semibold">
                      Category
                    </th>
                    <th className="w-[12%] px-3 py-4 font-semibold">Price</th>
                    <th className="w-[9%] px-3 py-4 font-semibold">Stock</th>
                    <th className="w-[15%] px-3 py-4 font-semibold">Status</th>
                    <th className="w-[18%] px-3 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => {
                    const stockStatus =
                      product.stock === 0
                        ? {
                            label: "Out of stock",
                            style: "bg-red-50 text-red-700",
                          }
                        : product.stock <= 10
                          ? {
                              label: "Low stock",
                              style: "bg-amber-50 text-amber-700",
                            }
                          : {
                              label: "In stock",
                              style: "bg-emerald-50 text-emerald-700",
                            };

                    return (
                      <tr
                        key={product._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-3 py-4">
                          <div className="flex min-w-0 items-center gap-2">
                            <ProductImage
                              src={product.image}
                              alt={product.name}
                              size="small"
                            />

                            <div className="min-w-0 flex-1">
                              <p className="truncate font-semibold text-slate-800">
                                {product.name}
                              </p>

                              <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-4 text-slate-600">
                          {product.category}
                        </td>

                        <td className="px-3 py-4 font-medium text-slate-800">
                          {currencyFormatter.format(product.price)}
                        </td>

                        <td className="px-3 py-4 text-slate-600">
                          {numberFormatter.format(product.stock)}
                        </td>

                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${stockStatus.style}`}
                          >
                            {stockStatus.label}
                          </span>
                        </td>

                        <td className="px-3 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/products/${product._id}`)
                              }
                              aria-label={`View ${product.name}`}
                              title="View product details"
                              className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeletingProduct(null);
                                setShowProductModal(false);
                                setEditingProduct(product);
                              }}
                              aria-label={`Edit ${product.name}`}
                              title="Edit product"
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Pencil size={15} />
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingProduct(product)}
                              aria-label={`Delete ${product.name}`}
                              title="Delete product"
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50"
                            >
                              <Trash2 size={15} />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : null}

        {/* Pagination */}
        {pagination && pagination.totalPages > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-500">
              Page {pagination.currentPage} of {pagination.totalPages}
              {" · "}
              {numberFormatter.format(totalProducts)} products
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {(showProductModal || editingProduct) && (
        <ProductFormModal
          key={editingProduct?._id || "new-product"}
          product={editingProduct}
          onClose={handleCloseProductModal}
          onSubmit={editingProduct ? handleUpdateProduct : handleCreateProduct}
        />
      )}

      {deletingProduct && (
        <DeleteProductModal
          product={deletingProduct}
          onClose={() => setDeletingProduct(null)}
          onConfirm={handleDeleteProduct}
        />
      )}
    </div>
  );
};

export default Products;
