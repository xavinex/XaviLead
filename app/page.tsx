'use client';

import React, { useState, useEffect } from 'react';
import SidebarLayout from '../components/SidebarLayout';
import DashboardView from '../components/DashboardView';
import ProspectsView from '../components/ProspectsView';
import ListsView from '../components/ListsView';
import CampaignsView from '../components/CampaignsView';
import EmailTemplatesView from '../components/EmailTemplatesView';
import UnifiedInboxView from '../components/UnifiedInboxView';
import ConnectionsView from '../components/ConnectionsView';
import SpamCheckerView from '../components/SpamCheckerView';
import AnalyticsView from '../components/AnalyticsView';
import SettingsView from '../components/SettingsView';

import { 
  initializeStorage, resetAllStorageData,
  getStoredProspects, saveStoredProspects,
  getStoredCampaigns, saveStoredCampaigns,
  getStoredInboxes, saveStoredInboxes,
  getStoredMessages, saveStoredMessages,
  getStoredTemplates, saveStoredTemplates,
  getStoredLists, saveStoredLists,
  getStoredActivities, logActivity
} from '../lib/services';

import { Prospect, Campaign, ConnectedInbox, InboxMessage, ProspectList, EmailTemplate } from '../lib/types';

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Master states loaded via lazy initializers to prevent cascading render warnings
  const [prospects, setProspects] = useState<Prospect[]>(() => {
    initializeStorage();
    return getStoredProspects();
  });
  
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    initializeStorage();
    return getStoredCampaigns();
  });
  
  const [inboxes, setInboxes] = useState<ConnectedInbox[]>(() => {
    initializeStorage();
    return getStoredInboxes();
  });
  
  const [messages, setMessages] = useState<InboxMessage[]>(() => {
    initializeStorage();
    return getStoredMessages();
  });
  
  const [templates, setTemplates] = useState<EmailTemplate[]>(() => {
    initializeStorage();
    return getStoredTemplates();
  });
  
  const [lists, setLists] = useState<ProspectList[]>(() => {
    initializeStorage();
    return getStoredLists();
  });
  
  const [activitiesList, setActivitiesList] = useState<any[]>(() => {
    initializeStorage();
    return getStoredActivities();
  });

  const syncStatesFromStorage = () => {
    setProspects(getStoredProspects());
    setCampaigns(getStoredCampaigns());
    setInboxes(getStoredInboxes());
    setMessages(getStoredMessages());
    setTemplates(getStoredTemplates());
    setLists(getStoredLists());
    setActivitiesList(getStoredActivities());
  };

  // 1. Prospect Actions
  const handleAddProspect = (p: Prospect) => {
    const list = [p, ...prospects];
    setProspects(list);
    saveStoredProspects(list);
    
    logActivity({
      type: 'prospect_imported',
      title: 'Prospect Added',
      description: `Manually verified and created prospect ${p.contactPersonName} (${p.companyName})`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    setActivitiesList(getStoredActivities());
  };

  const handleBulkImportProspects = (importedList: Prospect[]) => {
    const list = [...importedList, ...prospects];
    setProspects(list);
    saveStoredProspects(list);

    // Increment prospects list counts dynamically
    const firstImported = importedList[0];
    const city = firstImported ? firstImported.city : 'Magdeburg';
    
    logActivity({
      type: 'prospect_imported',
      title: 'CSV Sheet Parsed',
      description: `Successfully mapped and imported ${importedList.length} leads in ${city}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    
    setActivitiesList(getStoredActivities());
    setActiveTab('prospects');
  };

  const handleDeleteProspects = (ids: string[]) => {
    const next = prospects.filter(p => !ids.includes(p.id));
    setProspects(next);
    saveStoredProspects(next);
  };

  const handleUpdateProspect = (id: string, updated: Partial<Prospect>) => {
    const next = prospects.map(p => {
      if (p.id === id) {
        return { ...p, ...updated };
      }
      return p;
    });
    setProspects(next);
    saveStoredProspects(next);
  };

  const handleAddProspectsToCampaign = (prospectIds: string[], campaignId: string) => {
    const nextCamp = campaigns.map(c => {
      if (c.id === campaignId) {
        return {
          ...c,
          sentCount: c.sentCount + prospectIds.length,
          lastUpdated: new Date().toISOString().substring(0, 10)
        };
      }
      return c;
    });
    setCampaigns(nextCamp);
    saveStoredCampaigns(nextCamp);

    logActivity({
      type: 'campaign_launched',
      title: 'Bulk Campaign Assignment',
      description: `Associated ${prospectIds.length} prospects with Campaign ID: ${campaignId}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    setActivitiesList(getStoredActivities());
  };

  const handleAddProspectsToList = (prospectIds: string[], listId: string) => {
    const nextLists = lists.map(l => {
      if (l.id === listId) {
        return {
          ...l,
          prospectsCount: l.prospectsCount + prospectIds.length
        };
      }
      return l;
    });
    setLists(nextLists);
    saveStoredLists(nextLists);

    logActivity({
      type: 'prospect_imported',
      title: 'Bulk List Association',
      description: `Linked ${prospectIds.length} prospects directly with list ${listId}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    setActivitiesList(getStoredActivities());
  };

  // 2. Lists Actions
  const handleAddList = (l: ProspectList) => {
    const next = [l, ...lists];
    setLists(next);
    saveStoredLists(next);
  };

  const handleDeleteList = (id: string) => {
    const next = lists.filter(l => l.id !== id);
    setLists(next);
    saveStoredLists(next);
  };

  // 3. Campaigns Actions
  const handleAddCampaign = (c: Campaign) => {
    const next = [c, ...campaigns];
    setCampaigns(next);
    saveStoredCampaigns(next);
    
    logActivity({
      type: 'campaign_launched',
      title: 'Campaign Deployed',
      description: `Sequence campaign "${c.name}" was built & scheduled.`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    setActivitiesList(getStoredActivities());
  };

  const handleUpdateCampaign = (id: string, updated: Partial<Campaign>) => {
    const next = campaigns.map(c => {
      if (c.id === id) {
        return { ...c, ...updated, lastUpdated: new Date().toISOString().substring(0, 10) };
      }
      return c;
    });
    setCampaigns(next);
    saveStoredCampaigns(next);
  };

  const handleDeleteCampaign = (id: string) => {
    const next = campaigns.filter(c => c.id !== id);
    setCampaigns(next);
    saveStoredCampaigns(next);
  };

  // 4. Templates Actions
  const handleAddTemplate = (tpl: EmailTemplate) => {
    const next = [tpl, ...templates];
    setTemplates(next);
    saveStoredTemplates(next);
  };

  const handleUpdateTemplate = (id: string, updated: Partial<EmailTemplate>) => {
    const next = templates.map(t => {
      if (t.id === id) {
        return { ...t, ...updated };
      }
      return t;
    });
    setTemplates(next);
    saveStoredTemplates(next);
  };

  const handleDeleteTemplate = (id: string) => {
    const next = templates.filter(t => t.id !== id);
    setTemplates(next);
    saveStoredTemplates(next);
  };

  // 5. Connections Actions
  const handleConnectInbox = (inb: ConnectedInbox) => {
    const next = [inb, ...inboxes];
    setInboxes(next);
    saveStoredInboxes(next);

    logActivity({
      type: 'inbox_connected',
      title: 'Outbox Connected',
      description: `Successfully linked ${inb.email} to SMTP scheduler pool`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    setActivitiesList(getStoredActivities());
  };

  const handleUpdateInbox = (id: string, updated: Partial<ConnectedInbox>) => {
    const next = inboxes.map(i => {
      if (i.id === id) {
        return { ...i, ...updated };
      }
      return i;
    });
    setInboxes(next);
    saveStoredInboxes(next);
  };

  const handleDeleteInbox = (id: string) => {
    const next = inboxes.filter(i => i.id !== id);
    setInboxes(next);
    saveStoredInboxes(next);
  };

  // 6. Messages Actions
  const handleAddMessage = (msg: InboxMessage) => {
    const next = [msg, ...messages];
    setMessages(next);
    saveStoredMessages(next);

    logActivity({
      type: 'reply_received',
      title: 'Outbound Dispatched',
      description: `Outgoing email dispatched safely to ${msg.senderEmail}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      meta: { prospectId: msg.prospectId || '' }
    });
    setActivitiesList(getStoredActivities());
  };

  const handleUpdateMessage = (id: string, updated: Partial<InboxMessage>) => {
    const next = messages.map(m => {
      if (m.id === id) {
        return { ...m, ...updated };
      }
      return m;
    });
    setMessages(next);
    saveStoredMessages(next);
  };

  // 7. Reset Action helper
  const handleResetStorageLogs = () => {
    resetAllStorageData();
    syncStatesFromStorage();
    alert("Prone database keys clean initiated! Saxonian contractor defaults restored.");
    setActiveTab('dashboard');
  };

  return (
    <SidebarLayout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      onResetData={handleResetStorageLogs}
    >
      
      {/* 1. DASHBOARD VIEW */}
      {activeTab === 'dashboard' && (
        <DashboardView 
          campaigns={campaigns} 
          prospects={prospects}
          inboxes={inboxes}
          activities={activitiesList}
          onNavigate={setActiveTab}
          onOpenImport={() => setActiveTab('prospects')}
          onOpenCreateCampaign={() => setActiveTab('campaigns')}
          onOpenConnectInbox={() => setActiveTab('connections')}
        />
      )}

      {/* 2. PROSPECTS VIEW */}
      {activeTab === 'prospects' && (
        <ProspectsView 
          prospects={prospects}
          campaigns={campaigns}
          lists={lists}
          onAddProspect={handleAddProspect}
          onBulkImportProspects={handleBulkImportProspects}
          onDeleteProspects={handleDeleteProspects}
          onUpdateProspect={handleUpdateProspect}
          onAddProspectsToCampaign={handleAddProspectsToCampaign}
          onAddProspectsToList={handleAddProspectsToList}
        />
      )}

      {/* 3. LISTS VIEW */}
      {activeTab === 'lists' && (
        <ListsView 
          lists={lists}
          prospects={prospects}
          onAddList={handleAddList}
          onDeleteList={handleDeleteList}
          onNavigate={setActiveTab}
        />
      )}

      {/* 4. CAMPAIGNS VIEW */}
      {activeTab === 'campaigns' && (
        <CampaignsView 
          campaigns={campaigns}
          lists={lists}
          inboxes={inboxes}
          templates={templates}
          onAddCampaign={handleAddCampaign}
          onUpdateCampaign={handleUpdateCampaign}
          onDeleteCampaign={handleDeleteCampaign}
          onNavigateToAnalytics={(campId) => {
            setActiveTab('analytics');
          }}
        />
      )}

      {/* 5. EMAIL TEMPLATES VIEW */}
      {activeTab === 'templates' && (
        <EmailTemplatesView 
          templates={templates}
          onAddTemplate={handleAddTemplate}
          onUpdateTemplate={handleUpdateTemplate}
          onDeleteTemplate={handleDeleteTemplate}
        />
      )}

      {/* 6. UNIFIED INBOX VIEW */}
      {activeTab === 'inbox' && (
        <UnifiedInboxView 
          inboxes={inboxes}
          messages={messages}
          prospects={prospects}
          campaigns={campaigns}
          templates={templates}
          onAddMessage={handleAddMessage}
          onUpdateMessage={handleUpdateMessage}
        />
      )}

      {/* 7. CONNECTED INBOXES VIEW */}
      {activeTab === 'connections' && (
        <ConnectionsView 
          inboxes={inboxes}
          onConnectInbox={handleConnectInbox}
          onUpdateInbox={handleUpdateInbox}
          onDeleteInbox={handleDeleteInbox}
        />
      )}

      {/* 8. SPAM CHECKER VIEW */}
      {activeTab === 'spam' && (
        <SpamCheckerView 
          templates={templates}
        />
      )}

      {/* 9. ANALYTICS VIEW */}
      {activeTab === 'analytics' && (
        <AnalyticsView 
          campaigns={campaigns}
        />
      )}

      {/* 10. SETTINGS VIEW */}
      {activeTab === 'settings' && (
        <SettingsView />
      )}

    </SidebarLayout>
  );
}
