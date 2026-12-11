# E-commerce Performance Lab API

API REST local para aulas de testes de performance com k6 e JMeter. A aplicação usa Node.js, Express e armazenamento exclusivamente em memória; não depende de banco de dados nem de serviços externos. Os dados iniciais são criados novamente a cada inicialização.

## Requisitos e instalação

- Node.js 18 ou superior e npm.

Na pasta do projeto:

```bash
npm install
npm start
```

O serviço inicia em `http://localhost:3000`. Para desenvolvimento com reinício automático: `npm run dev`.

## Usuário de demonstração e autenticação

Credenciais: `admin@ecommerce.local` / `123456`.

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@ecommerce.local","password":"123456"}'
```

A resposta inclui `token` e `user`. Envie o token nas rotas protegidas usando `Authorization: Bearer <token>`. Também é possível criar uma conta com `POST /auth/register`.

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| GET | `/status` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | JWT |
| GET, POST | `/categories` | POST exige JWT |
| GET | `/categories/:id` | Público |
| GET, POST | `/products` | POST exige JWT |
| GET, PATCH, DELETE | `/products/:id` | PATCH/DELETE exigem JWT |
| GET | `/products/:id/stock` | Público |
| GET | `/search/products` | Público |
| GET, DELETE | `/cart` | JWT |
| POST | `/cart/items` | JWT |
| PATCH, DELETE | `/cart/items/:productId` | JWT |
| GET, POST | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| PATCH | `/orders/:id/status` | JWT |
| GET, PATCH | `/users/me` | JWT |

As listas de produtos aceitam `category`, `minPrice`, `maxPrice`, `search`, `page` e `limit`. A busca aceita `q`, `category`, `minPrice`, `maxPrice`, `page` e `limit`. `GET /orders` aceita filtro `status`.

## Exemplos

```bash
curl 'http://localhost:3000/products?category=Computers&minPrice=500&maxPrice=5000&page=1&limit=10'
curl 'http://localhost:3000/search/products?q=notebook&category=Computers&minPrice=1000&maxPrice=5000'
curl http://localhost:3000/status
curl http://localhost:3000/cart -H 'Authorization: Bearer SEU_TOKEN'
curl -X POST http://localhost:3000/cart/items -H 'Authorization: Bearer SEU_TOKEN' -H 'Content-Type: application/json' -d '{"productId":10,"quantity":2}'
curl -X POST http://localhost:3000/orders -H 'Authorization: Bearer SEU_TOKEN'
```

Exemplo de resposta paginada: `{"items":[{"id":1,"name":"Notebook Pro 15 1","categoryId":1,"price":49.9,"stock":20,"createdAt":"..."}],"page":1,"limit":10,"total":100,"totalPages":10}`. Um pedido contém `id`, `userId`, `items`, `total`, `status` e `createdAt`.

## Swagger / OpenAPI

Abra [http://localhost:3000/api-docs](http://localhost:3000/api-docs). A especificação JSON fica em `/api-docs/openapi.json`. No Swagger UI, use **Authorize** e informe o JWT para explorar rotas protegidas.

## Testes automatizados

```bash
npm test
```

Os testes usam Jest e Supertest e executam localmente sem serviços externos.

## Testes de performance com k6

Os cenários de carga ficam em `test/k6` e usam esta API iniciada localmente.

### Como executar

Requisitos: k6 0.49 ou superior. Em um primeiro terminal, na raiz do projeto:

```powershell
npm install
npm start
```

Em outro terminal, também na raiz do projeto, execute o modelo fechado:

```powershell
$env:API_BASE_URL = "http://localhost:3000"
k6 run test/k6/scenarios/closed.js
```

Para executar o modelo aberto com taxa padrão de 2 iterações/s durante 1 minuto:

```powershell
k6 run test/k6/scenarios/open.js
```

Para reproduzir os perfis de lentidão e erro, rode por pouco tempo e somente contra a API local:

```powershell
$env:RATE = "80"
$env:DURATION = "20s"
$env:THINK_TIME_SECONDS = "0"
$env:PREALLOCATED_VUS = "150"
$env:MAX_VUS = "200"
$env:K6_WEB_DASHBOARD = "true"
$env:K6_WEB_DASHBOARD_PERIOD = "5s"
$env:K6_WEB_DASHBOARD_EXPORT = "reports/open-dashboard.html"
k6 run test/k6/scenarios/open.js
```

### Conceitos utilizados

| Conceito | Onde e como foi aplicado |
|---|---|
| Ramp-up e ramp-down (`stages`) | `test/k6/scenarios/closed.js` usa `ramping-vus`: sobe de 0 para 3 e 5 VUs e depois reduz para 0. |
| Think time (`sleep`) | `test/k6/lib/workload.js` pausa entre chamadas do fluxo fechado; `THINK_TIME_SECONDS` configura a duração. |
| Checks | `test/k6/lib/api.js` verifica os status HTTP esperados; o fluxo também valida que as respostas de listagem contêm `items`. |
| Thresholds | `test/k6/lib/metrics.js` define duração média máxima de 400 ms, erros 5xx abaixo de 1%, falhas HTTP e taxa mínima de checks aprovados. |
| Dados únicos | `test/k6/lib/workload.js` cria usuários em `/auth/register` com e-mail baseado em VU, iteração, horário e valor aleatório. |
| Reaproveitamento de request | `test/k6/lib/setup.js` obtém um JWT em `/auth/login`; o token é enviado no header `Authorization` ao consultar `/orders`. |
| Variáveis de ambiente | URL, credenciais, taxa, duração, VUs e think time podem ser configurados por `API_BASE_URL`, `API_EMAIL`, `API_PASSWORD`, `RATE`, `DURATION`, `PREALLOCATED_VUS`, `MAX_VUS` e `THINK_TIME_SECONDS`. |
| Massa externa com `SharedArray` | `test/k6/data/catalog.json` contém categorias e termos de busca; `test/k6/lib/data.js` carrega e compartilha essa massa. |
| Função `setup` | `test/k6/lib/setup.js` autentica uma vez antes do cenário e retorna o token para os VUs. |
| Métricas customizadas | `test/k6/lib/metrics.js` registra a duração de cada endpoint e a taxa de respostas 5xx. |
| Modelo fechado | `test/k6/scenarios/closed.js` baseia a carga no número de VUs (`ramping-vus`). |
| Modelo aberto | `test/k6/scenarios/open.js` usa `constant-arrival-rate`, baseado em iterações por segundo. |
| Modularização | Cenários, preparação da autenticação, fluxo, métricas e dados ficam em módulos separados em `test/k6`. |

### Resultados e dashboards

Na execução de referência, `/products` teve duração média de 779,31 ms, `/search/products` de 1.930 ms e `/orders` apresentou 25,48% de respostas 5xx sob o modelo aberto. As 1.601 iterações do modelo aberto foram concluídas sem iterações descartadas. As requisições foram válidas; os 503 observados são erros da aplicação. Os thresholds excedidos fazem o k6 retornar código diferente de zero nesse cenário.

Os HTML exportados e os detalhes da execução estão em `reports/closed-dashboard.html`, `reports/open-dashboard.html` e `reports/performance-evidence.md`. Os resultados variam conforme a máquina e a taxa efetiva de requisições. Consulte o relatório para os parâmetros e valores medidos.
