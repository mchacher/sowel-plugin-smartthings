import { describe, expect, it, vi } from "vitest";
import { createPlugin } from "./index.js";

interface Discoverer {
  buildDiscoveredDevice(device: unknown): { data: { key: string; type: string; category: string }[] };
}

function discover(deviceTypeName: string, capabilities: string[] = []) {
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn(), child: () => logger };
  const plugin = createPlugin({
    logger,
    eventBus: { emit: vi.fn() },
    settingsManager: { get: () => undefined, set: vi.fn() },
    deviceManager: {},
    pluginDir: "/tmp",
  } as never) as unknown as Discoverer;
  const components = [{ id: "main", capabilities: capabilities.map((id) => ({ id })) }];
  return plugin.buildDiscoveredDevice({ name: "device", deviceTypeName, components });
}

describe("on or off (sowel spec 264)", () => {
  it.each([
    ["a TV", "Samsung OCF TV", []],
    ["a washer", "Samsung OCF Washer", []],
    ["any switch", "Plug", ["switch"]],
  ])("%s publishes it as `on_off_state`, and `power` never as a boolean", (_, type, capabilities) => {
    const { data } = discover(type, capabilities);
    expect(data.find((d) => d.key === "power")).toMatchObject({ type: "boolean", category: "on_off_state" });
    expect(data.filter((d) => d.category === "power" && d.type === "boolean")).toEqual([]);
  });
});
