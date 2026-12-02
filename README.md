# Popover max-height shrinks with page scroll (non-viewport portal container)

Run it in the browser: https://stackblitz.com/fork/github/escobar5/react-aria-popover-maxheight-repro

Reported upstream: https://github.com/adobe/react-spectrum/issues/11072

Minimal reproduction for react-aria 3.52.1 / react-aria-components 1.21.1 (same code in 3.53.1 and `main`).

```sh
pnpm install   # or npm install
pnpm dev
```

1. Open the first picker, at the top of the page: the readout says `OK`.
2. Scroll down until the second picker is near the top of the window, then open it: the readout says `BUG`, and `max-height` is smaller than expected by roughly `scrollY`. The calendar spills out of the popover's box.

The trigger is `UNSAFE_PortalProvider` pointing at an absolutely positioned 0×0 container at the document origin (`main.jsx`). With overlays portalled into `<body>` (the default), the bug does not occur.
