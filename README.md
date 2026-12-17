# FlowAgent Micro Plugin

Connects Google Antigravity to **FlowAgent Micro** for local UHF RFID development and testing (1 physical reader + 1 virtual reader, no FlowSphere/cloud integration).

## Quick Start

1. **Install the plugin:**
   ```bash
   agy plugin install https://github.com/icodeless/flowagentmicro.git
   ```
2. **Download and start FlowAgent Micro** locally on `http://localhost:5000` — see [Releases](https://github.com/icodeless/flowagentmicro/releases/latest) (Windows x64 `.zip`, Linux x64 `.tar.gz`).
3. **Try a prompt in Antigravity:**
   - *"Check FlowAgent Micro health and list connected RFID readers."*
   - *"Configure the virtual RFID reader, run a scenario, and read recent tags."*
   - *"Probe for a physical RFID reader and start tag inventory."*

## Features

- **Reader setup** — discover and activate a local/TCP physical RFID reader or the built-in virtual reader.
- **Virtual reader simulation** — configure and run built-in tag scenarios without physical hardware.
- **Tag inventory** — start/stop inventory on the active reader and read recent tag reads.
- **Tag operations** — encode tags from barcodes and trigger LED locate on supported readers.
- **Local REST API** — full local HTTP API at `http://localhost:5000`, including SSE tag event streaming.
- **MCP tools** — bundled `rfid` MCP server exposing health, devices, reader probe/use, inventory, virtual reader, barcode encode, and LED locate tools to Antigravity agents.
- **Agent skill & rules** — built-in `flowagent-micro` skill and rules covering the local API, MCP tools, and Micro capacity limits (1 physical + 1 virtual reader).

## MCP Tools (`rfid`)

| Tool | Parameters | Purpose |
| :--- | :--- | :--- |
| `flowagent_micro_health` | — | Check liveness, runtime status, and reader entitlements |
| `flowagent_micro_list_devices` | — | List configured physical and virtual readers |
| `flowagent_micro_get_device_status` | `deviceKey`, `includePresence`? | Get connection state, rates, drops, and presence snapshot |
| `flowagent_micro_probe_readers` | `tcpHost`?, `tcpPort`? | Probe USB and optional TCP reader candidates |
| `flowagent_micro_use_reader` | `candidateId`, `connectionType`, `connectionAddress`, `model`?, `powerDbm`?, `antennas`? | Activate a probed reader candidate |
| `flowagent_micro_start_inventory` | `deviceKey` | Start tag inventory |
| `flowagent_micro_stop_inventory` | `deviceKey` | Stop tag inventory |
| `flowagent_micro_get_tags` | `deviceKey`, `limit`? (100), `offset`? (0) | Fetch recent tag reads |
| `flowagent_micro_get_virtual_reader` | `deviceKey` | Get virtual reader configuration and state |
| `flowagent_micro_config_virtual_reader` | `deviceKey`, `config` | Apply virtual reader configuration |
| `flowagent_micro_list_virtual_scenarios` | — | List virtual reader simulation scenarios |
| `flowagent_micro_run_virtual_scenario` | `deviceKey`, `scenarioName`, `seed`?, `speedFactor`?, `autoStart`? | Run a predefined virtual reader scenario |
| `flowagent_micro_encode_barcode` | `deviceKey`, `request` | Encode a tag from barcode input |
| `flowagent_micro_led_locate` | `deviceId`, `targets`, `intervalMs`?, `timeoutMs`?, `rounds`?, `resumeInventory`? | Start an LED locate session for target tags |
| `flowagent_micro_led_locate_cancel` | `deviceId` | Cancel an active LED locate session |

## Requirements

- **FlowAgent Micro** running locally (default `http://localhost:5000`).
- **Node.js** (`node` on `PATH`) for the bundled MCP server.

## Configuration

- `FLOWAGENT_MICRO_URL` — local API base URL (default `http://localhost:5000`).
- `FLOWAGENT_MICRO_API_KEY` — API key if `ApiKey` has been changed from the default (`X-API-Key` header).
