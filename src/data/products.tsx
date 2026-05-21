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


