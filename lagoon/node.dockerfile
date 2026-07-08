FROM uselagoon/node-22:latest

# Copy package files first to leverage Docker layer caching.
COPY package.json package-lock.json ./

# Install production + dev dependencies (dev needed for Next.js build).
RUN npm ci

# Copy application source.
COPY . .

# Build the Next.js application.
# DRUPAL_BASE_URL is intentionally NOT set here — it is injected at runtime
# per environment. The page uses `export const dynamic = 'force-dynamic'` to
# prevent static pre-rendering, so the build succeeds without the variable.
RUN npm run build

# The Lagoon node image sets CMD ["node", "server.js"] by default.
# Override to use the Next.js production server.
CMD ["npm", "start"]
