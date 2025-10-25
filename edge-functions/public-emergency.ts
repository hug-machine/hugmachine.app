import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

serve(async (req) => {
  try {
    const { hm_id, location, timestamp } = await req.json()
    
    // URL do webhook N8N (configurada como secret no Supabase)
    const n8nWebhookUrl = Deno.env.get('N8N_PUBLIC_EMERGENCY_WEBHOOK_URL')
    
    if (!n8nWebhookUrl) {
      throw new Error('N8N public emergency webhook URL not configured')
    }
    
    // Preparar dados para enviar ao N8N
    const webhookData = {
      hm_id: hm_id,
      location: location,
      timestamp: timestamp,
      event_type: 'public_emergency'
    }
    
    // Fazer chamada para o webhook N8N
    const n8nResponse = await fetch(n8nWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(webhookData)
    })
    
    if (!n8nResponse.ok) {
      throw new Error(`N8N webhook failed: ${n8nResponse.status}`)
    }
    
    const n8nResult = await n8nResponse.json()
    
    console.log('N8N public emergency webhook called successfully:', {
      webhook_url: n8nWebhookUrl,
      data_sent: webhookData,
      n8n_response: n8nResult
    })
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'N8N public emergency webhook triggered successfully',
        n8n_response: n8nResult
      }),
      { 
        headers: { "Content-Type": "application/json" },
        status: 200
      }
    )
    
  } catch (error) {
    console.error('Error in public-emergency Edge Function:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { "Content-Type": "application/json" },
        status: 500
      }
    )
  }
})