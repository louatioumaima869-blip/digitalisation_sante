import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "./prisma/schema.prisma", // Adjust the path as needed
  datasource: {
    url: env('DATABASE_URL'),
  },
});   