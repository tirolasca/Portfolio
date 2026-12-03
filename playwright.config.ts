import { defineConfig } from "@playwright/test";

const PORT = 4322;
const HOST = "127.0.0.1";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",

  use: {
    baseURL: `http://${HOST}:${PORT}`,
    viewport: { width: 1280, height: 800 },

    // Em máquinas sem os navegadores do Playwright:
    // CHROME_PATH=/caminho/do/chrome
    launchOptions: process.env.CHROME_PATH
      ? {
          executablePath: process.env.CHROME_PATH,
          args: (process.env.CHROME_ARGS ?? "--no-sandbox --disable-gpu").split(
            " ",
          ),
        }
      : {},
  },

  // Executa exclusivamente o build de produção.
  // Não reutiliza servidores externos ou de desenvolvimento.
  webServer: {
    command: `npx astro preview --host ${HOST} --port ${PORT} --strictPort`,
    url: `http://${HOST}:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
