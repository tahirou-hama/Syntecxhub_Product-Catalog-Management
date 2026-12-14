import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
    test('should allow an administrator to sign in successfully', async ({ page }) => {
        await page.goto('/login');

        await page.getByLabel('Email address').fill(process.env.ADMIN_EMAIL);
        await page.getByRole('textbox', { name: 'Password' }).fill(process.env.ADMIN_PASSWORD);

        await page.getByRole('button', {
            name: 'Sign in to dashboard',
        }).click();

        await expect(page).toHaveURL(/\/dashboard$/);

        await expect(
            page.getByRole('heading', { name: 'Overview', exact: true })
        ).toBeVisible();

        await expect(
            page.getByRole('heading', { name: 'Key Statistics' })
        ).toBeVisible();
    });

    test('should reject invalid login credentials', async ({ page }) => {
        await page.goto('/login');

        await page.getByLabel('Email address').fill('invalid-user@example.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('InvalidPassword123!');

        await page.getByRole('button', {
            name: 'Sign in to dashboard',
        }).click();

        await expect(page.getByRole('alert')).toBeVisible();
        await expect(page).toHaveURL(/\/login$/);
    });

    test('should redirect unauthenticated visitors to the login page', async ({ page }) => {
        await page.goto('/dashboard');

        await expect(page).toHaveURL(/\/login$/);

        await expect(
            page.getByLabel('Email address')
        ).toBeVisible();
    });
});
