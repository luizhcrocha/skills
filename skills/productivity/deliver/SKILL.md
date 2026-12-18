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

The path goes out in every case: `file:line`, or the absolute path. When he is remote in Rex, every file he previews also gets its peek URL beside the path. For other content, weigh its type, how he best reads it, whether it will change, and whether it is a one-off.

- **peek** (`peek --help` is the manual). The companion to a path when he is remote in Rex: Markdown, HTML, an image, a Word document or a spreadsheet. He hovers the URL in Rex and presses Cmd+Y. A PDF or a slide deck will not preview: send it by Taildrop. The URL shows the file's current content, so after an edit ask him to press Cmd+Y again.
- **Artifact.** A page that changes across versions, or that he will comment on or pass along: a design, a model, a report, an explainer. A page you write for him is made as [designer's PAGE.md](../../engineering/designer/PAGE.md) says. Republish from the same file path to keep the link. A fleet agent has no Artifact tool (fleet bars it, Luiz m67167): serve the page with peek and hand it over with `fleet msg note luiz --attach <file>`.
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
