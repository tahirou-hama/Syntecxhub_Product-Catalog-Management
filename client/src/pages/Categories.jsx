import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  FolderOpen,
  Plus,
  Pencil,
  Trash2,
  Tag,
  X,
  LoaderCircle,
} from "lucide-react";

import categoryService from "../services/categoryService";
import LoadingScreen from "../components/common/LoadingScreen";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      setError("");
      const response = await categoryService.getCategories();
      setCategories(response.categories || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve categories. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    categoryService
      .getCategories()
      .then((response) => {
        if (isMounted) {
          setCategories(response.categories || []);
          setError("");
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to retrieve categories. Please try again.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);
  const openCreateForm = () => {
    setEditingCategory(null);
    setFormData({ name: "", description: "" });
    setFormError("");
    setShowForm(true);
    setSuccess("");
  };

  const openEditForm = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
    });
    setFormError("");
    setShowForm(true);
    setSuccess("");
  };

  const closeForm = () => {
    if (submitting) return;

    setShowForm(false);
    setEditingCategory(null);
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");

    const name = formData.name.trim();
    const description = formData.description.trim();

    if (!name) {
      setFormError("Category name is required.");
      return;
    }

    if (name.length > 60) {
      setFormError("Category name cannot exceed 60 characters.");
      return;
    }

    if (description.length > 500) {
      setFormError("Description cannot exceed 500 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const categoryData = { name, description };

      if (editingCategory) {
        await categoryService.updateCategory(editingCategory._id, categoryData);
        setSuccess("Category updated successfully.");
      } else {
        await categoryService.createCategory(categoryData);
        setSuccess("Category created successfully.");
      }

      setShowForm(false);
      setEditingCategory(null);
      setFormData({ name: "", description: "" });

      await loadCategories();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Unable to save the category. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;

    setDeleting(true);
    setDeleteError("");
    setSuccess("");

    try {
      await categoryService.deleteCategory(deletingCategory._id);

      setDeletingCategory(null);
      setSuccess("Category deleted successfully.");

      await loadCategories();
    } catch (err) {
      setDeleteError(
        err.response?.data?.message ||
          "Unable to delete this category. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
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
            Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize your product catalog with manageable categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Category
        </button>
      </section>

      {/* Category count */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <FolderOpen size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Total categories</p>
            <p className="text-2xl font-bold text-slate-900">
              {categories.length}
            </p>
          </div>
        </div>
      </section>

      {/* Feedback messages */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} />
          <span>{error}</span>
          <button
            type="button"
            onClick={loadCategories}
            className="ml-auto font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          {success}
        </div>
      )}

      {/* Category list */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-900">All Categories</h2>
          <p className="mt-1 text-sm text-slate-500">
            Create, update, and manage your product categories.
          </p>
        </div>

        {!error && categories.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <FolderOpen size={38} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">
              No categories yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Add your first category to organize your products.
            </p>
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={17} />
              Add Category
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => (
              <article
                key={category._id}
                className="flex min-w-0 flex-col rounded-xl border border-slate-200 p-5 transition hover:border-indigo-200 hover:shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                    <Tag size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-semibold text-slate-900">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Added{" "}
                      {category.createdAt
                        ? new Date(category.createdAt).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>
                </div>

                <p className="mt-4 min-h-10 break-words text-sm leading-5 text-slate-500">
                  {category.description || "No description provided."}
                </p>

                <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => openEditForm(category)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDeletingCategory(category);
                      setDeleteError("");
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Create / edit modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-form-title"
            className="w-full max-w-lg rounded-2xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2
                  id="category-form-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  {editingCategory ? "Edit Category" : "Add Category"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the category information below.
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="category-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Category name
                </label>
                <input
                  id="category-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleFormChange}
                  maxLength={60}
                  required
                  autoFocus
                  placeholder="e.g. Electronics"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Maximum 60 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="category-description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="category-description"
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  maxLength={500}
                  rows={4}
                  placeholder="Describe what products belong to this category..."
                  className="w-full resize-y rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Maximum 500 characters.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={submitting}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {submitting
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
            aria-describedby="delete-category-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-red-50 p-3 text-red-600">
                <Trash2 size={22} />
              </div>
              <div>
                <h2
                  id="delete-category-title"
                  className="font-semibold text-slate-900"
                >
                  Delete category?
                </h2>
                <p
                  id="delete-category-description"
                  className="mt-2 text-sm leading-6 text-slate-500"
                >
                  Are you sure you want to delete{" "}
                  <strong className="text-slate-800">
                    {deletingCategory.name}
                  </strong>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>

            {deleteError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {deleteError}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  if (!deleting) {
                    setDeletingCategory(null);
                    setDeleteError("");
                  }
                }}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                {deleting ? "Deleting..." : "Delete Category"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default Categories;
