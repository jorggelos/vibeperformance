# Vibe Performance

Front-end da plataforma de inteligência esportiva da Vibe Performance, com foco inicial em futevôlei. A aplicação é um produto web responsivo, em dark mode, para treinadores e atletas.

Nesta entrega não há backend, banco de dados, processamento de vídeo nem integração real com as câmeras da Vibe Play. Os dados são fictícios, consistentes entre as telas e ficam salvos no navegador.

## Stack

- Next.js 16 (App Router) e React 19
- TypeScript em modo strict
- Tailwind CSS 4
- Componentes de interface no padrão shadcn/ui (Radix, CVA e `clsx`/`tailwind-merge`)
- Lucide, Recharts, React Hook Form, Zod, TanStack Table e date-fns

## Como executar

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Outros comandos:

```bash
npm run lint
npm run build
npm run start
```

## Acessos demonstrativos

Senha das duas contas: `vibe123`

| Perfil | E-mail |
| --- | --- |
| Treinador | `carlos.vieira@vibeperformance.app` |
| Atleta | `rafael.mendes@vibeperformance.app` |

O atleta Rafael só vê as próprias partidas que o treinador liberou. Os demais atletas não têm login nesta versão.

## O que está pronto

- Login e recuperação de senha simulados
- Ambiente do treinador: dashboard, atletas, partidas, análise, player tracking, evolução, relatórios e configurações
- Ambiente do atleta: desempenho, partidas, evolução e perfil
- Busca, filtros, ordenação, cadastros, abas, gráficos e estados vazios
- Dados relacionados entre atletas, partidas, estatísticas, eventos e mapas

## Decisões

- Autenticação simulada com o cookie `vp_session`. A troca por uma API real acontece em `src/services/auth.ts` e no provider.
- Os mocks nascem em `src/mocks/seed.ts`. Consultas ficam em `src/services`. O provider persiste alterações em `localStorage` (`vp-data-v1`).
- A logo oficial é o símbolo em `public/brand`. O wordmark original tem o texto “vibe” em preto, então no tema escuro a interface compõe o símbolo com a tipografia da marca. O arquivo completo aparece na impressão dos relatórios.
- A exportação de PDF usa a impressão do navegador (`Salvar como PDF`). A geração de PDF no servidor continua pendente.
- O player de análise é uma linha do tempo pronta para receber `src` de vídeo. Não há inferência de eventos.
- Câmeras, notificações e recuperação de senha são demonstrativas.

## Rotas

Treinador: `/dashboard`, `/athletes`, `/matches`, `/match-analysis`, `/player-tracking`, `/athlete-evolution`, `/reports`, `/settings`.

Atleta: `/athlete`, `/athlete/matches`, `/athlete/evolution`, `/athlete/profile`.
