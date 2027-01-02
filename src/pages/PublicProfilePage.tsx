import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Instagram, Linkedin, Phone, Award, BookOpen } from 'lucide-react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

export default function PublicProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [coverFailed, setCoverFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setCoverFailed(false);
    setAvatarFailed(false);

    fetch(`/api/profile/${encodeURIComponent(username || 'admin')}`, { cache: 'no-store' })
      .then(async (res) => {
        const text = await res.text();
        let data: any = null;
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (!profile || profile.error) {
    const isUnavailable = Boolean(profile?.unavailable);
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans text-slate-800 p-6">
        <h1 className="text-3xl font-bold mb-4">
          {isUnavailable ? 'Perfil temporariamente indisponível' : 'Perfil não encontrado'}
        </h1>
        <p className="text-slate-600 mb-8 text-center max-w-md">
          {isUnavailable
            ? profile?.error || 'Não foi possível conectar ao banco de dados no momento. Tente novamente em instantes.'
            : 'O profissional que você está procurando não existe ou o endereço está incorreto.'}
        </p>
        <Link to="/" className="inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-full hover:bg-cyan-600 transition-colors">
          <ArrowLeft className="w-5 h-5" />
          Voltar para Início
        </Link>
      </div>
    );
  }

  const bioParagraphs = typeof profile.bio === 'string'
    ? profile.bio.split('\n').map((p: string) => p.trim()).filter(Boolean)
    : [];

  const hasContactInfo = Boolean(profile.telefone || profile.instagram || profile.linkedin);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-800 animate-slide-up">
      <Header />

      <main className="flex-grow pt-32 pb-24">
        <div className="max-w-4xl mx-auto px-6 sm:px-12">

          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
            {/* Header / Cover */}
            <div className="h-48 sm:h-64 relative bg-slate-200 overflow-hidden">
              {profile.capa && !coverFailed ? (
                <img
                  src={profile.capa}
                  alt=""
                  onError={() => setCoverFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-emerald-400">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                </div>
              )}
            </div>

            <div className="px-8 sm:px-16 pb-16 relative">
              {/* Avatar */}
              <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 -mt-20 sm:-mt-24 mb-10 relative z-10">
                <div className="w-32 h-32 sm:w-48 sm:h-48 rounded-full border-4 sm:border-8 border-white bg-gradient-to-br from-cyan-500 to-emerald-400 shadow-lg overflow-hidden flex-shrink-0 mx-auto sm:mx-0 flex items-center justify-center text-white text-4xl sm:text-6xl font-bold">
                  {profile.avatar && !avatarFailed ? (
                    <img
                      src={profile.avatar}
                      alt={profile.nome || 'Profissional'}
                      onError={() => setAvatarFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{(profile.nome || 'A').charAt(0).toUpperCase()}</span>
                  )}
                </div>

                <div className="pt-2 sm:pt-28 text-center sm:text-left flex-grow">
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2">{profile.nome}</h1>
                  {profile.especialidade && (
                    <p className="text-lg text-cyan-600 font-medium flex items-center justify-center sm:justify-start gap-2">
                      <Award className="w-5 h-5" />
                      {profile.especialidade}
                    </p>
                  )}
                </div>
              </div>

              {/* Content Grid */}
              <div className="grid md:grid-cols-3 gap-12">
                <div className="md:col-span-2 space-y-10">
                  {bioParagraphs.length > 0 && (
                    <section>
                      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                        <BookOpen className="w-6 h-6 text-cyan-500" />
                        Sobre o Profissional
                      </h2>
                      <div className="prose prose-slate prose-lg max-w-none text-slate-600 leading-relaxed">
                        {bioParagraphs.map((paragraph: string, idx: number) => (
                          <p key={idx}>{paragraph}</p>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {hasContactInfo && (
                  <div className="space-y-8">
                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Contato e Redes</h3>

                      <ul className="space-y-4">
                        {profile.telefone && (
                          <li>
                            <a href={`tel:${profile.telefone}`} className="flex items-center gap-3 text-slate-600 hover:text-cyan-600 transition-colors group">
                              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow text-slate-400 group-hover:text-cyan-500">
                                <Phone className="w-4 h-4" />
                              </div>
                              <span className="font-medium">{profile.telefone}</span>
                            </a>
                          </li>
                        )}

                        {profile.instagram && (
                          <li>
                            <a href={profile.instagram.startsWith('http') ? profile.instagram : `https://instagram.com/${profile.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-slate-600 hover:text-rose-500 transition-colors group">
                              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow text-slate-400 group-hover:text-rose-400">
                                <Instagram className="w-4 h-4" />
                              </div>
                              <span className="font-medium">Instagram</span>
                            </a>
                          </li>
                        )}

                        {profile.linkedin && (
                          <li>
                            <a href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-slate-600 hover:text-blue-600 transition-colors group">
                              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow text-slate-400 group-hover:text-blue-500">
                                <Linkedin className="w-4 h-4" />
                              </div>
                              <span className="font-medium">LinkedIn</span>
                            </a>
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
