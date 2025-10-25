import { supabase } from './supabase.js';

export const webhooks = {
  notifyEmergencyContact: async (profileData, location) => {
    try {
      if (!supabase) {
        throw new Error('Supabase not configured');
      }

      const { data, error } = await supabase.functions.invoke('emergency-contact', {
        body: {
          profile_data: profileData,
          location: location,
          timestamp: new Date().toISOString()
        }
      });
      
      if (error) {
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Edge Function error:', error);
      throw error;
    }
  },
  
  notifyFromPublicProfile: async (hmId, location) => {
    try {
      if (!supabase) {
        throw new Error('Supabase not configured');
      }

      const { data, error } = await supabase.functions.invoke('public-emergency', {
        body: {
          hm_id: hmId,
          location: location,
          timestamp: new Date().toISOString()
        }
      });
      
      if (error) {
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Edge Function error:', error);
      throw error;
    }
  }
};

export const getGeolocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        reject(error);
      }
    );
  });
};