import { describe, expect, it } from "vitest";
import { washerPhase, washerState } from "./washer.js";

describe("washerState", () => {
  it("translates both Samsung vocabularies", () => {
    expect(washerState(true, "running", undefined)).toBe("running");
    expect(washerState(true, "run", undefined)).toBe("running");
    expect(washerState(true, "paused", undefined)).toBe("paused");
    expect(washerState(true, "pause", undefined)).toBe("paused");
    expect(washerState(true, "ready", undefined)).toBe("ready");
    expect(washerState(true, "stop", undefined)).toBe("ready");
  });

  it("says finished once at the end of a cycle, then ready", () => {
    expect(washerState(true, "ready", "running")).toBe("finished");
    expect(washerState(true, "ready", "finished")).toBe("ready");
  });

  it("says finished for a machine that switched itself off between two polls", () => {
    expect(washerState(false, null, "running")).toBe("finished");
    expect(washerState(false, null, "paused")).toBe("finished");
    expect(washerState(false, null, "finished")).toBe("ready");
  });

  it("keeps ready on a machine switched off, as before", () => {
    expect(washerState(false, "running", undefined)).toBe("ready");
  });

  it("publishes nothing for a word it does not know", () => {
    expect(washerState(true, "somethingNew", "running")).toBeNull();
    expect(washerState(true, null, "running")).toBeNull();
  });
});

describe("washerPhase", () => {
  it("names the phases Sowel knows, whatever Samsung's spelling", () => {
    expect(washerPhase("preWash")).toBe("pre_wash");
    expect(washerPhase("prewash")).toBe("pre_wash");
    expect(washerPhase("aIWash")).toBe("wash");
    expect(washerPhase("aIRinse")).toBe("rinse");
    expect(washerPhase("aISpin")).toBe("spin");
    expect(washerPhase("wrinklePrevent")).toBe("anti_crease");
    expect(washerPhase("finish")).toBe("none");
  });

  it("does not take an air wash for a wash, nor invent a name", () => {
    expect(washerPhase("airWash")).toBe("other");
    expect(washerPhase("weightSensing")).toBe("other");
    expect(washerPhase("delayWash")).toBe("other");
  });
});
