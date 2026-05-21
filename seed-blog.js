import db from './server/db.js';

const posts = [
  {
    title: '5 Sinais Precoces de TDAH que Todo Pai Deve Conhecer',
    slug: '5-sinais-precoces-de-tdah-que-todo-pai-deve-conhecer',
    excerpt: 'Identificar o TDAH cedo faz toda a diferença no desenvolvimento da criança. Conheça os principais indicadores que merecem atenção antes mesmo da entrada na escola.',
    content: `O Transtorno do Déficit de Atenção com Hiperatividade (TDAH) é uma das condições neurológicas mais comuns na infância, afetando entre 5% e 8% das crianças em idade escolar. Quanto antes identificado, maior a chance de intervenção eficaz.

Muitos pais percebem que "algo está diferente" antes mesmo da chegada à escola, mas sem referências claras, acabam atribuindo comportamentos ao "jeito da criança" ou à imaturidade. Veja os 5 sinais que mais frequentemente precedem um diagnóstico de TDAH:

1. Dificuldade em manter foco em atividades que exigem esforço mental, mesmo em brincadeiras livres. Diferente do que muitos pensam, crianças com TDAH podem se concentrar intensamente em jogos digitais ou atividades de alta estimulação — o problema está nas tarefas que exigem esforço voluntário de atenção.

2. Impulsividade além da esperada para a faixa etária. Agir antes de pensar, interromper conversas, dificuldade em esperar a vez — esses comportamentos em excesso e de forma persistente são marcadores importantes.

3. Hiperatividade motora — a criança que "não para quieta", que precisa se mover constantemente, que parece "movida a motor".

4. Desorganização crônica com materiais e pertences, mesmo em tarefas simples adequadas para a idade.

5. Reações emocionais desproporcionais — a chamada "baixa tolerância à frustração", com choros intensos, raiva explosiva ou recusa em atividades ao menor obstáculo.

Se você identificar três ou mais desses sinais de forma persistente (por mais de 6 meses) e em diferentes contextos (casa e escola), procure um neuropediatra ou neuropsicopedagogo. O diagnóstico é clínico e multidisciplinar — não existe exame de sangue ou imagem que confirme o TDAH.

Lembre-se: um diagnóstico não é um rótulo, é um mapa. Ele permite entender como o cérebro da criança funciona e construir estratégias personalizadas para que ela alcance seu pleno potencial.`,
    image_url: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Dra. Marina Silva | TDAH'
  },
  {
    title: 'Dislexia Não É Preguiça: Entenda a Neurociência por Trás da Dificuldade',
    slug: 'dislexia-nao-e-preguica-entenda-a-neurociencia',
    excerpt: 'Por que crianças inteligentes têm tanto problema para ler? A resposta está na forma como o cérebro processa os sons da linguagem — e a ciência já sabe exatamente o que acontece.',
    content: `A dislexia é frequentemente mal compreendida. Crianças inteligentes, criativas e até brilhantes chegam às clínicas com histórias dolorosas de serem chamadas de preguiçosas ou "burras" por professores e familiares que não compreendiam o que estava acontecendo.

A neurociência, nas últimas décadas, foi absolutamente clara: a dislexia é uma diferença neurológica real, com base genética identificável, que afeta especificamente o processamento fonológico — ou seja, a capacidade do cérebro de "mapear" sons às letras escritas.

Como funciona o cérebro de uma criança com dislexia:

Em um leitor típico, a leitura ativa três regiões do hemisfério esquerdo em perfeita sincronia: a área de Broca (processamento fonológico e articulatório), a área parietotemporal (decodificação de palavras) e a área occipitotemporal (reconhecimento visual automático de palavras — o famoso "banco de palavras").

Em pessoas com dislexia, o circuito parietotemporal está sub-ativado. Isso significa que cada leitura exige um esforço muito maior do que para leitores típicos — como se toda palavra fosse sempre a primeira vez.

Isso explica por que a criança com dislexia se cansa mais rapidamente, evita ler em voz alta, parece "não se esforçar" quando na verdade está fazendo um esforço hercúleo apenas para decodificar cada sílaba.

O que ajuda: intervenção baseada em método fônico intensivo, com atividades multissensoriais (audição, tato, visão ao mesmo tempo). O programa deve ser estruturado, sistemático e com alta frequência (idealmente diária).

A boa notícia: com intervenção adequada, o cérebro disléxico cria rotas alternativas de leitura — a neuroplasticidade trabalha a nosso favor. Muitos disléxicos chegam à leitura fluente. O que muda é o caminho, não o destino.`,
    image_url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Dra. Marina Silva | Dislexia'
  },
  {
    title: 'Rotinas Que Funcionam: Como Organizar o Dia de Crianças com Necessidades Especiais',
    slug: 'rotinas-que-funcionam-organizando-o-dia-de-criancas',
    excerpt: 'A rotina não é prisão — é liberdade. Para crianças com TDAH, TEA ou dislexia, uma estrutura previsível reduz a ansiedade e libera energia cognitiva para o aprendizado.',
    content: `Pais de crianças com TDAH, Autismo ou dislexia frequentemente relatam que os momentos mais difíceis do dia são as transições: sair da cama, ir para a escola, fazer a lição, tomar banho, dormir. Por quê?

O cérebro neurodivergente tem dificuldade com o que os neuropsicólogos chamam de "função executiva de shifting" — ou seja, a capacidade de mudar de uma atividade para outra de forma fluida. A rotina visual age como um andaime externo para essa função.

Como montar uma rotina eficaz:

Passo 1 — Mapeie o dia em blocos de tempo realistas. Não tente incluir tudo. Comece com as transições mais conflituosas e resolva uma de cada vez.

Passo 2 — Crie um quadro visual. Para crianças menores ou com TEA, use imagens reais (fotos da própria criança realizando as atividades são mais poderosas que ilustrações genéricas). Para crianças maiores, uma lista com checkboxes funciona bem e ativa o senso de conquista.

Passo 3 — Inclua a criança na construção. Quando a criança participa da montagem da rotina, a adesão aumenta significativamente. Pergunte: "O que você acha que devemos fazer depois do café da manhã?"

Passo 4 — Use avisos de transição. Cinco minutos antes de mudar de atividade, avise. "Daqui a 5 minutos vamos guardar os brinquedos." Isso reduz a resistência em até 70%.

Passo 5 — Seja flexível com a estrutura, não com os limites. A hora do banho pode variar 15 minutos, mas o banho acontece todo dia. A estrutura é o que importa, não o horário exato.

Uma rotina bem implementada, em 3 a 4 semanas, se torna um hábito — e aí o esforço diminui significativamente. O investimento inicial de tempo e paciência se paga em meses de menos conflito e mais aprendizagem.`,
    image_url: 'https://images.unsplash.com/photo-1503676382389-4809596d5290?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Dra. Marina Silva | Dicas para Pais'
  },
  {
    title: 'O Que É Processamento Sensorial e Como Ele Afeta o Aprendizado',
    slug: 'o-que-e-processamento-sensorial-e-como-ele-afeta-o-aprendizado',
    excerpt: 'Crianças que se irritam com barulho, etiquetas de roupa ou texturas de alimentos podem ter dificuldades de processamento sensorial — e isso impacta diretamente a capacidade de aprender.',
    content: `Você já viu uma criança que parece "explodir" por causa de um barulho que para os outros é absolutamente normal? Ou que simplesmente não consegue se sentar quieta em sala de aula, não por desobediência, mas por uma necessidade física real de movimento?

Essas são manifestações de diferentes perfis de processamento sensorial — a forma como o sistema nervoso organiza as informações recebidas pelos sentidos.

O sistema sensorial humano processa não apenas os cinco sentidos clássicos, mas também o sistema vestibular (equilíbrio e movimento) e o proprioceptivo (percepção da posição do próprio corpo no espaço). Quando qualquer um desses sistemas não processa as informações de forma eficiente, a criança pode apresentar comportamentos que parecem inadequados ou desafiadores, mas são respostas neurológicas legítimas.

Tipos de perfis sensoriais:

Hipersensível: a criança registra os estímulos com muito mais intensidade do que a média. Barulhos de fundo, etiquetas de roupa, luz fluorescente — que outros mal percebem — são genuinamente perturbadores.

Hipossensível: a criança precisa de muito mais estímulo para registrar a informação. Tendem a buscar ativamente sensações intensas — correr, pular, apertar coisas, morder. Em sala de aula, ficam se balançando na cadeira ou mexendo nos cabelos dos colegas.

Buscador sensorial: parecido com o hipossensível, mas com uma busca específica por certos tipos de input (geralmente vestibular ou proprioceptivo).

Como ajudar:

Um terapeuta ocupacional especializado em integração sensorial pode mapear o perfil da criança e criar um "dieta sensorial" — um conjunto de atividades que regulam o sistema nervoso ao longo do dia, tornando a criança mais disponível para o aprendizado.

Em sala de aula, adaptações simples como almofadas de assento com texturas, fones de ouvido com cancelamento de ruído ou permissão para se mover podem fazer diferença enorme no desempenho acadêmico.`,
    image_url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1000&auto=format&fit=crop',
    author_name: 'Dra. Marina Silva | Desenvolvimento Cognitivo'
  }
];

async function seed() {
  let inserted = 0;
  let skipped = 0;

  for (const post of posts) {
    try {
      const [existing] = await db.query('SELECT id FROM blog_posts WHERE slug = ?', [post.slug]);
      if (existing.length > 0) {
        console.log(`[SKIP] Post já existe: "${post.title}"`);
        skipped++;
        continue;
      }

      await db.query(
        'INSERT INTO blog_posts (title, slug, excerpt, content, image_url, author_name) VALUES (?, ?, ?, ?, ?, ?)',
        [post.title, post.slug, post.excerpt, post.content, post.image_url, post.author_name]
      );
      console.log(`[OK] Inserido: "${post.title}"`);
      inserted++;
    } catch (err) {
      console.error(`[ERRO] "${post.title}": ${err.message}`);
    }
  }

  console.log(`\nConcluído. ${inserted} inseridos, ${skipped} ignorados (já existiam).`);
  process.exit(0);
}

seed();
