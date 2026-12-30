# Busy buttons: before and after

You press a button and nothing happens. Did it work? This demo shows the same four actions on the same slow server twice: as most pages do it, and with one rule applied.

[**Open the live page**](https://busy-buttons-demo.jambocheck.com), [run and edit it on StackBlitz](https://stackblitz.com/github/jambotronwp-cell/angular-busy-buttons-demo) (the first start takes about two minutes), or start it on your machine:

```
npm install
npm start
```

Open http://localhost:4200. There is no backend to start: `src/app/fake-server.ts` answers the requests, slowly.

## The rule

| The action takes | What the user sees |
|---|---|
| under 1 second | nothing extra, a spinner would only blink |
| a few seconds | a spinner, what is being done and a clock, on the button itself |
| longer | a card in the corner; the work goes on if you leave the page |

A second press never sends a second request.

## What to try

1. Press **Apply** three times on each side and compare "Requests sent".
2. Press **Open**: the server refuses, and the button comes back with the reason.
3. Press **Connect** under After, wait for the card, then go to "Another page".

## Where to look

- `src/app/before.ts` and `src/app/after.ts`: the same page without and with the rule
- `src/app/lib/jt-do.ts`: the button directive, about 110 lines, no dependencies besides Angular and RxJS
- `src/app/operations.ts`: turns a `202 Accepted` answer into a card
- `scripts/check-buttons.mjs`: `npm run check` fails if a button that sends a request does not show it

`lru-cache` is pinned in `package.json` only for StackBlitz: Angular CLI does not start there with 11.6.8.

`jt-do.ts` is a shortened version of the directive we use in [Jambotron](https://jambotron.com). MIT license.
