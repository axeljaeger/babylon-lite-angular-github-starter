import { defineConfig } from '@playwright/test';

const url = 'http://localhost:4200';

export default defineConfig({
  testDir: './e2e',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: url,
    trace: 'retain-on-failure',
    launchOptions: {
      // Babylon Lite needs WebGPU. These flags render it in software, so the test also runs without a graphics card.
      args: [
        '--enable-unsafe-webgpu',
        '--use-webgpu-adapter=swiftshader',
        '--enable-features=Vulkan',
        '--use-vulkan=swiftshader',
        '--use-angle=swiftshader',
        '--disable-vulkan-surface',
      ],
    },
  },
  // The test runs against the optimized build, like the published app
  webServer: {
    command: 'npm start -- --configuration production',
    url,
    reuseExistingServer: true,
  },
});
