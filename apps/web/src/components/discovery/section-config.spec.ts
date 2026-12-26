import { describe, expect, it } from "vitest";
import { validateSectionConfig } from "./section-config";
import { sectionRegistry } from "./section-registry";

describe("validateSectionConfig", () => {
  it("accepts a known enabled section and preserves optional copy", () => {
    expect(
      validateSectionConfig({
        id: "home-featured",
        type: "featured-hero",
        enabled: true,
        order: 2,
        title: "ویژه",
        layout: "hero",
      }),
    ).toEqual({
      id: "home-featured",
      type: "featured-hero",
      enabled: true,
      order: 2,
      title: "ویژه",
      layout: "hero",
    });
  });

  it("rejects unknown section types and malformed configuration", () => {
    expect(
      validateSectionConfig({
        id: "unknown",
        type: "arbitrary-code",
        enabled: true,
        order: 1,
      }),
    ).toBeNull();
    expect(
      validateSectionConfig({
        id: "",
        type: "podcast-grid",
        enabled: true,
        order: 1,
      }),
    ).toBeNull();
  });

  it("rejects invalid layouts and non-finite ordering", () => {
    expect(
      validateSectionConfig({
        id: "grid",
        type: "podcast-grid",
        enabled: true,
        order: 1,
        layout: "dangerous",
      }),
    ).toBeNull();
    expect(
      validateSectionConfig({
        id: "grid",
        type: "podcast-grid",
        enabled: true,
        order: Number.POSITIVE_INFINITY,
      }),
    ).toBeNull();
  });

  it("registers every supported section type exactly once", () => {
    expect(Object.keys(sectionRegistry)).toHaveLength(15);
    expect(sectionRegistry["quick-access"]).toBeDefined();
    expect(sectionRegistry["similar-content"]).toBeDefined();
  });
});
