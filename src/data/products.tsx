import { Target, Brain, Heart, CheckCircle2, Star, Shield, Zap, Smile } from 'lucide-react';
import React from 'react';

export interface Product {
  id: string;
  titulo: string;
  slug: string;
  categoria: string;
  preco: string;
  tipo: 'E-book' | 'Jogo';
  descricao: string;
  imagem: string;
  autor_nome: string;
  autor_cargo: string;
  tags: string[];
  beneficios?: { icon?: React.ReactNode; text: string }[];
}

export const PRODUCTS: Product[] = [
  {
    id: '1',
    titulo: "Guia Prático: Entendendo e Apoiando Crianças com TDAH",
    slug: "guia-pratico-tdah",
    categoria: "TDAH",
    preco: "R$ 49,90",
    tipo: "E-book",
    descricao: "Estratégias validadas pela neuropsicopedagogia para ajudar crianças com TDAH a desenvolverem foco e organização no dia a dia.",
    imagem: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga",
    tags: ["Novo", "Para Pais"],
    beneficios: [
      { icon: <Target className="w-5 h-5 text-cyan-500" />, text: "Estratégias práticas para melhorar o foco e a atenção" },
      { icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />, text: "Rotinas adaptadas para a realidade familiar" },
      { icon: <Heart className="w-5 h-5 text-rose-400" />, text: "Apoio no desenvolvimento da inteligência emocional" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Técnicas para lidar com a impulsividade" }
    ]
  },
  {
    id: '2',
    titulo: "Atividades Lúdicas para Dislexia",
    slug: "atividades-ludicas-dislexia",
    categoria: "Dislexia",
    preco: "R$ 39,90",
    tipo: "E-book",
    descricao: "Um caderno de atividades prontas para imprimir que auxiliam no processo de leitura e escrita de crianças com dislexia.",
    imagem: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga",
    tags: ["Mais Vendido", "6-12 anos"],
    beneficios: [
      { icon: <Brain className="w-5 h-5 text-cyan-500" />, text: "Exercícios focados em consciência fonológica" },
      { icon: <Star className="w-5 h-5 text-emerald-500" />, text: "Atividades lúdicas que não parecem 'lição de casa'" },
      { icon: <Zap className="w-5 h-5 text-amber-500" />, text: "Estímulo à memória visual e auditiva" },
      { icon: <CheckCircle2 className="w-5 h-5 text-blue-500" />, text: "Material pronto para impressão e uso imediato" }
    ]
  },
  {
    id: '3',
    titulo: "Rotinas Visuais para Autismo (TEA)",
    slug: "rotinas-visuais-tea",
    categoria: "Autismo",
    preco: "Grátis",
    tipo: "E-book",
    descricao: "Material gratuito com cards visuais para estruturar a rotina de crianças no espectro autista, reduzindo a ansiedade.",
    imagem: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga",
    tags: ["Grátis", "Material de Apoio"],
    beneficios: [
      { icon: <Smile className="w-5 h-5 text-cyan-500" />, text: "Redução da ansiedade e previsibilidade" },
      { icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />, text: "Mais de 50 cards visuais de atividades diárias" },
      { icon: <Target className="w-5 h-5 text-rose-400" />, text: "Facilita a comunicação e a transição entre tarefas" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Promove a autonomia e independência da criança" }
    ]
  },
  {
    id: '4',
    titulo: "Desenvolvimento Cognitivo na Primeira Infância",
    slug: "desenvolvimento-cognitivo-infancia",
    categoria: "Desenvolvimento Cognitivo",
    preco: "R$ 29,90",
    tipo: "E-book",
    descricao: "Como estimular o cérebro do seu bebê nos primeiros anos de vida através de brincadeiras simples e afeto.",
    imagem: "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga",
    tags: ["0-5 anos"],
    beneficios: [
      { icon: <Brain className="w-5 h-5 text-cyan-500" />, text: "Entenda os marcos do desenvolvimento infantil" },
      { icon: <Heart className="w-5 h-5 text-emerald-500" />, text: "Brincadeiras que fortalecem o vínculo afetivo" },
      { icon: <Zap className="w-5 h-5 text-amber-500" />, text: "Estímulos adequados para cada fase (0 a 5 anos)" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Prevenção de atrasos no desenvolvimento" }
    ]
  },
  {
    id: '5',
    titulo: "Jogo da Memória das Emoções",
    slug: "jogo-memoria-emocoes",
    categoria: "Inteligência Emocional",
    preco: "R$ 89,90",
    tipo: "Jogo",
    descricao: "Jogo de cartas resistente para ajudar crianças a identificar, nomear e expressar seus sentimentos de forma saudável.",
    imagem: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop",
    autor_nome: "NeuropsicoAlerta",
    autor_cargo: "Equipe Clínica",
    tags: ["Novo", "4+ anos"],
    beneficios: [
      { icon: <Smile className="w-5 h-5 text-cyan-500" />, text: "Desenvolve a inteligência emocional brincando" },
      { icon: <Heart className="w-5 h-5 text-emerald-500" />, text: "Ajuda a criança a nomear e expressar sentimentos" },
      { icon: <Brain className="w-5 h-5 text-amber-500" />, text: "Treina a memória visual e a atenção" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Material resistente e durável, ideal para crianças" }
    ]
  },
  {
    id: '6',
    titulo: "Quebra-cabeça Silábico",
    slug: "quebra-cabeca-silabico",
    categoria: "Alfabetização",
    preco: "R$ 119,90",
    tipo: "Jogo",
    descricao: "Peças de madeira com sílabas e imagens para estimular a consciência fonológica e a leitura inicial.",
    imagem: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop",
    autor_nome: "NeuropsicoAlerta",
    autor_cargo: "Equipe Clínica",
    tags: ["6-8 anos"],
    beneficios: [
      { icon: <Brain className="w-5 h-5 text-cyan-500" />, text: "Estimula a consciência fonológica" },
      { icon: <Target className="w-5 h-5 text-emerald-500" />, text: "Facilita o processo de alfabetização" },
      { icon: <Zap className="w-5 h-5 text-amber-500" />, text: "Desenvolve a coordenação motora fina" },
      { icon: <CheckCircle2 className="w-5 h-5 text-blue-500" />, text: "Peças em madeira reflorestada de alta qualidade" }
    ]
  },
  {
    id: '7',
    titulo: "Trilha da Atenção e Foco",
    slug: "trilha-atencao-foco",
    categoria: "TDAH",
    preco: "R$ 149,90",
    tipo: "Jogo",
    descricao: "Jogo de tabuleiro dinâmico focado em treinar o controle inibitório, atenção sustentada e memória de trabalho.",
    imagem: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?q=80&w=1000&auto=format&fit=crop",
    autor_nome: "NeuropsicoAlerta",
    autor_cargo: "Equipe Clínica",
    tags: ["Mais Vendido", "7+ anos"],
    beneficios: [
      { icon: <Target className="w-5 h-5 text-cyan-500" />, text: "Treino intensivo de atenção sustentada" },
      { icon: <Shield className="w-5 h-5 text-emerald-500" />, text: "Desenvolve o controle inibitório (freio comportamental)" },
      { icon: <Brain className="w-5 h-5 text-amber-500" />, text: "Estimula a memória de trabalho" },
      { icon: <Smile className="w-5 h-5 text-blue-500" />, text: "Divertido para jogar em família ou no consultório" }
    ]
  },
  {
    id: '8',
    titulo: "Cartas de Habilidades Sociais",
    slug: "cartas-habilidades-sociais",
    categoria: "Autismo",
    preco: "R$ 79,90",
    tipo: "Jogo",
    descricao: "Situações do cotidiano ilustradas para treinar respostas sociais, empatia e resolução de conflitos.",
    imagem: "https://images.unsplash.com/photo-1576633587382-13ddf37a1fc1?q=80&w=1000&auto=format&fit=crop",
    autor_nome: "NeuropsicoAlerta",
    autor_cargo: "Equipe Clínica",
    tags: ["8+ anos"],
    beneficios: [
      { icon: <Heart className="w-5 h-5 text-cyan-500" />, text: "Treino prático de empatia e leitura social" },
      { icon: <Target className="w-5 h-5 text-emerald-500" />, text: "Ensina a resolver conflitos de forma assertiva" },
      { icon: <Smile className="w-5 h-5 text-amber-500" />, text: "Prepara a criança para situações reais do dia a dia" },
      { icon: <Shield className="w-5 h-5 text-blue-500" />, text: "Ótimo recurso para terapeutas e pais" }
    ]
  }
];
