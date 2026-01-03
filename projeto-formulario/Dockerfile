# Build and run unit tests in a Node LTS container with Chromium for ChromeHeadless
FROM node:20-bullseye

# Install Chromium for headless testing
RUN apt-get update \
  && apt-get install -y --no-install-recommends chromium \
  && rm -rf /var/lib/apt/lists/*

ENV CHROME_BIN=/usr/bin/chromium

WORKDIR /workspace

# Copy package files and install dependencies (use legacy-peer-deps to match local dev)
COPY package.json package-lock.json* ./
RUN npm ci --legacy-peer-deps --silent

# Copy rest of the repo
COPY . .

# Pre-build (optional) so tests that need compilation won't fail
RUN npm run build --silent || true

# Default: run unit tests
CMD ["npm", "test", "--silent"]
