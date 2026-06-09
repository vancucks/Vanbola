# Bolao 2026

Site mobile-first para amigos criarem conta, fazerem palpites da Copa 2026 e acompanharem um ranking geral.

## Tecnologias

- Frontend: React + Vite
- Backend: Node.js + Express
- Banco: SQLite

## Como rodar

```bash
npm install
npm run install:all
npm run dev
```

URLs padrao:

- Frontend: http://localhost:5173
- Backend: http://localhost:3333

O primeiro usuario cadastrado vira admin automaticamente. Os demais entram como participantes.

## Regras de pontuacao inicial

- Placar exato: 5 pontos
- Vencedor ou empate correto: 3 pontos
- Campeao correto: 10 pontos
- Artilheiro correto: 10 pontos

Os palpites de uma partida ficam bloqueados se o admin bloquear manualmente ou quando o horario de inicio da partida passar.
