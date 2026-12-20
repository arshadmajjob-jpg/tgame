import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Postgres is enabled by default in Neon. The Next.js app reads its
  // connection string from DATABASE_URL; no Auth or Data API is required.
  auth: false,
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
