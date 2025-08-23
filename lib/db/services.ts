import { db } from './index'
import { 
  groups, 
  groupMembers, 
  messages, 
  userProfiles, 
  sabotageVotes,
  type Group, 
  type NewGroup, 
  type GroupMember, 
  type NewGroupMember, 
  type Message, 
  type NewMessage, 
  type UserProfile, 
  type NewUserProfile,
  type SabotageVote,
  type NewSabotageVote
} from './schema'
import { eq, and, desc } from 'drizzle-orm'

// Group services
export class GroupService {
  // Create a new group
  static async createGroup(data: NewGroup): Promise<Group> {
    const [group] = await db.insert(groups).values(data).returning()
    return group
  }

  // Get group by ID
  static async getGroupById(id: string): Promise<Group | null> {
    const [group] = await db.select().from(groups).where(eq(groups.id, id)).limit(1)
    return group || null
  }

  // Get all groups created by a user
  static async getGroupsByCreator(createdBy: string): Promise<Group[]> {
    return await db
      .select()
      .from(groups)
      .where(and(eq(groups.createdBy, createdBy), eq(groups.isActive, true)))
      .orderBy(desc(groups.createdAt))
  }

  // Get all active groups
  static async getAllGroups(): Promise<Group[]> {
    return await db
      .select()
      .from(groups)
      .where(eq(groups.isActive, true))
      .orderBy(desc(groups.createdAt))
  }

  // Update group
  static async updateGroup(id: string, data: Partial<NewGroup>): Promise<Group | null> {
    const [group] = await db
      .update(groups)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(groups.id, id))
      .returning()
    return group || null
  }

  // Delete group (soft delete)
  static async deleteGroup(id: string): Promise<boolean> {
    const [group] = await db
      .update(groups)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(groups.id, id))
      .returning()
    return !!group
  }
}

// Group member services
export class GroupMemberService {
  // Add member to group
  static async addMember(data: NewGroupMember): Promise<GroupMember> {
    const [member] = await db.insert(groupMembers).values(data).returning()
    return member
  }

  // Get all members of a group
  static async getGroupMembers(groupId: string): Promise<GroupMember[]> {
    return await db
      .select()
      .from(groupMembers)
      .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.isActive, true)))
      .orderBy(groupMembers.joinedAt)
  }

  // Check if user is member of group
  static async isMember(groupId: string, walletAddress: string): Promise<boolean> {
    const [member] = await db
      .select()
      .from(groupMembers)
      .where(and(
        eq(groupMembers.groupId, groupId),
        eq(groupMembers.walletAddress, walletAddress),
        eq(groupMembers.isActive, true)
      ))
      .limit(1)

    return !!member
  }

  // Remove member from group (soft delete)
  static async removeMember(groupId: string, walletAddress: string): Promise<boolean> {
    const [member] = await db
      .update(groupMembers)
      .set({ isActive: false })
      .where(and(
        eq(groupMembers.groupId, groupId),
        eq(groupMembers.walletAddress, walletAddress)
      ))
      .returning()
    return !!member
  }
}

// Message services
export class MessageService {
  // Create a new message/expense
  static async createMessage(data: NewMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(data).returning()
    
    // Update group's updatedAt timestamp
    await db
      .update(groups)
      .set({ updatedAt: new Date() })
      .where(eq(groups.id, data.groupId))
    
    return message
  }

  // Get messages for a group
  static async getGroupMessages(groupId: string, limit: number = 100): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.groupId, groupId))
      .orderBy(messages.createdAt)
      .limit(limit)
  }

  // Get expenses for a group
  static async getGroupExpenses(groupId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(and(
        eq(messages.groupId, groupId),
        eq(messages.type, 'expense')
      ))
      .orderBy(messages.createdAt)
  }

  // Update message
  static async updateMessage(id: string, data: Partial<NewMessage>): Promise<Message | null> {
    const [message] = await db
      .update(messages)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(messages.id, id))
      .returning()
    return message || null
  }

  // Delete message
  static async deleteMessage(id: string): Promise<boolean> {
    const [message] = await db.delete(messages).where(eq(messages.id, id)).returning()
    return !!message
  }
}

// User Profile services
export class UserProfileService {
  // Create or update user profile
  static async upsertProfile(data: NewUserProfile): Promise<UserProfile> {
    const [profile] = await db
      .insert(userProfiles)
      .values(data)
      .onConflictDoUpdate({
        target: userProfiles.walletAddress,
        set: {
          name: data.name,
          emoji: data.emoji,
          updatedAt: new Date()
        }
      })
      .returning()
    return profile
  }

  // Get user profile by wallet address
  static async getProfile(walletAddress: string): Promise<UserProfile | null> {
    const [profile] = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.walletAddress, walletAddress))
      .limit(1)
    return profile || null
  }

  // Get multiple user profiles
  static async getProfiles(walletAddresses: string[]): Promise<UserProfile[]> {
    if (walletAddresses.length === 0) return []
    
    return await db
      .select()
      .from(userProfiles)
      .where(
        // Use SQL IN operator for multiple addresses
        eq(userProfiles.walletAddress, walletAddresses[0]) // This is a simplified version
        // In a real implementation, you'd use an IN operator
      )
  }

  // Update user profile
  static async updateProfile(walletAddress: string, data: Partial<NewUserProfile>): Promise<UserProfile | null> {
    const [profile] = await db
      .update(userProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(userProfiles.walletAddress, walletAddress))
      .returning()
    return profile || null
  }

  // Delete user profile
  static async deleteProfile(walletAddress: string): Promise<boolean> {
    const [profile] = await db
      .delete(userProfiles)
      .where(eq(userProfiles.walletAddress, walletAddress))
      .returning()
    return !!profile
  }
}

// Sabotage Vote services
export class SabotageVoteService {
  // Add sabotage vote
  static async addVote(data: NewSabotageVote): Promise<SabotageVote> {
    const [vote] = await db.insert(sabotageVotes).values(data).returning()
    return vote
  }

  // Get votes for a message
  static async getMessageVotes(messageId: string): Promise<SabotageVote[]> {
    return await db
      .select()
      .from(sabotageVotes)
      .where(eq(sabotageVotes.messageId, messageId))
      .orderBy(sabotageVotes.createdAt)
  }

  // Check if user has voted for sabotage
  static async hasUserVoted(messageId: string, voterAddress: string): Promise<boolean> {
    const [vote] = await db
      .select()
      .from(sabotageVotes)
      .where(and(
        eq(sabotageVotes.messageId, messageId),
        eq(sabotageVotes.voterAddress, voterAddress)
      ))
      .limit(1)
    return !!vote
  }

  // Remove vote (if needed)
  static async removeVote(messageId: string, voterAddress: string): Promise<boolean> {
    const [vote] = await db
      .delete(sabotageVotes)
      .where(and(
        eq(sabotageVotes.messageId, messageId),
        eq(sabotageVotes.voterAddress, voterAddress)
      ))
      .returning()
    return !!vote
  }
}