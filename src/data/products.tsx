import { Target, Brain, Heart, CheckCircle2, Star, Shield, Zap, Smile } from 'lucide-react';
import React from 'react';

export interface Product {
  id: string;
  title: string;
  slug: string;
  category: string;
  price: string;
  type: 'E-book' | 'Jogo';
  description: string;
  image: string;
  author: {
    name: string;
    role: string;
  };
  badges: string[];
  benefits?: { icon?: React.ReactNode; text: string }[];
}

export const PRODUCTS: Product[] = [
  {
    id: '1',
    title: "Guia Prático: Entendendo e Apoiando Crianças com TDAH",
    slug: "guia-pratico-tdah",
    category: "TDAH",
    price: "R$ 49,90",
    type: "E-book",
    description: "Estratégias validadas pela neuropsicopedagogia para ajudar crianças com TDAH a desenvolverem foco e organização no dia a dia.",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" },
    badges: ["Novo", "Para Pais"],
    benefits: [
      { icon: <Target className="w-5 h-5 text-cyan-500" />, text: "Estratégias práticas para melhorar o foco e a atenção" },
      { icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />, text: "Rotinas adaptadas para a realidade familiar" },
      { icon: <Heart className="w-5 h-5 text-rose-400" />, text: "Apoio no desenvolvimento da inteligência emocional" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Técnicas para lidar com a impulsividade" }
    ]
  },
  {
    id: '2',
    title: "Atividades Lúdicas para Dislexia",
    slug: "atividades-ludicas-dislexia",
    category: "Dislexia",
    price: "R$ 39,90",
    type: "E-book",
    description: "Um caderno de atividades prontas para imprimir que auxiliam no processo de leitura e escrita de crianças com dislexia.",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" },
    badges: ["Mais Vendido", "6-12 anos"],
    benefits: [
      { icon: <Brain className="w-5 h-5 text-cyan-500" />, text: "Exercícios focados em consciência fonológica" },
      { icon: <Star className="w-5 h-5 text-emerald-500" />, text: "Atividades lúdicas que não parecem 'lição de casa'" },
      { icon: <Zap className="w-5 h-5 text-amber-500" />, text: "Estímulo à memória visual e auditiva" },
      { icon: <CheckCircle2 className="w-5 h-5 text-blue-500" />, text: "Material pronto para impressão e uso imediato" }
    ]
  },
  {
    id: '3',
    title: "Rotinas Visuais para Autismo (TEA)",
    slug: "rotinas-visuais-tea",
    category: "Autismo",
    price: "Grátis",
    type: "E-book",
    description: "Material gratuito com cards visuais para estruturar a rotina de crianças no espectro autista, reduzindo a ansiedade.",
    image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" },
    badges: ["Grátis", "Material de Apoio"],
    benefits: [
      { icon: <Smile className="w-5 h-5 text-cyan-500" />, text: "Redução da ansiedade e previsibilidade" },
      { icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />, text: "Mais de 50 cards visuais de atividades diárias" },
      { icon: <Target className="w-5 h-5 text-rose-400" />, text: "Facilita a comunicação e a transição entre tarefas" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Promove a autonomia e independência da criança" }
    ]
  },
  {
    id: '4',
    title: "Desenvolvimento Cognitivo na Primeira Infância",
    slug: "desenvolvimento-cognitivo-infancia",
    category: "Desenvolvimento Cognitivo",
    price: "R$ 29,90",
    type: "E-book",
    description: "Como estimular o cérebro do seu bebê nos primeiros anos de vida através de brincadeiras simples e afeto.",
    image: "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" },
    badges: ["0-5 anos"],
    benefits: [
      { icon: <Brain className="w-5 h-5 text-cyan-500" />, text: "Entenda os marcos do desenvolvimento infantil" },
      { icon: <Heart className="w-5 h-5 text-emerald-500" />, text: "Brincadeiras que fortalecem o vínculo afetivo" },
      { icon: <Zap className="w-5 h-5 text-amber-500" />, text: "Estímulos adequados para cada fase (0 a 5 anos)" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Prevenção de atrasos no desenvolvimento" }
    ]
  },
  {
    id: '5',
    title: "Jogo da Memória das Emoções",
    slug: "jogo-memoria-emocoes",
    category: "Inteligência Emocional",
    price: "R$ 89,90",
    type: "Jogo",
    description: "Jogo de cartas resistente para ajudar crianças a identificar, nomear e expressar seus sentimentos de forma saudável.",
    image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop",
    author: { name: "NeuropsicoAlerta", role: "Equipe Clínica" },
    badges: ["Novo", "4+ anos"],
    benefits: [
      { icon: <Smile className="w-5 h-5 text-cyan-500" />, text: "Desenvolve a inteligência emocional brincando" },
      { icon: <Heart className="w-5 h-5 text-emerald-500" />, text: "Ajuda a criança a nomear e expressar sentimentos" },
      { icon: <Brain className="w-5 h-5 text-amber-500" />, text: "Treina a memória visual e a atenção" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Material resistente e durável, ideal para crianças" }
    ]
  },
  {
    id: '6',
    title: "Quebra-cabeça Silábico",
    slug: "quebra-cabeca-silabico",
    category: "Alfabetização",
    price: "R$ 119,90",
    type: "Jogo",
    description: "Peças de madeira com sílabas e imagens para estimular a consciência fonológica e a leitura inicial.",
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop",
    author: { name: "NeuropsicoAlerta", role: "Equipe Clínica" },
    badges: ["6-8 anos"],
    benefits: [
      { icon: <Brain className="w-5 h-5 text-cyan-500" />, text: "Estimula a consciência fonológica" },
      { icon: <Target className="w-5 h-5 text-emerald-500" />, text: "Facilita o processo de alfabetização" },
      { icon: <Zap className="w-5 h-5 text-amber-500" />, text: "Desenvolve a coordenação motora fina" },
      { icon: <CheckCircle2 className="w-5 h-5 text-blue-500" />, text: "Peças em madeira reflorestada de alta qualidade" }
    ]
  },
  {
    id: '7',
    title: "Trilha da Atenção e Foco",
    slug: "trilha-atencao-foco",
    category: "TDAH",
    price: "R$ 149,90",
    type: "Jogo",
    description: "Jogo de tabuleiro dinâmico focado em treinar o controle inibitório, atenção sustentada e memória de trabalho.",
    image: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?q=80&w=1000&auto=format&fit=crop",
    author: { name: "NeuropsicoAlerta", role: "Equipe Clínica" },
    badges: ["Mais Vendido", "7+ anos"],
    benefits: [
      { icon: <Target className="w-5 h-5 text-cyan-500" />, text: "Treino intensivo de atenção sustentada" },
      { icon: <Shield className="w-5 h-5 text-emerald-500" />, text: "Desenvolve o controle inibitório (freio comportamental)" },
      { icon: <Brain className="w-5 h-5 text-amber-500" />, text: "Estimula a memória de trabalho" },
      { icon: <Smile className="w-5 h-5 text-blue-500" />, text: "Divertido para jogar em família ou no consultório" }
    ]
  },
  {
    id: '8',
    title: "Cartas de Habilidades Sociais",
    slug: "cartas-habilidades-sociais",
    category: "Autismo",
    price: "R$ 79,90",
    type: "Jogo",
    description: "Situações do cotidiano ilustradas para treinar respostas sociais, empatia e resolução de conflitos.",
    image: "https://images.unsplash.com/photo-1576633587382-13ddf37a1fc1?q=80&w=1000&auto=format&fit=crop",
    author: { name: "NeuropsicoAlerta", role: "Equipe Clínica" },
    badges: ["8+ anos"],
    benefits: [
      { icon: <Heart className="w-5 h-5 text-cyan-500" />, text: "Treino prático de empatia e leitura social" },
      { icon: <Target className="w-5 h-5 text-emerald-500" />, text: "Ensina a resolver conflitos de forma assertiva" },
      { icon: <Smile className="w-5 h-5 text-amber-500" />, text: "Prepara a criança para situações reais do dia a dia" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Ótimo recurso para terapeutas e pais" }
    ]
  }
];
