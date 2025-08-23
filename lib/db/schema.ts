import { pgTable, text, timestamp, bigint, boolean, integer, uuid, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Groups table
export const groups = pgTable('groups', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  createdBy: text('created_by').notNull(), // wallet address
  contractAddress: text('contract_address'), // blockchain contract address (optional)
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
}, (table) => ({
  createdByIdx: index('groups_created_by_idx').on(table.createdBy),
  contractAddressIdx: index('groups_contract_address_idx').on(table.contractAddress),
}))

// Group members table
export const groupMembers = pgTable('group_members', {
  id: uuid('id').defaultRandom().primaryKey(),
  groupId: uuid('group_id').notNull().references(() => groups.id, { onDelete: 'cascade' }),
  walletAddress: text('wallet_address').notNull(),
  name: text('name').notNull(),
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
}, (table) => ({
  groupIdIdx: index('group_members_group_id_idx').on(table.groupId),
  walletAddressIdx: index('group_members_wallet_address_idx').on(table.walletAddress),
}))

// Messages/Expenses table
export const messages = pgTable('messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  groupId: uuid('group_id').notNull().references(() => groups.id, { onDelete: 'cascade' }),
  senderAddress: text('sender_address').notNull(),
  senderName: text('sender_name').notNull(),
  type: text('type').notNull(), // 'expense' or 'message'
  content: text('content'), // message content or expense description
  amount: integer('amount'), // expense amount in USD cents (null for regular messages)
  participants: text('participants').array(), // array of wallet addresses for expense splits
  txHash: text('tx_hash'), // blockchain transaction hash (optional)
  isSettled: boolean('is_settled').default(false), // for expenses
  isSabotaged: boolean('is_sabotaged').default(false), // if expense was sabotaged
  sabotageTarget: text('sabotage_target'), // wallet address of person who pays all after sabotage
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  groupIdIdx: index('messages_group_id_idx').on(table.groupId),
  senderAddressIdx: index('messages_sender_address_idx').on(table.senderAddress),
  typeIdx: index('messages_type_idx').on(table.type),
  createdAtIdx: index('messages_created_at_idx').on(table.createdAt),
}))

// User profiles table
export const userProfiles = pgTable('user_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  walletAddress: text('wallet_address').notNull().unique(),
  name: text('name').notNull(),
  emoji: text('emoji'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  walletAddressIdx: index('user_profiles_wallet_address_idx').on(table.walletAddress),
}))

// Sabotage votes table
export const sabotageVotes = pgTable('sabotage_votes', {
  id: uuid('id').defaultRandom().primaryKey(),
  messageId: uuid('message_id').notNull().references(() => messages.id, { onDelete: 'cascade' }),
  voterAddress: text('voter_address').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  messageIdIdx: index('sabotage_votes_message_id_idx').on(table.messageId),
  voterAddressIdx: index('sabotage_votes_voter_address_idx').on(table.voterAddress),
}))

// Relations
export const groupsRelations = relations(groups, ({ many }) => ({
  members: many(groupMembers),
  messages: many(messages),
}))

export const groupMembersRelations = relations(groupMembers, ({ one }) => ({
  group: one(groups, {
    fields: [groupMembers.groupId],
    references: [groups.id],
  }),
}))

export const messagesRelations = relations(messages, ({ one, many }) => ({
  group: one(groups, {
    fields: [messages.groupId],
    references: [groups.id],
  }),
  sabotageVotes: many(sabotageVotes),
}))

export const sabotageVotesRelations = relations(sabotageVotes, ({ one }) => ({
  message: one(messages, {
    fields: [sabotageVotes.messageId],
    references: [messages.id],
  }),
}))

// Types
export type Group = typeof groups.$inferSelect
export type NewGroup = typeof groups.$inferInsert
export type GroupMember = typeof groupMembers.$inferSelect
export type NewGroupMember = typeof groupMembers.$inferInsert
export type Message = typeof messages.$inferSelect
export type NewMessage = typeof messages.$inferInsert
export type UserProfile = typeof userProfiles.$inferSelect
export type NewUserProfile = typeof userProfiles.$inferInsert
export type SabotageVote = typeof sabotageVotes.$inferSelect
export type NewSabotageVote = typeof sabotageVotes.$inferInsert
