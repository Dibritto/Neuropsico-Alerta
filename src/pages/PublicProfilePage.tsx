import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Instagram,
  Linkedin,
  Phone,
  Share2,
} from 'lucide-react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

interface PublicProfile {
  nome?: string;
  avatar?: string | null;
  capa?: string | null;
  telefone?: string | null;
  bio?: string | null;
  especialidade?: string | null;
  instagram?: string | null;
  linkedin?: string | null;
  error?: string;
  unavailable?: boolean;
}

function formatInstagram(raw: string): { href: string; label: string } {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    const match = trimmed.match(/instagram\.com\/([^/?#]+)/i);
    const handle = match ? `@${match[1].replace(/^@/, '')}` : 'Instagram';
    return { href: trimmed, label: handle };
  }
  const cleanHandle = trimmed.replace(/^@+/, '').replace(/\/+$/, '');
  return {
    href: `https://instagram.com/${cleanHandle}`,
    label: cleanHandle ? `@${cleanHandle}` : 'Instagram',
  };
}

function formatLinkedin(raw: string): { href: string; label: string } {
  const trimmed = raw.trim();
  const href = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const match = href.match(/linkedin\.com\/(?:in|company)\/([^/?#]+)/i);
  const label = match ? `/${match[1]}` : 'LinkedIn';
  return { href, label };
}

function formatTelHref(raw: string): string {
  const cleaned = raw.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export default function PublicProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [coverFailed, setCoverFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setCoverFailed(false);
    setAvatarFailed(false);

    fetch(`/api/profile/${encodeURIComponent(username || 'admin')}`, { cache: 'no-store' })
      .then(async (res) => {
        const text = await res.text();
        let data: PublicProfile | null = null;
        try {
          data = text ? JSON.parse(text) : null;
        } catch {
          data = null;
        }
        if (!active) return;
        if (!res.ok) {
          setProfile({
            error: data?.error || 'Perfil não encontrado',
            unavailable: Boolean(data?.unavailable) || res.status >= 500,
          });
        } else {
          setProfile(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching profile', err);
        if (!active) return;
        setProfile({ error: 'Falha de conexão ao carregar perfil.', unavailable: true });
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [username]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
        return;
      } catch {
        // fallback below
      }
    }
    const input = document.createElement('input');
    input.value = shareUrl;
    input.setAttribute('readonly', '');
    input.style.position = 'absolute';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } finally {
      document.body.removeChild(input);
    }
  };

  const bioParagraphs = useMemo(() => {
    if (!profile || typeof profile.bio !== 'string') return [];
    return profile.bio
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);
  }, [profile]);

  const instagram = useMemo(
    () => (profile?.instagram ? formatInstagram(profile.instagram) : null),
    [profile?.instagram]
  );

  const linkedin = useMemo(
    () => (profile?.linkedin ? formatLinkedin(profile.linkedin) : null),
    [profile?.linkedin]
  );

  const hasContactInfo = Boolean(profile?.telefone || instagram || linkedin);
  const hasBio = bioParagraphs.length > 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
        <Header />
        <main className="flex-grow pt-20 sm:pt-24 lg:pt-28 pb-16 sm:pb-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-5 w-36 rounded bg-slate-200/80 animate-pulse mb-6" />
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
              <div className="h-36 sm:h-52 lg:h-64 bg-slate-200/70 animate-pulse" />
              <div className="px-5 sm:px-8 lg:px-12 pb-10">
                <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6 -mt-14 sm:-mt-16 lg:-mt-20">
                  <div className="w-28 h-28 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-full ring-4 ring-white bg-slate-200 animate-pulse mx-auto sm:mx-0 shrink-0" />
                  <div className="flex-1 space-y-2.5 sm:pb-2 text-center sm:text-left">
                    <div className="h-8 w-56 max-w-full rounded bg-slate-200 animate-pulse mx-auto sm:mx-0" />
                    <div className="h-4 w-40 rounded bg-slate-200/80 animate-pulse mx-auto sm:mx-0" />
                  </div>
                </div>
                <div className="mt-10 pt-8 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-7 space-y-3">
                    <div className="h-5 w-44 rounded bg-slate-200 animate-pulse" />
                    <div className="h-4 w-full rounded bg-slate-100 animate-pulse" />
                    <div className="h-4 w-5/6 rounded bg-slate-100 animate-pulse" />
                    <div className="h-4 w-2/3 rounded bg-slate-100 animate-pulse" />
                  </div>
                  <div className="lg:col-span-5 space-y-3">
                    <div className="h-5 w-36 rounded bg-slate-200 animate-pulse" />
                    <div className="h-12 w-full rounded bg-slate-100 animate-pulse" />
                    <div className="h-12 w-full rounded bg-slate-100 animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!profile || profile.error) {
    const isUnavailable = Boolean(profile?.unavailable);
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
        <Header />
        <main className="flex-grow pt-24 sm:pt-32 pb-20 px-4 sm:px-6 flex items-center justify-center">
          <div className="max-w-md w-full text-center bg-white rounded-2xl border border-slate-200/80 p-8 sm:p-10">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-3 text-balance">
              {isUnavailable ? 'Perfil temporariamente indisponível' : 'Perfil não encontrado'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mb-8 leading-relaxed">
              {isUnavailable
                ? profile?.error || 'Não foi possível conectar ao banco de dados no momento. Tente novamente em instantes.'
                : 'O profissional que você está procurando não existe ou o endereço está incorreto.'}
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-cyan-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 focus-visible:ring-offset-2 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              Voltar para início
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const displayName = profile.nome?.trim() || 'Profissional';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <Header />

      <main className="flex-grow pt-20 sm:pt-24 lg:pt-28 pb-16 sm:pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4 sm:mb-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-slate-600 hover:text-cyan-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 rounded-lg pr-2"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Voltar para início</span>
            </Link>
          </div>

          <article className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
            {/* Capa */}
            <div className="relative h-36 sm:h-52 lg:h-64 w-full bg-slate-900 overflow-hidden">
              {profile.capa && !coverFailed ? (
                <img
                  src={profile.capa}
                  alt={`Capa do perfil de ${displayName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setCoverFailed(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(34,211,238,0.35),transparent_55%),radial-gradient(circle_at_85%_80%,rgba(52,211,153,0.28),transparent_55%),linear-gradient(135deg,#0f172a_0%,#115e59_55%,#0e7490_100%)]" />
              )}
            </div>

            {/* Identidade + Ações */}
            <div className="px-5 sm:px-8 lg:px-12 pb-8 sm:pb-10">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6 min-w-0">
                  <div className="-mt-14 sm:-mt-16 lg:-mt-20 relative z-10 w-28 h-28 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-full ring-4 ring-white bg-gradient-to-br from-slate-800 to-cyan-700 shadow-md overflow-hidden shrink-0 mx-auto sm:mx-0 flex items-center justify-center text-white text-3xl sm:text-5xl font-bold select-none">
                    {profile.avatar && !avatarFailed ? (
                      <img
                        src={profile.avatar}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span aria-hidden="true">{initial}</span>
                    )}
                  </div>

                  <div className="text-center sm:text-left sm:pb-1.5 min-w-0">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-tight text-balance">
                      {displayName}
                    </h1>
                    {profile.especialidade && (
                      <p className="mt-1.5 text-sm sm:text-base font-medium text-cyan-700 break-words">
                        {profile.especialidade}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-end gap-2.5 sm:gap-3 shrink-0">
                  <Link
                    to="/#contato"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-cyan-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                  >
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span>Agendar consulta</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:border-slate-300 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                    aria-label={copied ? 'Link copiado' : 'Copiar link do perfil'}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="text-emerald-700">Link copiado</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 shrink-0" />
                        <span>Compartilhar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Corpo */}
            <div className="border-t border-slate-100 px-5 sm:px-8 lg:px-12 py-8 sm:py-10 lg:py-12">
              {!hasBio && !hasContactInfo ? (
                <div className="max-w-xl py-4">
                  <h2 className="text-lg font-semibold text-slate-900 mb-2">
                    Informações em atualização
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                    As informações detalhadas deste perfil ainda estão sendo preenchidas. Enquanto isso, você pode agendar uma conversa ou explorar os conteúdos disponíveis.
                  </p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
                    <Link
                      to="/blog"
                      className="inline-flex items-center gap-1.5 min-h-[40px] text-cyan-700 hover:text-cyan-800 transition-colors"
                    >
                      <span>Artigos no blog</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </Link>
                    <Link
                      to="/loja"
                      className="inline-flex items-center gap-1.5 min-h-[40px] text-cyan-700 hover:text-cyan-800 transition-colors"
                    >
                      <span>Materiais na loja</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div
                  className={
                    hasBio && hasContactInfo
                      ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start'
                      : 'grid grid-cols-1 gap-8'
                  }
                >
                  {hasBio && (
                    <section className={hasContactInfo ? 'lg:col-span-7 min-w-0' : 'max-w-[68ch]'}>
                      <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 mb-4">
                        Sobre o profissional
                      </h2>
                      <div className="space-y-4 text-[15px] sm:text-base text-slate-600 leading-[1.7] max-w-[65ch] break-words">
                        {bioParagraphs.map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))}
                      </div>
                    </section>
                  )}

                  {hasContactInfo && (
                    <aside
                      className={
                        hasBio
                          ? 'lg:col-span-5 min-w-0 pt-6 border-t border-slate-100 lg:pt-0 lg:border-t-0'
                          : 'max-w-xl min-w-0'
                      }
                    >
                      <h2 className="text-sm font-semibold text-slate-900 mb-3">
                        Contato e redes
                      </h2>
                      <ul className="divide-y divide-slate-100 border-y border-slate-100">
                        {profile.telefone && (
                          <li>
                            <a
                              href={formatTelHref(profile.telefone)}
                              className="group flex items-center justify-between gap-3 min-h-[52px] py-3 text-slate-700 hover:text-cyan-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 rounded-lg"
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <Phone className="w-4 h-4 text-slate-400 group-hover:text-cyan-700 shrink-0 transition-colors" />
                                <span className="text-sm sm:text-[15px] font-medium tabular-nums truncate">
                                  {profile.telefone}
                                </span>
                              </span>
                              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-cyan-700 shrink-0 transition-colors" />
                            </a>
                          </li>
                        )}

                        {instagram && (
                          <li>
                            <a
                              href={instagram.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center justify-between gap-3 min-h-[52px] py-3 text-slate-700 hover:text-cyan-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 rounded-lg"
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <Instagram className="w-4 h-4 text-slate-400 group-hover:text-cyan-700 shrink-0 transition-colors" />
                                <span className="text-sm sm:text-[15px] font-medium truncate">
                                  Instagram
                                  <span className="text-slate-400 font-normal ml-2">
                                    {instagram.label}
                                  </span>
                                </span>
                              </span>
                              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-cyan-700 shrink-0 transition-colors" />
                            </a>
                          </li>
                        )}

                        {linkedin && (
                          <li>
                            <a
                              href={linkedin.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center justify-between gap-3 min-h-[52px] py-3 text-slate-700 hover:text-cyan-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 rounded-lg"
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <Linkedin className="w-4 h-4 text-slate-400 group-hover:text-cyan-700 shrink-0 transition-colors" />
                                <span className="text-sm sm:text-[15px] font-medium truncate">
                                  LinkedIn
                                  <span className="text-slate-400 font-normal ml-2">
                                    {linkedin.label}
                                  </span>
                                </span>
                              </span>
                              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-cyan-700 shrink-0 transition-colors" />
                            </a>
                          </li>
                        )}
                      </ul>

                      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                        <Link
                          to="/blog"
                          className="inline-flex items-center gap-1 min-h-[40px] hover:text-cyan-700 transition-colors whitespace-nowrap"
                        >
                          <span>Artigos no blog</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </Link>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <Link
                          to="/loja"
                          className="inline-flex items-center gap-1 min-h-[40px] hover:text-cyan-700 transition-colors whitespace-nowrap"
                        >
                          <span>Materiais na loja</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </Link>
                      </div>
                    </aside>
                  )}
                </div>
              )}
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
