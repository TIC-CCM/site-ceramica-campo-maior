# Site — Cerâmica Campo Maior

Site institucional (vitrine/anúncio) com **área administrativa** onde você monta o conteúdo
em **blocos** (título, texto, imagem, galeria, botão, contato, mapa, vídeo), sem mexer em código.

- **Front-end:** React + Vite (hospedado na **Netlify**)
- **Banco + Login + Imagens:** **Supabase** (Postgres, Auth e Storage)
- Site público em `/` · Editor em `/admin`

---

## 1. Pré-requisitos

- [Node.js](https://nodejs.org) 18 ou superior instalado.
- Uma conta na [Supabase](https://supabase.com) (grátis) e outra na [Netlify](https://netlify.com) (grátis).

---

## 2. Criar o projeto no Supabase

1. Entre em https://supabase.com → **New project**. Escolha um nome e uma senha de banco.
2. Quando o projeto terminar de criar, abra **SQL Editor → New query**.
3. Cole TODO o conteúdo do arquivo [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
   - Isso cria as tabelas, as regras de segurança (RLS) e o espaço para imagens.

### Criar seu usuário admin

4. Vá em **Authentication → Users → Add user**. Informe um **e-mail** e uma **senha** — é com esse login que você vai entrar no `/admin`.
5. **IMPORTANTE (segurança):** vá em **Authentication → Sign In / Providers** e **desative** a opção
   *"Allow new users to sign up"*. Assim ninguém cria conta sozinho para editar o site.

### Pegar as chaves de conexão

6. Vá em **Project Settings → API** e copie:
   - **Project URL**
   - **anon public** key (use SOMENTE esta; **nunca** a `service_role`).

---

## 3. Rodar no seu computador (opcional, para testar)

Copie o arquivo de exemplo de variáveis:

```powershell
Copy-Item .env.example .env
```

Abra o `.env` e preencha com os valores do passo 2.6. Depois:

```powershell
npm install
```

```powershell
npm run dev
```

Acesse:
- Site: http://localhost:5173
- Admin: http://localhost:5173/admin

Coloque o logo em `public/logo.png` (veja o arquivo dentro da pasta `public`).

---

## 4. Publicar na Netlify

### Opção A — pelo Git (recomendado)

1. Suba esta pasta para um repositório no GitHub.
2. Na Netlify: **Add new site → Import an existing project** → escolha o repositório.
   - Build command: `npm run build`  · Publish directory: `dist` (já vem no `netlify.toml`).
3. Em **Site settings → Environment variables**, adicione:
   - `VITE_SUPABASE_URL` = sua Project URL
   - `VITE_SUPABASE_ANON_KEY` = sua chave anon public
4. Clique em **Deploy**. Pronto, o site fica no ar.

### Opção B — arrastar e soltar

1. Rode `npm run build` (gera a pasta `dist`).
2. Na Netlify, arraste a pasta `dist` para a área de deploy.
   - Nesse modo as variáveis precisam estar no `.env` **antes** de rodar o build.

---

## 5. Como usar o editor (`/admin`)

1. Acesse `/admin` e entre com o e-mail e senha criados no Supabase.
2. Clique em **"Adicionar bloco"** e escolha o tipo (Título, Texto, Imagem...).
3. Preencha os campos. Para imagens, clique em **Enviar imagem** (vai para o Supabase Storage).
4. Clique em **Salvar bloco**. Use as setas **↑ ↓** para reordenar e o **✕** para excluir.
5. Em **⚙️ Configurações** você muda o nome, o logo, as **cores** da marca e os contatos.
6. Tudo que você salva aparece na hora no site público.

---

## 6. Segurança (como está protegido)

- **Quem pode abusar?** Qualquer visitante da internet. → O banco só permite **leitura pública**; qualquer
  alteração exige estar **logado** (regras RLS no Supabase).
- **Autenticação:** feita pelo Supabase Auth (e-mail/senha). A tela `/admin` até abre para todos, mas
  **sem login não é possível salvar nada** — a proteção real está no banco, não em esconder a tela.
- **Segredos:** o front-end usa só a chave **anon public** (ela é pública por natureza e segura com RLS).
  A chave **service_role NÃO** está em lugar nenhum do código — e não deve estar.
- **Exposição:** desative o cadastro público no Supabase (passo 2.5), senão alguém poderia criar conta e editar.
- **Imagens:** o envio para o Storage também exige login; o público só consegue visualizar.

> Risco a observar: se você ativar "sign up" no Supabase, qualquer pessoa poderia se cadastrar e ganhar
> permissão de edição. Mantenha desativado e crie os usuários manualmente.
