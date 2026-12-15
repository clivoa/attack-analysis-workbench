# Shared scenarios

Ready-to-load workspaces: a threat profile plus the telemetry, rules and backlog that go with it. Each scenario ships two ways:

- `*.workspace.json` — open it with **File → Open workspace…**
- `*.url.txt` — a share link; paste it into the address bar

| Scenario | What it shows |
|---|---|
| [Agentic AI intrusion](agentic-ai-intrusion.workspace.json) | The AI-orchestrated campaigns ATT&CK tracks — [C0062](https://attack.mitre.org/campaigns/C0062/) (GTG-1002 driving Claude Code + MCP tools) and [C0064](https://attack.mitre.org/campaigns/C0064/) — plus LLM-built or LLM-querying malware (LAMEHUG, BACKUPOSINT v9.0, MiniFast), against Windows, Linux, cloud and network telemetry. Most of the worklist is discovery and collection with no ATT&CK mitigation: detection is the only control. |
| [Nation-state espionage](nation-state-espionage.workspace.json) | APT29 + Lazarus Group against Windows telemetry — the example the guided tours use. |

Both are also one click away under **File → Load demo scenario…**.

## Contributing a scenario

Built a profile worth sharing — a sector's top actors, a real incident, a what-if? Save it with **File → Save workspace**, add the JSON here as `<slug>.workspace.json`, add its link from **Share → Copy workspace link** as `<slug>.url.txt` (with the `https://clivoa.github.io/attack-analysis-workbench/` origin), add a row above, and open a pull request. Leave out internal rule names or anything else you would not publish.
