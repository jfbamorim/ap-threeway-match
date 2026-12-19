# Activity Provider: Three-Way Match
Repositório: https://github.com/jfbamorim/ap-threeway-match (branch `padrao-estrutura-proxy`, entrega do padrão de estrutura; a entrega do Builder está no branch `semanas-2-3-builder`).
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
| Casos de uma tentativa (semanas 2–3) | `GET /casos?activityID=...` | feito (só com deploy) |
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
  instanceManager.js Gestor de Instâncias: deploy e verificação de existência
  repository.js      Repositório (em memória)
  casos/             Gerador de Casos (padrões Builder e Proxy)
    geradorCasosProxy.js Proxy de proteção: só deixa gerar casos para instâncias registadas
    geradorCasos.js    Director: decide que casos e que tipo de discrepância
    casoBuilder.js     ConcreteBuilder: constrói e valida um Caso
    caso.js            Product: Caso imutável (documentos + solução)
    discrepancias.js   injeção de cada tipo de discrepância
    diferencas.js      deteção independente das diferenças (usada na validação)
    documentos.js      encomenda base e documentos derivados
    parametros.js      leitura e normalização dos parâmetros
    prng.js            gerador pseudoaleatório com semente
    erros.js           CasoInvalidoError e InstanciaNaoRegistadaError
test/                testes (node:test)
docs/diagramas/      diagrama de sequência (.mmd e .png) e de componentes (.drawio e .jpg)
```

Os gestores não conhecem HTTP nem URLs: devolvem dados e o controlador responde. O Repositório é só guardar e procurar, e esconde o armazenamento atrás de um conjunto fixo de métodos, para o poder trocar sem mexer nos gestores. Em JavaScript esta interface é só uma convenção.

## Decisões

- Express, em Node.
- O URL do deploy é construído a partir do domínio do pedido (`trust proxy` ligado), por isso não é preciso configurar o domínio.
- O Repositório é em memória nesta fase. As instâncias perdem-se num reinício. Com o Proxy isto passa a ter efeito visível: depois de um reinício (no Heroku, o dyno reinicia pelo menos uma vez por dia), `/casos` responde `404` até ser feito novo deploy. A persistência fica para quando houver tentativas reais.
- Erros: `400` para pedidos mal formados; `404` do Express para rotas inexistentes; `404` em `/casos` para uma instância sem deploy; um erro interno inesperado responde `500` pelo tratamento por omissão do Express.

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

## Padrão de estrutura: Proxy

### O problema

Até aqui, `GET /casos` gerava casos, com a solução incluída, para qualquer `activityID`, mesmo sem deploy. O relatório de arquitetura prevê que só as instâncias registadas pelo Gestor de Instâncias são servidas, mas o código não o garantia.

### Onde é usado

`geradorCasosProxy.js` fica entre o Controlador Web e o Gerador de Casos. Expõe a mesma operação, `gerarCasos(pedido)`: pergunta ao Gestor de Instâncias se a instância existe e, se existir, delega o pedido tal e qual no gerador real. Se não existir, lança `InstanciaNaoRegistadaError` sem chamar o gerador, e o middleware de erros do `app.js` responde `404`.

| Papel GoF | No código |
|---|---|
| Subject | interface `IGeração`: `gerarCasos(pedido)` |
| RealSubject | `geradorCasos.js` (o Director do Builder) |
| Proxy | `geradorCasosProxy.js` |
| Client | Controlador Web (`controller.js`) |

O `controller.js` não foi alterado. Só o `app.js` mudou, para injetar o Proxy no lugar do gerador.

### Porquê Proxy

É o caso do protection proxy da aplicabilidade do GoF: controlar o acesso ao objeto original quando nem todos os clientes devem ter acesso a ele. Shvets (p. 243) descreve-o como um proxy que só passa o pedido ao serviço se o cliente cumprir um critério; aqui o critério é a instância ter feito deploy. A consequência que mais interessa é a que o GoF aponta para este tipo de proxy, permitir tarefas adicionais quando o objeto é acedido, e o Open/Closed que Shvets refere (p. 246): a verificação entrou sem mexer no gerador nem no controlador.

### Porque não Facade, Adapter ou Decorator

Os quatro envolvem um objeto e delegam, por isso a diferença está na interface e na intenção (Shvets, p. 246):

- **Facade** dá uma interface nova e mais simples a um subsistema. Aqui a interface não muda; é isso que permite trocar o gerador pelo Proxy sem que o controlador note.
- **Adapter** dá uma interface diferente a um objeto existente. Não há nenhuma conversão de interface a fazer.
- **Decorator** tem a mesma estrutura, mas acrescenta comportamento a pedido do cliente, que compõe os decoradores. Aqui o objetivo é controlar o acesso, e quem decide a composição é o `app.js`, não o cliente.

### Desvios e limitações

- No livro, o proxy normalmente cria e gere o ciclo de vida do serviço, e receber o serviço pelo construtor é o caso raro (Shvets, p. 245). Aqui o Proxy recebe o gerador e o Gestor de Instâncias por injeção, como o resto do projeto: a composição fica toda no `app.js` e o Proxy testa-se com um gerador falso.
- Os casos continuam a sair com a `solucao`. O Proxy podia retirá-la para o browser, deixando o futuro Avaliador usar o gerador real, mas isso fica para quando houver Provide activity.
- Como os casos são determinísticos (semente `activityID:tentativa`), um caching proxy também se aplicaria. Ficou de fora por não haver, para já, custo de geração que o justifique.

### Ligações

As ligações têm o mesmo identificador no diagrama de componentes, no de sequência e nesta tabela.

| Ligação | Origem → Destino | Interface | Operação | Código |
|---|---|---|---|---|
| L1 | Controlador Web → Proxy (porto pGer) | IGeração | `gerarCasos(pedido)` | `controller.js` → `casos/geradorCasosProxy.js` |
| L2 | Proxy → RealSubject (Director + Builder) | IGeração | `gerarCasos(pedido)` | `casos/geradorCasosProxy.js` → `casos/geradorCasos.js` |
| L3 | Proxy (porto pInst) → Gestor de Instâncias | IInstâncias | `existe(activityID)` | `casos/geradorCasosProxy.js` → `instanceManager.js` |
| L4 | Gestor de Instâncias → Repositório | IRepositório | `findInstance(activityID)`, `saveInstance(instância)` | `instanceManager.js` → `repository.js` |
| L5 | Controlador Web → Gestor de Instâncias | IInstâncias | `deploy(activityID)` | `controller.js` → `instanceManager.js` |

### Diagramas

Em `docs/diagramas/`: `componentes-proxy.drawio` (com `componentes-proxy.jpg`) e `sequencia-proxy.mmd` (com `sequencia-proxy.png`).

## Referências

Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1995). *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley.

Shvets, A. (2021). *Dive Into Design Patterns*. Refactoring.Guru.