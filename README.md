# AIQuotationGenerator-BoltFrontend

The employee's web app for the AI quotation assistant: React, TypeScript and Vite. The employee is
the roofer in the field: choose the Robaws project, talk about the roof or add photos and files,
check the proposed quotation, ask the assistant for changes, and put it in Robaws.

This repository holds the frontend on its own so it can be worked on in Bolt. It was split from the
`frontend/` folder of [AIQuotationGenerator](https://github.com/AlexPatras/AIQuotationGenerator),
which holds the backend, the roadmap (Phase 8) and decision record 0019 that explains this design.

## Screens

| Screen (on screen) | File | What the employee does |
| --- | --- | --- |
| New quotation | `src/screens/SiteSurveyScreen.tsx` | Searches the Robaws project, records or adds files, makes the quotation |
| Making the quotation | `src/screens/MakingScreen.tsx` | Waits about a minute |
| The proposal | `src/screens/PreviewScreen.tsx`, `src/components/AssistantPanel.tsx` | Checks the posts (changed lines highlighted), asks the assistant for changes, puts it in Robaws |
| Sent to the office | `src/screens/DoneScreen.tsx` | Opens Robaws or starts the next job |

## Where the data comes from

The screens only show and send data. They call `api` (`src/api/index.ts`), whose contract is in
`src/api/types.ts`. Choosing posts, quantities and the assistant's answers belong to the backend.

The backend does not have these endpoints yet (roadmap Phase 9), so `api` is the **demo backend** in
`src/demo/`: made-up projects, a small part of the Robaws post catalogue (post numbers, names and
units; no prices) and a simple stand-in for the assistant that understands a fixed set of requests.
It is for showing the app only. To connect the real backend, write an implementation of
`QuotationApi` that calls it, use it in `src/api/index.ts`, and delete `src/demo/`.

Requests the demo assistant understands: an insulation thickness ("the insulation is 20 mm"), the
roof area ("the roof is 120 m²") or edge length, adding edge protection, a skylight, a pipe
penetration, ventilation, an outlet or any post number in its catalogue, removing a line, anthracite
or light grey edge strips, yes or no to its questions, and "undo". The microphone in the chat records,
and the demo "hears" four sample sentences in turn.

## Run it

```sh
npm install
npm run dev        # http://localhost:5173
```

The demo backend needs no backend running. When the real API is connected, start the backend from
the AIQuotationGenerator repository too (`cd backend && npm run db:up && npm run start:dev`). In
development, Vite forwards `/api/...` to the backend on port 3000 with `/api` removed (see
`vite.config.ts`).

## Checks

```sh
npm run build      # type-check and production build
npm run lint       # oxlint
```
