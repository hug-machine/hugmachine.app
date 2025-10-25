import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Heart, Shield, Users } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/use-toast';
import { storage } from '../lib/storage';

const Landing = () => {
  const [hmId, setHmId] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSearch = (e) => {
    e.preventDefault();
    
    if (!hmId.trim()) {
      toast({
        title: "Campo vazio",
        description: "Por favor, digite um HM-ID para buscar",
        variant: "destructive"
      });
      return;
    }

    const profile = storage.getProfileByHmId(hmId.trim().toUpperCase());
    
    if (profile) {
      navigate(`/perfil/${hmId.trim().toUpperCase()}`);
    } else {
      toast({
        title: "HM-ID não encontrado",
        description: "Verifique o código e tente novamente",
        variant: "destructive"
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>HugMachine Platform - Segurança para Pessoas Autistas</title>
        <meta name="description" content="Plataforma de segurança e suporte para pessoas autistas em situações de crise. Conecte-se, proteja-se, seja acolhido." />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="p-4 md:p-6">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2"
            >
              <div className="w-10 h-10 rounded-full hugmach-gradient flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                HugMachine
              </span>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex gap-3"
            >
              <Button 
                onClick={() => navigate('/login')}
                variant="outline"
                className="border-2 border-blue-500 text-blue-600 hover:bg-blue-50"
              >
                Entrar
              </Button>
              <Button 
                onClick={() => navigate('/cadastro')}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
              >
                Cadastrar
              </Button>
            </motion.div>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Segurança e Acolhimento
              </h1>
              <p className="text-xl md:text-2xl text-gray-700">
                Plataforma de suporte para pessoas autistas em crises
              </p>
            </motion.div>

            {/* Search Box */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="max-w-2xl mx-auto"
            >
              <form onSubmit={handleSearch} className="hugmach-card p-6 space-y-4">
                <div className="flex items-center gap-2 text-blue-600 mb-2">
                  <Search className="w-5 h-5" />
                  <span className="font-semibold">Buscar por HM-ID</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={hmId}
                    onChange={(e) => setHmId(e.target.value.toUpperCase())}
                    placeholder="Ex: HM-ABC12345"
                    className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none text-lg"
                  />
                  <Button 
                    type="submit"
                    size="lg"
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                  >
                    Buscar
                  </Button>
                </div>
                <p className="text-sm text-gray-600">
                  Digite o código HM-ID para acessar o perfil público
                </p>
              </form>
            </motion.div>

            {/* Features */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid md:grid-cols-3 gap-6 mt-12"
            >
              <div className="hugmach-card p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-bold text-lg">Proteção 24/7</h3>
                <p className="text-gray-600 text-sm">
                  Sistema de emergência sempre disponível
                </p>
              </div>

              <div className="hugmach-card p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mx-auto">
                  <Heart className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-bold text-lg">Acolhimento</h3>
                <p className="text-gray-600 text-sm">
                  Suporte personalizado e empático
                </p>
              </div>

              <div className="hugmach-card p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center mx-auto">
                  <Users className="w-6 h-6 text-pink-600" />
                </div>
                <h3 className="font-bold text-lg">Comunidade</h3>
                <p className="text-gray-600 text-sm">
                  Rede de apoio e compreensão
                </p>
              </div>
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="pt-8"
            >
              <Button 
                size="lg"
                onClick={() => navigate('/cadastro')}
                className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-lg px-8 py-6"
              >
                Criar Meu Perfil Agora 💙
              </Button>
            </motion.div>
          </div>
        </main>

        {/* Footer */}
        <footer className="p-6 text-center text-gray-600 text-sm">
          <p>© 2025 HugMachine Platform - Feito com 💙 para a comunidade autista</p>
        </footer>
      </div>
    </>
  );
};

export default Landing;