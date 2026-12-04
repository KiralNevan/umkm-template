import { describe, expect, it } from "vitest";

import { resolveGallerySeasonalValue } from "@/lib/gallery-seasonal";

describe("resolveGallerySeasonalValue", () => {
  it("defaults new items to false when the seasonal module is off", () => {
    expect(
      resolveGallerySeasonalValue({
        seasonalEnabled: false,
        submitted: true,
      }),
    ).toBe(false);
  });

  it("leaves existing seasonal state untouched when the module is off", () => {
    expect(
      resolveGallerySeasonalValue({
        seasonalEnabled: false,
        submitted: false,
        existing: true,
      }),
    ).toBeUndefined();
    expect(
      resolveGallerySeasonalValue({
        seasonalEnabled: false,
        submitted: true,
        existing: false,
      }),
    ).toBeUndefined();
  });

  it("uses the submitted value when the module is on", () => {
    expect(
      resolveGallerySeasonalValue({
        seasonalEnabled: true,
        submitted: true,
        existing: false,
      }),
    ).toBe(true);
    expect(
      resolveGallerySeasonalValue({
        seasonalEnabled: true,
        submitted: false,
        existing: true,
      }),
    ).toBe(false);
  });
});
