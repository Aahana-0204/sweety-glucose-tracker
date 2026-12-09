FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json
RUN npm ci
COPY client ./client
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/package.json /app/package-lock.json /app/.npmrc ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/server ./server
COPY --from=build --chown=node:node /app/client/package.json ./client/package.json
COPY --chown=node:node server/src ./server/src
COPY --chown=node:node database ./database
COPY --from=build --chown=node:node /app/client/dist ./client/dist
USER node
EXPOSE 4000
CMD ["sh", "-c", "node database/setup.js && exec node server/src/server.js"]
