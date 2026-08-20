FROM node:20-alpine AS builder

WORKDIR /app

# Copy package.json first (for caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Final stage
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app /app

ENV NODE_ENV=production
ENV PORT=5000

# Expose port 5000
EXPOSE 5000

CMD ["node", "src/server.js"]
