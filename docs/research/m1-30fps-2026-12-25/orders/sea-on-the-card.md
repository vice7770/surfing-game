# Order: one step of the sea on the graphics card, cheaper with the same numbers

From the M1 coordinator, 26 December 2026. Read `../RIDING-VIEW.md` first. Effort: high (open causes, exact numbers). Branch `claude/sea-on-card` from `claude/m1-next`, a worktree of its own.

**Why.** At 30 pictures a second the card works out two steps of the sea for each picture, about 4 ms each on this M1: 8 of 33 ms, in every view. The riding view needs 30 to 49 ms in all.

**What a step is.** `GpuBoussinesq.ts`: 17 kernels (`STEP_KERNELS` in `boussinesqWgsl.ts`), nearly all over every cell (the Canyon: 400 x 510), one compute pass, then nine fields are copied back.

**What to find out, in this order. Each by itself; keep what pays.**
1. **A table first:** what each kernel costs here (the same kernel many times in one pass, by the clock), the copies back, and what the page's side costs (pack, encode, map, unpack; `lastStep` diagnostics).
2. **Cells that do nothing.** How many rows are dry land the whole ride? Which kernels work only where water breaks or shears (`breaking`, `shear`, `viscous`), and how many cells is that? A dispatch over the rows that matter, or over a list of blocks, has to leave every number as it is.
3. **Fewer kernels.** Each dispatch waits for the one before it. Which neighbours in the list read only their own cell, or cells that are final already, and can be one kernel?
4. **What comes back.** Are all nine fields read by the page's side in every step?

**What must hold.** The same bits: a sea of 20 s, Medium and Big, on the Canyon, with a surfer's pushes, every field that is read back, against today's. The other computer's sea uses the same file, so what pays here pays there. Where a change of the order of sums would alter the last bit, say so and leave it.

**Evidence, machine, commits:** as in `wall-pixels.md`. No browser before the coordinator's word; the kernels can be tried in node first (`wgslTestSupport.ts`).
