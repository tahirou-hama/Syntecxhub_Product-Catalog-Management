import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ProductFormModal from "../../../components/products/ProductFormModal";
import categoryService from "../../../services/categoryService";

vi.mock("../../../services/categoryService", () => ({
  default: {
    getCategories: vi.fn(),
  },
}));

const mockCategories = {
  categories: [
    { _id: "category-1", name: "Electronics" },
    { _id: "category-2", name: "Furniture" },
  ],
};

const renderProductForm = (props = {}) => {
  const defaultProps = {
    onClose: vi.fn(),
    onSubmit: vi.fn().mockResolvedValue({}),
  };

  return render(<ProductFormModal {...defaultProps} {...props} />);
};

const fillValidForm = async (user) => {
  await user.type(
    screen.getByLabelText(/product name/i),
    "Wireless Headphones",
  );

  await user.type(
    screen.getByLabelText(/description/i),
    "High-quality wireless headphones",
  );

  await user.selectOptions(screen.getByLabelText(/category/i), "Electronics");

  await user.type(screen.getByLabelText(/price/i), "79.99");
};

describe("ProductFormModal component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    categoryService.getCategories.mockResolvedValue(mockCategories);
  });

  it("renders the add-product form", async () => {
    renderProductForm();

    expect(
      screen.getByRole("heading", { name: "Add New Product" }),
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Save Product" })).toBeDisabled();

    expect(
      await screen.findByRole("option", { name: "Electronics" }),
    ).toBeInTheDocument();
  });

  it("loads categories from the category service", async () => {
    renderProductForm();

    await screen.findByRole("option", { name: "Electronics" });

    expect(categoryService.getCategories).toHaveBeenCalledOnce();
    expect(
      screen.getByRole("option", { name: "Furniture" }),
    ).toBeInTheDocument();
  });

  it("displays validation errors when required fields are empty", async () => {
    const user = userEvent.setup();

    renderProductForm();

    await screen.findByRole("option", { name: "Electronics" });

    await user.click(screen.getByRole("button", { name: "Save Product" }));

    expect(screen.getByText("Product name is required.")).toBeInTheDocument();

    expect(screen.getByText("Description is required.")).toBeInTheDocument();

    expect(screen.getByText("Please select a category.")).toBeInTheDocument();

    expect(
      screen.getByText("Price must be greater than zero."),
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Save Product" })).toBeEnabled();
  });

  it("submits valid product data", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({});

    renderProductForm({ onSubmit });

    await screen.findByRole("option", { name: "Electronics" });

    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: "Save Product" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Wireless Headphones",
        description: "High-quality wireless headphones",
        category: "Electronics",
        price: 79.99,
        stock: 0,
        image: "",
      });
    });
  });

  it("rejects an image URL that does not use HTTP or HTTPS", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({});

    renderProductForm({ onSubmit });

    await screen.findByRole("option", { name: "Electronics" });

    await fillValidForm(user);

    await user.type(
      screen.getByLabelText(/image url/i),
      "ftp://example.com/image.jpg",
    );

    await user.click(screen.getByRole("button", { name: "Save Product" }));

    expect(
      screen.getByText("Image must use HTTP or HTTPS."),
    ).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("displays the edit-product form with existing values", async () => {
    const product = {
      _id: "product-1",
      name: "Office Chair",
      description: "Ergonomic office chair",
      category: "Furniture",
      price: 149.99,
      stock: 12,
      image: "https://example.com/chair.jpg",
    };

    renderProductForm({ product });

    await screen.findByRole("option", { name: "Furniture" });

    expect(
      screen.getByRole("heading", { name: "Edit Product" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/product name/i)).toHaveValue("Office Chair");

    expect(screen.getByLabelText(/description/i)).toHaveValue(
      "Ergonomic office chair",
    );

    expect(screen.getByLabelText(/price/i)).toHaveValue(149.99);

    expect(screen.getByLabelText(/stock quantity/i)).toHaveValue(12);

    expect(
      screen.getByRole("button", { name: "Update Product" }),
    ).toBeInTheDocument();
  });

  it("calls onClose when the cancel button is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderProductForm({ onClose });

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("displays an error when category loading fails", async () => {
    categoryService.getCategories.mockRejectedValue(
      new Error("Category service unavailable"),
    );

    renderProductForm();

    expect(
      await screen.findByText("Unable to load categories. Please try again."),
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Save Product" })).toBeDisabled();
  });

  it("displays an API error when product submission fails", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error("Server error"));

    renderProductForm({ onSubmit });

    await screen.findByRole("option", { name: "Electronics" });

    await fillValidForm(user);

    await user.click(screen.getByRole("button", { name: "Save Product" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to create product. Please try again.",
    );
  });
});
