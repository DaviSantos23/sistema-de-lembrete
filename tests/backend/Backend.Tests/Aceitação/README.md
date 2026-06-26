# Testes de Aceitação - Sistema de Lembretes

## O que são Testes de Aceitação?

Testes de Aceitação Automatizados (TAA) validam o sistema **do ponto de vista do usuário final**.
Diferente dos testes unitários (que testam funções isoladas), os testes de aceitação simulam
ações reais no navegador: clicar em botões, preencher formulários, verificar resultados.

Ferramenta utilizada: **Playwright** (padrão da indústria para testes end-to-end).

---

## Pré-requisitos

- Node.js instalado (versão 18 ou superior)
- Sistema de lembretes rodando (backend + frontend)

---

## Como instalar

```bash
# 1. Entre na pasta dos testes
cd testes-aceitacao

# 2. Instale as dependências
npm install

# 3. Instale os navegadores do Playwright
npx playwright install chromium
```

---

## Como rodar os testes

**Antes de rodar**, certifique-se que:
- O **backend** está rodando em `http://localhost:5157`
- O **frontend** está rodando em `http://localhost:5173`

```bash
# Sobe o backend (no terminal 1)
cd backend
dotnet run

# Sobe o frontend (no terminal 2)
cd frontend
npm run dev

# Roda os testes (no terminal 3)
cd testes-aceitacao
npm test
```

### Outros comandos úteis

```bash
# Rodar COM o navegador visível (ótimo para apresentações)
npm run test:headed

# Ver relatório HTML dos resultados
npm run test:report

# Rodar apenas um teste específico
npx playwright test --grep "CT03"
```

---

## Cenários de Teste

| ID    | Cenário                                          | Tipo de Validação       |
|-------|--------------------------------------------------|-------------------------|
| CT01  | Página inicial carrega corretamente              | Interface               |
| CT02  | Abrir e fechar modal sem criar lembrete          | Navegação               |
| CT03  | Criar lembrete válido com sucesso                | Fluxo principal (happy path) |
| CT04  | Não criar lembrete sem título                    | Validação frontend      |
| CT05  | Não criar lembrete sem data                      | Validação frontend      |
| CT06  | Não criar lembrete com data no passado           | Validação backend       |
| CT07  | Título limitado a 100 caracteres                 | Validação frontend      |
| CT08  | Excluir lembrete existente                       | Fluxo de exclusão       |
| CT09  | Múltiplos lembretes agrupados por data           | Listagem/agrupamento    |
| CT10  | Criar lembrete com título exatamente de 100 chars| Limite de fronteira     |

---

## Estrutura dos arquivos

```
testes-aceitacao/
├── tests/
│   └── lembretes.spec.js   ← Todos os testes aqui
├── playwright.config.js     ← Configuração (URL, browser, etc.)
├── package.json
└── README.md
```

---

## O que acontece quando um teste falha?

O Playwright gera automaticamente:
- **Screenshot** da tela no momento da falha
- **Vídeo** da execução do teste
- **Relatório HTML** detalhado

Tudo salvo na pasta `playwright-report/`.
