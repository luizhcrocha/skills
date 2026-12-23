# What every repo shares comes first, so the second repo's build starts from cache. The repo's part comes last.
FROM node:24-trixie
RUN apt-get update && apt-get install -y --no-install-recommends openjdk-21-jdk-headless maven python3 python3-venv python3-pip pipx git curl jq ripgrep procps time && rm -rf /var/lib/apt/lists/*
RUN npm install -g @anthropic-ai/claude-code@2.1.354
COPY proxy.mjs /opt/proxy.mjs
RUN useradd -m -u 1500 -s /bin/bash box && mkdir /work && chown box:box /work
USER box
ENV HOME=/home/box CLAUDE_CONFIG_DIR=/home/box/.claude PATH=/home/box/.local/bin:/usr/local/bin:/usr/bin:/bin
RUN pipx install specular-cli==1.7.1 && specular --version
RUN specular setup --tools-only
USER root
COPY managed-settings.json /etc/claude-code/managed-settings.json
COPY claude-capped /opt/cap/claude
COPY read.sh /opt/cap/read.sh
RUN chmod 755 /opt/cap/claude /opt/cap/read.sh && chmod 644 /etc/claude-code/managed-settings.json
USER box
ENV PATH=/opt/cap:/home/box/.local/bin:/usr/local/bin:/usr/bin:/bin
RUN cd /work && printf 'y\nglobal\ny\ny\n' | specular setup; specular setup --check
USER root
COPY part /opt/part
RUN if [ -f /opt/part/tools.sh ]; then bash /opt/part/tools.sh; fi
USER box
COPY --chown=box:box repo /work/repo
RUN cd /work/repo && if [ -f /opt/part/install.sh ]; then bash /opt/part/install.sh; fi
COPY --chown=box:box guidance.md /work/guidance.md
WORKDIR /work
CMD ["sleep", "infinity"]
