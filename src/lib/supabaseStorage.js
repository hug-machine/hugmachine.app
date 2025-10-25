import { supabase } from './supabase.js';

// Funções para usuários (usando auth.users do Supabase)
export const userStorage = {
  // Obter usuário atual autenticado
  async getCurrentUser() {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase.auth.getUser();
    const user = data?.user || null;
    
    if (error) {
      if (error.name === 'AuthSessionMissingError') {
        // Sem sessão atual — retornar null silenciosamente
        return null;
      }
      console.error('Error getting current user:', error);
      throw error;
    }

    return user;
  },

  // Login com Google (mock para desenvolvimento)
  async signInWithGoogle() {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/login',
        skipBrowserRedirect: true,
      }
    });

    if (error) {
      console.error('Error signing in with Google:', error);
      throw error;
    }

    return data;
  }
};

// Funções para perfis
export const profileStorage = {
  // Criar perfil
  async createProfile(profileData) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase
      .from('profiles')
      .insert({
        user_id: profileData.user_id,
        hm_id: profileData.hm_id,
        apelido: profileData.apelido,
        nome_completo: profileData.nome_completo,
        pronome: profileData.pronome,
        tipo_cadastro: profileData.tipo_cadastro,
        profile_data: profileData.profile_data
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating profile:', error);
      throw error;
    }

    return data;
  },

  // Buscar perfil por user_id
  async getProfileByUserId(userId) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error getting profile by user_id:', error);
      throw error;
    }

    return data;
  },

  // Buscar perfil por hm_id
  async getProfileByHmId(hmId) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('hm_id', hmId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error getting profile by hm_id:', error);
      throw error;
    }

    return data;
  },

  // Atualizar perfil
  async updateProfile(profileId, profileData) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const updateData = {};
    if (profileData.apelido) updateData.apelido = profileData.apelido;
    if (profileData.nome_completo) updateData.nome_completo = profileData.nome_completo;
    if (profileData.pronome) updateData.pronome = profileData.pronome;
    if (profileData.profile_data) updateData.profile_data = profileData.profile_data;

    const { data, error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', profileId)
      .select()
      .single();

    if (error) {
      console.error('Error updating profile:', error);
      throw error;
    }

    return data;
  },

  // Gerar HM-ID único
  async generateHmId() {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase.rpc('generate_hm_id');

    if (error) {
      console.error('Error generating HM-ID:', error);
      throw error;
    }

    return data;
  }
};

// Funções para contatos de emergência
export const emergencyContactStorage = {
  // Criar contato de emergência
  async createEmergencyContact(contactData) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase
      .from('emergency_contacts')
      .insert({
        profile_id: contactData.profile_id,
        nome: contactData.nome,
        telefone: contactData.telefone,
        relacao: contactData.relacao,
        is_primary: contactData.is_primary || true
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating emergency contact:', error);
      throw error;
    }

    return data;
  },

  // Buscar contatos de emergência por profile_id
  async getEmergencyContactsByProfileId(profileId) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase
      .from('emergency_contacts')
      .select('*')
      .eq('profile_id', profileId)
      .eq('is_active', true)
      .order('is_primary', { ascending: false });

    if (error) {
      console.error('Error getting emergency contacts:', error);
      throw error;
    }

    return data || [];
  }
};

// Funções para logs de emergência
export const emergencyLogStorage = {
  // Criar log de emergência
  async createEmergencyLog(logData) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase
      .from('emergency_logs')
      .insert({
        profile_id: logData.profile_id,
        tipo_acionamento: logData.tipo_acionamento,
        acionado_por: logData.acionado_por,
        dados_contexto: logData.dados_contexto,
        latitude: logData.latitude,
        longitude: logData.longitude,
        location_accuracy: logData.location_accuracy,
        session_token: logData.session_token,
        metadata: logData.metadata || {}
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating emergency log:', error);
      throw error;
    }

    return data;
  },

  // Buscar logs de emergência por profile_id
  async getEmergencyLogsByProfileId(profileId) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase
      .from('emergency_logs')
      .select('*')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error getting emergency logs:', error);
      throw error;
    }

    return data || [];
  }
};

// Funções para sessões QR
export const qrSessionStorage = {
  // Criar sessão QR temporária
  async createTempQrSession(profileId, emergencyLogId = null, durationHours = 4) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase.rpc('create_temp_qr_session', {
      p_profile_id: profileId,
      p_emergency_log_id: emergencyLogId,
      p_duration_hours: durationHours
    });

    if (error) {
      console.error('Error creating temp QR session:', error);
      throw error;
    }

    return data[0]; // A função retorna um array com um objeto
  },

  // Buscar sessão QR por token
  async getQrSessionByToken(sessionToken) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase
      .from('temp_qr_sessions')
      .select(`
        *,
        profiles (
          hm_id,
          apelido,
          nome_completo,
          pronome,
          profile_data
        )
      `)
      .eq('session_token', sessionToken)
      .eq('is_active', true)
      .gte('expires_at', new Date().toISOString())
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error getting QR session:', error);
      throw error;
    }

    return data;
  },

  // Marcar sessão QR como usada
  async markQrSessionAsUsed(sessionToken) {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { data, error } = await supabase
      .from('temp_qr_sessions')
      .update({
        used_at: new Date().toISOString()
      })
      .eq('session_token', sessionToken)
      .select()
      .single();

    if (error) {
      console.error('Error marking QR session as used:', error);
      throw error;
    }

    return data;
  }
};

// Função utilitária para verificar se o Supabase está configurado
export const isSupabaseConfigured = () => {
  return !!supabase;
};

// Função para migrar dados do localStorage para o Supabase
export const migrateFromLocalStorage = async () => {
  if (!supabase) {
    console.warn('Supabase not configured, skipping migration');
    return;
  }

  try {
    // Migrar usuário
    const localUser = JSON.parse(localStorage.getItem('hugmach_user') || 'null');
    if (localUser) {
      await userStorage.upsertUser(localUser);
    }

    // Migrar perfis
    const localProfiles = JSON.parse(localStorage.getItem('hugmach_profiles') || '[]');
    for (const profile of localProfiles) {
      try {
        await profileStorage.createProfile({
          user_id: profile.user_id,
          hm_id: profile.hm_id,
          profile_data: profile.profile_data
        });
      } catch (error) {
        if (error.code !== '23505') { // Ignore duplicate key errors
          console.error('Error migrating profile:', error);
        }
      }
    }

    // Migrar contatos de emergência
    const localContacts = JSON.parse(localStorage.getItem('hugmach_emergency_contacts') || '[]');
    for (const contact of localContacts) {
      try {
        // Buscar profile_id pelo hm_id ou user_id
        const profile = await profileStorage.getProfileByUserId(contact.user_id || localUser?.id);
        if (profile) {
          await emergencyContactStorage.createEmergencyContact({
            profile_id: profile.id,
            name: contact.name,
            phone: contact.phone,
            relationship: contact.relationship
          });
        }
      } catch (error) {
        console.error('Error migrating emergency contact:', error);
      }
    }

    console.log('Migration from localStorage completed successfully');
  } catch (error) {
    console.error('Error during migration:', error);
  }
};