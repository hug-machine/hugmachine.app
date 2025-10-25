import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/use-toast';
import { storage, generateHmId } from '../lib/storage';
import { profileStorage, emergencyContactStorage, userStorage } from '../lib/supabaseStorage';

const Cadastro = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({});
  const [userType, setUserType] = useState(null); // 'self' or 'caregiver'

  useEffect(() => {
    const user = storage.getUser();
    if (!user) {
      navigate('/login');
    }
  }, [navigate]);

  const questions = {
    intro: {
      messages: [
        "Olá! 👋 Eu sou o HugMach AI 💙",
        "Minha missão é garantir sua segurança em crises",
        "Vamos te conhecer melhor. Serão poucos minutos"
      ],
      action: "Vamos lá! 🚀"
    },
    common: [
      {
        id: 'name',
        question: 'Como você gostaria de ser chamado?',
        type: 'text',
        placeholder: 'Digite seu nome ou apelido'
      },
      {
        id: 'pronoun',
        question: 'Qual pronome você usa?',
        type: 'options',
        options: [
          { value: 'ele', label: 'Ele/Dele' },
          { value: 'ela', label: 'Ela/Dela' },
          { value: 'elu', label: 'Elu/Delu' },
          { value: 'nao_especificar', label: 'Prefiro não especificar' }
        ]
      },
      {
        id: 'user_type',
        question: 'Quem vai usar esta plataforma?',
        type: 'options',
        options: [
          { value: 'self', label: '🙋 Eu mesmo(a)', description: 'Vou usar para minha própria segurança' },
          { value: 'caregiver', label: '👨‍👩‍👧 Sou cuidador(a)', description: 'Vou cadastrar alguém que cuido' }
        ]
      }
    ],
    self: [
      {
        id: 'autonomy',
        question: 'Como você descreveria sua autonomia no dia a dia?',
        type: 'options',
        options: [
          { value: 'total', label: 'Total autonomia' },
          { value: 'parcial', label: 'Autonomia parcial' },
          { value: 'necessita_apoio', label: 'Necessito de apoio constante' }
        ]
      },
      {
        id: 'crisis_type',
        question: 'Que tipo de crises você costuma ter?',
        type: 'multiple',
        options: [
          { value: 'sobrecarga_sensorial', label: 'Sobrecarga sensorial' },
          { value: 'ansiedade', label: 'Ansiedade intensa' },
          { value: 'shutdown', label: 'Shutdown' },
          { value: 'meltdown', label: 'Meltdown' },
          { value: 'outro', label: 'Outro' }
        ]
      },
      {
        id: 'communication_crisis',
        question: 'Como você se comunica durante uma crise?',
        type: 'options',
        options: [
          { value: 'verbal', label: 'Consigo falar normalmente' },
          { value: 'dificuldade', label: 'Tenho dificuldade para falar' },
          { value: 'nao_verbal', label: 'Não consigo falar' },
          { value: 'alternativa', label: 'Uso comunicação alternativa' }
        ]
      },
      {
        id: 'regulation_strategies',
        question: 'O que te ajuda a se regular?',
        type: 'multiple',
        options: [
          { value: 'lugar_calmo', label: 'Ir para um lugar calmo' },
          { value: 'objeto_conforto', label: 'Segurar objeto de conforto' },
          { value: 'musica', label: 'Ouvir música' },
          { value: 'respiracao', label: 'Exercícios de respiração' },
          { value: 'movimento', label: 'Movimento/estimming' },
          { value: 'sozinho', label: 'Ficar sozinho' },
          { value: 'companhia', label: 'Ter alguém por perto' }
        ]
      },
      {
        id: 'comfort_object',
        question: 'Você tem algum objeto de conforto?',
        type: 'text',
        placeholder: 'Ex: Pelúcia, fidget, fone de ouvido...',
        optional: true
      },
      {
        id: 'emergency_contact',
        question: 'Quer cadastrar um contato de emergência?',
        type: 'contact',
        optional: true
      },
      {
        id: 'activation_preference',
        question: 'Como prefere acionar ajuda em crise?',
        type: 'options',
        options: [
          { value: 'qr_code', label: 'QR Code (mostrar para alguém)' },
          { value: 'contato_direto', label: 'Ligar para contato de emergência' },
          { value: 'hugmach_ai', label: 'Conversar com HugMach AI' },
          { value: 'todos', label: 'Quero todas as opções' }
        ]
      },
      {
        id: 'medical_info',
        question: 'Alguma informação médica importante?',
        type: 'textarea',
        placeholder: 'Alergias, medicações, condições de saúde...',
        optional: true
      }
    ],
    caregiver: [
      {
        id: 'person_age',
        question: 'Qual a idade da pessoa?',
        type: 'text',
        placeholder: 'Digite a idade'
      },
      {
        id: 'communication_level',
        question: 'Como a pessoa se comunica atualmente?',
        type: 'options',
        options: [
          { value: 'verbal', label: 'Comunicação verbal' },
          { value: 'verbal_limitada', label: 'Verbal limitada' },
          { value: 'nao_verbal', label: 'Não verbal' },
          { value: 'alternativa', label: 'Comunicação alternativa (PECS, etc)' }
        ]
      },
      {
        id: 'mobility_autonomy',
        question: 'Qual o nível de autonomia de locomoção?',
        type: 'options',
        options: [
          { value: 'independente', label: 'Totalmente independente' },
          { value: 'supervisao', label: 'Precisa de supervisão' },
          { value: 'apoio_constante', label: 'Precisa de apoio constante' }
        ]
      },
      {
        id: 'stranger_reaction',
        question: 'Como reage a pessoas desconhecidas?',
        type: 'options',
        options: [
          { value: 'tranquilo', label: 'Geralmente tranquilo' },
          { value: 'timido', label: 'Tímido mas aceita' },
          { value: 'ansioso', label: 'Fica ansioso' },
          { value: 'fuga', label: 'Tenta fugir/se esconder' }
        ]
      },
      {
        id: 'crisis_signs',
        question: 'Quais sinais indicam que está em crise?',
        type: 'multiple',
        options: [
          { value: 'agitacao', label: 'Agitação motora' },
          { value: 'gritos', label: 'Gritos ou choro' },
          { value: 'agressividade', label: 'Comportamento agressivo' },
          { value: 'fuga', label: 'Tentativa de fuga' },
          { value: 'shutdown', label: 'Fica paralisado/shutdown' },
          { value: 'autolesao', label: 'Autolesão' }
        ]
      },
      {
        id: 'effective_strategies',
        question: 'O que funciona para acalmar?',
        type: 'multiple',
        options: [
          { value: 'distancia', label: 'Dar espaço/distância' },
          { value: 'objeto_conforto', label: 'Oferecer objeto de conforto' },
          { value: 'ambiente_calmo', label: 'Levar para ambiente calmo' },
          { value: 'contato_fisico', label: 'Contato físico (abraço, pressão)' },
          { value: 'musica', label: 'Música ou sons específicos' },
          { value: 'rotina', label: 'Retomar rotina conhecida' }
        ]
      },
      {
        id: 'comfort_object',
        question: 'Qual o objeto de conforto favorito?',
        type: 'text',
        placeholder: 'Ex: Pelúcia específica, brinquedo, cobertor...',
        optional: true
      },
      {
        id: 'emergency_contact',
        question: 'Contato de emergência (obrigatório)',
        type: 'contact',
        optional: false
      },
      {
        id: 'medical_info',
        question: 'Informações médicas importantes',
        type: 'textarea',
        placeholder: 'Alergias, medicações, condições de saúde, restrições...',
        optional: true
      }
    ]
  };

  const getCurrentQuestions = () => {
    if (step === 0) return null;
    if (step <= questions.common.length) {
      return questions.common[step - 1];
    }
    
    const typeQuestions = userType === 'self' ? questions.self : questions.caregiver;
    const typeIndex = step - questions.common.length - 1;
    return typeQuestions[typeIndex];
  };

  const getTotalSteps = () => {
    const typeQuestions = userType === 'self' ? questions.self : questions.caregiver;
    return 1 + questions.common.length + typeQuestions.length;
  };

  const handleNext = (value) => {
    const currentQ = getCurrentQuestions();
    
    if (currentQ) {
      if (currentQ.id === 'user_type') {
        setUserType(value);
      }
      
      setFormData(prev => ({
        ...prev,
        [currentQ.id]: value
      }));
    }
    
    if (step < getTotalSteps() - 1) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    try {
      const user = storage.getUser();
      
      // Obter dados do usuário autenticado do Supabase
      const supabaseUser = await userStorage.getCurrentUser();
      
      if (!supabaseUser) {
        toast({
          title: "Erro de autenticação",
          description: "Faça login novamente",
          variant: "destructive"
        });
        navigate('/login');
        return;
      }

      // Gerar HM-ID único no Supabase
      const hmId = await profileStorage.generateHmId();

      // Mapear enums para os valores do schema
      const pronounMap = {
        ele: 'ele',
        ela: 'ela',
        elu: 'elu',
        nao_especificar: 'nao-especificado',
      };
      const tipoCadastroMap = {
        self: 'autocadastro',
        caregiver: 'cuidador',
      };

      // Criar perfil no Supabase
      const profileData = {
        user_id: supabaseUser.id,
        hm_id: hmId,
        apelido: formData.name || '',
        nome_completo: formData.full_name || formData.name || '',
        pronome: pronounMap[formData.pronoun] || 'nao-especificado',
        tipo_cadastro: tipoCadastroMap[userType] || 'autocadastro',
        profile_data: formData
      };

      const profile = await profileStorage.createProfile(profileData);
      
      // Salvar também no localStorage para cache
      const localProfile = {
        id: profile.id,
        user_id: profile.user_id,
        hm_id: profile.hm_id,
        profile_data: formData,
        created_at: profile.created_at
      };
      
      storage.addProfile(localProfile);
      
      // Adicionar contato de emergência se fornecido
      if (formData.emergency_contact) {
        const contactData = {
          profile_id: profile.id,
          nome: formData.emergency_contact.name,
          telefone: formData.emergency_contact.phone,
          relacao: formData.emergency_contact.relationship,
          is_primary: true
        };
        
        await emergencyContactStorage.createEmergencyContact(contactData);
        
        // Salvar também no localStorage
        storage.addEmergencyContact({
          id: 'contact_' + Date.now(),
          profile_id: profile.id,
          name: formData.emergency_contact.name,
          phone: formData.emergency_contact.phone,
          relationship: formData.emergency_contact.relationship,
          created_at: new Date().toISOString()
        });
      }
      
      toast({
        title: "Perfil criado com sucesso! 🎉",
        description: `Seu HM-ID é: ${profile.hm_id}`
      });
      
      navigate('/dashboard');
    } catch (error) {
      console.error('Erro ao criar perfil:', error);
      
      // Fallback para localStorage se Supabase falhar
      try {
        const user = storage.getUser();
        const hmId = generateHmId();
        
        const profile = {
          id: 'profile_' + Date.now(),
          user_id: user.id,
          hm_id: hmId,
          profile_data: formData,
          created_at: new Date().toISOString()
        };
        
        storage.addProfile(profile);
        
        if (formData.emergency_contact) {
          storage.addEmergencyContact({
            id: 'contact_' + Date.now(),
            profile_id: profile.id,
            name: formData.emergency_contact.name,
            phone: formData.emergency_contact.phone,
            relationship: formData.emergency_contact.relationship,
            created_at: new Date().toISOString()
          });
        }
        
        toast({
          title: "Perfil criado localmente! ⚠️",
          description: `Seu HM-ID é: ${hmId}. Dados salvos apenas localmente.`
        });
        
        navigate('/dashboard');
      } catch (fallbackError) {
        toast({
          title: "Erro ao criar perfil",
          description: "Tente novamente",
          variant: "destructive"
        });
      }
    }
  };

  const renderQuestion = () => {
    const q = getCurrentQuestions();
    if (!q) return null;

    return (
      <motion.div
        key={q.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="space-y-6"
      >
        <div className="hugmach-card p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full hugmach-gradient flex items-center justify-center flex-shrink-0">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-lg font-semibold text-gray-800">{q.question}</p>
              {q.optional && (
                <p className="text-sm text-gray-500 mt-1">(Opcional)</p>
              )}
            </div>
          </div>

          {q.type === 'text' && (
            <div className="space-y-3">
              <input
                type="text"
                placeholder={q.placeholder}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    handleNext(e.target.value.trim());
                  }
                }}
              />
              <Button
                onClick={(e) => {
                  const input = e.target.parentElement.querySelector('input');
                  if (input.value.trim() || q.optional) {
                    handleNext(input.value.trim());
                  }
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                Continuar <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}

          {q.type === 'textarea' && (
            <div className="space-y-3">
              <textarea
                placeholder={q.placeholder}
                rows={4}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none resize-none"
              />
              <Button
                onClick={(e) => {
                  const textarea = e.target.parentElement.querySelector('textarea');
                  handleNext(textarea.value.trim());
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                Continuar <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}

          {q.type === 'options' && (
            <div className="space-y-3">
              {q.options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleNext(option.value)}
                  className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                >
                  <div className="font-semibold">{option.label}</div>
                  {option.description && (
                    <div className="text-sm text-gray-600 mt-1">{option.description}</div>
                  )}
                </button>
              ))}
            </div>
          )}

          {q.type === 'multiple' && (
            <div className="space-y-3">
              {q.options.map((option) => (
                <label
                  key={option.value}
                  className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 hover:border-blue-500 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    value={option.value}
                    className="w-5 h-5 text-blue-500 rounded"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
              <Button
                onClick={(e) => {
                  const checkboxes = e.target.parentElement.querySelectorAll('input[type="checkbox"]:checked');
                  const values = Array.from(checkboxes).map(cb => cb.value);
                  handleNext(values);
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                Continuar <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}

          {q.type === 'contact' && (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Nome do contato"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                id="contact-name"
              />
              <input
                type="tel"
                placeholder="Telefone (com DDD)"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                id="contact-phone"
              />
              <input
                type="text"
                placeholder="Relação (ex: mãe, terapeuta...)"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                id="contact-relationship"
              />
              <Button
                onClick={(e) => {
                  const name = document.getElementById('contact-name').value.trim();
                  const phone = document.getElementById('contact-phone').value.trim();
                  const relationship = document.getElementById('contact-relationship').value.trim();
                  
                  if ((name && phone && relationship) || q.optional) {
                    handleNext(name && phone ? { name, phone, relationship } : null);
                  } else {
                    toast({
                      title: "Campos obrigatórios",
                      description: "Preencha todos os campos do contato",
                      variant: "destructive"
                    });
                  }
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {q.optional ? 'Continuar (ou pular)' : 'Continuar'} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>

        {step > 1 && (
          <Button
            variant="ghost"
            onClick={() => setStep(step - 1)}
            className="w-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        )}
      </motion.div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Cadastro - HugMachine Platform</title>
        <meta name="description" content="Crie seu perfil de segurança na HugMachine Platform" />
      </Helmet>

      <div className="min-h-screen p-4 flex items-center justify-center">
        <div className="w-full max-w-2xl">
          {/* Progress */}
          {step > 0 && (
            <div className="mb-6">
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full hugmach-gradient"
                  initial={{ width: 0 }}
                  animate={{ width: `${(step / (getTotalSteps() - 1)) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-2 text-center">
                Passo {step} de {getTotalSteps() - 1}
              </p>
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 0 ? (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="hugmach-card p-8 space-y-6">
                  <div className="w-16 h-16 rounded-full hugmach-gradient flex items-center justify-center mx-auto">
                    <Heart className="w-8 h-8 text-white" />
                  </div>
                  
                  {questions.intro.messages.map((msg, idx) => (
                    <motion.p
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.5 }}
                      className="text-xl text-center text-gray-800"
                    >
                      {msg}
                    </motion.p>
                  ))}

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                  >
                    <Button
                      onClick={() => setStep(1)}
                      size="lg"
                      className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600"
                    >
                      {questions.intro.action}
                    </Button>
                  </motion.div>
                </div>
              </motion.div>
            ) : (
              renderQuestion()
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
};

export default Cadastro;