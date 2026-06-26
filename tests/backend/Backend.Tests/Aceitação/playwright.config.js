// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * Configuração dos Testes de Aceitação - Sistema de Lembretes
 *
 * Antes de rodar, certifique-se que o frontend está rodando em:
 * http://localhost:5173 (Vite dev server)
 *
 * E o backend em:
 * http://localhost:5157
 */
module.exports = defineConfig({
  testDir: './tests',

  // Tempo máximo por teste
  timeout: 30_000,

  // Exibe relatório HTML após os testes
  reporter: [['html', { open: 'on-failure' }], ['list']],

  use: {
    // URL base do frontend (Vite)
    baseURL: 'http://localhost:5173',

    // Grava screenshot só quando falhar
    screenshot: 'only-on-failure',

    // Grava vídeo só quando falhar
    video: 'retain-on-failure',

    // Mostra o navegador durante os testes (mude para true para ver visualmente)
    headless: true,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
