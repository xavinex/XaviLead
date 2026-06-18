export interface Prospect {
  id: string; // Prospect ID
  companyName: string;
  contactPersonName: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  website: string;
  businessEmail: string;
  alternativeEmail?: string;
  phoneNumber: string;
  phoneType: 'Mobile' | 'Landline' | 'VOIP' | 'Unknown';
  whatsAppStatus: 'Active' | 'Inactive' | 'Unknown';
  country: string;
  region: string;
  state: string;
  city: string;
  postalCode: string;
  companyAddress: string;
  industry: string;
  businessType: string;
  employeeCount: number;
  companySize: 'Small' | 'Medium' | 'Enterprise';
  annualRevenue: string;
  currentWorkingProcess: string;
  currentSoftware: string;
  easySolutionOpportunity: string;
  personalizedMessage: string;
  leadSource: string;
  leadScore: number; // 0 - 100
  priority: 'Low' | 'Medium' | 'High' | 'Very High';
  emailVerificationStatus: 'Valid' | 'Risky' | 'Unknown' | 'Invalid';
  emailRisk: 'Low' | 'Medium' | 'High' | 'Critical';
  contactStatus: 'Not Contacted' | 'Contacted' | 'In Sequence' | 'Replied' | 'Bounced' | 'Unsubscribed' | 'Meeting Scheduled';
  lastContactedDate?: string;
  nextFollowUpDate?: string;
  campaignName?: string;
  tags: string[];
  notes: string;
  createdDate: string;
}

export interface CampaignStep {
  id: string;
  stepNumber: number;
  subject: string;
  body: string;
  delayDays: number;
  sendHour: string; // e.g. "09:00"
}

export interface CampaignSchedule {
  startDate: string;
  endDate: string;
  daysOfWeek: number[]; // 1-5 (Mon-Fri) etc.
  timeWindowStart: string; // "09:00"
  timeWindowEnd: string; // "17:00"
  timezone: string;
  maxEmailsPerDay: number;
  delayMin: number;
  delayMax: number;
  skipWeekends: boolean;
  respectBusinessHours: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  goal?: string;
  type?: string;
  status: 'Draft' | 'Scheduled' | 'Active' | 'Paused' | 'Completed' | 'Archived';
  owner?: string;
  tags?: string[];
  prospectsCount: number;
  sentCount: number;
  deliveredCount: number;
  openedCount: number;
  repliedCount: number;
  bouncedCount?: number;
  unsubscribedCount?: number;
  spamRisk?: number; // 0-100
  startDate?: string;
  endDate?: string;
  createdDate: string;
  targetListId?: string;
  sendingInboxId?: string;
  sequenceSteps?: CampaignStep[];
  schedule?: CampaignSchedule;
  
  // Custom UI & Metadata properties in CampaignsView
  clickedCount?: number;
  interestedCount?: number;
  lastUpdated?: string;
  connectedInboxIds?: string[];
  sequenceStepsCount?: number;
  performance?: {
    deliveryRate: number;
    openRate: number;
    clickRate: number;
    replyRate: number;
    bounceRate: number;
  };
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
  language: string;
  createdDate?: string;
  lastUsedDate?: string;
  performanceScore?: number; // 0-100
  variablesCount?: number;
}

export interface ConnectedInbox {
  id: string;
  email: string;
  provider: 'Gmail' | 'Google Workspace' | 'Microsoft Outlook' | 'Microsoft 365' | 'SMTP/IMAP' | 'Custom Domain Email';
  isConnected: boolean;
  dailySendingLimit: number;
  warmUpStatus: 'Active' | 'Disabled' | 'Preparing';
  emailsSentToday: number;
  healthScore: number; // 0-100
  lastSynced: string;
  isDefault: boolean;
  signature: string;
}

export interface InboxMessage {
  id: string;
  inboxAccountId: string;
  prospectId?: string;
  senderName: string;
  senderEmail: string;
  companyName?: string;
  subject: string;
  body: string;
  timestamp: string;
  campaignId?: string;
  campaignStepId?: string;
  isRead: boolean;
  isStarred: boolean;
  folder: 'inbox' | 'unread' | 'starred' | 'sent' | 'drafts' | 'scheduled' | 'archived' | 'spam' | 'trash';
  replyStatus: 'no_reply' | 'replied';
  sentiment: 'positive' | 'negative' | 'neutral' | 'question' | 'OOO' | 'unsubscribe';
  classification: 'Interested' | 'Not Interested' | 'Needs More Information' | 'Meeting Request' | 'Out of Office' | 'Unsubscribe' | 'Neutral' | 'Invalid Contact';
  threadId: string;
  attachments?: { name: string; size: string; type: string }[];
}

export interface ProspectList {
  id: string;
  name: string;
  description: string;
  prospectsCount: number;
  createdDate: string;
  lastUpdated: string;
  activeCampaignsCount: number;
  owner: string;
  isDynamic: boolean;
  dynamicRules?: {
    region?: string;
    priority?: string;
    emailVerificationStatus?: string;
    industry?: string;
  };
}

export interface SpamReport {
  id: string;
  subject: string;
  body: string;
  senderEmail: string;
  senderName: string;
  replyToEmail: string;
  linksCount: number;
  attachmentsCount: number;
  sendingVolume: number;
  personalizationEnabled: boolean;
  inboxHealth: number;
  domainAgeMonths: number;
  hasSPF: boolean;
  hasDKIM: boolean;
  hasDMARC: boolean;
  riskScore: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  recommendations: string[];
  createdDate: string;
}

export interface DashboardStats {
  totalProspects: number;
  verifiedLocalEmails: number;
  activeCampaigns: number;
  emailsSent: number;
  openRate: number; // percentage
  replyRate: number; // percentage
  bounceRate: number; // percentage
  spamRiskAverage: number; // 0-100
}

export interface ActivityFeedItem {
  id: string;
  type: 'campaign_launched' | 'prospect_imported' | 'inbox_connected' | 'reply_received' | 'email_bounced' | 'spam_score_improved' | 'followup_scheduled';
  title: string;
  description: string;
  timestamp: string;
  meta?: Record<string, string>;
}
