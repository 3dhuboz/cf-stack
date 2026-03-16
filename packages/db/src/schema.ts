import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name'),
  createdAt: integer('created_at').notNull(),
});

export const uploads = sqliteTable('uploads', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  key: text('key').notNull(),
  url: text('url').notNull(),
  mimeType: text('mime_type'),
  createdAt: integer('created_at').notNull(),
});
