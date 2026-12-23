import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Prisma does not load env files itself. Match the order Next.js uses.
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    // Migrations need a direct connection, not the pooler. This is read without
    // Prisma's env() helper so `prisma generate` works before the env file exists.
    url: process.env.DATABASE_URL_UNPOOLED,
  },
});
