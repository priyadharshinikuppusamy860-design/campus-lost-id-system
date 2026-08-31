# Use Node 20 LTS slim image
FROM node:20-slim

# Create working app directory
WORKDIR /usr/src/app

# Copy package files and install production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy application source code
COPY . .

# Create public uploads folder inside container
RUN mkdir -p public/uploads

# Expose Cloud Run default port
EXPOSE 8080

# Set environment variables
ENV PORT=8080
ENV NODE_ENV=production

# Command to launch express server
CMD ["node", "src/server.js"]
