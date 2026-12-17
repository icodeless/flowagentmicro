# FlowAgent Micro Rules

- FlowAgent Micro supports up to 1 physical reader and 1 virtual reader locally, with no FlowSphere/cloud integration.
- When building from `src/basemicro_src`, pass `--feature-family micro` for Micro (`FlowAgentMicro`) and `--feature-family licensed` only for licensed builds.
- Default local API base URL is `http://localhost:5000`; include `X-API-Key` if `ApiKey` has been changed from `FAMICRO-CHANGE-ME`.
