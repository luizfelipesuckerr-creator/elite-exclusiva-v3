# Elite Exclusiva

Loja online com vitrine pública e painel para as lojistas.

**Tecnologias:** Next.js 16, TypeScript, Tailwind CSS 4, Supabase (banco, login e fotos) e GlassKit (efeito de vidro).

## Publicar o site

### 1. Supabase
1. Crie um projeto em [supabase.com](https://supabase.com), região São Paulo.
2. Em **SQL Editor**, cole e execute `supabase/migrations/20261230000000_inicial.sql`.
3. Em **Authentication**:
   - desligue a criação de contas por visitantes ("Allow new users to sign up");
   - defina a senha mínima com 10 caracteres;
   - em **URL Configuration**, coloque o endereço do site em *Site URL* e `https://SEU-SITE/admin/redefinir-senha` em *Redirect URLs*;
   - em **Email Templates > Reset password**, cole `supabase/templates/recovery.html`. Sem isso, o link só funciona no mesmo navegador em que foi pedido;
   - em **SMTP**, configure um serviço de e-mail próprio. O envio padrão do Supabase é só para testes.

### 2. Vercel
1. Importe o repositório.
2. Cadastre as quatro variáveis de `.env.example`. `NEXT_PUBLIC_SITE_URL` precisa começar com `https://`: isso liga os cookies seguros e o HSTS.
3. Publique.

Em outra hospedagem, o servidor da frente precisa definir `x-real-ip`; o limite de tentativas de login depende dele.

### 3. Primeira lojista
Com as variáveis de produção em `.env.local`:

```bash
npm run admin:create -- email@exemplo.com "Nome" owner
```

O comando mostra um link para a pessoa criar a própria senha. Papéis:

| Papel | Pode |
|---|---|
| `owner` | tudo |
| `editor` | promoções e peças |

### 4. Pelo painel (`/admin`)
- **Dados da loja:** cadastre o WhatsApp. Sem ele, os botões de compra abrem o Instagram.
- **Fotos do site:** troque as fotos provisórias por fotos da loja.
- **Peças** e **Promoções:** cadastre o catálogo.

## Desenvolver

```bash
npm install
npx supabase start        # precisa de Docker
cp .env.example .env.local
npm run dev
```

| Comando | Faz |
|---|---|
| `npm test` | testes de preço, datas e contato |
| `npm run test:security` | ataca as permissões do banco local |
| `npm run typecheck` / `npm run lint` | verificação do código |
| `npm run glass` | regenera o subconjunto da GlassKit |

## Como funciona

- **Promoções no prazo:** o banco só entrega ao público o que está vigente (RLS). A vitrine tem cache de até 1 minuto e é atualizada na hora quando alguém salva no painel.
- **Preço da peça:** a view `catalog` aplica a melhor promoção vigente ligada à peça. Quando ela vence, o preço volta sozinho.
- **Fotos:** o navegador reduz, o servidor confere o conteúdo e regrava em WebP em 4 tamanhos, sem metadados. Fotos trocadas ou excluídas saem do armazenamento.
- **Login:** só no servidor, com cookie `httpOnly`. As senhas ficam no Supabase Auth, com hash. Cada página e ação confere a permissão, e o banco confere de novo.
- **Campanhas:** a seção sazonal aparece e some conforme as datas.

| Pasta | Conteúdo |
|---|---|
| `src/app/(loja)` | páginas públicas |
| `src/app/admin` | painel |
| `src/lib/actions` | tudo o que grava dados |
| `src/lib/data.ts` | leitura pública e cache |
| `src/styles/glass-theme.css` | cores e ajustes do vidro |
| `supabase` | banco, permissões e modelo de e-mail |

## Créditos
- GlassKit, licença MIT: `licenses/GlassKit-LICENSE.txt`.
- Fotos em `public/editorial`: Unsplash, provisórias.
