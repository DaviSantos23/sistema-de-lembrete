// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * TESTES DE ACEITAÇÃO - SISTEMA DE LEMBRETES
 * ============================================
 * Estes testes validam o sistema do ponto de vista do usuário final,
 * simulando ações reais no navegador (Teste de Aceitação Automatizado).
 *
 * Cenários cobertos:
 *  1. Visualização da página inicial
 *  2. Criar lembrete válido
 *  3. Criar lembrete com título vazio (validação)
 *  4. Criar lembrete com data no passado (validação)
 *  5. Criar lembrete com título acima de 100 caracteres (validação)
 *  6. Excluir um lembrete
 *  7. Abrir e fechar o modal sem criar
 *  8. Múltiplos lembretes são listados corretamente
 */

// ─────────────────────────────────────────
// Funções auxiliares reutilizáveis
// ─────────────────────────────────────────

/**
 * Retorna uma data futura no formato YYYY-MM-DD (padrão do input[type=date])
 * @param {number} diasNoFuturo - quantos dias à frente da data atual
 */
function dataFutura(diasNoFuturo = 1) {
  const d = new Date();
  d.setDate(d.getDate() + diasNoFuturo);
  return d.toISOString().split('T')[0]; // "YYYY-MM-DD"
}

/**
 * Retorna uma data passada no formato YYYY-MM-DD
 * @param {number} diasNoPassado - quantos dias atrás
 */
function dataPassada(diasNoPassado = 1) {
  const d = new Date();
  d.setDate(d.getDate() - diasNoPassado);
  return d.toISOString().split('T')[0];
}

/**
 * Abre o modal de criação de lembrete clicando no botão da Navbar
 * @param {import('@playwright/test').Page} page
 */
async function abrirModal(page) {
  await page.click('button.btn');
  await expect(page.locator('.modal')).toBeVisible();
}

/**
 * Preenche e submete o formulário do modal
 * @param {import('@playwright/test').Page} page
 * @param {string} titulo
 * @param {string} data - formato YYYY-MM-DD
 */
async function criarLembrete(page, titulo, data) {
  await abrirModal(page);
  await page.fill('textarea', titulo);
  await page.fill('input[type="date"]', data);
  await page.click('button.btn-criar');
}

// ─────────────────────────────────────────
// SUITE DE TESTES
// ─────────────────────────────────────────

test.describe('Sistema de Lembretes - Testes de Aceitação', () => {

  // Antes de cada teste, navega para a página principal
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Aguarda a página carregar completamente
    await expect(page.locator('h1')).toContainText('Lembretes.com');
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 1: Visualização da página inicial
  // ─────────────────────────────────────────────────────────
  test('CT01 - Deve exibir a página inicial corretamente', async ({ page }) => {
    // Verifica título na navbar
    await expect(page.locator('nav.navbar h1')).toContainText('Lembretes.com');

    // Verifica botão de criar lembrete
    await expect(page.locator('button.btn')).toBeVisible();
    await expect(page.locator('button.btn')).toContainText('Criar Lembrete');

    // Verifica cabeçalho da lista
    await expect(page.locator('h2.lista-cabecalho')).toContainText('LEMBRETES');

    // Verifica mensagem de lista vazia (caso não haja lembretes)
    const listaVazia = page.locator('p.lista-vazia');
    const temItens = await page.locator('.item-lembrete').count();

    if (temItens === 0) {
      await expect(listaVazia).toBeVisible();
      await expect(listaVazia).toContainText('Nenhum lembrete criado ainda');
    }
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 2: Abrir e fechar modal sem criar lembrete
  // ─────────────────────────────────────────────────────────
  test('CT02 - Deve abrir e fechar o modal sem criar lembrete', async ({ page }) => {
    // Abre o modal
    await page.click('button.btn');
    await expect(page.locator('.modal')).toBeVisible();
    await expect(page.locator('.modal h2')).toContainText('Novo Lembrete');

    // Fecha o modal com o botão "×"
    await page.click('button.fechar-modal');
    await expect(page.locator('.modal')).not.toBeVisible();
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 3: Criar lembrete válido com sucesso
  // ─────────────────────────────────────────────────────────
  test('CT03 - Deve criar um lembrete válido com sucesso', async ({ page }) => {
    const titulo = 'Treino de Jiu-Jitsu';
    const data = dataFutura(3);

    await criarLembrete(page, titulo, data);

    // O modal deve fechar após criação bem-sucedida
    await expect(page.locator('.modal')).not.toBeVisible();

    // O novo lembrete deve aparecer na lista
    await expect(page.locator('.titulo-lembrete', { hasText: titulo })).toBeVisible();
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 4: Validação - título vazio
  // ─────────────────────────────────────────────────────────
  test('CT04 - Não deve criar lembrete sem título', async ({ page }) => {
    await abrirModal(page);

    // Preenche apenas a data, deixa o título vazio
    await page.fill('input[type="date"]', dataFutura(1));

    // Captura o dialog de alerta antes de clicar
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Preencha todos os campos');
      await dialog.accept();
    });

    await page.click('button.btn-criar');

    // Modal deve continuar aberto (lembrete não foi criado)
    await expect(page.locator('.modal')).toBeVisible();
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 5: Validação - data vazia
  // ─────────────────────────────────────────────────────────
  test('CT05 - Não deve criar lembrete sem data', async ({ page }) => {
    await abrirModal(page);

    // Preenche apenas o título, deixa a data vazia
    await page.fill('textarea', 'Lembrete sem data');

    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Preencha todos os campos');
      await dialog.accept();
    });

    await page.click('button.btn-criar');

    // Modal deve continuar aberto
    await expect(page.locator('.modal')).toBeVisible();
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 6: Validação - data no passado (validação do backend)
  // ─────────────────────────────────────────────────────────
  test('CT06 - Não deve criar lembrete com data no passado', async ({ page }) => {
    await abrirModal(page);

    await page.fill('textarea', 'Lembrete no passado');
    await page.fill('input[type="date"]', dataPassada(5));

    // O backend retorna erro 400 e o app exibe um alert com a mensagem
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('futuro');
      await dialog.accept();
    });

    await page.click('button.btn-criar');

    // Modal deve continuar aberto
    await expect(page.locator('.modal')).toBeVisible();
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 7: Validação - título com mais de 100 caracteres
  // ─────────────────────────────────────────────────────────
  test('CT07 - Não deve aceitar título com mais de 100 caracteres', async ({ page }) => {
    await abrirModal(page);

    // O textarea tem maxLength=100, então o browser já bloqueia no frontend.
    // Verificamos que o campo não aceita mais de 100 caracteres.
    const tituloLongo = 'A'.repeat(110);
    await page.fill('textarea', tituloLongo);

    const valorDigitado = await page.inputValue('textarea');
    expect(valorDigitado.length).toBeLessThanOrEqual(100);
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 8: Excluir um lembrete existente
  // ─────────────────────────────────────────────────────────
  test('CT08 - Deve excluir um lembrete ao clicar no botão de excluir', async ({ page }) => {
    const titulo = 'Lembrete para excluir';

    // Primeiro cria o lembrete
    await criarLembrete(page, titulo, dataFutura(2));
    await expect(page.locator('.titulo-lembrete', { hasText: titulo })).toBeVisible();

    // Conta os lembretes antes de excluir
    const quantidadeAntes = await page.locator('.item-lembrete').count();

    // Clica no botão de excluir do lembrete criado
    const item = page.locator('.item-lembrete').filter({ hasText: titulo });
    await item.locator('button.btn-deletar').click();

    // O lembrete deve sumir da lista
    await expect(page.locator('.titulo-lembrete', { hasText: titulo })).not.toBeVisible();

    // A quantidade total de itens deve ter diminuído
    const quantidadeDepois = await page.locator('.item-lembrete').count();
    expect(quantidadeDepois).toBeLessThan(quantidadeAntes);
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 9: Múltiplos lembretes são listados e agrupados por data
  // ─────────────────────────────────────────────────────────
  test('CT09 - Deve exibir múltiplos lembretes agrupados por data', async ({ page }) => {
    const data1 = dataFutura(5);
    const data2 = dataFutura(10);

    // Cria dois lembretes em datas diferentes
    await criarLembrete(page, 'Academia segunda-feira', data1);
    await criarLembrete(page, 'Consulta médica', data2);

    // Verifica que ambos aparecem na lista
    await expect(page.locator('.titulo-lembrete', { hasText: 'Academia segunda-feira' })).toBeVisible();
    await expect(page.locator('.titulo-lembrete', { hasText: 'Consulta médica' })).toBeVisible();

    // Verifica que há pelo menos 2 grupos de data (h3.data-lembrete)
    const grupos = await page.locator('h3.data-lembrete').count();
    expect(grupos).toBeGreaterThanOrEqual(2);
  });

  // ─────────────────────────────────────────────────────────
  // CENÁRIO 10: Lembrete com título no limite de 100 caracteres
  // ─────────────────────────────────────────────────────────
  test('CT10 - Deve criar lembrete com título exatamente no limite de 100 caracteres', async ({ page }) => {
    const titulo100 = 'A'.repeat(100);

    await criarLembrete(page, titulo100, dataFutura(1));

    // Modal deve fechar (criação bem-sucedida)
    await expect(page.locator('.modal')).not.toBeVisible();

    // Lembrete deve aparecer na lista
    await expect(page.locator('.titulo-lembrete', { hasText: titulo100 })).toBeVisible();
  });

});
