import { sql } from "drizzle-orm";
import { integer, pgTable, text, timestamp, json } from "drizzle-orm/pg-core";

export const queryTable = pgTable("query", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  username: text({ length: 255 }).notNull(),
  topics: text('topics')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  locations: text('locations')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  metadata: json('metadata'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').$onUpdate(() => new Date()),
});