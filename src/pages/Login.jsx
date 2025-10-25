import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/use-toast';
import { storage } from '../lib/storage';
import { profileStorage, userStorage } from '../lib/supabaseStorage';

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleGoogleLogin = async () => {
    try {
      // Solicitar URL de OAuth sem redirecionar automaticamente
      const data = await userStorage.signInWithGoogle();
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      throw new Error('URL de OAuth não retornada');
    } catch (error) {
      console.error('Erro no login com Google:', error);
      // Fallback para modo offline/local quando Supabase não está configurado ou provider não habilitado
      let existingUser = storage.getUser();
      if (!existingUser) {
        existingUser = {
          id: 'user_demo_123',
          email: 'usuario@example.com',
          name: 'Usuário Demo',
          created_at: new Date().toISOString()
        };
        storage.setUser(existingUser);
      }
      const profile = storage.getProfileByUserId(existingUser.id);
      if (profile) {
        navigate('/dashboard');
        toast({ title: "Login realizado! ⚠️", description: "Bem-vindo de volta (modo offline)" });
      } else {
        navigate('/cadastro');
        toast({ title: "Login realizado! ⚠️", description: "Vamos criar seu perfil (modo offline)" });
      }
    }
  };

  useEffect(() => {
    const restoreSessionAndNavigate = async () => {
      const currentUser = await userStorage.getCurrentUser();
      if (!currentUser) return; // ainda sem sessão (não retornou do OAuth)

      // Salvar usuário no localStorage para compatibilidade
      const localUser = {
        id: currentUser.id,
        email: currentUser.email,
        name: currentUser.user_metadata?.name || currentUser.email,
        created_at: currentUser.created_at
      };
      storage.setUser(localUser);

      // Verificar perfil no Supabase (com sessão) ou fallback local
      let profile = await profileStorage.getProfileByUserId(currentUser.id);
      if (!profile) {
        profile = storage.getProfileByUserId(currentUser.id);
      }

      if (profile) {
        navigate('/dashboard');
        toast({ title: "Login realizado! 🎉", description: "Bem-vindo de volta à HugMachine Platform" });
      } else {
        navigate('/cadastro');
        toast({ title: "Login realizado! 🎉", description: "Vamos criar seu perfil de segurança" });
      }
    };
    restoreSessionAndNavigate();
  }, [navigate, toast]);

  return (
    <>
      <Helmet>
        <title>Login - HugMachine Platform</title>
        <meta name="description" content="Entre na HugMachine Platform e acesse seu perfil de segurança" />
      </Helmet>

      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="absolute top-4 left-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-8"
        >
          {/* Logo */}
          <div className="text-center space-y-4">
            <div className="w-20 h-20 rounded-full hugmach-gradient flex items-center justify-center mx-auto">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              HugMachine
            </h1>
            <p className="text-gray-600">
              Entre para acessar sua conta
            </p>
          </div>

          {/* Login Card */}
          <div className="hugmach-card p-8 space-y-6">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-center">Bem-vindo de volta! 💙</h2>
              <p className="text-center text-gray-600">
                Faça login para acessar seu perfil de segurança
              </p>
            </div>

            <Button
              onClick={handleGoogleLogin}
              size="lg"
              className="w-full bg-white hover:bg-gray-50 text-gray-800 border-2 border-gray-200"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continuar com Google
            </Button>

            <div className="text-center text-sm text-gray-600">
              Não tem uma conta?{' '}
              <button
                onClick={() => navigate('/cadastro')}
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                Cadastre-se aqui
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="text-center text-sm text-gray-600 space-y-2">
            <p>🔒 Seus dados estão seguros e protegidos</p>
            <p>💙 Plataforma feita com carinho para você</p>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Login;