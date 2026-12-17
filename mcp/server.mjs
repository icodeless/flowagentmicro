#!/usr/bin/env node
import readline from "node:readline";

const BASE_URL = (process.env.FLOWAGENT_MICRO_URL || "http://localhost:5000").replace(/\/+$/, "");
const API_KEY = process.env.FLOWAGENT_MICRO_API_KEY || "";
const PROTOCOL_VERSION = "2024-11-05";

async function apiRequest(method, path, body) {
  const headers = { Accept: "application/json" };
  if (API_KEY) headers["X-API-Key"] = API_KEY;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error(`Cannot reach FlowAgent Micro at ${BASE_URL}: ${err.message}`);
  }

  const text = await res.text();
  let data = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // Keep raw text when response is not JSON.
  }

  if (!res.ok) {
    const detail = typeof data === "string" ? data : JSON.stringify(data);
    throw new Error(`HTTP ${res.status} ${res.statusText}: ${detail}`);
  }
  return data;
}

const TOOLS = [
  {
    name: "flowagent_micro_health",
    description: "Check FlowAgent Micro liveness, runtime status, and effective Micro reader entitlements.",
    inputSchema: { type: "object", properties: {} },
    handler: async () => {
      const [live, runtime, entitlements] = await Promise.all([
        apiRequest("GET", "/api/health/live"),
        apiRequest("GET", "/api/runtime/status"),
        apiRequest("GET", "/api/entitlements/effective"),
      ]);
      return { live, runtime, entitlements };
    },
  },
  {
    name: "flowagent_micro_list_devices",
    description: "List configured physical and virtual RFID readers in FlowAgent Micro.",
    inputSchema: { type: "object", properties: {} },
    handler: () => apiRequest("GET", "/api/devices"),
  },
  {
    name: "flowagent_micro_get_device_status",
    description: "Get connection state, tag rates, drops, and optional presence snapshot for a reader.",
    inputSchema: {
      type: "object",
      properties: {
        deviceKey: { type: "string", description: "Device key or reader ID." },
        includePresence: { type: "boolean", description: "Include current presence snapshot." },
      },
      required: ["deviceKey"],
    },
    handler: ({ deviceKey, includePresence }) => {
      const q = includePresence ? "?include_presence=true" : "";
      return apiRequest("GET", `/api/devices/${encodeURIComponent(deviceKey)}/status${q}`);
    },
  },
  {
    name: "flowagent_micro_probe_readers",
    description: "Probe USB and optional TCP RFID reader candidates without persisting changes.",
    inputSchema: {
      type: "object",
      properties: {
        tcpHost: { type: "string", description: "Optional TCP reader host/IP to probe." },
        tcpPort: { type: "integer", description: "Optional TCP reader port." },
      },
    },
    handler: ({ tcpHost, tcpPort }) =>
      apiRequest("POST", "/api/setup/readers/probe", {
        ...(tcpHost ? { tcpHost } : {}),
        ...(tcpPort !== undefined ? { tcpPort } : {}),
      }),
  },
  {
    name: "flowagent_micro_use_reader",
    description: "Revalidate and activate a probed RFID reader candidate in FlowAgent Micro.",
    inputSchema: {
      type: "object",
      properties: {
        candidateId: { type: "string" },
        connectionType: { type: "string", description: "e.g. USB or TCP." },
        connectionAddress: { type: "string" },
        model: { type: "string" },
        powerDbm: { type: "integer" },
        antennas: { type: "array", items: { type: "integer" } },
      },
      required: ["candidateId", "connectionType", "connectionAddress"],
    },
    handler: (args) => apiRequest("POST", "/api/setup/readers/use", args),
  },
  {
    name: "flowagent_micro_start_inventory",
    description: "Start RFID tag inventory on a physical or virtual reader.",
    inputSchema: {
      type: "object",
      properties: { deviceKey: { type: "string" } },
      required: ["deviceKey"],
    },
    handler: ({ deviceKey }) =>
      apiRequest("POST", `/api/devices/${encodeURIComponent(deviceKey)}/inventory/start`),
  },
  {
    name: "flowagent_micro_stop_inventory",
    description: "Stop RFID tag inventory on a physical or virtual reader.",
    inputSchema: {
      type: "object",
      properties: { deviceKey: { type: "string" } },
      required: ["deviceKey"],
    },
    handler: ({ deviceKey }) =>
      apiRequest("POST", `/api/devices/${encodeURIComponent(deviceKey)}/inventory/stop`),
  },
  {
    name: "flowagent_micro_get_tags",
    description: "Fetch recent RFID tag reads stored by FlowAgent Micro for a reader.",
    inputSchema: {
      type: "object",
      properties: {
        deviceKey: { type: "string" },
        limit: { type: "integer", default: 100 },
        offset: { type: "integer", default: 0 },
      },
      required: ["deviceKey"],
    },
    handler: ({ deviceKey, limit = 100, offset = 0 }) =>
      apiRequest(
        "GET",
        `/api/devices/${encodeURIComponent(deviceKey)}/tags?limit=${encodeURIComponent(limit)}&offset=${encodeURIComponent(offset)}`
      ),
  },
  {
    name: "flowagent_micro_get_virtual_reader",
    description: "Get the current virtual RFID reader configuration and state.",
    inputSchema: {
      type: "object",
      properties: { deviceKey: { type: "string" } },
      required: ["deviceKey"],
    },
    handler: ({ deviceKey }) =>
      apiRequest("GET", `/api/devices/${encodeURIComponent(deviceKey)}/virtual`),
  },
  {
    name: "flowagent_micro_configure_virtual_reader",
    description: "Apply virtual reader configuration (stop inventory first if CONFIG_LOCKED).",
    inputSchema: {
      type: "object",
      properties: {
        deviceKey: { type: "string" },
        config: { type: "object", description: "VirtualReaderConfig payload." },
      },
      required: ["deviceKey", "config"],
    },
    handler: ({ deviceKey, config }) =>
      apiRequest("PUT", `/api/devices/${encodeURIComponent(deviceKey)}/virtual`, config),
  },
  {
    name: "flowagent_micro_list_virtual_scenarios",
    description: "List available virtual reader simulation scenarios.",
    inputSchema: { type: "object", properties: {} },
    handler: () => apiRequest("GET", "/api/devices/virtual/scenarios"),
  },
  {
    name: "flowagent_micro_run_virtual_scenario",
    description: "Switch the virtual reader to a predefined scenario and optionally auto-start it.",
    inputSchema: {
      type: "object",
      properties: {
        deviceKey: { type: "string" },
        scenarioName: { type: "string" },
        seed: { type: "integer" },
        speedFactor: { type: "number" },
        autoStart: { type: "boolean", default: false },
      },
      required: ["deviceKey", "scenarioName"],
    },
    handler: ({ deviceKey, ...body }) =>
      apiRequest("POST", `/api/devices/${encodeURIComponent(deviceKey)}/virtual/scenario`, body),
  },
  {
    name: "flowagent_micro_encode_barcode",
    description: "Encode an RFID tag from barcode input on the specified reader.",
    inputSchema: {
      type: "object",
      properties: {
        deviceKey: { type: "string" },
        request: { type: "object", description: "BarcodeEncodeRequest payload." },
      },
      required: ["deviceKey", "request"],
    },
    handler: ({ deviceKey, request }) =>
      apiRequest("POST", `/api/devices/${encodeURIComponent(deviceKey)}/tags/encode-barcode`, request),
  },
  {
    name: "flowagent_micro_led_locate",
    description: "Start an LED locate session for one or more target tags.",
    inputSchema: {
      type: "object",
      properties: {
        deviceId: { type: "string" },
        targets: {
          type: "array",
          items: {
            type: "object",
            properties: { epc: { type: "string" }, tid: { type: "string" } },
          },
        },
        intervalMs: { type: "integer" },
        timeoutMs: { type: "integer" },
        rounds: { type: "integer" },
        resumeInventory: { type: "boolean" },
      },
      required: ["deviceId", "targets"],
    },
    handler: ({ deviceId, ...body }) =>
      apiRequest("POST", `/api/devices/${encodeURIComponent(deviceId)}/tags/led-locate`, body),
  },
  {
    name: "flowagent_micro_led_locate_cancel",
    description: "Cancel an active LED locate session on a reader.",
    inputSchema: {
      type: "object",
      properties: { deviceId: { type: "string" } },
      required: ["deviceId"],
    },
    handler: ({ deviceId }) =>
      apiRequest("POST", `/api/devices/${encodeURIComponent(deviceId)}/tags/led-locate/cancel`),
  },
];

const TOOL_MAP = new Map(TOOLS.map((t) => [t.name, t]));

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

async function handleMessage(msg) {
  if (!msg || msg.jsonrpc !== "2.0" || !msg.method) return;
  const { id, method, params } = msg;

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: "flowagent-micro", version: "1.0.0" },
        },
      });
      return;
    }

    if (method === "notifications/initialized" || id === undefined) return;

    if (method === "tools/list") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
        },
      });
      return;
    }

    if (method === "tools/call") {
      const tool = TOOL_MAP.get(params?.name);
      if (!tool) {
        send({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${params?.name}` },
        });
        return;
      }
      try {
        const result = await tool.handler(params?.arguments || {});
        send({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
          },
        });
      } catch (err) {
        send({
          jsonrpc: "2.0",
          id,
          result: {
            isError: true,
            content: [{ type: "text", text: err.message }],
          },
        });
      }
      return;
    }

    send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (err) {
    if (id !== undefined) {
      send({ jsonrpc: "2.0", id, error: { code: -32603, message: err.message } });
    }
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    void handleMessage(JSON.parse(trimmed));
  } catch {
    // Ignore malformed JSON lines on stdin.
  }
});
