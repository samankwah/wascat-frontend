import { describe, expect, it } from "vitest";

import { auditActionLabel, auditEntityLabel, auditFieldLabel, auditHeadline } from "@/lib/admin/audit-labels";

describe("audit labels", () => {
  it("says what happened, and falls back to the machine name", () => {
    expect(auditActionLabel("collection.update")).toBe("Edited a collection");
    expect(auditActionLabel("something.new")).toBe("something.new");
  });

  it("spells field names out", () => {
    expect(auditFieldLabel("location_name")).toBe("location name");
    expect(auditFieldLabel("isActive")).toBe("is active");
  });

  it("keeps archive identifiers and drops database ones", () => {
    expect(auditEntityLabel("seq-001")).toBe("seq-001");
    expect(auditEntityLabel("WAS-V01-F5")).toBe("WAS-V01-F5");
    expect(auditEntityLabel("60c9f67c-8d39-4166-89b0-9fc36a9709c4")).toBeNull();
  });

  it("leads a record's history with the fields, then the summary, then the action", () => {
    const entry = { action: "release.published", changed: [], summary: null };
    expect(auditHeadline({ ...entry, changed: ["location_name"] })).toBe("Changed location name");
    expect(auditHeadline({ ...entry, summary: "v1.0" })).toBe("v1.0");
    expect(auditHeadline(entry)).toBe("Published a release");
  });
});
