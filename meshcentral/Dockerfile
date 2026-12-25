# MeshCentral (Apache-2.0) is the device-management core from the prototype:
# agents, live screen, terminal, files, events. Shepherd features are built around it.
FROM node:22-alpine

ARG MESHCENTRAL_VERSION=1.3.3

WORKDIR /opt/meshcentral

RUN npm install --omit=dev --no-audit --no-fund "meshcentral@${MESHCENTRAL_VERSION}" \
    && mkdir -p meshcentral-data meshcentral-files meshcentral-backups \
    && chown -R node:node /opt/meshcentral

COPY --chown=node:node config.template.json ./config.template.json
COPY --chown=node:node --chmod=755 entrypoint.sh ./entrypoint.sh

USER node

# Data lives on a mounted volume in Azure (Azure Files), so it survives restarts.
VOLUME ["/opt/meshcentral/meshcentral-data", "/opt/meshcentral/meshcentral-files"]

EXPOSE 8080
# Check HTTP (Azure) first, then HTTPS (local testing)
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/health.ashx || wget -qO- --no-check-certificate https://127.0.0.1:8080/health.ashx || exit 1
ENTRYPOINT ["./entrypoint.sh"]
