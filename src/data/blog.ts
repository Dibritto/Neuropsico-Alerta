export interface BlogPost {
  id: string;
  titulo: string;
  slug: string;
  categoria: string;
  data_publicacao: string;
  tempo_leitura: string;
  imagem: string;
  resumo: string;
  autor_nome: string;
  autor_cargo: string;
  conteudo?: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: '1',
    titulo: "Como identificar sinais de TDAH na primeira infância",
    slug: "sinais-tdah-primeira-infancia",
    categoria: "TDAH",
    data_publicacao: "15 Mai 2026",
    tempo_leitura: "5 min",
    imagem: "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop",
    resumo: "Aprenda a observar os comportamentos que podem indicar Transtorno de Déficit de Atenção e Hiperatividade em crianças pequenas.",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga"
  },
  {
    id: '2',
    titulo: "Dislexia não é falta de inteligência: Entenda o transtorno",
    slug: "dislexia-nao-e-falta-de-inteligencia",
    categoria: "Dislexia",
    data_publicacao: "10 Mai 2026",
    tempo_leitura: "7 min",
    imagem: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop",
    resumo: "Desmistificando a dislexia e mostrando como o apoio correto pode transformar a jornada escolar da criança.",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga"
  },
  {
    id: '3',
    titulo: "5 brincadeiras para estimular o desenvolvimento cognitivo",
    slug: "brincadeiras-desenvolvimento-cognitivo",
    categoria: "Desenvolvimento Cognitivo",
    data_publicacao: "02 Mai 2026",
    tempo_leitura: "4 min",
    imagem: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop",
    resumo: "Atividades simples e divertidas que você pode fazer em casa para ajudar no desenvolvimento cerebral do seu filho.",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga"
  },
  {
    id: '4',
    titulo: "A importância da rotina para crianças atípicas",
    slug: "importancia-rotina-criancas-atipicas",
    categoria: "Dicas para Pais",
    data_publicacao: "28 Abr 2026",
    tempo_leitura: "6 min",
    imagem: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop",
    resumo: "Como estruturar o dia a dia pode reduzir a ansiedade e melhorar o aprendizado de crianças com necessidades específicas.",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga"
  },
  {
    id: '5',
    titulo: "Estratégias de leitura para crianças com Dislexia",
    slug: "estrategias-leitura-dislexia",
    categoria: "Dislexia",
    data_publicacao: "20 Abr 2026",
    tempo_leitura: "8 min",
    imagem: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop",
    resumo: "Métodos práticos e acolhedores para incentivar o hábito da leitura em crianças que enfrentam desafios com as palavras.",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga"
  },
  {
    id: '6',
    titulo: "Como lidar com a frustração escolar",
    slug: "como-lidar-frustracao-escolar",
    categoria: "Dicas para Pais",
    data_publicacao: "15 Abr 2026",
    tempo_leitura: "5 min",
    imagem: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop",
    resumo: "Apoio emocional e prático para momentos em que a criança se sente desmotivada com os estudos e tarefas de casa.",
    autor_nome: "Dra. Marina Silva",
    autor_cargo: "Neuropsicopedagoga"
  }
];
