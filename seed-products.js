import db from './server/db.js';

const products = [
  {
    slug: 'guia-pratico-tdah',
    title: 'Guia Prático: Entendendo e Apoiando Crianças com TDAH',
    category_id: 1,
    price_string: 'R$ 49,90',
    price_decimal: 49.90,
    type: 'E-book',
    description: 'Estratégias validadas pela neuropsicopedagogia para ajudar crianças com TDAH a desenvolverem foco e organização no dia a dia. Um guia completo para pais e educadores.',
    image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Dra. Marina Silva',
    author_role: 'Neuropsicopedagoga',
    badges: JSON.stringify(['Mais Vendido', 'Para Pais']),
    benefits: JSON.stringify([
      { icon: 'Target', text: 'Estratégias práticas para melhorar o foco e a atenção' },
      { icon: 'CheckCircle2', text: 'Rotinas adaptadas para a realidade familiar' },
      { icon: 'Heart', text: 'Apoio no desenvolvimento da inteligência emocional' },
      { icon: 'Shield', text: 'Técnicas para lidar com a impulsividade' }
    ])
  },
  {
    slug: 'atividades-ludicas-dislexia',
    title: 'Atividades Lúdicas para Dislexia: Caderno de Exercícios',
    category_id: 2,
    price_string: 'R$ 39,90',
    price_decimal: 39.90,
    type: 'E-book',
    description: 'Um caderno de atividades prontas para imprimir que auxiliam no processo de leitura e escrita de crianças com dislexia. Mais de 80 páginas de exercícios multissensoriais.',
    image_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Dra. Marina Silva',
    author_role: 'Neuropsicopedagoga',
    badges: JSON.stringify(['Mais Vendido', '6-12 anos']),
    benefits: JSON.stringify([
      { icon: 'Brain', text: 'Exercícios focados em consciência fonológica' },
      { icon: 'Star', text: 'Atividades lúdicas que não parecem lição de casa' },
      { icon: 'Zap', text: 'Estímulo à memória visual e auditiva' },
      { icon: 'CheckCircle2', text: 'Material pronto para impressão e uso imediato' }
    ])
  },
  {
    slug: 'jogo-memoria-emocional',
    title: 'Jogo das Emoções: Memória Emocional Infantil',
    category_id: 5,
    price_string: 'R$ 29,90',
    price_decimal: 29.90,
    type: 'Jogo',
    description: 'Jogo de memória temático com 40 cartas que trabalha o reconhecimento e a nomeação de emoções em crianças de 3 a 8 anos. Ideal para uso em terapia e em casa.',
    image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Equipe NeuropsicoAlerta',
    author_role: 'Equipe Clínica',
    badges: JSON.stringify(['3-8 anos', 'Novo']),
    benefits: JSON.stringify([
      { icon: 'Smile', text: 'Desenvolve a inteligência emocional de forma lúdica' },
      { icon: 'Brain', text: 'Exercita memória e atenção simultaneamente' },
      { icon: 'Heart', text: 'Facilita o diálogo sobre emoções entre pais e filhos' },
      { icon: 'Shield', text: 'Aprovado por neuropsicopedagogas para uso clínico' }
    ])
  },
  {
    slug: 'rotinas-visuais-autismo',
    title: 'Kit Rotinas Visuais para TEA: Pronto para Imprimir',
    category_id: 3,
    price_string: 'R$ 44,90',
    price_decimal: 44.90,
    type: 'E-book',
    description: 'Kit completo com mais de 120 pictogramas e modelos de quadros de rotina para crianças com Transtorno do Espectro Autista. Inclui versão manhã, tarde, noite e escola.',
    image_url: 'https://images.unsplash.com/photo-1503676382389-4809596d5290?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Dra. Marina Silva',
    author_role: 'Neuropsicopedagoga',
    badges: JSON.stringify(['TEA', 'Para Educadores']),
    benefits: JSON.stringify([
      { icon: 'Target', text: 'Mais de 120 pictogramas prontos para uso' },
      { icon: 'CheckCircle2', text: 'Reduz a ansiedade nas transições do dia' },
      { icon: 'Zap', text: 'Fácil personalização para a rotina de cada criança' },
      { icon: 'Star', text: 'Baseado em práticas de Análise do Comportamento Aplicada (ABA)' }
    ])
  },
  {
    slug: 'jogo-foco-atencao',
    title: 'Desafio do Foco: Jogo de Atenção e Concentração',
    category_id: 4,
    price_string: 'R$ 34,90',
    price_decimal: 34.90,
    type: 'Jogo',
    description: 'Conjunto de 5 jogos impressos para desenvolver foco, memória de trabalho e controle inibitório em crianças de 6 a 12 anos. Perfeito para sessões de intervenção cognitiva.',
    image_url: 'https://images.unsplash.com/photo-1553481187-be93c21490a9?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Equipe NeuropsicoAlerta',
    author_role: 'Equipe Clínica',
    badges: JSON.stringify(['6-12 anos', 'Para Terapeutas']),
    benefits: JSON.stringify([
      { icon: 'Brain', text: 'Treina as 3 funções executivas principais' },
      { icon: 'Target', text: 'Progressão de dificuldade em 3 níveis' },
      { icon: 'Zap', text: 'Sessões rápidas de 10 a 20 minutos' },
      { icon: 'Star', text: 'Inclui guia de aplicação para profissionais' }
    ])
  },
  {
    slug: 'guia-alfabetizacao-consciente',
    title: 'Alfabetização Consciente: Método Fônico na Prática',
    category_id: 6,
    price_string: 'R$ 54,90',
    price_decimal: 54.90,
    type: 'E-book',
    description: 'Guia completo para aplicação do método fônico em casa e na sala de aula. Inclui sequência didática de 12 semanas, atividades impressas e orientações para pais.',
    image_url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Dra. Marina Silva',
    author_role: 'Neuropsicopedagoga',
    badges: JSON.stringify(['4-7 anos', 'Destaque']),
    benefits: JSON.stringify([
      { icon: 'CheckCircle2', text: 'Sequência didática de 12 semanas estruturadas' },
      { icon: 'Brain', text: 'Baseado no método fônico com evidência científica' },
      { icon: 'Target', text: 'Adaptações para crianças com dislexia e TDAH' },
      { icon: 'Heart', text: 'Guia para envolvimento ativo dos pais no processo' }
    ])
  }
];

async function seed() {
  let inserted = 0;
  let skipped = 0;
  let errors = 0;

  console.log(`\nIniciando seed de ${products.length} produtos...\n`);

  for (const p of products) {
    try {
      const [existing] = await db.query('SELECT id FROM products WHERE slug = ?', [p.slug]);
      if (existing.length > 0) {
        console.log(`[SKIP] Produto já existe: "${p.title}"`);
        skipped++;
        continue;
      }

      await db.query(
        `INSERT INTO products 
          (slug, title, category_id, price_string, price_decimal, type, description, image_url, author_name, author_role, badges, benefits)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.slug, p.title, p.category_id, p.price_string, p.price_decimal,
          p.type, p.description, p.image_url, p.author_name, p.author_role,
          p.badges, p.benefits
        ]
      );
      console.log(`[OK] Inserido: "${p.title}" — ${p.price_string}`);
      inserted++;
    } catch (err) {
      console.error(`[ERRO] "${p.title}": ${err.message}`);
      errors++;
    }
  }

  console.log(`\nConcluído: ${inserted} inseridos | ${skipped} já existiam | ${errors} erros`);
  process.exit(errors > 0 ? 1 : 0);
}

seed();
