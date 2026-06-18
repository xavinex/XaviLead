import { Prospect, Campaign, ConnectedInbox, InboxMessage, ProspectList, EmailTemplate, SpamReport, ActivityFeedItem } from './types';
import { INITIAL_PROSPECTS, INITIAL_CAMPAIGNS, INITIAL_INBOXES, INITIAL_INBOX_MESSAGES, INITIAL_TEMPLATES, INITIAL_ACTIVITIES, INITIAL_LISTS } from './dummyData';

// Storage Key Constants
const KEYS = {
  PROSPECTS: 'easyoutreach_prospects',
  CAMPAIGNS: 'easyoutreach_campaigns',
  INBOXES: 'easyoutreach_inboxes',
  MESSAGES: 'easyoutreach_messages',
  TEMPLATES: 'easyoutreach_templates',
  LISTS: 'easyoutreach_lists',
  ACTIVITIES: 'easyoutreach_activities',
  SETTINGS: 'easyoutreach_settings'
};

// Safe storage initializers
export function initializeStorage() {
  if (typeof window === 'undefined') return;
  
  if (!localStorage.getItem(KEYS.PROSPECTS)) {
    localStorage.setItem(KEYS.PROSPECTS, JSON.stringify(INITIAL_PROSPECTS));
  }
  if (!localStorage.getItem(KEYS.CAMPAIGNS)) {
    localStorage.setItem(KEYS.CAMPAIGNS, JSON.stringify(INITIAL_CAMPAIGNS));
  }
  if (!localStorage.getItem(KEYS.INBOXES)) {
    localStorage.setItem(KEYS.INBOXES, JSON.stringify(INITIAL_INBOXES));
  }
  if (!localStorage.getItem(KEYS.MESSAGES)) {
    localStorage.setItem(KEYS.MESSAGES, JSON.stringify(INITIAL_INBOX_MESSAGES));
  }
  if (!localStorage.getItem(KEYS.TEMPLATES)) {
    localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(INITIAL_TEMPLATES));
  }
  if (!localStorage.getItem(KEYS.LISTS)) {
    localStorage.setItem(KEYS.LISTS, JSON.stringify(INITIAL_LISTS));
  }
  if (!localStorage.getItem(KEYS.ACTIVITIES)) {
    localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(INITIAL_ACTIVITIES));
  }
}

export function resetAllStorageData() {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.PROSPECTS, JSON.stringify(INITIAL_PROSPECTS));
  localStorage.setItem(KEYS.CAMPAIGNS, JSON.stringify(INITIAL_CAMPAIGNS));
  localStorage.setItem(KEYS.INBOXES, JSON.stringify(INITIAL_INBOXES));
  localStorage.setItem(KEYS.MESSAGES, JSON.stringify(INITIAL_INBOX_MESSAGES));
  localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(INITIAL_TEMPLATES));
  localStorage.setItem(KEYS.LISTS, JSON.stringify(INITIAL_LISTS));
  localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(INITIAL_ACTIVITIES));
  window.dispatchEvent(new Event('storage'));
}

// Getters & Setters
export function getStoredProspects(): Prospect[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.PROSPECTS);
  return raw ? JSON.parse(raw) : INITIAL_PROSPECTS;
}

export function saveStoredProspects(prospects: Prospect[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.PROSPECTS, JSON.stringify(prospects));
}

export function getStoredCampaigns(): Campaign[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.CAMPAIGNS);
  return raw ? JSON.parse(raw) : INITIAL_CAMPAIGNS;
}

export function saveStoredCampaigns(campaigns: Campaign[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.CAMPAIGNS, JSON.stringify(campaigns));
}

export function getStoredInboxes(): ConnectedInbox[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.INBOXES);
  return raw ? JSON.parse(raw) : INITIAL_INBOXES;
}

export function saveStoredInboxes(inboxes: ConnectedInbox[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.INBOXES, JSON.stringify(inboxes));
}

export function getStoredMessages(): InboxMessage[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.MESSAGES);
  return raw ? JSON.parse(raw) : INITIAL_INBOX_MESSAGES;
}

export function saveStoredMessages(messages: InboxMessage[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.MESSAGES, JSON.stringify(messages));
}

export function getStoredTemplates(): EmailTemplate[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.TEMPLATES);
  return raw ? JSON.parse(raw) : INITIAL_TEMPLATES;
}

export function saveStoredTemplates(templates: EmailTemplate[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(templates));
}

export function getStoredLists(): ProspectList[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.LISTS);
  return raw ? JSON.parse(raw) : INITIAL_LISTS;
}

export function saveStoredLists(lists: ProspectList[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.LISTS, JSON.stringify(lists));
}

export function getStoredActivities(): ActivityFeedItem[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.ACTIVITIES);
  return raw ? JSON.parse(raw) : INITIAL_ACTIVITIES;
}

export function logActivity(activity: Omit<ActivityFeedItem, 'id'>) {
  if (typeof window === 'undefined') return;
  const list = getStoredActivities();
  const newItem = {
    ...activity,
    id: `act-${Date.now()}`
  };
  localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify([newItem, ...list]));
}

// Simulated Promise API Client
export const api = {
  // Prospects
  getProspects: async (): Promise<Prospect[]> => {
    await new Promise(r => setTimeout(r, 400));
    return getStoredProspects();
  },
  
  saveProspect: async (prospect: Prospect): Promise<Prospect> => {
    await new Promise(r => setTimeout(r, 600));
    const list = getStoredProspects();
    const ind = list.findIndex(p => p.id === prospect.id);
    if (ind > -1) {
      list[ind] = prospect;
    } else {
      list.unshift(prospect);
    }
    saveStoredProspects(list);
    return prospect;
  },

  deleteProspects: async (ids: string[]): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 500));
    const list = getStoredProspects();
    saveStoredProspects(list.filter(p => !ids.includes(p.id)));
    return true;
  },

  // Campaigns
  getCampaigns: async (): Promise<Campaign[]> => {
    await new Promise(r => setTimeout(r, 450));
    return getStoredCampaigns();
  },

  saveCampaign: async (campaign: Campaign): Promise<Campaign> => {
    await new Promise(r => setTimeout(r, 700));
    const list = getStoredCampaigns();
    const ind = list.findIndex(c => c.id === campaign.id);
    if (ind > -1) {
      list[ind] = campaign;
    } else {
      list.unshift(campaign);
    }
    saveStoredCampaigns(list);
    return campaign;
  },

  // List Management
  getLists: async (): Promise<ProspectList[]> => {
    await new Promise(r => setTimeout(r, 300));
    return getStoredLists();
  },

  saveList: async (pList: ProspectList): Promise<ProspectList> => {
    await new Promise(r => setTimeout(r, 500));
    const list = getStoredLists();
    const ind = list.findIndex(l => l.id === pList.id);
    if (ind > -1) {
      list[ind] = pList;
    } else {
      list.unshift(pList);
    }
    saveStoredLists(list);
    return pList;
  },

  deleteList: async (id: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 400));
    const list = getStoredLists();
    saveStoredLists(list.filter(l => l.id !== id));
    return true;
  }
};

// Spam Checker Calculation Engine (Calculates a physical metric of risk metrics)
export function analyzeEmailSpamScore(data: {
  subject: string;
  body: string;
  senderEmail: string;
  senderName: string;
  replyToEmail?: string;
  linksCount: number;
  attachmentsCount: number;
  sendingVolume: number;
  personalizationEnabled: boolean;
  inboxHealth: number;
  domainAgeMonths: number;
  hasSPF: boolean;
  hasDKIM: boolean;
  hasDMARC: boolean;
}): SpamReport {
  let scorePoints = 15; // Starting baseline points (lower the better)
  const recommendations: string[] = [];

  const spamTriggerWords = [
    'free', 'guaranteed', 'buy now', 'act now', 'limited offer', 'risk free',
    'urgent', 'winner', 'congratulations', '100% free', 'click here', 'quick cash',
    'earn money', 'satisfaction is guaranteed', 'special pricing', 'act quickly'
  ];

  const fullText = (data.subject + ' ' + data.body).toLowerCase();
  
  // 1. Check for spam trigger words
  let matchedSpamWordsCount = 0;
  spamTriggerWords.forEach(word => {
    if (fullText.includes(word)) {
      matchedSpamWordsCount++;
      scorePoints += 6;
    }
  });
  if (matchedSpamWordsCount > 0) {
    recommendations.push(`Detected ${matchedSpamWordsCount} classic spam-trigger word(s) (e.g. 'Guaranteed', 'Click here'). Consider neutral synonyms.`);
  }

  // 2. Caps level
  const subjectCaps = (data.subject.match(/[A-Z]/g) || []).length;
  const subjectTotal = data.subject.replace(/[^a-zA-Z]/g, '').length;
  if (subjectTotal > 5 && (subjectCaps / subjectTotal) > 0.45) {
    scorePoints += 15;
    recommendations.push('High percentage of CAPITAL letters in subject line. This triggers automated filters.');
  }

  // 3. Exclamations
  const exclamationCount = (data.subject + ' ' + data.body).split('!').length - 1;
  if (exclamationCount > 3) {
    scorePoints += 10;
    recommendations.push(`Contains ${exclamationCount} exclamation marks. Try reducing punctuation to sound more personal.`);
  }

  // 4. Links Count
  if (data.linksCount > 3) {
    scorePoints += 12;
    recommendations.push(`Contains ${data.linksCount} links. Emails with >3 links often trigger promotional inbox routing.`);
  }

  // 5. Attachments
  if (data.attachmentsCount > 0) {
    scorePoints += 8;
    recommendations.push('Attachments in cold email sequences are flagged by antivirus filters. We suggest using landing page links instead.');
  }

  // 6. Personalization
  if (!data.personalizationEnabled) {
    scorePoints += 20;
    recommendations.push('No personalization tags (like {{first_name}}) detected. High risk of bulk list flagging.');
  } else {
    scorePoints = Math.max(5, scorePoints - 10);
  }

  // 7. Sending volume
  if (data.sendingVolume > 200) {
    scorePoints += 12;
    recommendations.push(`High daily send volume (${data.sendingVolume}/day) detected. Rotate inboxes or scale down to <100 per day.`);
  }

  // 8. Authentication
  if (!data.hasSPF) {
    scorePoints += 15;
    recommendations.push('Missing SPF DNS records. Email servers reject or junk emails without SPF verification.');
  }
  if (!data.hasDKIM) {
    scorePoints += 15;
    recommendations.push('Missing DKIM signatures. Make sure to generate and add public keys to DNS zone.');
  }
  if (!data.hasDMARC) {
    scorePoints += 8;
    recommendations.push('Missing DMARC policy. Secure your domain from being spoofed by creating an _dmarc TXT record.');
  }

  // 9. Inbox Health
  if (data.inboxHealth < 80) {
    scorePoints += (100 - data.inboxHealth) * 0.4;
    recommendations.push(`Underlying inbox health rating (${data.inboxHealth}%) is suboptimal. Enable inbox warm-up.`);
  }

  // 10. Domain age
  if (data.domainAgeMonths < 3) {
    scorePoints += 15;
    recommendations.push(`Domain is less than 3 months old (${data.domainAgeMonths} months). New domains have low deliverability credits.`);
  }

  // Bound score: 0 to 100
  const finalScore = Math.min(100, Math.max(2, scorePoints));

  let grade: SpamReport['grade'] = 'A';
  if (finalScore > 75) grade = 'F';
  else if (finalScore > 55) grade = 'D';
  else if (finalScore > 35) grade = 'C';
  else if (finalScore > 18) grade = 'B';

  if (recommendations.length === 0) {
    recommendations.push('Great job! Your layout features zero typical spam characteristics. Domain record auth looks clean.');
  }

  return {
    id: `spam-${Date.now()}`,
    subject: data.subject,
    body: data.body,
    senderEmail: data.senderEmail,
    senderName: data.senderName,
    replyToEmail: data.replyToEmail || data.senderEmail,
    linksCount: data.linksCount,
    attachmentsCount: data.attachmentsCount,
    sendingVolume: data.sendingVolume,
    personalizationEnabled: data.personalizationEnabled,
    inboxHealth: data.inboxHealth,
    domainAgeMonths: data.domainAgeMonths,
    hasSPF: data.hasSPF,
    hasDKIM: data.hasDKIM,
    hasDMARC: data.hasDMARC,
    riskScore: finalScore,
    grade,
    recommendations,
    createdDate: new Date().toISOString().substring(0, 10)
  };
}

export function checkSpamScore(
  subject: string,
  body: string,
  domainAgeYears: number,
  spfActive: boolean,
  dkimActive: boolean,
  dmarcActive: boolean
) {
  const report = analyzeEmailSpamScore({
    subject,
    body,
    senderEmail: 'sales@easyoutreach.com',
    senderName: 'Usama',
    linksCount: (body.match(/https?:\/\//gi) || []).length,
    attachmentsCount: 0,
    sendingVolume: 80,
    personalizationEnabled: body.includes('{{'),
    inboxHealth: 98,
    domainAgeMonths: domainAgeYears * 12,
    hasSPF: spfActive,
    hasDKIM: dkimActive,
    hasDMARC: dmarcActive
  });

  return {
    score: Math.round(100 - report.riskScore),
    riskLevel: report.riskScore > 50 ? 'High' : report.riskScore > 22 ? 'Medium' : 'Low',
    placementRating: report.riskScore > 50 ? 'Spam Folder Junk' : report.riskScore > 22 ? 'Promotional Filter' : 'Primary Inbox Placement',
    diagnostics: {
      flaggedKeywordsCount: (body.toLowerCase().match(/(free|invest|instant|jetzt|angebot|sichern|click|spamlink)/gi) || []).length,
      excessiveCapitalization: subject.replace(/[^A-Z]/g, '').length / (subject.length || 1) > 0.4,
      excessivePunctuation: (subject + body).split('!').length - 1 > 3,
      hasPersonalization: report.personalizationEnabled
    },
    suggestions: report.recommendations
  };
}

