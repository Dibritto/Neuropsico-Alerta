export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  summary: string;
  content?: string;
  author: {
    name: string;
    role: string;
  };
}


