import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageSquare, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/use-toast';
import { storage } from '../lib/storage';

const Emergencia = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [used, setUsed] = useState(false);

  useEffect(() => {
    const loadSession = () => {
      const qrSession = storage.getQrSession(token);
      
      if (!qrSession) {
        setLoading(false);
        return;
      }

      // Check if expired
      const expiresAt = new Date(qrSession.expires_at);
      const now = new Date();
      
      if (!qrSession.is_active || now > expiresAt) {
        // Redirect to public profile
        const sessionProfile = storage.getProfiles().find(p => p.id === qrSession.profile_id);
        if (sessionProfile) {
          navigate(`/perfil/${sessionProfile.hm_id}`);
        }
        return;
      }

      setSession(qrSession);
      
      // Load profile
      const sessionProfile = storage.getProfiles().find(p => p.id === qrSession.profile_id);
      setProfile(sessionProfile);
      setLoading(false);
    };

    loadSession();
  }, [token, navigate]);

  const handleWhatsApp = () => {
    if (!profile) return;

    // Mark as used
    storage.updateQrSession(token, {
      used_at: new Date().toISOString(),
      is_active: false
    });
    setUsed(true);

    const whatsappNumber = '5511999999999'; // Replace with actual number
    const message = encodeURIComponent(`HUGMACH EMERGÊNCIA ${profile.hm_id} - Estou ajudando alguém em crise`);
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');

    toast({
      title: "Obrigado por ajudar! 💙",
      description: "Você está fazendo a diferença"
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full hugmach-gradient flex items-center justify-center mx-auto animate-pulse">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!session || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Link inválido ou expirado</h1>
          <p className="text-gray-600">
            Este QR Code não é mais válido. Por favor, solicite um novo código.
          </p>
          <Button onClick={() => navigate('/')}>
            Ir para início
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Emergência - HugMachine Platform</title>
        <meta name="description" content="Página de emergência HugMachine" />
      </Helmet>

      <div className="min-h-screen p-4 flex items-center justify-center">
        <div className="max-w-2xl w-full space-y-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="hugmach-card p-8 text-center space-y-4"
          >
            <div className="w-20 h-20 rounded-full hugmach-gradient flex items-center justify-center mx-auto">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              💙 Obrigado por ajudar
            </h1>
            <p className="text-lg text-gray-700">
              Você está fazendo a diferença na vida de alguém
            </p>
          </motion.div>

          {/* Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="hugmach-card p-6 space-y-4"
          >
            <h2 className="text-xl font-bold text-gray-800">
              Esta pessoa autista está em crise e precisa de ajuda
            </h2>
            
            <div className="space-y-3 text-gray-700">
              <p>
                <strong>Nome:</strong> {profile.profile_data.name}
              </p>
              <p>
                <strong>HM-ID:</strong> <span className="font-mono text-blue-600">{profile.hm_id}</span>
              </p>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded space-y-2">
              <p className="font-semibold text-blue-900">💡 Como você pode ajudar:</p>
              <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                <li>Mantenha a calma e seja paciente</li>
                <li>Fale com voz suave e tranquila</li>
                <li>Reduza estímulos (luzes, sons, multidão)</li>
                <li>Respeite o espaço pessoal</li>
                <li>Siga as orientações do perfil completo</li>
              </ul>
            </div>
          </motion.div>

          {/* Action Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            {!used ? (
              <Button
                onClick={handleWhatsApp}
                size="lg"
                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-lg py-6"
              >
                <MessageSquare className="w-6 h-6 mr-2" />
                Conectar com HugMach AI via WhatsApp
              </Button>
            ) : (
              <div className="hugmach-card p-6 text-center space-y-3">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto" />
                <p className="font-semibold text-gray-800">Conexão estabelecida!</p>
                <p className="text-sm text-gray-600">
                  Você será redirecionado para o WhatsApp
                </p>
              </div>
            )}

            <Button
              onClick={() => navigate(`/perfil/${profile.hm_id}`)}
              variant="outline"
              size="lg"
              className="w-full"
            >
              Ver perfil completo com mais informações
            </Button>
          </motion.div>

          {/* Educational Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="hugmach-card p-6 space-y-3 bg-gradient-to-br from-purple-50 to-pink-50"
          >
            <h3 className="font-bold text-gray-800">💙 Sobre crises autistas</h3>
            <p className="text-sm text-gray-700">
              Crises autistas (meltdowns/shutdowns) são respostas involuntárias a sobrecarga sensorial, 
              emocional ou cognitiva. <strong>Não são birras</strong> e a pessoa não tem controle total sobre elas.
            </p>
            <p className="text-sm text-gray-700">
              Sua empatia e paciência podem fazer toda a diferença. Obrigado por estar aqui! 💙
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Emergencia;