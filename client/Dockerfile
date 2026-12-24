FROM node:24-slim AS build
WORKDIR /workspace

COPY api-contract/openapi.yaml api-contract/openapi.yaml
COPY client/package.json client/package-lock.json client/
RUN --mount=type=cache,target=/root/.npm \
    cd client && npm ci

COPY client client
RUN cd client && npm run build

FROM nginxinc/nginx-unprivileged:stable

COPY client/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /workspace/client/dist/client/browser /usr/share/nginx/html

ENV API_UPSTREAM=http://server:8084

EXPOSE 8080
