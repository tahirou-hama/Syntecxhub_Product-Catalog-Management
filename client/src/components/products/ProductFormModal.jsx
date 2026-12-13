import { useEffect, useState } from 'react';
import { X, Package, AlertCircle } from 'lucide-react';

import categoryService from '../../services/categoryService';

const initialFormData = {
  name: '',
  description: '',
  category: '',
  price: '',
  stock: '0',
  image: '',
};

const ProductFormModal = ({ product = null, onClose, onSubmit }) => {
  const isEditing = Boolean(product);

  const [formData, setFormData] = useState(() =>
    product
      ? {
          name: product.name || '',
          description: product.description || '',
          category: product.category || '',
          price: String(product.price ?? ''),
          stock: String(product.stock ?? 0),
          image: product.image || '',
        }
      : initialFormData
  );

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryLoadError, setCategoryLoadError] = useState('');

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Fetch available categories from the API.
  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryLoadError('');

        const response = await categoryService.getCategories();

        if (isMounted) {
          setCategories(response.categories || []);
        }
      } catch (error) {
        if (isMounted) {
          setCategoryLoadError(
            error.response?.data?.message ||
              'Unable to load categories. Please try again.'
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

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: '',
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required.';
    } else if (formData.name.trim().length > 120) {
      newErrors.name = 'Name cannot exceed 120 characters.';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required.';
    } else if (formData.description.trim().length > 2000) {
      newErrors.description = 'Description cannot exceed 2000 characters.';
    }

    if (!formData.category.trim()) {
      newErrors.category = 'Please select a category.';
    }

    if (
      formData.price === '' ||
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) <= 0
    ) {
      newErrors.price = 'Price must be greater than zero.';
    }

    if (
      formData.stock === '' ||
      !Number.isInteger(Number(formData.stock)) ||
      Number(formData.stock) < 0
    ) {
      newErrors.stock = 'Stock must be a non-negative whole number.';
    }

    if (formData.image.trim()) {
      try {
        const imageUrl = new URL(formData.image);

        if (!['http:', 'https:'].includes(imageUrl.protocol)) {
          newErrors.image = 'Image must use HTTP or HTTPS.';
        }
      } catch {
        newErrors.image = 'Please enter a valid image URL.';
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (!validateForm()) return;

    if (categoriesLoading || categoryLoadError) {
      setSubmitError('Please wait until categories are available.');
      return;
    }

    try {
      setSubmitting(true);

      await onSubmit({
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category.trim(),
        price: Number(formData.price),
        stock: Number(formData.stock),
        image: formData.image.trim(),
      });
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          `Unable to ${isEditing ? 'update' : 'create'} product. Please try again.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

  const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Package size={21} />
            </div>

            <div>
              <h2
                id="product-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                {isEditing ? 'Edit Product' : 'Add New Product'}
              </h2>

              <p className="mt-0.5 text-sm text-slate-500">
                {isEditing
                  ? 'Update the information for this product.'
                  : 'Enter the details of your new product.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {submitError}
            </div>
          )}

          <div>
            <label htmlFor="product-name" className={labelClass}>
              Product name *
            </label>

            <input
              id="product-name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              maxLength={120}
              placeholder="e.g. Wireless Headphones"
              className={inputClass}
            />

            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="product-description" className={labelClass}>
              Description *
            </label>

            <textarea
              id="product-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              maxLength={2000}
              rows={3}
              placeholder="Describe your product..."
              className={inputClass}
            />

            {errors.description && (
              <p className="mt-1 text-xs text-red-600">
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="product-category" className={labelClass}>
                Category *
              </label>

              <select
                id="product-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                disabled={categoriesLoading || Boolean(categoryLoadError)}
                className={`${inputClass} bg-white disabled:cursor-not-allowed disabled:bg-slate-50`}
              >
                <option value="">
                  {categoriesLoading
                    ? 'Loading categories...'
                    : 'Select a category'}
                </option>

                {categories.map((category) => (
                  <option key={category._id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>

              {categoryLoadError && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {categoryLoadError}
                </p>
              )}

              {!categoriesLoading &&
                !categoryLoadError &&
                categories.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    No categories available. Create a category first.
                  </p>
                )}

              {errors.category && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.category}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="product-price" className={labelClass}>
                Price (USD) *
              </label>

              <input
                id="product-price"
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                placeholder="79.99"
                className={inputClass}
              />

              {errors.price && (
                <p className="mt-1 text-xs text-red-600">{errors.price}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="product-stock" className={labelClass}>
                Stock quantity *
              </label>

              <input
                id="product-stock"
                name="stock"
                type="number"
                min="0"
                step="1"
                value={formData.stock}
                onChange={handleChange}
                className={inputClass}
              />

              {errors.stock && (
                <p className="mt-1 text-xs text-red-600">{errors.stock}</p>
              )}
            </div>

            <div>
              <label htmlFor="product-image" className={labelClass}>
                Image URL
              </label>

              <input
                id="product-image"
                name="image"
                type="url"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                className={inputClass}
              />

              {errors.image && (
                <p className="mt-1 text-xs text-red-600">{errors.image}</p>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-400">
            * Required fields. Product prices are stored in USD.
          </p>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                submitting ||
                categoriesLoading ||
                Boolean(categoryLoadError) ||
                categories.length === 0
              }
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Update Product'
                  : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
