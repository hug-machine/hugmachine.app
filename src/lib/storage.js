// LocalStorage utilities for development
const STORAGE_KEYS = {
  USER: 'hugmach_user',
  PROFILES: 'hugmach_profiles',
  EMERGENCY_LOGS: 'hugmach_emergency_logs',
  QR_SESSIONS: 'hugmach_qr_sessions',
  EMERGENCY_CONTACTS: 'hugmach_emergency_contacts'
};

export const storage = {
  // User management
  getUser: () => {
    const user = localStorage.getItem(STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
  },
  
  setUser: (user) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },
  
  clearUser: () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
  },
  
  // Profile management
  getProfiles: () => {
    const profiles = localStorage.getItem(STORAGE_KEYS.PROFILES);
    return profiles ? JSON.parse(profiles) : [];
  },
  
  addProfile: (profile) => {
    const profiles = storage.getProfiles();
    profiles.push(profile);
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    return profile;
  },
  
  getProfileByHmId: (hmId) => {
    const profiles = storage.getProfiles();
    return profiles.find(p => p.hm_id === hmId);
  },
  
  getProfileByUserId: (userId) => {
    const profiles = storage.getProfiles();
    return profiles.find(p => p.user_id === userId);
  },
  
  updateProfile: (hmId, updates) => {
    const profiles = storage.getProfiles();
    const index = profiles.findIndex(p => p.hm_id === hmId);
    if (index !== -1) {
      profiles[index] = { ...profiles[index], ...updates };
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
      return profiles[index];
    }
    return null;
  },
  
  // Emergency logs
  addEmergencyLog: (log) => {
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.EMERGENCY_LOGS) || '[]');
    logs.push(log);
    localStorage.setItem(STORAGE_KEYS.EMERGENCY_LOGS, JSON.stringify(logs));
    return log;
  },
  
  // QR Sessions
  addQrSession: (session) => {
    const sessions = JSON.parse(localStorage.getItem(STORAGE_KEYS.QR_SESSIONS) || '[]');
    sessions.push(session);
    localStorage.setItem(STORAGE_KEYS.QR_SESSIONS, JSON.stringify(sessions));
    return session;
  },
  
  getQrSession: (token) => {
    const sessions = JSON.parse(localStorage.getItem(STORAGE_KEYS.QR_SESSIONS) || '[]');
    return sessions.find(s => s.token === token);
  },
  
  updateQrSession: (token, updates) => {
    const sessions = JSON.parse(localStorage.getItem(STORAGE_KEYS.QR_SESSIONS) || '[]');
    const index = sessions.findIndex(s => s.token === token);
    if (index !== -1) {
      sessions[index] = { ...sessions[index], ...updates };
      localStorage.setItem(STORAGE_KEYS.QR_SESSIONS, JSON.stringify(sessions));
      return sessions[index];
    }
    return null;
  },
  
  // Emergency contacts
  addEmergencyContact: (contact) => {
    const contacts = JSON.parse(localStorage.getItem(STORAGE_KEYS.EMERGENCY_CONTACTS) || '[]');
    contacts.push(contact);
    localStorage.setItem(STORAGE_KEYS.EMERGENCY_CONTACTS, JSON.stringify(contacts));
    return contact;
  },
  
  getEmergencyContactByProfileId: (profileId) => {
    const contacts = JSON.parse(localStorage.getItem(STORAGE_KEYS.EMERGENCY_CONTACTS) || '[]');
    return contacts.find(c => c.profile_id === profileId);
  }
};

// Generate HM-ID
export const generateHmId = () => {
  const prefix = 'HM';
  const random = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `${prefix}-${random}`;
};

// Generate QR token
export const generateQrToken = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};