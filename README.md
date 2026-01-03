# Projeto Formulário

Resumo do projeto e instruções para configuração e execução.

## O que eu fiz até agora
- Corrigi e melhorei o `formulario.html` (estrutura, acessibilidade, validação cliente, medidor de força de senha e validação simulada no servidor).
- Adicionei validação e UX básicos.

## Próximos passos — escolha de framework
Você escolheu **Angular**. Existem duas abordagens possíveis:

Opção A — Projeto Angular completo (recomendado para produção)
- Requer Node.js e npm instalados.
- Eu gerei um scaffold minimal do projeto Angular em `projeto-formulario/` e migrei o formulário para um componente `Formulario`.
- Passos que você irá executar localmente:
  1. Instalar Node.js (https://nodejs.org) se ainda não tiver.
  2. Instalar o Angular CLI (recomendado): `npm install -g @angular/cli`
  3. No diretório do projeto: `cd projeto-formulario`
  4. Instalar dependências: `npm install`
  5. Rodar em desenvolvimento: `ng serve` e abrir `http://localhost:4200`

Observação: se preferir que eu gere um projeto com configurações adicionais (routing, testes completos, CI), posso expandir o scaffold.

Executando testes localmente (passos):
1. Entre na pasta do projeto Angular: `cd projeto-formulario`
2. Instale dependências: `npm install`
3. Execute testes unitários: `npm test`  (usa Karma + Jasmine; requer ChromeHeadless disponível)
4. Execute e2e (Cypress): primeiro rode `npm start` em outro terminal para subir a aplicação em `http://localhost:4200`, então execute `npm run cypress:open` para abrir o dashboard do Cypress ou `npm run cypress:run` para rodar headless.

Se quiser, posso também adicionar uma configuração de CI (GitHub Actions) para rodar os testes automaticamente em pushes ou PRs — diga se quer que eu adicione.

---

## Integração contínua (CI) — build e publish Docker image 🔁

Adicionei um workflow em `.github/workflows/docker-image.yml` que **builda** a imagem usando `Dockerfile.prod` e pode **publicá-la** automaticamente em:

- **GitHub Container Registry (GHCR)** — publicado por padrão quando o repositório tem `GITHUB_TOKEN` (nenhuma configuração extra necessária além de permissões de package).
- **Docker Hub** — se você adicionar os segredos `DOCKERHUB_USERNAME` e `DOCKERHUB_TOKEN` (em Settings → Secrets → Actions).

Como usar:

1. Para publicar no **GHCR** (recomendado): nada mais a fazer — o workflow usa `GITHUB_TOKEN` automaticamente. As imagens serão publicadas como `ghcr.io/<seu-usuario-ou-orga>/projeto-formulario:latest` e com o SHA.

2. Para publicar no **Docker Hub** (opcional): crie as secrets no repo:
   - `DOCKERHUB_USERNAME` = seu usuário Docker Hub
   - `DOCKERHUB_TOKEN` = access token (recomendado) ou senha

3. Forçar execução manual: vá em Actions → selecione "Build and Publish Docker image" → Run workflow.

Se quiser, eu também posso:
- Adicionar tags automáticas (semver via `git tags`) e publicar `:vX.Y.Z` quando um tag for criado. 🏷️
- Criar um workflow separado para **CI de testes** (Karma/Cypress) que rode antes do build de imagem.

Adicionei um workflow de testes em `.github/workflows/ci-tests.yml` que executa:

- **Unitários**: Karma + ChromeHeadless (rodando `npm test`) ✅
- **E2E**: Cypress (starta o `ng serve` e executa os testes) ✅

O workflow é executado em pushes e pull requests para `main` e também pode ser acionado manualmente via Actions → Run workflow.

---

## Tema, zxcvbn local e testes E2E 🧪

Melhorei o formulário com um alternador de tema (claro/escuro) e adicionei suporte a uma versão local do `zxcvbn` para avaliar senhas (arquivo: `vendor/zxcvbn.local.js`).

- Para usar a implementação real do zxcvbn (recomendado para produção), substitua `vendor/zxcvbn.local.js` pelo build oficial minificado (baixe do repositório oficial do zxcvbn e coloque no caminho `vendor/zxcvbn.local.js`).
- Alternativamente, no projeto Angular você pode instalar `zxcvbn` via npm e importá-lo no build.

### Integração do formulário com servidor
O front-end tenta submeter os dados para **POST /submit** em JSON. Se o servidor estiver disponível e retornar 200 JSON, o cliente mostra sucesso; se retornar 400 com erros, as mensagens são exibidas nos campos correspondentes. Se o servidor não estiver disponível, o cliente usa um modo **simulado** de validação para desenvolvimento.

Dica: para testes end-to-end mais realistas, você pode rodar `node projeto-formulario/server-example.js` para um endpoint local em `http://localhost:3000/submit`. Ajuste as regras de CORS / portas conforme necessário.

Testes E2E (Cypress): atualizei `projeto-formulario/cypress/integration/form_spec.js` para cobrir interações: validação, força e sugestões de senha, simulação de erro de servidor (`@taken.com`), submissão com sucesso e alternância de tema.

Para rodar os testes localmente (opção local):

1. Inicie o app: `cd projeto-formulario` → `npm install` → `npm start` (abre em `http://localhost:4200`).
2. Em outro terminal: `npm run cypress:open` ou `npm run cypress:run`.


### Rodar testes dentro de Docker (quando Node local é incompatível) ✅

Se sua versão do Node não é compatível com o workspace Angular local, use Docker para rodar os testes em um ambiente isolado e reproduzível.

- Build da imagem de testes (usa Node 18 + Chromium):

  docker build -f Dockerfile.test -t projeto-formulario:test .

- Rodar tudo (unitários + e2e) em um container (vai expor a app em `http://localhost:4200` e executar Cypress):

  docker run --rm -p 4200:4200 projeto-formulario:test

- Alternativa com docker-compose (build + run):

  docker compose -f docker-compose.test.yml up --build

Observações:
- O container executa `npm test` (Karma) e depois sobe o app (`npm start`) e aguarda para rodar os testes E2E (Cypress).
- Para usar o servidor de exemplo Node (para `/submit`), rode `node projeto-formulario/server-example.js` no host (porta 3000) e ajuste requests caso necessário.

Se quiser, eu posso também:
- Adicionar upload de screenshots e vídeos do Cypress nos artifacts do workflow (responda "artefatos").
- Incluir a implementação oficial do zxcvbn no repo (posso buscar e adicionar se me autorizar).

---

## Proteção de branch (Branch protection) 🔒

Adicionei um **workflow opcional** em `.github/workflows/apply-branch-protection.yml` que aplica regras de proteção no branch `main` quando executado manualmente.

Regras aplicadas (padrão):
- Exigir que os checks **"CI — Unit and E2E tests"** e **"Build and Publish Docker image"** passem ✅
- Exigir **1 aprovação** em PRs antes do merge ✅
- Exigir que o branch esteja **atualizado** antes do merge (strict)
- Proibir **force-pushes** e **deleções** do branch ✅
- Exigir **histórico linear** (sem merges não-fast-forward)

Como usar (opções):

1. Manual (recomendado se preferir UI): vá em **Settings → Branches → Add rule**, selecione o branch `main` e marque as opções acima; em *Required status checks* adicione os nomes dos workflows:
   - `CI — Unit and E2E tests`
   - `Build and Publish Docker image`

2. Automatizado (workflow):
   - Crie um PAT com escopo **repo** (admin) e salve como secret **GH_ADMIN_PAT** (Settings → Secrets → Actions).
   - Vá em **Actions → Apply Branch Protection → Run workflow** e execute.
   - O workflow aplicará as regras e mostrará o resultado nos logs.

Observação: se preferir que eu aplique as regras agora, responda **"aplicar"** e eu explico os passos para criar o token GH_ADMIN_PAT (por motivos de segurança devo pedir que você mesmo adicione o secret) ou posso te orientar passo-a-passo para executar o workflow.


Opção B — Integração leve via CDN (não exige build)
- Uso de pacotes Angular via CDN é limitado (recomendado apenas para protótipos). Não fornece TypeScript, CLI ou produção otimizada.
- Útil se você quer apenas melhor aparência e usar alguns recursos sem instalar dependências.

## O que eu posso criar agora
- `README.md` (feito)
- `styles.css` (mover o CSS do `formulario.html`) ✅
- `main.js` (mover o JS do `formulario.html`) ✅
- Scaffold de projeto Angular (arquivos `package.json`, `angular.json`, `src/` etc.) — **necessário sua confirmação** para escolher Opção A ou B
- Arquivo de testes (test harness) e melhorias de segurança ✅

---

## Segurança 🔐
Adicionei recomendações e um exemplo de servidor em `projeto-formulario/server-example.js`. Resumo prático:

- Content Security Policy (CSP): adicionei uma meta tag em `formulario.html` e em `projeto-formulario/src/index.html` com diretivas iniciais (ajuste conforme seu ambiente de produção). A CSP ajuda a mitigar XSS e limitar fontes externas.

- Cabeçalhos HTTP seguros: utilize `helmet` no servidor (ex.: `app.use(helmet())`) para definir cabeçalhos recomendados (X-Frame-Options, X-Content-Type-Options, etc.).

- Validação e sanitização no servidor: valide e sanitize todas as entradas no servidor (não confie apenas na validação cliente). Exemplo em `server-example.js` usa `express-validator` para checar e escapar campos.

- Senhas: nunca armazene senhas em texto simples — use um algoritmo de hashing como `bcrypt` (exemplo incluido no `server-example.js`).

- CSRF e sessões: para formulários que alteram estado, configure proteção CSRF (ex.: `csurf`) e armazene sessões de forma segura (cookies com SameSite/HttpOnly/secure).

- TLS/HTTPS: sempre sirva a aplicação via HTTPS em produção.

- Rate limiting e logging: configure limites de taxa (ex.: `express-rate-limit`) e monitore tentativas suspeitas.

- Boas práticas adicionais: proteja contra injeção (use consultas parametrizadas/ORMs), valide tamanho máximo de entradas, escape conteúdos ao renderizar e não exponha mensagens de erro detalhadas ao cliente.

Se quiser, posso:
1. Adicionar `server-example.js` ao `README.md` com passos para executar (instalar dependências: `npm install` a partir do diretório `projeto-formulario`, já incluí as dependências no `package.json`).
2. Integrar `helmet` diretamente em um servidor de exemplo com scripts de start no `package.json` do `projeto-formulario` (já adicionei o script `npm run start:server`).
3. Gerar instruções para ativar CSP mais restritiva (sem `'unsafe-inline'`) e migrar recursos externos para self-host (já removi `'unsafe-inline'` e adicionei sugestões para self-host em `vendor/README.txt`).

Diga se quer que eu adicione a cópia local do `zxcvbn.min.js` (posso baixar e incluir o arquivo no repositório) ou se prefere baixá-lo manualmente.

## Pergunta
Quer que eu:
1. Configure um **projeto Angular completo** com Angular CLI (recomendado) — eu vou criar os arquivos e te passar instruções para rodar `npm install` e `ng serve`? (melhor para desenvolvimento contínuo)
2. Ou faça uma **integração leve via CDN** para melhorar visual/UX sem precisar de npm? (mais rápido, menos robusto)

Responda `1` (Angular CLI) ou `2` (CDN leve) e eu prossigo com a opção escolhida.

---

Se preferir que eu já inicie a extração dos arquivos `styles.css` e `main.js` primeiro, diga `extrair` e eu faço isso antes do scaffold do Angular.

### Executando testes com Docker (opção recomendada se o Node local for incompatível)
Se sua máquina tem versão incompatível do Node (ou você quer um ambiente isolado), você pode construir a imagem Docker e executar os testes dentro do contêiner:

- Construir a imagem (executar em `projeto-formulario`):

  docker build -t projeto-formulario-tests -f Dockerfile .

- Rodar os testes (a imagem executa `npm test` por padrão):

  docker run --rm projeto-formulario-tests

Isso executa os testes unitários (Karma + ChromeHeadless) no contêiner usando Chromium instalado. Se preferir, posso adicionar um workflow do GitHub Actions que usa a mesma imagem para rodar testes em CI automaticamente.

---

## Executando em produção com Docker Compose ✅

Criei um arquivo `docker-compose.prod.yml` que utiliza o `Dockerfile.prod` (multi-stage) para **buildar** e **servir** a aplicação com Nginx.

No diretório `projeto-formulario`, use os comandos abaixo:

- Subir em background (build + run):

  `docker compose -f docker-compose.prod.yml up --build -d`

- Parar e remover os containers:

  `docker compose -f docker-compose.prod.yml down`

Observações:
- A app ficará disponível em `http://localhost` (porta 80). Se quiser usar outra porta, mude o mapeamento `- "8080:80"` no `docker-compose.prod.yml`.
- Para publicar a imagem em um registry: marque a imagem e faça push:
  - `docker tag projeto-formulario:prod <REGISTRY>/<USER>/projeto-formulario:latest`
  - `docker push <REGISTRY>/<USER>/projeto-formulario:latest`

Se quiser, eu também posso:
1. Gerar um `docker-compose.yml` com proxies/lets-encrypt para deploy. 🔐
2. Adicionar um workflow do GitHub Actions para buildar e publicar a imagem automaticamente. 🔁

