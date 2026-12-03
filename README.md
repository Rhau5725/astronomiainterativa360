# Astronomia Interativa 360°

Plataforma educacional de Astronomia (Next.js, TypeScript, Tailwind, Three.js).

Site: https://astronomiainterativa360.vercel.app

## Acesso

**Aberto, sem login:** quem tiver o link usa tudo. Não há bloqueio por compra nem por reembolso.
O progresso fica no navegador do visitante. A versão com login e Supabase está no histórico do Git (commit `4ce30db`).

## Estado atual

Prontos: Sistema Solar, fases da Lua, eclipses e comparador de tamanhos.
Texturas: Solar System Scope (CC BY 4.0). O crédito é obrigatório; ver `public/textures/CREDITOS.md`.
Pendentes: outros 9 simuladores, quizzes, trilha, conquistas, favoritos e revisão científica final.

## Rodar

```bash
npm ci
npm run dev
npm run verify   # lint, tipos, testes e build
```

Cada envio para a branch `main` publica na Vercel.

## Dados de terceiros
- Estrelas e linhas das constelações: d3-celestial (BSD-3-Clause), ver `src/lib/astro/SKY-DATA-LICENSE.txt`.
- Imagens de galáxias: ver `public/galaxias/CREDITOS.md`.
