---
name: flowagent-micro
description: Build, launch, and interact with FlowAgent Micro (1 physical RFID reader + 1 virtual reader) via its local HTTP API. Use when working with FlowAgent Micro, RFID reader setup, virtual reader simulation, inventory, tag reads, barcode encoding, or LED locate.
---

# FlowAgent Micro

FlowAgent Micro is the free, local-only RFID edge agent supporting **1 physical reader** and **1 virtual reader** with no FlowSphere/cloud integration.

## Build Parameters (`build.py`)

In `src/basemicro_src/build.py`:
- `--feature-family micro` (default): Builds `FlowAgentMicro` (`FlowAgentMicro.exe` on Windows) into `bin/micro/<Configuration>/net10.0/<rid>/publish/`.
- `--feature-family licensed`: Builds licensed `FlowAgent` into `bin/licensed/<Configuration>/net10.0/<rid>/publish/`.
- `--target windows` or `--target linux` (with optional `--arch x64|arm64`).

## Local HTTP API (`http://localhost:5000`) & MCP Tools

Prefer the bundled `flowagent-micro` MCP tools (`flowagent_micro_health`, `flowagent_micro_list_devices`, `flowagent_micro_probe_readers`, `flowagent_micro_use_reader`, `flowagent_micro_start_inventory`, `flowagent_micro_stop_inventory`, `flowagent_micro_get_tags`, `flowagent_micro_get_virtual_reader`, `flowagent_micro_configure_virtual_reader`, `flowagent_micro_list_virtual_scenarios`, `flowagent_micro_run_virtual_scenario`, `flowagent_micro_encode_barcode`, `flowagent_micro_led_locate`, `flowagent_micro_led_locate_cancel`) when available.

Loopback requests do not require `X-API-Key` when `ApiKey` in `appsettings.json` is the default `FAMICRO-CHANGE-ME`; otherwise pass header `X-API-Key: <key>` (or set `FLOWAGENT_MICRO_API_KEY`).

- **Health & Entitlements:**
  - `GET /api/health/live` — liveness check
  - `GET /api/runtime/status` — runtime status
  - `GET /api/entitlements/effective` — active Micro reader capacity (`1` physical, `1` virtual)
- **Reader Setup & Devices:**
  - `GET /api/devices` — list configured readers
  - `POST /api/setup/readers/probe` — probe local/TCP reader candidates
  - `POST /api/setup/readers/use` — activate a physical or virtual reader
  - `GET /api/devices/{deviceKey}/status` — reader status and tag rates
- **Virtual Reader:**
  - `GET /api/devices/{deviceKey}/virtual` — inspect virtual reader state
  - `PUT /api/devices/{deviceKey}/virtual` — configure virtual reader simulation (stop inventory first if `CONFIG_LOCKED`)
- **Inventory & Tag Operations:**
  - `POST /api/devices/{deviceKey}/inventory/start` — start inventory
  - `POST /api/devices/{deviceKey}/inventory/stop` — stop inventory
  - `GET /api/devices/{deviceKey}/tags?limit=...` — fetch recent tag reads
  - `GET /api/devices/{deviceKey}/stream/tags` — SSE stream of tag events
  - `POST /api/devices/{deviceKey}/tags/encode-barcode` — encode tag from barcode
  - `POST /api/devices/{deviceId}/tags/led-locate` and `/cancel` — LED locate
