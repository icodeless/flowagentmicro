# FlowAgent Micro Plugin

Connects Google Antigravity to **FlowAgent Micro** for local UHF RFID development and testing (1 physical reader + 1 virtual reader, no FlowSphere/cloud integration).

## Build FlowAgent Micro

From `src/basemicro_src`:

```bash
# Windows (Micro is the default --feature-family)
python build.py --target windows --feature-family micro

# Linux / WSL
python3 build.py --target linux --feature-family micro
```

Use `--feature-family licensed` for the licensed FlowAgent build.

## Run

The Micro build outputs `FlowAgentMicro.exe` (or `FlowAgentMicro` on Linux) under `bin/micro/Release/net10.0/<rid>/publish/` and listens on `http://localhost:5000` by default.
