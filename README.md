# Metrics

> **Plataforma SaaS B2B de padronização e validação estrutural de pedidos de personalização de papel de parede.**

---

## Índice

- [Visão Geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Fluxo Principal](#fluxo-principal)
- [Estrutura de Dados](#estrutura-de-dados)
- [Validações e Obrigatoriedade de Preenchimento](#validações-e-obrigatoriedade-de-preenchimento)
- [Sistema de Notificações](#sistema-de-notificações)
- [Exportação PDF](#exportação-pdf)
- [Stack Técnica](#stack-técnica)
- [Instalação e Uso](#instalação-e-uso)

---

## Visão Geral

**Metrics** é uma ferramenta preventiva de uso interno para padronizar a coleta e validação de informações em pedidos de papel de parede personalizado. A plataforma atua no ponto inicial do fluxo operacional — o cadastro do pedido — garantindo que todas as informações necessárias estejam presentes e estruturadas antes de qualquer etapa de produção.

**Usuário principal:** vendedor responsável por registrar pedidos em atendimento online.

---

## Funcionalidades

### Pedido
- Cadastro de **Nome do Cliente** e **Número do Pedido**
- Suporte a múltiplos itens por pedido

### Itens
Cada pedido pode conter múltiplos itens independentes com três tipos disponíveis:

| Tipo | Descrição |
|---|---|
| **Item Completo** | Ambiente com paredes, medidas, portas e janelas |
| **Amostra** | Solicitação de amostra de material |
| **SAC** | Reenvio ou encaixe de peças com defeito ou divergência |

Campos por item:
- Título personalizado (opcional) — ex: "Quarto", "Sala de Estar"
- Tipo de item
- Referência do modelo ou observações de modelo personalizado
- Material
- Observações adicionais (opcional)
- Tamanho da amostra (apenas tipo Amostra)

### Paredes (Item Completo)
- Largura e altura em cm
- Tipo de conexão com a parede anterior: pelo teto, pelo piso ou personalizada
  - Conexão personalizada: ponto de encontro superior e inferior em cm
- Opção de papel de parede sobre porta e/ou janela
- Adição de **Portas**: largura, altura e distância da borda direita
- Adição de **Janelas**: largura, altura, distância do piso e distância da borda direita
- Cálculo automático de **área líquida** (descontando aberturas não cobertas)

### SAC
- Opção: **Reenvio** ou **Encaixe**
- Reenvio: exatamente igual / mesmas medidas com estampa diferente / mesma estampa com medidas diferentes
  - Se estampa diferente: campo para descrever as alterações
- Encaixe: posição (esquerda/direita + acima/abaixo) + especificação personalizada opcional

### Visualizador
- Representação visual proporcional de cada parede
- Portas e janelas renderizadas na posição informada
- Identificação por item e número da parede
- Suporte a reordenação via drag-and-drop

---

## Fluxo Principal

```
Inserir Nome do Cliente e Número do Pedido
        ↓
Adicionar Item
        ↓
Selecionar tipo e preencher características
        ↓
Adicionar Parede(s) com medidas
        ↓
Adicionar Portas e Janelas (opcional)
        ↓
Visualizar e revisar no painel de visualização
        ↓
Exportar PDF
```

---

## Estrutura de Dados

```js
orderData = {
  customerName: string,         // obrigatório
  orderNumber: string,          // obrigatório
  items: [
    {
      customTitle: string,      // opcional
      type: 'complete' | 'sample' | 'sac',
      isCustomModel: boolean,
      modelReference: string,   // obrigatório se !isCustomModel
      customModelNotes: string, // obrigatório se isCustomModel
      material: string,         // obrigatório
      hasObservations: boolean,
      observations: string,

      // type === 'sample'
      sampleSize: 'grande' | 'pequena',

      // type === 'sac'
      sacOption: 'reenvio' | 'encaixe',
      reenvioType: 'exactly-same' | 'different-print' | 'different-measurements',
      reenvioChanges: string,   // obrigatório se reenvioType === 'different-print'
      encaixeH: 'left' | 'right',
      encaixeV: 'above' | 'below',
      encaixeOther: boolean,
      encaixePlacementOther: string,

      // type === 'complete' (e alguns SAC)
      walls: [
        {
          width: string,        // obrigatório, > 0
          height: string,       // obrigatório, > 0
          connectionType: 'ceiling' | 'floor' | 'custom',
          customConnectionTop: string,
          customConnectionBottom: string,
          wallpaperOnDoor: boolean,
          wallpaperOnWindow: boolean,
          doors: [
            { width, height, rightDistance }
          ],
          windows: [
            { width, height, floorHeight, rightDistance }
          ]
        }
      ]
    }
  ]
}
```

---

## Validações e Obrigatoriedade de Preenchimento

O botão **Exportar PDF** só é habilitado quando os campos mínimos estão presentes: nome do cliente, número do pedido e ao menos um item adicionado.

Ao clicar em exportar, uma validação completa é executada antes de gerar o arquivo. Todos os erros encontrados são exibidos de uma vez em uma notificação consolidada.

### Regras de Validação

| Campo | Condição |
|---|---|
| `customerName` | Não pode ser vazio |
| `orderNumber` | Não pode ser vazio |
| `items` | Pelo menos 1 item obrigatório |
| `modelReference` | Obrigatório se `isCustomModel === false` |
| `customModelNotes` | Obrigatório se `isCustomModel === true` |
| `material` | Obrigatório para todos os itens |
| `reenvioChanges` | Obrigatório se SAC reenvio com `reenvioType === 'different-print'` |
| `walls` | Item Completo deve ter ao menos 1 parede |
| `wall.width` | Obrigatório e maior que 0 |
| `wall.height` | Obrigatório e maior que 0 |

---

## Sistema de Notificações

Notificações via **toast** (`sonner`) comunicam estados ao usuário sem interromper o fluxo de trabalho.

### Eventos

| Evento | Tipo | Mensagem |
|---|---|---|
| Campos obrigatórios ausentes | `error` | Lista consolidada de erros por campo e item |
| Início da geração do PDF | `info` | "Gerando PDF…" |
| PDF exportado com sucesso | `success` | "PDF exportado com sucesso!" |
| Erro inesperado na exportação | `error` | "Erro ao exportar PDF. Tente novamente." |

O toast de erros de validação permanece visível por **6 segundos** e lista cada problema com identificação do item e campo:

```
Preencha os campos obrigatórios:
• Nome do cliente é obrigatório
• Item 1 (Sala): material obrigatório
• Item 2 — Parede 1: largura obrigatória
```

### Estado Visual do Botão de Exportação

| Estado | Aparência |
|---|---|
| Inativo | Fundo muted, borda tracejada, opacidade 50%, cursor `not-allowed` |
| Ativo | Fundo azul primário, sombra suave, cursor `pointer` |
| Exportando | Texto "Exportando…", botão desabilitado |

---

## Exportação PDF

O PDF é gerado inteiramente no cliente (sem servidor) via **jsPDF**, formato A4 portrait.

### Estrutura do Documento

```
┌─────────────────────────────────────────────┐
│  Relatório de Pedido        DD/MM/AAAA       │
│                                    Metrics  │
├─────────────────────────────────────────────┤
│  CLIENTE                  NÚMERO DO PEDIDO  │
│  Nome do Cliente          Nº do Pedido      │
├─────────────────────────────────────────────┤
│  ■ Item 1 — Título                   [Tipo] │
│    Referência: ...                           │
│    Material: ...                             │
│                                              │
│    ┌ Parede 1 ──────────── Área: X,XX m² ┐  │
│    │ Largura: X cm   Altura: X cm        │  │
│    │ Portas / Janelas: ...               │  │
│    └─────────────────────────────────────┘  │
│                                              │
│    [ Visualização das Paredes ]             │
├─────────────────────────────────────────────┤
│  Metrics — Gerado em DD/MM/AAAA  Página 1/N │
└─────────────────────────────────────────────┘
```

### Formatação por Seção

**Cabeçalho**
- Logo `Metrics` em azul alinhado à direita
- Data de geração e label "Relatório de Pedido" à esquerda
- Linha separadora azul

**Bloco Cliente / Pedido**
- Caixa com fundo cinza claro e borda suave
- Divisória vertical separando os dois campos

**Header do Item**
- Fundo azul sólido, texto branco
- Nome do item à esquerda, tipo à direita

**Campos do Item**
- Pares label/valor com cores diferenciadas
- Wrap automático para valores longos

**Bloco SAC**
- Fundo azul claro com label "SAC" destacado
- Valores mapeados para texto legível (ex: `'exactly-same'` → `'Exatamente igual'`)

**Paredes**
- Header com fundo azul claro e área líquida calculada
- Dimensões em linha para economia de espaço
- Portas em laranja, janelas em ciano

**Visualização das Paredes**
- Captura do componente de visualização via `html2canvas`
- Proporção preservada, largura fixa, altura proporcional
- Limitada a 65% da altura da página
- Borda suave ao redor da imagem

**Rodapé (todas as páginas)**
- Crédito e data à esquerda, paginação "Página X de Y" à direita

### Quebra de Página
- Controle automático de espaço via `ensureSpace()`
- Nenhum elemento é cortado pelo rodapé
- Nova página criada automaticamente quando necessário

### Nome do Arquivo Gerado
```
Metrics_[NumeroPedido]_[NomeCliente].pdf
```
Espaços, acentos e caracteres especiais são sanitizados automaticamente.

---

## Stack Técnica

| Camada | Tecnologia |
|---|---|
| Framework | React |
| UI Components | shadcn/ui |
| Ícones | lucide-react |
| Notificações | sonner |
| Geração de PDF | jsPDF |
| Captura de tela | html2canvas |
| Estilização | Tailwind CSS |

---

## Instalação e Uso

```bash
# Instalar dependências
npm install

# Rodar a aplicação
npm start
```

### Dependências principais

```json
{
  "jspdf": "^2.x",
  "html2canvas": "^1.x",
  "sonner": "^1.x",
  "lucide-react": "^0.x"
}
```

### Uso do componente ExportPanel

```jsx
import { ExportPanel } from './components/ExportPanel';

<ExportPanel
  orderData={orderData}  // objeto com os dados do pedido
  canExport={canExport}  // boolean: nome + número + ao menos 1 item preenchidos
/>
```

---

*Metrics — Padronização e validação estrutural de medidas para pedidos de papel de parede personalizado.*
