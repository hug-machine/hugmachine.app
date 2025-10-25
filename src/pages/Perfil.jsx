import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageSquare, Phone, ArrowLeft, User, Brain, Package, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/use-toast';
import { storage } from '../lib/storage';
import { webhooks, getGeolocation } from '../lib/webhooks';

const Perfil = () => {
  const { hmId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = () => {
      const foundProfile = storage.getProfileByHmId(hmId);
      setProfile(foundProfile);
      setLoading(false);
    };

    loadProfile();
  }, [hmId]);

  const handleWhatsApp = () => {
    const whatsappNumber = '5511999999999'; // Replace with actual number
    const message = encodeURIComponent(`HUGMACH ${hmId}`);
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  const handleEmergencyContact = async () => {
    try {
      const location = await getGeolocation();
      await webhooks.notifyFromPublicProfile(hmId, location);
      
      toast({
        title: "Contato acionado! 📞",
        description: "O contato de emergência foi notificado"
      });
    } catch (error) {
      toast({
        title: "Contato acionado! 📞",
        description: "Tentando notificar o contato de emergência"
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full hugmach-gradient flex items-center justify-center mx-auto animate-pulse">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-600">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Perfil não encontrado</h1>
          <p className="text-gray-600">
            O HM-ID <span className="font-mono font-semibold">{hmId}</span> não existe ou foi desativado.
          </p>
          <Button onClick={() => navigate('/')}>
            Voltar para início
          </Button>
        </div>
      </div>
    );
  }

  const data = profile.profile_data;
  const pronoun = data.pronoun === 'ele' ? 'dele' : data.pronoun === 'ela' ? 'dela' : 'delu';

  return (
    <>
      <Helmet>
        <title>{data.name} - Perfil HugMachine</title>
        <meta name="description" content={`Perfil de segurança de ${data.name} na HugMachine Platform`} />
      </Helmet>

      <div className="min-h-screen p-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <div className="max-w-3xl mx-auto space-y-6">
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
              Esta pessoa autista pode precisar de suporte
            </p>
          </motion.div>

          {/* Profile Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="hugmach-card p-6 space-y-4"
          >
            <div className="flex items-center gap-3 pb-4 border-b">
              <User className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-800">Informações Básicas</h2>
            </div>
            <div className="space-y-3">
              <div>
                <span className="font-semibold text-gray-700">Nome:</span>
                <p className="text-lg text-gray-800">{data.name}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Pronome:</span>
                <p className="text-lg text-gray-800 capitalize">{pronoun}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-700">HM-ID:</span>
                <p className="text-lg font-mono text-blue-600">{profile.hm_id}</p>
              </div>
            </div>
          </motion.div>

          {/* How to Help */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="hugmach-card p-6 space-y-4"
          >
            <div className="flex items-center gap-3 pb-4 border-b">
              <Brain className="w-6 h-6 text-purple-600" />
              <h2 className="text-xl font-bold text-gray-800">Como Ajudar</h2>
            </div>
            
            {data.communication_crisis && (
              <div className="space-y-2">
                <span className="font-semibold text-gray-700">Comunicação durante crise:</span>
                <p className="text-gray-800">
                  {data.communication_crisis === 'verbal' && 'Consegue falar normalmente'}
                  {data.communication_crisis === 'dificuldade' && 'Tem dificuldade para falar'}
                  {data.communication_crisis === 'nao_verbal' && 'Não consegue falar'}
                  {data.communication_crisis === 'alternativa' && 'Usa comunicação alternativa'}
                </p>
              </div>
            )}

            {data.regulation_strategies && data.regulation_strategies.length > 0 && (
              <div className="space-y-2">
                <span className="font-semibold text-gray-700">Estratégias que ajudam:</span>
                <ul className="list-disc list-inside space-y-1 text-gray-800">
                  {data.regulation_strategies.map((strategy, idx) => (
                    <li key={idx} className="capitalize">
                      {strategy.replace(/_/g, ' ')}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data.effective_strategies && data.effective_strategies.length > 0 && (
              <div className="space-y-2">
                <span className="font-semibold text-gray-700">O que funciona para acalmar:</span>
                <ul className="list-disc list-inside space-y-1 text-gray-800">
                  {data.effective_strategies.map((strategy, idx) => (
                    <li key={idx} className="capitalize">
                      {strategy.replace(/_/g, ' ')}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>

          {/* Comfort Object */}
          {data.comfort_object && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="hugmach-card p-6 space-y-4"
            >
              <div className="flex items-center gap-3 pb-4 border-b">
                <Package className="w-6 h-6 text-pink-600" />
                <h2 className="text-xl font-bold text-gray-800">Objeto de Conforto</h2>
              </div>
              <p className="text-lg text-gray-800">{data.comfort_object}</p>
            </motion.div>
          )}

          {/* Medical Info */}
          {data.medical_info && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="hugmach-card p-6 space-y-4"
            >
              <div className="flex items-center gap-3 pb-4 border-b">
                <AlertCircle className="w-6 h-6 text-red-600" />
                <h2 className="text-xl font-bold text-gray-800">Informações Médicas</h2>
              </div>
              <p className="text-gray-800 whitespace-pre-wrap">{data.medical_info}</p>
            </motion.div>
          )}

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-3"
          >
            <Button
              onClick={handleWhatsApp}
              size="lg"
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
            >
              <MessageSquare className="w-5 h-5 mr-2" />
              💬 Falar com HugMach AI
            </Button>

            <Button
              onClick={handleEmergencyContact}
              size="lg"
              variant="destructive"
              className="w-full"
            >
              <Phone className="w-5 h-5 mr-2" />
              🚨 Acionar Contato de Emergência
            </Button>
          </motion.div>

          {/* Educational Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="hugmach-card p-6 space-y-4 bg-gradient-to-br from-blue-50 to-purple-50"
          >
            <h3 className="font-bold text-lg text-gray-800">💙 Sobre o Autismo</h3>
            <div className="space-y-3 text-sm text-gray-700">
              <p>
                <strong>Crises autistas</strong> são respostas naturais a sobrecarga sensorial, emocional ou cognitiva. 
                Não são birras ou falta de educação.
              </p>
              <p>
                <strong>Como ajudar:</strong> Seja paciente, respeite o espaço da pessoa, fale com calma, 
                reduza estímulos (luzes, sons), e siga as orientações acima.
              </p>
              <p>
                <strong>Empatia salva vidas.</strong> Obrigado por estar aqui e ajudar! 💙
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Perfil;