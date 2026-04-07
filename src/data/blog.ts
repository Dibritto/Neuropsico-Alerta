export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  summary: string;
  author: {
    name: string;
    role: string;
  };
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: '1',
    title: "Como identificar sinais de TDAH na primeira infância",
    slug: "sinais-tdah-primeira-infancia",
    category: "TDAH",
    date: "15 Mai 2026",
    readTime: "5 min",
    image: "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop",
    summary: "Aprenda a observar os comportamentos que podem indicar Transtorno de Déficit de Atenção e Hiperatividade em crianças pequenas.",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" }
  },
  {
    id: '2',
    title: "Dislexia não é falta de inteligência: Entenda o transtorno",
    slug: "dislexia-nao-e-falta-de-inteligencia",
    category: "Dislexia",
    date: "10 Mai 2026",
    readTime: "7 min",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop",
    summary: "Desmistificando a dislexia e mostrando como o apoio correto pode transformar a jornada escolar da criança.",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" }
  },
  {
    id: '3',
    title: "5 brincadeiras para estimular o desenvolvimento cognitivo",
    slug: "brincadeiras-desenvolvimento-cognitivo",
    category: "Desenvolvimento Cognitivo",
    date: "02 Mai 2026",
    readTime: "4 min",
    image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop",
    summary: "Atividades simples e divertidas que você pode fazer em casa para ajudar no desenvolvimento cerebral do seu filho.",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" }
  },
  {
    id: '4',
    title: "A importância da rotina para crianças atípicas",
    slug: "importancia-rotina-criancas-atipicas",
    category: "Dicas para Pais",
    date: "28 Abr 2026",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop",
    summary: "Como estruturar o dia a dia pode reduzir a ansiedade e melhorar o aprendizado de crianças com necessidades específicas.",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" }
  },
  {
    id: '5',
    title: "Estratégias de leitura para crianças com Dislexia",
    slug: "estrategias-leitura-dislexia",
    category: "Dislexia",
    date: "20 Abr 2026",
    readTime: "8 min",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop",
    summary: "Métodos práticos e acolhedores para incentivar o hábito da leitura em crianças que enfrentam desafios com as palavras.",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" }
  },
  {
    id: '6',
    title: "Como lidar com a frustração escolar",
    slug: "como-lidar-frustracao-escolar",
    category: "Dicas para Pais",
    date: "15 Abr 2026",
    readTime: "5 min",
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop",
    summary: "Apoio emocional e prático para momentos em que a criança se sente desmotivada com os estudos e tarefas de casa.",
    author: { name: "Dra. Marina Silva", role: "Neuropsicopedagoga" }
  }
];
