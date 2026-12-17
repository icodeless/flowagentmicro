# FlowAgent Micro Plugin

Connects Google Antigravity to **FlowAgent Micro** for local UHF RFID development and testing (1 physical reader + 1 virtual reader, no FlowSphere/cloud integration).

## Features

- **Reader setup** — discover and activate a local/TCP physical RFID reader or the built-in virtual reader.
- **Virtual reader simulation** — configure and run built-in tag scenarios without physical hardware.
- **Tag inventory** — start/stop inventory on the active reader and read recent tag reads.
- **Tag operations** — encode tags from barcodes and trigger LED locate on supported readers.
- **Local REST API** — full local HTTP API at `http://localhost:5000`, including SSE tag event streaming.
- **MCP tools** — bundled `rfid` MCP server exposing health, devices, reader probe/use, inventory, virtual reader, barcode encode, and LED locate tools to Antigravity agents.
- **Agent skill & rules** — built-in `flowagent-micro` skill and rules covering the local API, MCP tools, and Micro capacity limits (1 physical + 1 virtual reader).

## Requirements

- FlowAgent Micro running locally (default `http://localhost:5000`).
- `node` on PATH for the bundled MCP server.

## Configuration

- `FLOWAGENT_MICRO_URL` — local API base URL (default `http://localhost:5000`).
- `FLOWAGENT_MICRO_API_KEY` — API key if `ApiKey` has been changed from the default (`X-API-Key` header).
