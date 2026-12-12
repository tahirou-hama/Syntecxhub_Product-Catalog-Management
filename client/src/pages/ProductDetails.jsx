import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Pencil,
  Tag,
  DollarSign,
  Boxes,
  AlertCircle,
} from "lucide-react";

import productService from "../services/productService";
import ProductImage from "../components/products/ProductImage";
import ProductFormModal from "../components/products/ProductFormModal";
import DeleteProductModal from "../components/products/DeleteProductModal";
import LoadingScreen from "../components/common/LoadingScreen";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const numberFormatter = new Intl.NumberFormat("en-US");

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadProduct = useCallback(async () => {
    try {
      const response = await productService.getProductById(id);
      setProduct(response.product);
      setError("");
    } catch (err) {
      setProduct(null);
      setError(
        err.response?.data?.message ||
          "Unable to retrieve this product. Please try again.",
      );
    }
  }, [id]);

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        const response = await productService.getProductById(id);

        if (isMounted) {
          setProduct(response.product);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setProduct(null);
          setError(
            err.response?.data?.message ||
              "Unable to retrieve this product. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleUpdate = async (productData) => {
    await productService.updateProduct(id, productData);
    setEditing(false);
    await loadProduct();
  };

  const handleDelete = async () => {
    await productService.deleteProduct(id);
    setDeleting(false);
    navigate("/products", { replace: true });
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !product) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => navigate("/products")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to Products
        </button>

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <AlertCircle size={28} className="mx-auto text-red-600" />

          <h2 className="mt-3 font-semibold text-red-800">
            Product unavailable
          </h2>

          <p className="mt-1 text-sm text-red-700">
            {error || "This product could not be found."}
          </p>

          <button
            type="button"
            onClick={loadProduct}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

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
    <div className="space-y-6">
      {/* Page navigation and actions */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate("/products")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to Products
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
          >
            <Pencil size={16} />
            Edit Product
          </button>

          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </section>

      {/* Product overview */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-2">
          {/* Product image */}
          <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-6 sm:min-h-80">
            <ProductImage src={product.image} alt={product.name} size="large" />
          </div>

          {/* Product information */}
          <div className="flex flex-col justify-center">
            <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {product.category}
            </span>

            <h1 className="mt-4 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {product.description}
            </p>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-sm text-slate-500">Product price</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {currencyFormatter.format(product.price)}
              </p>
            </div>

            <div className="mt-5">
              <span
                className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${stockStatus.style}`}
              >
                {stockStatus.label}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Inventory information */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
              <Boxes size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Available stock</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {numberFormatter.format(product.stock)} units
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
              <DollarSign size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Category</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {product.category}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Product timestamps */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Product information</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <CalendarDays size={19} className="mt-0.5 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Date added</p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {product.createdAt
                  ? dateFormatter.format(new Date(product.createdAt))
                  : "Not available"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock size={19} className="mt-0.5 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Last updated</p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {product.updatedAt
                  ? dateFormatter.format(new Date(product.updatedAt))
                  : "Not available"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Tag size={19} className="mt-0.5 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Product category</p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {product.category}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Product edit modal */}
      {editing && (
        <ProductFormModal
          key={product._id}
          product={product}
          onClose={() => setEditing(false)}
          onSubmit={handleUpdate}
        />
      )}

      {/* Product delete confirmation */}
      {deleting && (
        <DeleteProductModal
          product={product}
          onClose={() => setDeleting(false)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ProductDetails;
