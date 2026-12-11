# Evidências de performance

## Ambiente e execução

- Data: 2026-12-11.
- API: [commit `2aa7a155eaf4d2de665940fcfa5a9d8cfc5e3119`](https://github.com/tiagotaq/ecommerce_performance_lab_api/commit/2aa7a155eaf4d2de665940fcfa5a9d8cfc5e3119), executada localmente em `http://localhost:3000`.
- Sistema: Windows x64; recursos de CPU/RAM não registrados.
- k6: v2.4.0.
- API verificada antes dos testes por `GET /status`, que respondeu `200` (`status: ok`).
- Modelo fechado: stages 20s/3 VUs, 40s/5 VUs, 20s/0 VUs; 71 iterações, 285 requests, sem falhas.
- Modelo aberto: `RATE=80`, `DURATION=20s`, `THINK_TIME_SECONDS=0`, `PREALLOCATED_VUS=150`, `MAX_VUS=200`, `K6_WEB_DASHBOARD_PERIOD=5s`; 1.601 iterações concluídas, nenhuma descartada, 1.602 requests (72,75 req/s).
- Arquivos HTML: [dashboard do modelo fechado](./closed-dashboard.html) e [dashboard do modelo aberto](./open-dashboard.html).

## Resultados observados

| Endpoint | Requisição válida | Duração média observada | Erros 5xx observados | Resultado |
|---|---|---:|---:|---|
| `/products` | `GET /products?category=Computers&page=1&limit=10` | 779,31 ms | 0% | Acima do SLO de 400 ms |
| `/search/products` | `GET /search/products?q=Notebook&category=Computers&page=1&limit=10` | 1.930 ms | 0% | Acima do SLO de 400 ms |
| `/orders` | `GET /orders?status=PENDING` com JWT obtido no `setup` | 53,67 ms | 25,48% (132/518 requests) | Acima do SLO de 1% |

O modelo fechado ficou abaixo dos SLOs nesta execução: duração média de 58,47 ms em `/products`, 58,32 ms em `/search/products`, 57,05 ms em `/orders` e 0% de erros 5xx.

No modelo aberto, a taxa global de respostas 5xx foi 8,24% (132/1.601). As requisições foram válidas; os 503 em `/orders` são erros de aplicação gerados pelo perfil da API, não respostas a payloads inválidos. Os limites de duração e erro foram excedidos em pelo menos dois endpoints no modelo aberto. Os dashboards HTML contêm os gráficos e métricas da execução.

## Comportamentos previstos na API de laboratório (não são medições)

O código da API disponibilizada aplica os seguintes perfis, de acordo com a taxa total de requisições observada pelo servidor:

- `GET /products`: atraso gradual; passa a 800 ms quando a taxa está entre 61 e 100 req/s e a 2500 ms acima de 100 req/s.
- `GET /search/products`: atraso abrupto de 2000 ms acima de 60 req/s.
- `GET /orders`: erros 503 probabilísticos; 15% entre 31 e 60 req/s, 30% entre 61 e 100 req/s e 80% acima de 100 req/s.

Os resultados acima são de uma execução local específica; outros computadores, versões e taxas podem apresentar valores diferentes. Para reproduzir, o README documenta a execução local curta do cenário aberto a 80 iterações/s.
