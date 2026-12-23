#!/bin/sh
set -eu

DATA=/opt/meshcentral/meshcentral-data

# First start on an empty volume: write the config from the template,
# filling in the public hostname. Later starts keep the config on the volume.
if [ ! -f "$DATA/config.json" ]; then
  : "${MESH_HOSTNAME:?Set MESH_HOSTNAME to the public hostname, e.g. shepherd-mesh.example.com}"
  sed -e "s|__MESH_HOSTNAME__|${MESH_HOSTNAME}|g" \
      -e "s|\"__MESH_ALIAS_PORT__\"|${MESH_ALIAS_PORT:-443}|g" \
      /opt/meshcentral/config.template.json > "$DATA/config.json"
  echo "Wrote $DATA/config.json for ${MESH_HOSTNAME}"
fi

exec node node_modules/meshcentral
