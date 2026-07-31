FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:24-alpine AS runtime
ENV NODE_ENV=production \
    WRANGLER_LOG_PATH=/tmp/wrangler.log
WORKDIR /app
RUN addgroup -S farmpilot && adduser -S -G farmpilot farmpilot
COPY --from=build --chown=farmpilot:farmpilot /app/node_modules ./node_modules
COPY --from=build --chown=farmpilot:farmpilot /app/dist ./dist
COPY --from=build --chown=farmpilot:farmpilot /app/public ./public
COPY --from=build --chown=farmpilot:farmpilot /app/services ./services
COPY --from=build --chown=farmpilot:farmpilot /app/package.json ./package.json
USER farmpilot
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1
CMD ["./node_modules/.bin/vinext", "start", "--host", "0.0.0.0", "--port", "3000"]
