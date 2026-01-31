import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const cvDocuments = sqliteTable('cv_documents', {
    id: text('id').primaryKey(),
    fileName: text('file_name').notNull(),
    isReady: integer('is_ready', { mode: 'boolean' }).notNull().default(false),
    templateId: text('template_id').notNull(),
    data: text('data', { mode: 'json' }).notNull(),
    thumbnail: text('thumbnail', { mode: 'json' }),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

export const templates = sqliteTable('templates', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    html: text('html').notNull(),
    css: text('css').notNull(),
    thumbnail: text('thumbnail', { mode: 'json' }),
    isSystem: integer('is_system', { mode: 'boolean' }).notNull().default(false),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

export const settings = sqliteTable('settings', {
    id: integer('id').primaryKey(),
    apiKey: text('api_key'),
    updatedAt: text('updated_at').notNull(),
});

export const cvVersions = sqliteTable('cv_versions', {
    id: text('id').primaryKey(),
    cvDocumentId: text('cv_document_id').notNull()
        .references(() => cvDocuments.id, { onDelete: 'cascade' }),
    versionNumber: integer('version_number').notNull(),
    data: text('data', { mode: 'json' }).notNull(),
    templateId: text('template_id').notNull(),
    createdBy: text('created_by').notNull().default('ai_assistant'),
    createdAt: text('created_at').notNull(),
    description: text('description'),
});

import { relations } from 'drizzle-orm';

export const cvDocumentsRelations = relations(cvDocuments, ({ one, many }) => ({
    template: one(templates, {
        fields: [cvDocuments.templateId],
        references: [templates.id],
    }),
    versions: many(cvVersions),
}));

export const cvVersionsRelations = relations(cvVersions, ({ one }) => ({
    cvDocument: one(cvDocuments, {
        fields: [cvVersions.cvDocumentId],
        references: [cvDocuments.id],
    }),
}));
