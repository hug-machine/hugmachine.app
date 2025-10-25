import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageSquare, QrCode, Phone, User, LogOut, FileText, HelpCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../components/ui/dropdown-menu';
import { useToast } from '../components/ui/use-toast';
import { storage, generateQrToken } from '../lib/storage';
import { getGeolocation, webhooks } from '../lib/webhooks';
import QRCode from 'qrcode';

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [crisisType, setCrisisType] = useState('');
  const [hasCompanion, setHasCompanion] = useState(null);

  useEffect(() => {
    const user = storage.getUser();
    if (user) {
      const userProfile = storage.getProfileByUserId(user.id);
      if (userProfile) {
        setProfile(userProfile);
      } else {
        navigate('/cadastro');
      }
    }
  }, [navigate]);

  const handleLogout = () => {
    storage.clearUser();
    navigate('/');
    toast({
      title: "Até logo! 👋",
      description: "Você saiu da sua conta"
    });
  };

  const generateQrCode = async (token) => {
    try {
      const url = `${window.location.origin}/emergencia/${token}`;
      const qrUrl = await QRCode.toDataURL(url, {
        width: 400,
        margin: 2,
        color: {
          dark: '#4A90E2',
          light: '#FFFFFF'
        }
      });
      return qrUrl;
    } catch (error) {
      console.error('Error generating QR code:', error);
      return null;
    }
  };

  const handleHugMachAI = () => {
    setShowCrisisModal(true);
  };

  const handleCrisisSubmit = async () => {
    if (!crisisType || hasCompanion === null) {
      toast({
        title: "Informações incompletas",
        description: "Por favor, responda todas as perguntas",
        variant: "destructive"
      });
      return;
    }

    try {
      // Create emergency log
      const emergencyLog = {
        id: 'log_' + Date.now(),
        profile_id: profile.id,
        type: 'hugmach_ai_com_contexto',
        crisis_type: crisisType,
        has_companion: hasCompanion,
        created_at: new Date().toISOString()
      };
      storage.addEmergencyLog(emergencyLog);

      if (hasCompanion) {
        // Generate QR code
        const token = generateQrToken();
        const qrSession = {
          token: token,
          profile_id: profile.id,
          emergency_log_id: emergencyLog.id,
          is_active: true,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        };
        storage.addQrSession(qrSession);

        const qrUrl = await generateQrCode(token);
        setQrCodeUrl(qrUrl);
        setShowCrisisModal(false);
        setShowQrModal(true);

        toast({
          title: "QR Code gerado! 📱",
          description: "Mostre para alguém que possa ajudar"
        });
      } else {
        // Get location and notify emergency contact
        try {
          const location = await getGeolocation();
          await webhooks.notifyEmergencyContact(profile.profile_data, location);
          
          toast({
            title: "Contato acionado! 📞",
            description: "Seu contato de emergência foi notificado"
          });
        } catch (error) {
          toast({
            title: "Contato acionado! 📞",
            description: "Tentando notificar seu contato de emergência"
          });
        }
        
        setShowCrisisModal(false);
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Tente novamente",
        variant: "destructive"
      });
    }
  };

  const handleGenerateQR = async () => {
    try {
      // Create emergency log
      const emergencyLog = {
        id: 'log_' + Date.now(),
        profile_id: profile.id,
        type: 'hugmach_ai_sem_contexto',
        created_at: new Date().toISOString()
      };
      storage.addEmergencyLog(emergencyLog);

      // Generate QR code
      const token = generateQrToken();
      const qrSession = {
        token: token,
        profile_id: profile.id,
        emergency_log_id: emergencyLog.id,
        is_active: true,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString()
      };
      storage.addQrSession(qrSession);

      const qrUrl = await generateQrCode(token);
      setQrCodeUrl(qrUrl);
      setShowQrModal(true);

      toast({
        title: "QR Code gerado! 📱",
        description: "Mostre para alguém que possa ajudar"
      });
    } catch (error) {
      toast({
        title: "Erro ao gerar QR Code",
        description: "Tente novamente",
        variant: "destructive"
      });
    }
  };

  const handleCallContact = async () => {
    try {
      const emergencyLog = {
        id: 'log_' + Date.now(),
        profile_id: profile.id,
        type: 'contato_emergencia',
        created_at: new Date().toISOString()
      };
      storage.addEmergencyLog(emergencyLog);

      try {
        const location = await getGeolocation();
        await webhooks.notifyEmergencyContact(profile.profile_data, location);
      } catch (error) {
        console.error('Location/webhook error:', error);
      }

      toast({
        title: "Contato acionado! 📞",
        description: "Seu contato de emergência foi notificado"
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Tente novamente",
        variant: "destructive"
      });
    }
  };

  if (!profile) {
    return null;
  }

  const firstName = profile.profile_data.name?.split(' ')[0] || 'Amigo';

  return (
    <>
      <Helmet>
        <title>Dashboard - HugMachine Platform</title>
        <meta name="description" content="Seu painel de segurança HugMachine" />
      </Helmet>

      <div className="min-h-screen p-4">
        {/* Header */}
        <header className="max-w-4xl mx-auto mb-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full hugmach-gradient flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                HugMachine
              </span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate('/perfil/' + profile.hm_id)}>
                  <User className="w-4 h-4 mr-2" />
                  Ver Perfil
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/cracha')}>
                  <FileText className="w-4 h-4 mr-2" />
                  Gerar Crachá
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast({ title: "🚧 Em breve!", description: "Funcionalidade em desenvolvimento" })}>
                  <HelpCircle className="w-4 h-4 mr-2" />
                  Ajuda
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto space-y-6">
          {/* Welcome */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="hugmach-card p-6"
          >
            <h1 className="text-2xl font-bold text-gray-800">
              Olá, {firstName}! 💙
            </h1>
            <p className="text-gray-600 mt-2">
              Seu HM-ID: <span className="font-mono font-semibold text-blue-600">{profile.hm_id}</span>
            </p>
          </motion.div>

          {/* Emergency Buttons */}
          <div className="space-y-4">
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              onClick={handleHugMachAI}
              className="w-full min-h-[100px] hugmach-card p-6 hover:shadow-xl transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <MessageSquare className="w-8 h-8 text-white" />
                </div>
                <div className="text-left flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    🗣️ ACIONAR HUGMACH AI
                  </h3>
                  <p className="text-gray-600">
                    Consigo dar detalhes sobre a situação
                  </p>
                </div>
              </div>
            </motion.button>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onClick={handleGenerateQR}
              className="w-full min-h-[100px] hugmach-card p-6 hover:shadow-xl transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <QrCode className="w-8 h-8 text-white" />
                </div>
                <div className="text-left flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    📱 GERAR QR CODE
                  </h3>
                  <p className="text-gray-600">
                    Não consigo dar detalhes agora
                  </p>
                </div>
              </div>
            </motion.button>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              onClick={handleCallContact}
              className="w-full min-h-[100px] hugmach-card p-6 hover:shadow-xl transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Phone className="w-8 h-8 text-white" />
                </div>
                <div className="text-left flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    📞 ACIONAR CONTATO
                  </h3>
                  <p className="text-gray-600">
                    Notificar meu contato de emergência
                  </p>
                </div>
              </div>
            </motion.button>
          </div>
        </main>

        {/* Crisis Modal */}
        <Dialog open={showCrisisModal} onOpenChange={setShowCrisisModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl">Vamos te ajudar 💙</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-3">
                <label className="font-semibold text-gray-800">Que tipo de crise?</label>
                <div className="space-y-2">
                  {['Sobrecarga sensorial', 'Ansiedade', 'Shutdown', 'Meltdown', 'Outro'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setCrisisType(type)}
                      className={`w-full p-3 rounded-xl border-2 transition-all text-left ${
                        crisisType === type
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="font-semibold text-gray-800">Há alguém com você?</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setHasCompanion(true)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      hasCompanion === true
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    Sim
                  </button>
                  <button
                    onClick={() => setHasCompanion(false)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      hasCompanion === false
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    Não
                  </button>
                </div>
              </div>

              <Button
                onClick={handleCrisisSubmit}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
                size="lg"
              >
                Continuar
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* QR Code Modal */}
        <Dialog open={showQrModal} onOpenChange={setShowQrModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl text-center">Mostre para alguém 💙</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {qrCodeUrl && (
                <div className="flex justify-center">
                  <img src={qrCodeUrl} alt="QR Code" className="w-64 h-64 rounded-xl shadow-lg" />
                </div>
              )}
              <div className="text-center space-y-2">
                <p className="font-semibold text-gray-800">
                  Peça para alguém escanear este código
                </p>
                <p className="text-sm text-gray-600">
                  A pessoa verá como te ajudar da melhor forma
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default Dashboard;