---
name: deliver
description: "Put a file, page or running app in front of Luiz: a fleet page, Quick Look, tailnet URL or Taildrop. Use whenever you ask Luiz to look at, read, open or approve something."
---

# Deliver

A path opens only when Luiz sits at this machine, and he often doesn't. So the message that asks him to look always carries the path and a link that opens on any of his devices.

- **fleet page.** Whatever you write for Luiz to decide from or understand: a design, a model, a report, an explainer, work about to land. It is always a page, never a Markdown file you hand him, made as [designer's PAGE.md](../../engineering/designer/PAGE.md) says: type `page`, unless PAGE.md names another for it. `fleet page publish` prints a tailnet link that opens on any of his devices, stays the same across versions and outlives you. No `fleet page` here, or no lane: serve the page with peek.
- **peek** (`peek --help`). A file he previews: Markdown, HTML, an image, a Word document, a spreadsheet. Print its URL alone on the line under the path: he hovers it in Rex and presses Cmd+Y. It shows the file's current content. Leave its server up; other sessions' links use it.
- **Tailnet URL.** An app, a dev server or a folder: bind it to `127.0.0.1`, then `tailscale serve --bg --https=<port> <port>`; the host is `Self.DNSName` in `tailscale status --json`. Never `funnel`, which publishes to the internet. When he is done, `tailscale serve --https=<port> off` and stop your server.
- **picasso view.** A page in a browser picasso drives: `picasso view <tab>` prints the link.
- **Taildrop.** What a link can't show, or he keeps: a PDF, a slide deck, a video, an archive, a document he will edit. `tailscale file cp <file> <node>:`, his device being `principal.node` of the client in `rex client ls -s "$REX_SESSION" --json` whose `principal.transport` is `tailscale`. None: he is at this machine, and the path is enough. Outside Rex, SendUserFile when you have it.
- **Artifact.** Only a page someone outside the tailnet must open. Never client data or anything secret. A fleet agent without the Artifact tools runs `fleet restart me --artifacts`, then ends the turn. Republish the same slug to keep the link, and keep it in the work folder's `notes.md`.

A fleet page with client data is published with `--client-data`.
