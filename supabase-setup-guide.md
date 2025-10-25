# Guia de Configuração: Edge Functions + N8N Webhooks

## Visão Geral
Este projeto usa **Edge Functions do Supabase** que fazem chamadas para **webhooks do N8N**. As Edge Functions servem como uma camada intermediária que:
- Recebe dados da aplicação React
- Processa e formata os dados
- Chama os webhooks do N8N
- **NÃO envia emails ou SMS diretamente**

## Configuração no Supabase Dashboard

### 1. Acesse o Painel do Supabase
- Vá para [https://supabase.com/dashboard](https://supabase.com/dashboard)
- Selecione seu projeto: `nroqtkycpeaxkdebhnfk`

### 2. Configure as Secrets (Variáveis de Ambiente)
Vá em **Settings > Edge Functions > Environment Variables** e adicione:

```
N8N_EMERGENCY_WEBHOOK_URL=https://sua-instancia-n8n.com/webhook/emergency
N8N_PUBLIC_EMERGENCY_WEBHOOK_URL=https://sua-instancia-n8n.com/webhook/public-emergency
```

### 3. Criar as Edge Functions

#### Edge Function: emergency-contact
- Vá em **Edge Functions** > **Create a new function**
- Nome: `emergency-contact`
- Cole o código do arquivo: `edge-functions/emergency-contact.ts`

#### Edge Function: public-emergency
- Vá em **Edge Functions** > **Create a new function**
- Nome: `public-emergency`
- Cole o código do arquivo: `edge-functions/public-emergency.ts`

### 4. Deploy das Functions
- Clique em **Deploy function** para cada uma
- Aguarde o deploy ser concluído

## Fluxo de Dados

```
React App → Supabase Edge Function → N8N Webhook → Suas automações
```

### Para Emergências com Perfil Completo:
```json
{
  "profile_data": {
    "name": "Nome da pessoa",
    "emergency_contact": "contato@email.com",
    "medical_info": "Informações médicas"
  },
  "location": {
    "latitude": -23.5505,
    "longitude": -46.6333,
    "accuracy": 10
  },
  "timestamp": "2025-01-19T10:30:00.000Z",
  "event_type": "emergency_contact"
}
```

### Para Emergências Públicas (QR Code):
```json
{
  "hm_id": "HM123456",
  "location": {
    "latitude": -23.5505,
    "longitude": -46.6333,
    "accuracy": 10
  },
  "timestamp": "2025-01-19T10:30:00.000Z",
  "event_type": "public_emergency"
}
```

## Configuração no N8N

### Webhook 1: Emergency Contact
- URL: `https://sua-instancia-n8n.com/webhook/emergency`
- Método: POST
- Recebe: dados do perfil + localização

### Webhook 2: Public Emergency
- URL: `https://sua-instancia-n8n.com/webhook/public-emergency`
- Método: POST
- Recebe: HM ID + localização

## Testando

### No Supabase Dashboard:
1. Vá em **Edge Functions**
2. Selecione a função
3. Use **Invoke function** com dados de teste

### Na Aplicação:
- As funções são chamadas automaticamente quando:
  - Usuário aciona botão de emergência (emergency-contact)
  - Alguém escaneia QR code e aciona emergência (public-emergency)

## Logs e Monitoramento

### Supabase Logs:
- **Edge Functions > Logs** para ver execuções
- **Edge Functions > Metrics** para performance

### N8N Logs:
- Verifique execuções dos workflows
- Monitore webhooks recebidos

## Troubleshooting

### Edge Function não executa:
1. Verifique se as secrets estão configuradas
2. Confirme se as URLs do N8N estão corretas
3. Veja logs no Supabase Dashboard

### N8N não recebe dados:
1. Teste URL do webhook diretamente
2. Verifique se N8N está rodando
3. Confirme formato dos dados enviados

### Aplicação não chama Edge Function:
1. Verifique arquivo `.env` local
2. Confirme se `VITE_SUPABASE_EDGE_FUNCTION_URL` está correto
3. Veja console do navegador para erros