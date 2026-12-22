# Built from the repository root:  docker compose -f deploy/vps/docker-compose.yml build
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
# only what the server needs (pg): the website's libraries are already inside dist/
COPY deploy/vps/package.json ./package.json
RUN npm install --omit=dev --no-audit --no-fund
COPY server ./server
COPY migrations ./migrations
COPY dist ./dist
COPY scripts/move-database.mjs scripts/new-admin-key.mjs ./scripts/
USER node
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:8080/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server/platform/node.ts"]
