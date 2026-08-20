FROM node:20-alpine AS builder

WORKDIR /app

# Copy package.json first (for caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build Next.js app
ENV NEXT_PUBLIC_API_URL=http://backend:5000
RUN npm run build

# Final stage
FROM node:20-alpine
WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

ENV NODE_ENV=production
ENV PORT=3000

# Expose port 3000
EXPOSE 3000

# Use standalone output or just start
CMD ["npm", "start"]
