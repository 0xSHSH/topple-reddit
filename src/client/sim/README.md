# client/sim (reserved)

The authoritative, deterministic simulation lives in `src/shared/sim.ts` so it
can be shared with the server. This folder is reserved for client-only sim
helpers (e.g. interpolation/smoothing for prettier rendering between settle
steps) if you add them later. Keeping render-smoothing here keeps the shared
sim pure and identical across client/server.
