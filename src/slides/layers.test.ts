import { describe, expect, it } from "vitest"

describe("layer slides", () => {
  // The excerpts are cut when the module loads: a stale marker throws here.
  it("finds every code excerpt in the real sources", async () => {
    const { layerSlides } = await import("./slides/layers")
    expect(layerSlides).toHaveLength(6)
  })
})
