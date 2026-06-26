# Dockerfile — replaces Maven/Java Dockerfile
# Build stage
FROM node:18-alpine AS build
WORKDIR /build

COPY loan-risk-analysis/package.json .
RUN npm install --production

# Runtime stage
FROM node:18-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV DB_URL=${DB_URL}
ENV DB_USERNAME=${DB_USERNAME}
ENV DB_PASSWORD=${DB_PASSWORD}
ENV PORT=8080

COPY --from=build /build/node_modules ./node_modules
COPY loan-risk-analysis/ .

EXPOSE 8080

CMD ["node", "src/server.js"]
