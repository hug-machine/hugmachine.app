-- ============================================
-- HUGMACHINE PLATFORM - SUPABASE SCHEMA
-- ============================================
-- Autenticação: Google OAuth (nativo do Supabase)
-- Database: PostgreSQL
-- ============================================

-- EXTENSÕES NECESSÁRIAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- TABELA: profiles
-- Armazena perfis dos usuários autistas
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  hm_id TEXT UNIQUE NOT NULL,
  
  -- Dados básicos
  apelido TEXT NOT NULL,
  nome_completo TEXT NOT NULL,
  pronome TEXT CHECK (pronome IN ('ele', 'ela', 'elu', 'nao-especificado')),
  
  -- Tipo de cadastro
  tipo_cadastro TEXT NOT NULL CHECK (tipo_cadastro IN ('autocadastro', 'cuidador')),
  
  -- Dados completos do questionário (JSONB para flexibilidade)
  profile_data JSONB NOT NULL DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Índices para busca rápida
  CONSTRAINT unique_user_profile UNIQUE (user_id)
);

-- Índices para otimização
CREATE INDEX idx_profiles_hm_id ON profiles(hm_id);
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_tipo_cadastro ON profiles(tipo_cadastro);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- TABELA: emergency_contacts
-- Contatos de emergência cadastrados
-- ============================================
CREATE TABLE emergency_contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Dados do contato
  nome TEXT NOT NULL,
  telefone TEXT NOT NULL,
  relacao TEXT NOT NULL,
  
  -- Flags
  is_primary BOOLEAN DEFAULT TRUE,
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_emergency_contacts_profile_id ON emergency_contacts(profile_id);
CREATE INDEX idx_emergency_contacts_is_primary ON emergency_contacts(profile_id, is_primary) WHERE is_primary = TRUE;

-- Trigger para emergency_contacts
CREATE TRIGGER update_emergency_contacts_updated_at
  BEFORE UPDATE ON emergency_contacts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- TABELA: emergency_logs
-- Registro de todos os acionamentos de emergência
-- ============================================
CREATE TABLE emergency_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Tipo de acionamento
  tipo_acionamento TEXT NOT NULL CHECK (tipo_acionamento IN (
    'hugmach_ai_com_contexto',
    'hugmach_ai_sem_contexto', 
    'contato_direto',
    'qr_permanente'
  )),
  
  -- Origem do acionamento
  acionado_por TEXT NOT NULL CHECK (acionado_por IN ('usuario', 'terceiro')),
  
  -- Contexto da crise (JSONB para flexibilidade)
  dados_contexto JSONB DEFAULT '{}',
  
  -- Localização (se disponível)
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  location_accuracy DECIMAL(10, 2), -- em metros
  
  -- Status do atendimento
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'em_atendimento', 'resolvido', 'cancelado')),
  
  -- IDs de sessão (para rastreamento)
  session_token TEXT UNIQUE, -- Para QR codes temporários
  whatsapp_session_id TEXT, -- ID da sessão do WhatsApp/N8N
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  
  -- Metadados adicionais
  metadata JSONB DEFAULT '{}'
);

-- Índices
CREATE INDEX idx_emergency_logs_profile_id ON emergency_logs(profile_id);
CREATE INDEX idx_emergency_logs_status ON emergency_logs(status);
CREATE INDEX idx_emergency_logs_created_at ON emergency_logs(created_at DESC);
CREATE INDEX idx_emergency_logs_session_token ON emergency_logs(session_token) WHERE session_token IS NOT NULL;
CREATE INDEX idx_emergency_logs_active ON emergency_logs(profile_id, status) WHERE status = 'ativo';

-- ============================================
-- TABELA: temp_qr_sessions
-- Sessões temporárias de QR Codes (válidas por 4 horas)
-- ============================================
CREATE TABLE temp_qr_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_token TEXT UNIQUE NOT NULL,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  emergency_log_id UUID REFERENCES emergency_logs(id) ON DELETE SET NULL,
  
  -- Controle de validade
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Dados da sessão
  session_data JSONB DEFAULT '{}'
);

-- Índices
CREATE INDEX idx_temp_qr_sessions_token ON temp_qr_sessions(session_token);
CREATE INDEX idx_temp_qr_sessions_expires ON temp_qr_sessions(expires_at);
CREATE INDEX idx_temp_qr_sessions_active ON temp_qr_sessions(profile_id, is_active) WHERE is_active = TRUE;

-- Função para limpar sessões expiradas automaticamente
CREATE OR REPLACE FUNCTION cleanup_expired_qr_sessions()
RETURNS void AS $$
BEGIN
  UPDATE temp_qr_sessions
  SET is_active = FALSE
  WHERE expires_at < NOW() AND is_active = TRUE;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNÇÕES AUXILIARES
-- ============================================

-- Função para gerar HM-ID único (formato: HM-XXXXXX)
CREATE OR REPLACE FUNCTION generate_hm_id()
RETURNS TEXT AS $$
DECLARE
  new_id TEXT;
  id_exists BOOLEAN;
BEGIN
  LOOP
    -- Gera 6 caracteres alfanuméricos aleatórios
    new_id := 'HM-' || UPPER(substring(md5(random()::text) from 1 for 6));
    
    -- Verifica se já existe
    SELECT EXISTS(SELECT 1 FROM profiles WHERE hm_id = new_id) INTO id_exists;
    
    -- Se não existe, retorna
    IF NOT id_exists THEN
      RETURN new_id;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Função para gerar session token para QR temporário
CREATE OR REPLACE FUNCTION generate_session_token()
RETURNS TEXT AS $$
BEGIN
  RETURN 'temp-' || encode(gen_random_bytes(16), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Função para criar sessão de QR temporária
CREATE OR REPLACE FUNCTION create_temp_qr_session(
  p_profile_id UUID,
  p_emergency_log_id UUID DEFAULT NULL,
  p_duration_hours INTEGER DEFAULT 4
)
RETURNS TABLE (
  session_token TEXT,
  expires_at TIMESTAMPTZ
) AS $$
DECLARE
  v_token TEXT;
  v_expires TIMESTAMPTZ;
BEGIN
  v_token := generate_session_token();
  v_expires := NOW() + (p_duration_hours || ' hours')::INTERVAL;
  
  INSERT INTO temp_qr_sessions (
    session_token,
    profile_id,
    emergency_log_id,
    expires_at
  ) VALUES (
    v_token,
    p_profile_id,
    p_emergency_log_id,
    v_expires
  );
  
  RETURN QUERY SELECT v_token, v_expires;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE temp_qr_sessions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLICIES: profiles
-- ============================================

-- Leitura pública por HM-ID (para terceiros via QR)
CREATE POLICY "Permitir leitura pública por hm_id"
  ON profiles FOR SELECT
  USING (true);

-- Usuários podem criar seu próprio perfil
CREATE POLICY "Usuários podem criar próprio perfil"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Usuários podem atualizar apenas seu próprio perfil
CREATE POLICY "Usuários podem atualizar próprio perfil"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Usuários podem deletar apenas seu próprio perfil
CREATE POLICY "Usuários podem deletar próprio perfil"
  ON profiles FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- POLICIES: emergency_contacts
-- ============================================

-- Leitura: apenas dono do perfil
CREATE POLICY "Usuários podem ler próprios contatos"
  ON emergency_contacts FOR SELECT
  USING (
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Inserção: apenas dono do perfil
CREATE POLICY "Usuários podem criar próprios contatos"
  ON emergency_contacts FOR INSERT
  WITH CHECK (
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Atualização: apenas dono do perfil
CREATE POLICY "Usuários podem atualizar próprios contatos"
  ON emergency_contacts FOR UPDATE
  USING (
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Deleção: apenas dono do perfil
CREATE POLICY "Usuários podem deletar próprios contatos"
  ON emergency_contacts FOR DELETE
  USING (
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- ============================================
-- POLICIES: emergency_logs
-- ============================================

-- Leitura: apenas dono do perfil
CREATE POLICY "Usuários podem ler próprios logs"
  ON emergency_logs FOR SELECT
  USING (
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Inserção: qualquer um pode criar (para terceiros acionarem)
CREATE POLICY "Permitir inserção de logs"
  ON emergency_logs FOR INSERT
  WITH CHECK (true);

-- Atualização: apenas dono do perfil ou sistema
CREATE POLICY "Usuários podem atualizar próprios logs"
  ON emergency_logs FOR UPDATE
  USING (
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- ============================================
-- POLICIES: temp_qr_sessions
-- ============================================

-- Leitura: público (necessário para validar QR)
CREATE POLICY "Permitir leitura pública de sessões"
  ON temp_qr_sessions FOR SELECT
  USING (true);

-- Inserção: apenas donos de perfis
CREATE POLICY "Usuários podem criar próprias sessões"
  ON temp_qr_sessions FOR INSERT
  WITH CHECK (
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Atualização: público (para marcar como usado)
CREATE POLICY "Permitir atualização de sessões"
  ON temp_qr_sessions FOR UPDATE
  USING (true);

-- ============================================
-- VIEWS ÚTEIS
-- ============================================

-- View: Perfis completos com contatos
CREATE OR REPLACE VIEW profiles_with_contacts AS
SELECT 
  p.*,
  json_agg(
    json_build_object(
      'id', ec.id,
      'nome', ec.nome,
      'telefone', ec.telefone,
      'relacao', ec.relacao,
      'is_primary', ec.is_primary
    )
  ) FILTER (WHERE ec.id IS NOT NULL) AS emergency_contacts
FROM profiles p
LEFT JOIN emergency_contacts ec ON p.id = ec.profile_id AND ec.is_active = TRUE
GROUP BY p.id;

-- View: Emergências ativas
CREATE OR REPLACE VIEW active_emergencies AS
SELECT 
  el.*,
  p.hm_id,
  p.apelido,
  p.pronome,
  p.profile_data
FROM emergency_logs el
JOIN profiles p ON el.profile_id = p.id
WHERE el.status = 'ativo'
ORDER BY el.created_at DESC;

-- ============================================
-- DADOS INICIAIS / SEEDS (OPCIONAL)
-- ============================================

-- Criar perfil de teste (descomente para usar)
/*
INSERT INTO profiles (
  user_id,
  hm_id,
  apelido,
  nome_completo,
  pronome,
  tipo_cadastro,
  profile_data
) VALUES (
  (SELECT id FROM auth.users LIMIT 1),
  'HM-TEST01',
  'Usuário Teste',
  'Usuário de Teste HugMachine',
  'elu',
  'autocadastro',
  '{
    "nivel_autonomia": "autonomo",
    "tipo_crise": ["shutdown", "sobrecarga_sensorial"],
    "comunicacao_durante_crise": ["apertar_botoes"],
    "estrategias_regulacao": ["silencio", "compressao", "escuro"],
    "objeto_conforto": "fidget spinner azul",
    "info_medica_critica": null
  }'::jsonb
);
*/

-- ============================================
-- TRIGGERS ADICIONAIS
-- ============================================

-- Trigger para garantir apenas um contato primário por perfil
CREATE OR REPLACE FUNCTION ensure_single_primary_contact()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_primary = TRUE THEN
    UPDATE emergency_contacts
    SET is_primary = FALSE
    WHERE profile_id = NEW.profile_id
      AND id != NEW.id
      AND is_primary = TRUE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_single_primary_contact
  BEFORE INSERT OR UPDATE ON emergency_contacts
  FOR EACH ROW
  WHEN (NEW.is_primary = TRUE)
  EXECUTE FUNCTION ensure_single_primary_contact();

-- ============================================
-- COMENTÁRIOS PARA DOCUMENTAÇÃO
-- ============================================

COMMENT ON TABLE profiles IS 'Perfis dos usuários autistas com dados do questionário';
COMMENT ON TABLE emergency_contacts IS 'Contatos de emergência cadastrados por perfil';
COMMENT ON TABLE emergency_logs IS 'Registro histórico de todos os acionamentos de emergência';
COMMENT ON TABLE temp_qr_sessions IS 'Sessões temporárias para QR Codes de crise (4h validade)';

COMMENT ON COLUMN profiles.profile_data IS 'JSONB contendo todas as respostas do questionário de cadastro';
COMMENT ON COLUMN emergency_logs.dados_contexto IS 'Dados contextuais da crise: tipo, detalhes, etc';
COMMENT ON COLUMN emergency_logs.session_token IS 'Token único para QR codes temporários';

-- ============================================
-- QUERIES ÚTEIS PARA TESTE
-- ============================================

/*
-- Buscar perfil por HM-ID
SELECT * FROM profiles WHERE hm_id = 'HM-123456';

-- Criar sessão temporária de QR
SELECT * FROM create_temp_qr_session(
  (SELECT id FROM profiles WHERE hm_id = 'HM-123456'),
  NULL,
  4
);

-- Listar emergências ativas
SELECT * FROM active_emergencies;

-- Limpar sessões expiradas
SELECT cleanup_expired_qr_sessions();

-- Buscar perfil completo com contatos
SELECT * FROM profiles_with_contacts WHERE hm_id = 'HM-123456';
*/

-- ============================================
-- FIM DO SCHEMA
-- ============================================