import { defineConfig } from "@playwright/test"

const PORT = 5173

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // Playwright counts the host's cores, and a container's memory is not the host's.
  workers: 4,
  use: {
    baseURL: `http://localhost:${PORT}`
  },
  snapshotPathTemplate: "docs/{arg}{ext}",
  expect: {
    toHaveScreenshot: { scale: "device", animations: "disabled", caret: "hide" }
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  // Waited for at the module: a test builds its own page and needs no bench.
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/js/index.js`,
    reuseExistingServer: true
  }
})
