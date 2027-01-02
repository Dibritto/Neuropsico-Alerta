import {
  Activity,
  BookOpen,
  Brain,
  Users,
  MessageCircle,
  Lightbulb,
  Heart,
  CheckCircle2,
  Clock,
  Target,
  Award,
  Sparkles,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { SectionIconKey } from '../../types/siteContent';

interface SectionIconProps {
  name?: string;
  className?: string;
}

export default function SectionIcon({ name, className = 'w-6 h-6' }: SectionIconProps) {
  switch (name as SectionIconKey) {
    case 'activity':
      return <Activity className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'message-circle':
      return <MessageCircle className={className} />;
    case 'lightbulb':
      return <Lightbulb className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'check-circle':
      return <CheckCircle2 className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'target':
      return <Target className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'star':
      return <Star className={className} />;
    default:
      return <Activity className={className} />;
  }
}
