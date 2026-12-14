import { test, expect } from "@playwright/test";

const API_URL = "http://localhost:5001/api";

test.describe("Product Catalog", () => {
  let api;
  let categoryNames;
  let primaryCategory;
  let secondaryCategory;
  let productNames;

  // Create isolated test data before each test.
  test.beforeEach(async ({ page }, testInfo) => {
    await page.setViewportSize({
      width: 1024,
      height: 768,
    });

    categoryNames = [];
    productNames = [];

    // Sign in through the actual login interface.
    await page.goto("/login");

    await page.getByLabel("Email address").fill(process.env.ADMIN_EMAIL);

    await page
      .getByRole("textbox", {
        name: "Password",
      })
      .fill(process.env.ADMIN_PASSWORD);

    await page
      .getByRole("button", {
        name: "Sign in to dashboard",
      })
      .click();

    await expect(page).toHaveURL(/\/dashboard$/);

    // This API context shares authentication cookies with the browser.
    api = page.context().request;

    // Remove leftover E2E categories and products from previous runs.
    const existingCategoriesResponse = await api.get(`${API_URL}/categories`);

    expect(existingCategoriesResponse.status()).toBe(200);

    const existingCategoriesData = await existingCategoriesResponse.json();

    for (const category of existingCategoriesData.categories || []) {
      if (!category.name.startsWith("E2E-")) {
        continue;
      }

      const productsResponse = await api.get(`${API_URL}/products`, {
        params: {
          category: category.name,
          limit: 100,
        },
      });

      if (productsResponse.ok()) {
        const productsData = await productsResponse.json();

        for (const product of productsData.products || []) {
          await api.delete(`${API_URL}/products/${product._id}`);
        }
      }

      await api.delete(`${API_URL}/categories/${category._id}`);
    }

    const suffix = `${Date.now()}-${testInfo.workerIndex}`;

    primaryCategory = `E2E-${suffix}-Primary`;
    secondaryCategory = `E2E-${suffix}-Secondary`;

    categoryNames.push(primaryCategory, secondaryCategory);

    // Create the primary category.
    const primaryResponse = await api.post(`${API_URL}/categories`, {
      data: {
        name: primaryCategory,
        description: "Primary Playwright test category",
      },
    });

    expect(primaryResponse.status()).toBe(201);

    // Create the secondary category.
    const secondaryResponse = await api.post(`${API_URL}/categories`, {
      data: {
        name: secondaryCategory,
        description: "Secondary Playwright test category",
      },
    });

    expect(secondaryResponse.status()).toBe(201);

    // Create two products in the primary category.
    const alphaName = `E2E Alpha ${suffix}`;
    const betaName = `E2E Beta ${suffix}`;
    const gammaName = `E2E Gamma ${suffix}`;

    productNames.push(alphaName, betaName, gammaName);

    const products = [
      {
        name: alphaName,
        description: "Primary category test product Alpha",
        category: primaryCategory,
        price: 49.99,
        stock: 25,
      },
      {
        name: betaName,
        description: "Primary category test product Beta",
        category: primaryCategory,
        price: 79.99,
        stock: 15,
      },
      {
        name: gammaName,
        description: "Secondary category test product Gamma",
        category: secondaryCategory,
        price: 99.99,
        stock: 10,
      },
    ];

    for (const product of products) {
      const response = await api.post(`${API_URL}/products`, { data: product });

      expect(response.status()).toBe(201);
    }

    // Open the product catalog for the test.
    await page.goto("/products");

    await expect(
      page.getByRole("heading", {
        name: "Product Catalog",
      }),
    ).toBeVisible();
  });

  // Remove all products and categories created by this test.
  test.afterEach(async () => {
    if (!api || !categoryNames) {
      return;
    }

    for (const categoryName of categoryNames) {
      const response = await api.get(`${API_URL}/products`, {
        params: {
          category: categoryName,
          limit: 100,
        },
      });

      if (response.ok()) {
        const data = await response.json();

        for (const product of data.products || []) {
          await api.delete(`${API_URL}/products/${product._id}`);
        }
      }
    }

    for (const categoryName of categoryNames) {
      const response = await api.get(`${API_URL}/categories`);

      if (response.ok()) {
        const data = await response.json();

        const category = data.categories?.find(
          (item) => item.name === categoryName,
        );

        if (category) {
          await api.delete(`${API_URL}/categories/${category._id}`);
        }
      }
    }
  });

  test("should display the product catalog", async ({ page }) => {
    await expect(
      page.getByRole("heading", {
        name: "Products",
        exact: true,
      }),
    ).toBeVisible();

    await expect(
      page.locator("h3").filter({ hasText: productNames[0] }),
    ).toBeVisible();

    await expect(
      page.locator("h3").filter({ hasText: productNames[1] }),
    ).toBeVisible();
  });

  test("should search products by name", async ({ page }) => {
    const searchInput = page.getByPlaceholder("Search products by name...");

    await searchInput.fill(productNames[0]);

    await expect(
      page.locator("h3").filter({ hasText: productNames[0] }),
    ).toBeVisible();

    await expect(
      page.locator("h3").filter({ hasText: productNames[1] }),
    ).toHaveCount(0);
  });

  test("should filter products by category", async ({ page }) => {
    const categoryFilter = page.locator("select").nth(0);

    await categoryFilter.selectOption(primaryCategory);

    await expect(
      page.locator("h3").filter({ hasText: productNames[0] }),
    ).toBeVisible();

    await expect(
      page.locator("h3").filter({ hasText: productNames[1] }),
    ).toBeVisible();

    await expect(
      page.locator("h3").filter({ hasText: productNames[2] }),
    ).toHaveCount(0);
  });

  test("should create a product through the interface", async ({ page }) => {
    const createdProductName = `E2E UI Product ${Date.now()}`;

    await page
      .getByRole("button", {
        name: "Add Product",
      })
      .click();

    await expect(page.getByRole("dialog")).toBeVisible();

    await page.getByLabel("Product name *").fill(createdProductName);

    await page
      .getByLabel("Description *")
      .fill("Product created through the Playwright browser interface.");

    await page.getByLabel("Category *").selectOption(primaryCategory);

    await page.getByLabel("Price (USD) *").fill("129.99");

    await page.getByLabel("Stock quantity *").fill("30");

    await page
      .getByRole("button", {
        name: "Save Product",
      })
      .click();

    await expect(page.getByRole("dialog")).toBeHidden();

    await expect(
      page.locator("h3").filter({ hasText: createdProductName }),
    ).toBeVisible();
  });

  test("should open product details", async ({ page }) => {
    const productName = productNames[0];

    await page
      .getByRole("button", {
        name: `View ${productName}`,
      })
      .click();

    await expect(page).toHaveURL(/\/products\/[^/]+$/);

    await expect(
      page.getByRole("heading", {
        name: productName,
        exact: true,
      }),
    ).toBeVisible();

    await expect(page.getByText("Product price")).toBeVisible();

    await expect(page.getByText("Available stock")).toBeVisible();
  });

  test("should edit an existing product", async ({ page }) => {
    const originalName = productNames[0];
    const updatedName = `E2E Updated ${Date.now()}`;

    await page
      .getByRole("button", {
        name: `View ${originalName}`,
      })
      .click();

    await expect(page).toHaveURL(/\/products\/[^/]+$/);

    await page
      .getByRole("button", {
        name: "Edit Product",
      })
      .click();

    await expect(page.getByRole("dialog")).toBeVisible();

    await page.getByLabel("Product name *").fill(updatedName);

    await page.getByLabel("Price (USD) *").fill("59.99");

    await page.getByLabel("Stock quantity *").fill("40");

    await page
      .getByRole("button", {
        name: "Update Product",
      })
      .click();

    await expect(page.getByRole("dialog")).toBeHidden();

    await expect(
      page.getByRole("heading", {
        name: updatedName,
        exact: true,
      }),
    ).toBeVisible();

    await expect(page.getByText("$59.99")).toBeVisible();

    // Verify the changes were saved in the database.
    const response = await api.get(`${API_URL}/products`, {
      params: {
        search: updatedName,
        limit: 100,
      },
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data.products).toHaveLength(1);
    expect(data.products[0].name).toBe(updatedName);
    expect(data.products[0].price).toBe(59.99);
    expect(data.products[0].stock).toBe(40);
  });

  test("should cancel product deletion", async ({ page }) => {
    const productName = productNames[0];

    await page
      .getByRole("button", {
        name: `Delete ${productName}`,
      })
      .click();

    const dialog = page.getByRole("alertdialog");

    await expect(dialog).toBeVisible();

    await expect(
      dialog.getByText(
        `Are you sure you want to delete ${productName}? This action cannot be undone.`,
      ),
    ).toBeVisible();

    await dialog
      .getByRole("button", {
        name: "Cancel",
      })
      .click();

    await expect(dialog).toBeHidden();

    await expect(
      page.locator("h3").filter({
        hasText: productName,
      }),
    ).toBeVisible();

    // Confirm that the product still exists in the database.
    const response = await api.get(`${API_URL}/products`, {
      params: {
        search: productName,
        limit: 100,
      },
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data.products).toHaveLength(1);
    expect(data.products[0].name).toBe(productName);
  });

  test("should delete a product successfully", async ({ page }) => {
    const productName = productNames[0];

    await page
      .getByRole("button", {
        name: `View ${productName}`,
      })
      .click();

    await expect(page).toHaveURL(/\/products\/[^/]+$/);

    await page
      .getByRole("button", {
        name: "Delete",
        exact: true,
      })
      .click();

    const dialog = page.getByRole("alertdialog");

    await expect(dialog).toBeVisible();

    await dialog
      .getByRole("button", {
        name: "Delete Product",
      })
      .click();

    await expect(page).toHaveURL(/\/products$/);

    await expect(
      page.locator("h3").filter({
        hasText: productName,
      }),
    ).toHaveCount(0);

    // Confirm that the product was removed from the database.
    const response = await api.get(`${API_URL}/products`, {
      params: {
        search: productName,
        limit: 100,
      },
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data.products).toHaveLength(0);
  });

  test("should sort products by name from A to Z", async ({ page }) => {
    await page.locator("select").nth(1).selectOption("name:asc");

    await expect
      .poll(async () => {
        return page.locator("h3").allTextContents();
      })
      .toEqual([productNames[0], productNames[1], productNames[2]]);
  });

  test("should sort products by price from low to high", async ({ page }) => {
    await page.locator("select").nth(1).selectOption("price:asc");

    await expect
      .poll(async () => {
        return page.locator("h3").allTextContents();
      })
      .toEqual([productNames[0], productNames[1], productNames[2]]);
  });


    test('should navigate to the next product page', async ({ page }) => {
        // Create three additional products: six total, with a page size of five.
        for (let i = 1; i <= 3; i++) {
            const response = await api.post(`${API_URL}/products`, {
                data: {
                    name: `E2E Pagination ${i} ${Date.now()}`,
                    description: `Pagination test product ${i}`,
                    category: primaryCategory,
                    price: 150 + i,
                    stock: 5 + i,
                },
            });

            expect(response.status()).toBe(201);
        }

        await page.reload();

        await expect(page.getByText(/Page 1 of 2/)).toBeVisible();

        const nextButton = page.getByRole('button', { name: 'Next' });

        await expect(nextButton).toBeEnabled();
        await nextButton.click();

        await expect(page.getByText(/Page 2 of 2/)).toBeVisible();

        await expect(
            page.getByRole('button', { name: 'Previous' })
        ).toBeEnabled();

        await expect(nextButton).toBeDisabled();
    });

    test('should disable pagination buttons at the correct boundaries', async ({ page }) => {
        const previousButton = page.getByRole('button', {
            name: 'Previous',
        });

        const nextButton = page.getByRole('button', {
            name: 'Next',
        });

        // Initially, three products fit on the first page.
        await expect(previousButton).toBeDisabled();
        await expect(nextButton).toBeDisabled();

        // Add three more products to create a second page.
        for (let i = 1; i <= 3; i++) {
            const response = await api.post(`${API_URL}/products`, {
                data: {
                    name: `E2E Boundary ${i} ${Date.now()}`,
                    description: `Pagination boundary product ${i}`,
                    category: primaryCategory,
                    price: 200 + i,
                    stock: 10,
                },
            });

            expect(response.status()).toBe(201);
        }

        await page.reload();

        await expect(page.getByText(/Page 1 of 2/)).toBeVisible();
        await expect(previousButton).toBeDisabled();
        await expect(nextButton).toBeEnabled();

        await nextButton.click();

        await expect(page.getByText(/Page 2 of 2/)).toBeVisible();
        await expect(previousButton).toBeEnabled();
        await expect(nextButton).toBeDisabled();
    });

    // Add enough products to create a second page.

  test("should reject an empty product name", async ({ page }) => {
    await page.getByRole("button", { name: "Add Product" }).click();

    await page
      .getByLabel("Description *")
      .fill("A product with a missing name.");

    await page.getByLabel("Category *").selectOption(primaryCategory);

    await page.getByLabel("Price (USD) *").fill("25");

    await page.getByLabel("Stock quantity *").fill("10");

    await page.getByRole("button", { name: "Save Product" }).click();

    await expect(page.getByText("Product name is required.")).toBeVisible();

    await expect(page.getByRole("dialog")).toBeVisible();
  });


    test('should reject an invalid product price', async ({ page }) => {
        await page.getByRole('button', { name: 'Add Product' }).click();

        const priceInput = page.getByLabel('Price (USD) *');

        await priceInput.fill('0');

        const validity = await priceInput.evaluate((input) => ({
            valid: input.validity.valid,
            rangeUnderflow: input.validity.rangeUnderflow,
        }));

        expect(validity.valid).toBe(false);
        expect(validity.rangeUnderflow).toBe(true);

        await expect(page.getByRole('dialog')).toBeVisible();
    });



    test('should reject negative and fractional stock quantities', async ({ page }) => {
        await page.getByRole('button', { name: 'Add Product' }).click();

        const stockInput = page.getByLabel('Stock quantity *');

        await stockInput.fill('-1');

        const negativeValidity = await stockInput.evaluate((input) => ({
            valid: input.validity.valid,
            rangeUnderflow: input.validity.rangeUnderflow,
        }));

        expect(negativeValidity.valid).toBe(false);
        expect(negativeValidity.rangeUnderflow).toBe(true);

        await stockInput.fill('1.5');

        const fractionalValidity = await stockInput.evaluate((input) => ({
            valid: input.validity.valid,
            stepMismatch: input.validity.stepMismatch,
        }));

        expect(fractionalValidity.valid).toBe(false);
        expect(fractionalValidity.stepMismatch).toBe(true);

        await expect(page.getByRole('dialog')).toBeVisible();
    });


  test("should reject an image URL using an unsupported protocol", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Add Product" }).click();

    await page.getByLabel("Product name *").fill("E2E Invalid Image");

    await page
      .getByLabel("Description *")
      .fill("A product with an unsupported image URL protocol.");

    await page.getByLabel("Category *").selectOption(primaryCategory);

    await page.getByLabel("Price (USD) *").fill("25");

    await page.getByLabel("Stock quantity *").fill("10");

    await page.getByLabel("Image URL").fill("javascript:alert(1)");

    await page.getByRole("button", { name: "Save Product" }).click();

    await expect(page.getByText("Image must use HTTP or HTTPS.")).toBeVisible();

    await expect(page.getByRole("dialog")).toBeVisible();
  });
});
