# Activity Provider: Three-Way Match
Repositório: https://github.com/jfbamorim/ap-threeway-match (branch `semanas-2-3-builder`, entrega das semanas 2 e 3).
Activity Provider para a arquitetura Inven!RA, desenvolvido no âmbito da UC de Arquitetura e Padrões de Software (MEIW, 2026/2027).

A atividade é um simulador de three-way match: o aluno compara encomenda, entrada de mercadoria e fatura, assinala as discrepâncias (preço, quantidade, IVA) e decide se a fatura é bloqueada ou libertada para pagamento.

## Como correr

```bash
npm install
npm start
npm test
```

O servidor arranca na porta `3000` (ou na definida em `PORT`).

## Pedidos da Inven!RA

| Serviço | Método e caminho | Estado |
|---|---|---|
| Página de configuração (`config_url`) | `GET /configuracao` | feito |
| Lista de parâmetros (`json_params_url`) | `GET /json-params` | feito |
| Deploy (`user_url`) | `GET /deploy?activityID=...` | feito |
| Lista de analytics (`analytics_list_url`) | `GET /lista-analytics` | feito |
| Analytics (`analytics_url`) | `POST /analytics` | feito |
| Casos de uma tentativa (semanas 2–3) | `GET /casos?activityID=...` | feito |
| Provide activity | `POST /atividade/{activityID}` | fora desta fase |

A página principal (`GET /`) lista os endpoints, com links para os pedidos GET.

### Deploy

Recebe o `activityID` da instância, regista-a e devolve em texto simples o URL de acesso: `/atividade/{activityID}`. Um `activityID` repetido devolve o mesmo URL. Sem `activityID` (ou vazio) responde `400`.

### Parâmetros de configuração

Todos `text/plain`, com estes valores por omissão: `toleranciaPreco` (5), `toleranciaQuantidade` (5), `numeroCasos` (3), `percentagemDiscrepancias` (40). A lista está definida num só sítio (`src/configManager.js`) e dela saem a página de configuração e o JSON de parâmetros, para os nomes nunca divergirem.

## Estrutura

```
src/
  server.js          arranque do servidor
  app.js             liga os componentes
  controller.js      Controlador Web: rotas e HTTP, sem regras de negócio
  indexPage.js       página principal com a lista de endpoints
  configManager.js   Gestor de Configuração: página e lista de parâmetros
  analyticsManager.js Gestor de Analytics: lista de analytics e dados de exemplo
  instanceManager.js Gestor de Instâncias: deploy
  repository.js      Repositório (em memória)
  casos/             Gerador de Casos (padrão Builder)
    geradorCasos.js    Director: decide que casos e que tipo de discrepância
    casoBuilder.js     ConcreteBuilder: constrói e valida um Caso
    caso.js            Product: Caso imutável (documentos + solução)
    discrepancias.js   injeção de cada tipo de discrepância
    diferencas.js      deteção independente das diferenças (usada na validação)
    documentos.js      encomenda base e documentos derivados
    parametros.js      leitura e normalização dos parâmetros
    prng.js            gerador pseudoaleatório com semente
    erros.js           CasoInvalidoError
test/                testes (node:test)
docs/diagramas/      diagrama de sequência (.mmd e .png) e de componentes (.drawio e .jpg)
```

Os gestores não conhecem HTTP nem URLs: devolvem dados e o controlador responde. O Repositório é só guardar e procurar, e esconde o armazenamento atrás de um conjunto fixo de métodos, para o poder trocar sem mexer nos gestores. Em JavaScript esta interface é só uma convenção.

## Decisões

- Express, em Node.
- O URL do deploy é construído a partir do domínio do pedido (`trust proxy` ligado), por isso não é preciso configurar o domínio.
- O Repositório é em memória nesta fase. As instâncias perdem-se num reinício, o que não afeta a semana 1 porque nada depende delas. A persistência fica para quando houver tentativas reais.
- Erros: `400` para pedidos mal formados; `404` do Express para rotas inexistentes; um erro interno inesperado responde `500` pelo tratamento por omissão do Express.

## Padrão de criação: Builder (semanas 2 e 3)

### Onde é usado

O Gerador de Casos cria os casos de cada tentativa: um caso é um conjunto encomenda + entrada de mercadoria + fatura, com no máximo uma discrepância injetada pelo Director (o Builder já aceita várias) e a respetiva solução. `GET /casos?activityID=abc123` devolve os casos de uma tentativa em JSON. São aceites `tentativa` (por omissão 1) e os parâmetros de configuração (`toleranciaPreco`, `toleranciaQuantidade`, `numeroCasos`, `percentagemDiscrepancias`). Parâmetros em falta ou fora do intervalo assumem os valores por omissão. A semente é `activityID:tentativa`, por isso o mesmo pedido dá sempre os mesmos casos e cada tentativa dá casos novos.

Os valores monetários são inteiros em cêntimos (`precoUnitario: 1250` é 12,50 €), para evitar erros de vírgula flutuante. As tolerâncias aceitam no máximo duas casas decimais; valores com mais casas, fora do intervalo ou não numéricos assumem o valor por omissão. O número de casos com discrepância é `percentagemDiscrepancias` dos `numeroCasos`, arredondado para cima.

### Papéis

| Papel GoF | No código |
|---|---|
| Director | `geradorCasos.js`: decide quantos casos, quais têm discrepância e de que tipo |
| Builder (interface) | `comEncomenda`, `comEntradaMercadoria`, `comFatura`, `comDiscrepancia(tipo)`, `construir` |
| ConcreteBuilder | `casoBuilder.js` |
| Product | `Caso` (`caso.js`), imutável |

Em JavaScript a interface do Builder é só uma convenção, como a do Repositório. O Director recebe uma função `criarBuilder` por injeção, por isso não conhece o ConcreteBuilder.

### Porquê Builder

O problema é um objeto composto, cujas partes dependem umas das outras (a fatura nasce da encomenda e da entrada de mercadoria) e cuja construção tem um passo opcional e variável: a discrepância. Isto corresponde à aplicabilidade do Builder no livro do GoF: o algoritmo de criação de um objeto complexo deve ser independente das partes que o compõem e da forma como são montadas (p. 98). Aqui, a decisão do que gerar (Director) fica separada da forma de o montar e validar (Builder). Em consequência, e como o GoF refere (p. 100), temos um controlo mais fino sobre o processo de construção: o caso só existe depois de `construir()`, e `construir()` verifica o resultado.

Essa verificação usa dois caminhos separados: a injeção calcula o afastamento mínimo que produz a discrepância, e `diferencas.js` aplica a regra aos documentos finais. O que o builder injetou tem de coincidir com o que é detetado, com as regras de tolerância que o futuro Avaliador deverá usar (definidas no relatório de arquitetura). Um caso inconsistente nunca chega ao aluno; falha com `CasoInvalidoError`.

### Porque não Abstract Factory

O Abstract Factory (p. 89) serve para criar famílias de objetos relacionados garantindo que são usados em conjunto, e o seu custo é que acrescentar um novo tipo de produto obriga a mexer em todas as fábricas (p. 90). O nosso problema não é uma família de variantes de produtos, é um único produto montado em passos com dependências entre si. Como o livro compara em Padrões Relacionados (p. 105), o Builder concentra-se na construção passo a passo e devolve o produto no fim, enquanto o Abstract Factory devolve-o logo.

### Desvios e limitações

- `construir()` faz parte da interface do Builder. No GoF o resultado é obtido por um método do ConcreteBuilder (`getResult`), porque os produtos podem não ter interface comum. Aqui só há um produto, `Caso`, e assim o Director não precisa de conhecer o ConcreteBuilder.
- Há um só ConcreteBuilder e uma só representação do produto. É uma limitação assumida: o benefício principal do Builder neste projeto é o controlo e a validação da construção, não a variação de representações.
- O Product não tem identificador nem estado de resolução. Isso pertence à tentativa e fica para as semanas seguintes.

### Diagramas

Em `docs/diagramas/`: `componentes-2.drawio` (com `componentes.jpg`) e `sequencia.mmd` (com `sequencia.png`). Mostram apenas o padrão de criação.

### Referência

Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1995). *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley.