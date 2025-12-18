# Use Node.js LTS
FROM node:18-slim AS builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install

# Copy source and build
COPY . .
RUN npm run build

# Start production server
EXPOSE 3000
CMD ["npm", "start"]
