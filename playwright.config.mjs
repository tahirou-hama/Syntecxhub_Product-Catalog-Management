import { defineConfig, devices } from '@playwright/test';
import { loadEnvFile } from 'node:process';
loadEnvFile('./server/.env.e2e');

export default defineConfig({
    testDir: './tests',

    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: 1,

    reporter: 'html',

    use: {
        baseURL: 'http://localhost:5173',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },

    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome'],
            },
        },
    ],

    webServer: [
        {
            command: 'node --env-file=.env.e2e server.js',
            cwd: './server',
            url: 'http://localhost:5001/api/health',
            reuseExistingServer: false,
            timeout: 120000,
        },
        {
            command: (process.platform === 'win32' ? 'npm.cmd' : 'npm') + ' run dev -- --host localhost --mode e2e',
            cwd: './client',
            url: 'http://localhost:5173',
            reuseExistingServer: false,
            timeout: 120000,
        },
    ],
});
