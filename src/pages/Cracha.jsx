import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Download, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/use-toast';
import { storage } from '../lib/storage';
import QRCode from 'qrcode';

const Cracha = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    const user = storage.getUser();
    if (!user) {
      navigate('/login');
      return;
    }

    const userProfile = storage.getProfileByUserId(user.id);
    if (!userProfile) {
      navigate('/cadastro');
      return;
    }

    setProfile(userProfile);
    generateQrCode(userProfile.hm_id);
  }, [navigate]);

  const generateQrCode = async (hmId) => {
    try {
      const url = `${window.location.origin}/perfil/${hmId}`;
      const qrUrl = await QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#4A90E2',
          light: '#FFFFFF'
        }
      });
      setQrCodeUrl(qrUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const handleDownload = () => {
    toast({
      title: "🚧 Em breve!",
      description: "Funcionalidade de download será implementada em breve"
    });
  };

  if (!profile) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Crachá - HugMachine Platform</title>
        <meta name="description" content="Gere seu crachá de identificação HugMachine" />
      </Helmet>

      <div className="min-h-screen p-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <div className="max-w-2xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-2"
          >
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Seu Crachá HugMachine
            </h1>
            <p className="text-gray-600">
              Imprima e leve sempre com você para maior segurança
            </p>
          </motion.div>

          {/* Badge Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="hugmach-card p-8 space-y-6"
          >
            {/* Header */}
            <div className="text-center space-y-3 pb-6 border-b-2 border-dashed border-gray-300">
              <div className="w-16 h-16 rounded-full hugmach-gradient flex items-center justify-center mx-auto">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                HugMachine
              </h2>
              <p className="text-sm text-gray-600">Plataforma de Segurança Autista</p>
            </div>

            {/* Profile Info */}
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Nome</p>
                <p className="text-2xl font-bold text-gray-800">{profile.profile_data.name}</p>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">HM-ID</p>
                <p className="text-xl font-mono font-bold text-blue-600">{profile.hm_id}</p>
              </div>
            </div>

            {/* QR Code */}
            {qrCodeUrl && (
              <div className="flex flex-col items-center space-y-3 py-6 border-y-2 border-dashed border-gray-300">
                <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48 rounded-xl shadow-lg" />
                <p className="text-sm text-gray-600 text-center max-w-xs">
                  Escaneie para acessar meu perfil de segurança
                </p>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded space-y-2">
              <p className="font-semibold text-blue-900">💙 Em caso de emergência:</p>
              <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                <li>Mostre este crachá para alguém</li>
                <li>Peça para escanear o QR Code</li>
                <li>A pessoa verá como te ajudar</li>
              </ul>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-gray-500 pt-4 border-t border-gray-200">
              <p>Sou autista e posso precisar de ajuda em crises</p>
              <p className="mt-1">Por favor, seja paciente e empático 💙</p>
            </div>
          </motion.div>

          {/* Download Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              onClick={handleDownload}
              size="lg"
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
            >
              <Download className="w-5 h-5 mr-2" />
              Baixar Crachá (PDF)
            </Button>
          </motion.div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="hugmach-card p-6 space-y-3"
          >
            <h3 className="font-bold text-gray-800">💡 Dicas de uso</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>✅ Imprima em papel resistente ou plastifique</li>
              <li>✅ Leve sempre com você em passeios e viagens</li>
              <li>✅ Pode ser usado como cordão ou cartão de bolso</li>
              <li>✅ Mantenha o QR Code sempre visível e limpo</li>
            </ul>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Cracha;