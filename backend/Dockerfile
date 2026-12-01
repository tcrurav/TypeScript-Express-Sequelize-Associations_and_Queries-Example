FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS database-tools
COPY database ./database
USER node

FROM dependencies AS development
COPY --chown=node:node public ./public
RUN mkdir -p public/images && chown node:node public/images
COPY tsconfig.json ./
COPY src ./src
USER node
CMD ["npm", "run", "dev"]

FROM dependencies AS build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build && cp -R src/views dist/views && npm prune --omit=dev

FROM node:24-bookworm-slim AS production
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --chown=node:node public ./public
RUN mkdir -p public/images && chown node:node public/images
USER node
CMD ["node", "dist/server.js"]
