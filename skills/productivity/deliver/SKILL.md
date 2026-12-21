---
name: deliver
description: "Put a file, page or running app in front of Luiz: Quick Look, Artifact, tailnet URL or Taildrop. Use whenever you ask Luiz to look at, read, open or approve something."
---

# Deliver

Name every file by its path, as you always do. A path on this machine opens only when Luiz sits at it, so before you ask him to look at something, find where he is and, when he is remote, add a channel that reaches his device.

## 1. Where he is

- In Rex (`$REX_SESSION` is set): `rex client ls -s "$REX_SESSION" --json`. A client with `info.kind` `app` and `principal.transport` `tailscale` is remote, and its `principal.node` names his device. No such client: he is at this machine.
- Outside Rex: a SendUserFile tool in your tool list means he follows the session from another device.

## 2. The channel

The path goes out in every case: `file:line`, or the absolute path. When he is remote in Rex, every file he previews also gets its peek URL beside the path. For other content, ask first how long it stays useful: a snapshot ends once he has acted on it, a page he comes back to ends with the work it serves. Then weigh its type and how he best reads it.

- **peek** (`peek --help` is the manual). The companion to a path when he is remote in Rex: Markdown, HTML, an image, a Word document or a spreadsheet. He hovers the URL in Rex and presses Cmd+Y. A PDF or a slide deck will not preview: send it by Taildrop. The URL shows the file's current content, so after an edit ask him to press Cmd+Y again.
- **Artifact.** A page Luiz comes back to: one that changes across versions, that he comments on or picks on, or that he passes along (a design, a model, a report, an explainer). A snapshot he reads once and acts on goes by peek or an inbox attachment instead. A page you write for him is made as [designer's PAGE.md](../../engineering/designer/PAGE.md) says. Republish the same slug to keep the link, and put the link in the work folder's `notes.md` so a later session updates that page rather than making another. A fleet agent has the Artifact tools only when started with them; without them, serve the page with peek and hand it over with `fleet msg note luiz --attach <file>`.
- **Tailnet URL.** An app or dev server on this machine, or a folder to browse: bind it to `127.0.0.1`, then `tailscale serve --bg --https=<port> <port>`; the host is `Self.DNSName` in `tailscale status --json`. Always `serve`, which stays on the tailnet, never `funnel`, which publishes to the internet.
- **picasso view.** A page in a browser picasso drives: `picasso view <tab>` prints the link he opens on any device to watch, click and mark. Put it in the message that asks him to look.
- **Taildrop.** A file he keeps or opens in an app on his device: a PDF, a slide deck, a document he will edit, a video, an archive. `tailscale file cp <file> <node>:`, or SendUserFile when that is how he follows the session.

Content that must stay private (client data, anything secret) goes through peek, a tailnet URL or Taildrop, never an Artifact.

## 3. Hand it over

Put the path, and the link or the name of the file that arrived, in the same message that asks him to look. Print each peek URL on a line of its own under its path, so Cmd+Y finds it:

```
/path/to/Contrato.docx
https://<host>.ts.net:8517/<id>/Contrato.docx.html
```

When he is done with a tailnet URL you served, `tailscale serve --https=<port> off` and stop your server. Leave peek's server up: other sessions' links use it. Done when he has every path and, when he is remote, what you sent opens on his device.
