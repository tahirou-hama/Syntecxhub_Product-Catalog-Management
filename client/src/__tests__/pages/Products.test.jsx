import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Products from "../../pages/Products";
import productService from "../../services/productService";
import categoryService from "../../services/categoryService";

vi.mock("../../services/productService", () => ({
  default: {
    getProducts: vi.fn(),
    createProduct: vi.fn(),
    updateProduct: vi.fn(),
    deleteProduct: vi.fn(),
  },
}));

vi.mock("../../services/categoryService", () => ({
  default: {
    getCategories: vi.fn(),
  },
}));

vi.mock("../../components/products/ProductImage", () => ({
  default: ({ alt }) => <img alt={alt} />,
}));

const mockProducts = [
  {
    _id: "product-1",
    name: "Wireless Mouse",
    description: "Ergonomic wireless mouse",
    category: "Electronics",
    price: 25.99,
    stock: 15,
    image: "https://example.com/mouse.jpg",
  },
];

const mockCategories = [
  { _id: "category-1", name: "Electronics" },
  { _id: "category-2", name: "Furniture" },
];

const createProductsResponse = ({
  products = mockProducts,
  currentPage = 1,
  totalPages = 2,
  totalProducts = products.length,
  hasPreviousPage = false,
  hasNextPage = true,
} = {}) => ({
  products,
  totalProducts,
  pagination: {
    currentPage,
    totalPages,
    hasPreviousPage,
    hasNextPage,
  },
});

const renderProducts = () =>
  render(
    <MemoryRouter>
      <Products />
    </MemoryRouter>,
  );

describe("Products page integration tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    productService.getProducts.mockResolvedValue(createProductsResponse());

    categoryService.getCategories.mockResolvedValue({
      categories: mockCategories,
    });
  });

  it("loads and displays products from the API", async () => {
    renderProducts();

    expect(
      await screen.findByRole("heading", { name: "Product Catalog" }),
    ).toBeInTheDocument();

    expect(await screen.findAllByText("Wireless Mouse")).toHaveLength(2);

    expect(productService.getProducts).toHaveBeenCalledWith({
      search: "",
      category: "",
      page: 1,
      limit: 5,
      sortBy: "createdAt",
      order: "desc",
    });

    expect(categoryService.getCategories).toHaveBeenCalledTimes(1);
  });

  it("displays an empty state when there are no products", async () => {
    productService.getProducts.mockResolvedValueOnce(
      createProductsResponse({
        products: [],
        totalProducts: 0,
        totalPages: 0,
        hasNextPage: false,
      }),
    );

    renderProducts();

    expect(
      await screen.findByRole("heading", { name: "No products found" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Try changing your search or category filter."),
    ).toBeInTheDocument();
  });

  it("searches products by name", async () => {
    const user = userEvent.setup();

    renderProducts();

    const searchInput = await screen.findByRole("searchbox");

    await user.type(searchInput, "Wireless");

    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenLastCalledWith(
        expect.objectContaining({
          search: "Wireless",
          page: 1,
          limit: 5,
        }),
      );
    });
  });

  it("filters products by category", async () => {
    const user = userEvent.setup();

    renderProducts();

    // Wait for the initial product-loading screen to disappear.
    await screen.findByRole("heading", { name: "Product Catalog" });

    // Wait until categories have loaded and the dropdown is enabled.
    const categorySelect = await waitFor(() => {
      const select = screen.getAllByRole("combobox")[0];

      expect(select).toBeEnabled();

      return select;
    });

    await user.selectOptions(categorySelect, "Electronics");

    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenLastCalledWith(
        expect.objectContaining({
          category: "Electronics",
          page: 1,
        }),
      );
    });
  });

  it("changes product sorting", async () => {
    const user = userEvent.setup();

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    const sortSelect = screen.getAllByRole("combobox")[1];

    await user.selectOptions(sortSelect, "price:asc");

    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenLastCalledWith(
        expect.objectContaining({
          sortBy: "price",
          order: "asc",
          page: 1,
        }),
      );
    });
  });

  it("moves to the next page when Next is clicked", async () => {
    const user = userEvent.setup();

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(screen.getByRole("button", { name: /next/i }));

    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenLastCalledWith(
        expect.objectContaining({
          page: 2,
          limit: 5,
        }),
      );
    });
  });

  it("displays an API error when products cannot be loaded", async () => {
    productService.getProducts.mockRejectedValueOnce({
      response: {
        data: {
          message: "Failed to load products.",
        },
      },
    });

    renderProducts();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Failed to load products.",
    );
  });

  it("displays the default error message when the API provides no message", async () => {
    productService.getProducts.mockRejectedValueOnce(
      new Error("Network error"),
    );

    renderProducts();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to retrieve products. Please try again.",
    );
  });

  it("opens the Add Product modal", async () => {
    const user = userEvent.setup();

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(screen.getByRole("button", { name: /add product/i }));

    expect(
      screen.getByRole("dialog", { name: "Add New Product" }),
    ).toBeInTheDocument();
  });

  it("creates a product and refreshes the catalog", async () => {
    const user = userEvent.setup();

    productService.createProduct.mockResolvedValue({
      success: true,
    });

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(screen.getByRole("button", { name: /add product/i }));

    await screen.findByRole("dialog", {
      name: "Add New Product",
    });

    await user.type(
      screen.getByLabelText(/product name/i),
      "Mechanical Keyboard",
    );

    await user.type(
      screen.getByLabelText(/description/i),
      "RGB mechanical keyboard",
    );

    await user.selectOptions(screen.getByLabelText(/category/i), "Electronics");

    await user.type(screen.getByLabelText(/price/i), "89.99");

    await user.clear(screen.getByLabelText(/stock quantity/i));
    await user.type(screen.getByLabelText(/stock quantity/i), "25");

    await user.click(screen.getByRole("button", { name: "Save Product" }));

    await waitFor(() => {
      expect(productService.createProduct).toHaveBeenCalledWith({
        name: "Mechanical Keyboard",
        description: "RGB mechanical keyboard",
        category: "Electronics",
        price: 89.99,
        stock: 25,
        image: "",
      });
    });

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Add New Product" }),
      ).not.toBeInTheDocument();
    });

    expect(productService.getProducts).toHaveBeenCalledTimes(2);
  });

  it("displays an API error when product creation fails", async () => {
    const user = userEvent.setup();

    productService.createProduct.mockRejectedValue({
      response: {
        data: {
          message: "A product with this name already exists.",
        },
      },
    });

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(screen.getByRole("button", { name: /add product/i }));

    await user.type(
      screen.getByLabelText(/product name/i),
      "Mechanical Keyboard",
    );

    await user.type(
      screen.getByLabelText(/description/i),
      "RGB mechanical keyboard",
    );

    await user.selectOptions(screen.getByLabelText(/category/i), "Electronics");

    await user.type(screen.getByLabelText(/price/i), "89.99");

    await user.click(screen.getByRole("button", { name: "Save Product" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A product with this name already exists.",
    );

    expect(
      screen.getByRole("dialog", { name: "Add New Product" }),
    ).toBeInTheDocument();
  });

  it("opens the Edit Product modal with existing product information", async () => {
    const user = userEvent.setup();

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(
      screen.getAllByRole("button", { name: "Edit Wireless Mouse" })[0],
    );

    expect(
      await screen.findByRole("dialog", { name: "Edit Product" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/product name/i)).toHaveValue(
      "Wireless Mouse",
    );

    expect(screen.getByLabelText(/description/i)).toHaveValue(
      "Ergonomic wireless mouse",
    );

    expect(screen.getByLabelText(/price/i)).toHaveValue(25.99);

    expect(screen.getByLabelText(/stock quantity/i)).toHaveValue(15);
  });

  it("updates a product and refreshes the catalog", async () => {
    const user = userEvent.setup();

    productService.updateProduct.mockResolvedValue({
      success: true,
    });

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(
      screen.getAllByRole("button", { name: "Edit Wireless Mouse" })[0],
    );

    await screen.findByRole("dialog", { name: "Edit Product" });

    const nameInput = screen.getByLabelText(/product name/i);

    await user.clear(nameInput);
    await user.type(nameInput, "Wireless Gaming Mouse");

    await user.click(screen.getByRole("button", { name: "Update Product" }));

    await waitFor(() => {
      expect(productService.updateProduct).toHaveBeenCalledWith(
        "product-1",
        expect.objectContaining({
          name: "Wireless Gaming Mouse",
          description: "Ergonomic wireless mouse",
          category: "Electronics",
          price: 25.99,
          stock: 15,
        }),
      );
    });

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Edit Product" }),
      ).not.toBeInTheDocument();
    });

    expect(productService.getProducts).toHaveBeenCalledTimes(2);
  });

  it("displays an API error when product updating fails", async () => {
    const user = userEvent.setup();

    productService.updateProduct.mockRejectedValue({
      response: {
        data: {
          message: "Product update failed.",
        },
      },
    });

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(
      screen.getAllByRole("button", { name: "Edit Wireless Mouse" })[0],
    );

    await screen.findByRole("dialog", { name: "Edit Product" });

    const nameInput = screen.getByLabelText(/product name/i);

    await user.clear(nameInput);
    await user.type(nameInput, "Updated Wireless Mouse");

    await user.click(screen.getByRole("button", { name: "Update Product" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Product update failed.",
    );

    expect(
      screen.getByRole("dialog", { name: "Edit Product" }),
    ).toBeInTheDocument();
  });

  it("opens the delete confirmation dialog", async () => {
    const user = userEvent.setup();

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(
      screen.getAllByRole("button", { name: "Delete Wireless Mouse" })[0],
    );

    expect(
      screen.getByRole("alertdialog", { name: "Delete Product" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/are you sure you want to delete/i),
    ).toHaveTextContent("Wireless Mouse");
  });

  it("deletes a product and refreshes the catalog", async () => {
    const user = userEvent.setup();

    productService.deleteProduct.mockResolvedValue({
      success: true,
    });

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(
      screen.getAllByRole("button", { name: "Delete Wireless Mouse" })[0],
    );

    await user.click(screen.getByRole("button", { name: "Delete Product" }));

    await waitFor(() => {
      expect(productService.deleteProduct).toHaveBeenCalledWith("product-1");
    });

    await waitFor(() => {
      expect(
        screen.queryByRole("alertdialog", { name: "Delete Product" }),
      ).not.toBeInTheDocument();
    });

    expect(productService.getProducts).toHaveBeenCalledTimes(2);
  });

  it("displays an API error when product deletion fails", async () => {
    const user = userEvent.setup();

    productService.deleteProduct.mockRejectedValue({
      response: {
        data: {
          message: "Cannot delete this product.",
        },
      },
    });

    renderProducts();

    await screen.findByRole("heading", { name: "Product Catalog" });

    await user.click(
      screen.getAllByRole("button", { name: "Delete Wireless Mouse" })[0],
    );

    await user.click(screen.getByRole("button", { name: "Delete Product" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Cannot delete this product.",
    );

    expect(
      screen.getByRole("alertdialog", { name: "Delete Product" }),
    ).toBeInTheDocument();
  });
});
