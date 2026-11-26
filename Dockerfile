FROM node:20-bookworm-slim AS build

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY backend ./backend
COPY frontend ./frontend

FROM gcr.io/distroless/nodejs20-debian12:nonroot

WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=4000

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/frontend ./frontend
COPY --from=build /app/backend/server.js ./backend/server.js
COPY --from=build /app/backend/src ./backend/src
COPY --from=build --chown=nonroot:nonroot /app/backend/data ./backend/data

EXPOSE 4000

CMD ["backend/server.js"]
