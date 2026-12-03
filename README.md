# Astronomia Interativa 360°

Plataforma educacional de Astronomia (Next.js, TypeScript, Tailwind, Supabase), vendida por pagamento único.

## Estado atual

| Etapa | Situação |
|---|---|
| 1. Estrutura, identidade, dashboard, navegação, autenticação | Pronta |
| 2. Banco de dados, permissões, controle de acesso | Pronta |
| 3. Sistema Solar, fases da Lua, eclipses, comparador | Pronta |
| 4. Demais simuladores | Pendente |
| 5. Quizzes, trilha, progresso, conquistas, favoritos (telas) | Pendente (tabelas prontas) |
| 6. Painel administrativo e webhook de pagamento | Pendente |
| 7–8. Otimização, revisão científica, publicação | Pendente |

**Não venda ainda:** 4 das 13 ferramentas estão prontas, e quizzes e pagamento automático ainda não existem.

Testado com um Supabase simulado e Postgres em WASM. Falta testar num projeto Supabase real (envio de e-mails incluso).

## Simuladores

- Cálculos e dados em `src/lib/astro/`, com testes em `tests/astro.test.ts`.
- Sistema Solar em Three.js, carregado sob demanda, com versão 2D se não houver WebGL.
- Sem imagens de terceiros: texturas geradas por código; contornos dos continentes do Natural Earth (domínio público), via `world-atlas`.
- Fontes exibidas no rodapé de cada ferramenta. Raios de estrelas foram conferidos nos artigos da Wikipédia (e num artigo no arXiv para Sirius A); vale conferir nas publicações originais na revisão científica da Etapa 7.
- Cada visita é registrada em `user_progress` e aparece no início.

## Instalação

Requer Node.js 20.9 ou mais recente.

```bash
npm ci
cp .env.example .env.local   # preencha
npm run dev                  # http://localhost:3000
npm run verify               # lint, tipos, testes e build
```

## Configurar o Supabase

1. Crie um projeto em supabase.com.
2. No **SQL Editor**, execute, nesta ordem e uma única vez, os arquivos de `supabase/migrations/`:
   `0001_acesso.sql` e `0002_dados_e_permissoes.sql`.
3. Copie a URL do projeto e a chave *publishable* para `.env.local`. **Nunca** use a chave secreta (`service_role`) em variável `NEXT_PUBLIC_`.
4. **Authentication > URL Configuration:** em *Site URL*, informe o endereço do site (`http://localhost:3000` em testes; depois, o domínio final).
5. **Authentication > Providers > Email:** mantenha a confirmação de e-mail **ativada**. O acesso depende de o e-mail ser confirmado pelo dono.
6. **Authentication > Email Templates:** troque o link de cada modelo. Sem isso, o login por link não funciona.

   | Modelo | Link |
   |---|---|
   | Magic Link | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` |
   | Confirm signup | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` |
   | Reset Password | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` |

7. **SMTP próprio (obrigatório antes de vender):** o envio de e-mail embutido do Supabase é só para testes, com limite muito baixo e restrição de destinatários. Configure um provedor em *Authentication > SMTP Settings*.

## Liberar acesso (até o webhook existir)

Entre uma vez na plataforma com o seu e-mail e depois, no SQL Editor:

```sql
-- liberar um cliente (e-mail em minúsculas)
insert into public.entitlements (email, product_id)
select 'cliente@exemplo.com', id from public.products where slug = 'astronomia-360';

-- revogar
update public.entitlements set status = 'revoked', revoked_at = now()
where email = 'cliente@exemplo.com';

-- liberar de novo
update public.entitlements set status = 'active', revoked_at = null
where email = 'cliente@exemplo.com';

-- tornar-se administrador (o painel chega na Etapa 6)
update public.profiles set role = 'admin' where email = 'voce@exemplo.com';
```

## Modelo de segurança

- Rotas privadas são barradas no `proxy.ts`; a compra é conferida no servidor (`requireAccess`) em cada página. Toda página premium nova deve chamar essa função.
- Todas as tabelas têm Row Level Security. O usuário lê apenas os próprios dados.
- Compras, autorizações, notas, conquistas e logs não podem ser gravados pelo navegador.
- O quiz é sorteado e corrigido no banco (`start_quiz`, `answer_quiz_question`).
- O conteúdo bruto dos webhooks não é legível nem por administradores pelo aplicativo.

## Checkout

Ainda não integrado. Para a Etapa 6 será preciso a documentação oficial do webhook da GG Checkout: como a autenticidade é validada, nomes dos eventos (aprovado, reembolso, chargeback), formato do conteúdo e identificador do produto. Chegar à página de obrigado nunca libera acesso.
