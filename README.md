# Privue website

React 19, Vite, Motion, Inter. Business health reports for companies that sell through distributors and buy from vendors.

    npm install
    npm run dev            # local preview
    npm run build          # production site in dist/
    npm run build:single   # everything in one HTML file

Vercel: framework preset Vite, build command `npm run build`, output folder `dist`.

## Where things are

- `src/App.jsx`: page order. Set `BOOKING_URL` to a Calendly or Cal.com link.
- `src/data.js`: sample businesses and score weights (made up; replace before launch).
- `src/components/Scene.jsx`: the pinned scroll effect. `TRAVEL` sets how much scrolling settles the window.
- `src/components/Satellites.jsx`: the three small windows around it.
- `src/components/Dashboard.jsx`, `Report.jsx`: the interactive dashboard.
- `src/components/Clients.jsx`: client logos that roll upward (`src/assets/clients/`).
- `src/components/Bento.jsx`: the self-playing boxes.
- `src/components/Scale.jsx`: the isometric scale, drawn with the Isomatric kit.
- `src/lib/transitions/`: UI generation effect from transitions.dev (see its LICENSE.txt).
- `src/components/Certifications.jsx`: finished but not on the page yet, waiting for its new place. Its logos in `src/assets/` were cropped from a screenshot; replace with the originals.

## Not finished

The booking form does not send anything yet. There is no backend: the "AI" steps are a scripted demo on sample data.
