FROM debian:forky-slim@sha256:d337dc50fa1d5493005d8356c64244e64ec221f72204033e93a62845f2358b05 AS debian
FROM denoland/deno:bin-2.8.3@sha256:754be20b2f6342dc2ad21f2d620b586b632eeb2f5af1387100c042089be5118c AS deno

FROM node:24-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*
COPY --from=deno /deno /usr/local/bin/deno
WORKDIR /src
COPY package*.json ./
COPY patches/ patches/
COPY demo/package*.json demo/
RUN npm ci && npm ci --prefix demo
COPY contracts/ contracts/
COPY demo/seed.mjs seed.mjs
RUN mkdir -p /etabli/contracts \
    && for dir in contracts/*; do \
        name="${dir##*/}"; \
        CONTRACT="$name" npm run contract:asc || exit 1; \
        cp "$dir/out/mod.wasm" "/etabli/contracts/$name.wasm" || exit 1; \
    done \
    && deno run --cached-only -A seed.mjs > /etabli/catalog.txt

FROM debian AS guest
COPY --from=deno /deno /usr/local/bin/deno
COPY --from=build /src/package.json /opt/etabli/package.json
COPY --from=build /src/demo/package.json /opt/etabli/turbo/package.json
COPY --from=build /src/node_modules/@hazae41/ /opt/etabli/node_modules/@hazae41/
COPY --from=build /src/node_modules/@tursodatabase/ /opt/etabli/node_modules/@tursodatabase/
COPY --from=build /src/demo/node_modules/@hazae41/ /opt/etabli/turbo/node_modules/@hazae41/
COPY --from=build /etabli/scripts/ /var/lib/bobine/scripts/
COPY --from=build /etabli/contracts/ /opt/etabli/contracts/
COPY --from=build /etabli/catalog.txt /opt/etabli/catalog.txt
COPY --chmod=755 demo/guest/kw-init /usr/local/sbin/kw-init
COPY demo/guest/inittab /etc/inittab
COPY --chmod=755 demo/guest/etabli demo/guest/turbo /usr/local/bin/
RUN mkdir /notices \
    && printf 'debian\n' > /usr/lib/kw-distro \
    && printf 'bobinerie-etabli\n' > /usr/lib/kw-image \
    && dpkg-query -W -f='${binary:Package}\t${Version}\t${source:Package}\t${source:Version}\n' > /notices/debian-packages.txt \
    && find /usr/share/doc -name copyright -print | sort \
        | tar -czhf /notices/debian-copyright.tar.gz --files-from=-

FROM debian AS pack
RUN apt-get update && apt-get install -y --no-install-recommends erofs-utils \
    && rm -rf /var/lib/apt/lists/*
COPY --from=guest / /rootfs/
RUN mkdir /out && mkfs.erofs -L kwroot -zzstd,level=8 -T 0 /out/etabli.erofs /rootfs

FROM scratch
COPY --from=guest /notices/ /notices/
COPY --from=pack /out/etabli.erofs /
