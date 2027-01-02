import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Palette,
  Image as ImageIcon,
  Layers,
  Building2,
  Award,
  MessageSquare,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  SiteContentMap,
  SiteContentSectionKey,
  ThemeSettings,
  DEFAULT_SITE_CONTENT,
  DEFAULT_THEME,
  THEME_PRESETS,
  ICON_OPTIONS,
  TONE_OPTIONS,
  BrandTone,
  SectionIconKey,
  isValidHexColor,
  mergeSiteContent,
} from '../../types/siteContent';
import { useSiteContent } from '../../contexts/SiteContentContext';
import SectionIcon from '../sections/SectionIcon';
import SiteImageUploader from './SiteImageUploader';

interface SiteCustomizerPanelProps {
  getToken: () => string;
  onUnauthorized: () => void;
  showNotification: (tipo: 'success' | 'error' | 'info', message: string) => void;
}

const TABS: { key: SiteContentSectionKey; label: string; icon: typeof ImageIcon }[] = [
  { key: 'hero', label: 'Hero & Imagens', icon: ImageIcon },
  { key: 'services', label: 'Serviços', icon: Layers },
  { key: 'about', label: 'Sobre', icon: Building2 },
  { key: 'values', label: 'Valores', icon: Award },
  { key: 'contact', label: 'Contato', icon: MessageSquare },
  { key: 'theme', label: 'Design System', icon: Palette },
];

const COLOR_FIELDS: { key: keyof ThemeSettings; label: string; description: string }[] = [
  { key: 'primary', label: 'Cor Primária', description: 'Botões principais, destaques e gradientes.' },
  { key: 'primaryDark', label: 'Primária (Hover / Escura)', description: 'Estado hover e textos de destaque sobre fundo claro.' },
  { key: 'secondary', label: 'Cor Secundária', description: 'Gradientes, checks, Blog e CTAs secundários.' },
  { key: 'accent', label: 'Cor de Destaque (Accent)', description: 'Badges, ícones de contato e títulos em degradê.' },
  { key: 'pageBg', label: 'Fundo da Página', description: 'Cor base das seções alternadas (Sobre / Contato).' },
  { key: 'surfaceBg', label: 'Fundo de Cards & Cabeçalho', description: 'Superfície de cards, cabeçalho e seções claras.' },
  { key: 'headingText', label: 'Texto de Títulos', description: 'Títulos H1, H2, H3 e labels em destaque.' },
  { key: 'bodyText', label: 'Texto de Parágrafos', description: 'Descrições, listas e links de navegação.' },
  { key: 'footerBg', label: 'Fundo do Rodapé', description: 'Cor de fundo principal do rodapé do site.' },
];

export default function SiteCustomizerPanel({
  getToken,
  onUnauthorized,
  showNotification,
}: SiteCustomizerPanelProps) {
  const { refreshContent, applyThemeVars } = useSiteContent();
  const [activeTab, setActiveTab] = useState<SiteContentSectionKey>('hero');
  const [draft, setDraft] = useState<SiteContentMap>(DEFAULT_SITE_CONTENT);
  const [customized, setCustomized] = useState<Set<SiteContentSectionKey>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState<SiteContentSectionKey | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const getTokenRef = useRef(getToken);
  const onUnauthorizedRef = useRef(onUnauthorized);
  useEffect(() => {
    getTokenRef.current = getToken;
    onUnauthorizedRef.current = onUnauthorized;
  }, [getToken, onUnauthorized]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(`/api/admin/site-content?_=${Date.now()}`, {
        headers: { Authorization: `Bearer ${getTokenRef.current()}` },
        cache: 'no-store',
      });
      if (res.status === 401) {
        onUnauthorizedRef.current();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoadError(data?.error || 'Não foi possível carregar os dados de personalização.');
        return;
      }
      const sections = data?.sections && typeof data.sections === 'object' ? data.sections : {};
      setDraft(mergeSiteContent(sections));
      setCustomized(
        new Set(
          Object.keys(sections).filter((k): k is SiteContentSectionKey =>
            ['hero', 'services', 'about', 'values', 'contact', 'theme'].includes(k)
          )
        )
      );
    } catch {
      setLoadError('Falha de conexão ao carregar personalização do site.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (section: SiteContentSectionKey) => {
    if (section === 'theme') {
      for (const f of COLOR_FIELDS) {
        if (!isValidHexColor(draft.theme[f.key])) {
          showNotification('error', `Cor inválida em "${f.label}". Use o formato #RRGGBB.`);
          return;
        }
      }
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/site-content/${section}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ content: draft[section] }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showNotification('error', data?.error || `Erro ao salvar seção (HTTP ${res.status}).`);
        return;
      }
      setCustomized((prev) => new Set(prev).add(section));
      if (section === 'theme') {
        applyThemeVars(draft.theme);
      }
      await refreshContent();
      showNotification('success', data?.msg || 'Alterações salvas no banco de dados!');
    } catch {
      showNotification('error', 'Falha de conexão ao salvar alterações.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (section: SiteContentSectionKey) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/site-content/${section}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showNotification('error', data?.error || 'Erro ao restaurar padrão.');
        return;
      }
      setDraft((prev) => ({
        ...prev,
        [section]: DEFAULT_SITE_CONTENT[section],
      }));
      setCustomized((prev) => {
        const next = new Set(prev);
        next.delete(section);
        return next;
      });
      if (section === 'theme') {
        applyThemeVars(DEFAULT_THEME);
      }
      await refreshContent();
      setConfirmReset(null);
      showNotification('success', data?.msg || 'Seção restaurada para o padrão original.');
    } catch {
      showNotification('error', 'Falha de conexão ao restaurar seção.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors';
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5';

  return (
    <div className="max-w-6xl animate-fadeIn space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Personalizar Site & Design System</h2>
          <p className="text-slate-400 text-sm">
            Gerencie a imagem principal, o conteúdo de cada seção e a paleta de cores global do site.
          </p>
        </div>
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-cyan-300 transition-colors flex-shrink-0"
        >
          <ExternalLink className="w-4 h-4" />
          Visualizar site
        </Link>
      </div>

      {loadError && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex items-center gap-3 text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex border-b border-slate-800 gap-2 overflow-x-auto pb-px hide-scrollbar">
        {TABS.map(({ key, label, icon: Icon }) => {
          const isActive = activeTab === key;
          const isCustom = customized.has(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveTab(key);
                setConfirmReset(null);
              }}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
              {isCustom && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                  title="Personalizado no banco de dados"
                />
              )}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-12 text-center text-slate-400">
          Carregando conteúdo e paleta do banco de dados...
        </div>
      ) : (
        <div className="bg-slate-800/40 border border-slate-700/60 rounded-3xl p-6 sm:p-8 space-y-6">
          {/* Action bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-700/60">
            <div className="flex items-center gap-2.5 text-sm">
              {customized.has(activeTab) ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span className="text-emerald-300 font-medium">
                    Personalizado e salvo na tabela <span className="font-mono">site_content</span>
                  </span>
                </>
              ) : (
                <span className="text-slate-400">
                  Exibindo valores padrão — clique em salvar para gravar sua personalização.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {confirmReset === activeTab ? (
                <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-1.5">
                  <span className="text-xs text-rose-200 font-medium">Restaurar padrão?</span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleReset(activeTab)}
                    className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Sim
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(null)}
                    className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium cursor-pointer"
                  >
                    Não
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setConfirmReset(activeTab)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-slate-300 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restaurar padrão
                </button>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(activeTab)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </div>

          {/* HERO TAB */}
          {activeTab === 'hero' && (
            <div className="space-y-8">
              <div className="grid lg:grid-cols-2 gap-6">
                <SiteImageUploader
                  label="Imagem Principal (Hero)"
                  helperText="Foto em destaque no lado direito do topo da página inicial."
                  value={draft.hero.mainImage}
                  defaultFallback={DEFAULT_SITE_CONTENT.hero.mainImage}
                  aspectClass="h-64"
                  onChange={(mainImage) =>
                    setDraft((p) => ({ ...p, hero: { ...p.hero, mainImage } }))
                  }
                />
                <SiteImageUploader
                  label="Imagem de Fundo (Suave / Opcional)"
                  helperText="Imagem sutil ao fundo com desfoque atrás da seção inicial."
                  value={draft.hero.bgImage}
                  defaultFallback={DEFAULT_SITE_CONTENT.hero.bgImage}
                  aspectClass="h-64"
                  onChange={(bgImage) =>
                    setDraft((p) => ({ ...p, hero: { ...p.hero, bgImage } }))
                  }
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>Texto alternativo da imagem (SEO/Acessibilidade)</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={draft.hero.mainImageAlt}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, hero: { ...p.hero, mainImageAlt: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Selo superior (Badge)</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={draft.hero.badge}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, hero: { ...p.hero, badge: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Título principal (Parte 1)</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={draft.hero.titleStart}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, hero: { ...p.hero, titleStart: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Título em destaque (Degradê)</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={draft.hero.titleHighlight}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, hero: { ...p.hero, titleHighlight: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Descrição</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={draft.hero.description}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, hero: { ...p.hero, description: e.target.value } }))
                  }
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>Botão principal (CTA)</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={draft.hero.primaryCtaLabel}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, hero: { ...p.hero, primaryCtaLabel: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Botão secundário</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={draft.hero.secondaryCtaLabel}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, hero: { ...p.hero, secondaryCtaLabel: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">Indicadores / Métricas do Hero</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        hero: {
                          ...p.hero,
                          metrics: [...p.hero.metrics, { value: '100+', label: 'Novo indicador', tone: 'primary' }],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar métrica
                  </button>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  {draft.hero.metrics.map((m, idx) => (
                    <div key={idx} className="bg-slate-900/70 border border-slate-700/70 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-400">Métrica #{idx + 1}</span>
                        {draft.hero.metrics.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                hero: {
                                  ...p.hero,
                                  metrics: p.hero.metrics.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Ex: 500+"
                        className={inputClass}
                        value={m.value}
                        onChange={(e) => {
                          const next = [...draft.hero.metrics];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setDraft((p) => ({ ...p, hero: { ...p.hero, metrics: next } }));
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Legenda"
                        className={inputClass}
                        value={m.label}
                        onChange={(e) => {
                          const next = [...draft.hero.metrics];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setDraft((p) => ({ ...p, hero: { ...p.hero, metrics: next } }));
                        }}
                      />
                      <select
                        className={inputClass}
                        value={m.tone}
                        onChange={(e) => {
                          const next = [...draft.hero.metrics];
                          next[idx] = { ...next[idx], tone: e.target.value as BrandTone };
                          setDraft((p) => ({ ...p, hero: { ...p.hero, metrics: next } }));
                        }}
                      >
                        {TONE_OPTIONS.map((t) => (
                          <option key={t.key} value={t.key}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {(['floatingCardTop', 'floatingCardBottom'] as const).map((cardKey) => {
                  const card = draft.hero[cardKey];
                  const heading =
                    cardKey === 'floatingCardTop' ? 'Card Flutuante Superior' : 'Card Flutuante Inferior';
                  return (
                    <div
                      key={cardKey}
                      className="bg-slate-900/70 border border-slate-700/70 rounded-2xl p-5 space-y-3"
                    >
                      <h4 className="text-sm font-bold text-white">{heading}</h4>
                      <input
                        type="text"
                        className={inputClass}
                        placeholder="Título"
                        value={card.title}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            hero: { ...p.hero, [cardKey]: { ...card, title: e.target.value } },
                          }))
                        }
                      />
                      <input
                        type="text"
                        className={inputClass}
                        placeholder="Subtítulo"
                        value={card.subtitle}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            hero: { ...p.hero, [cardKey]: { ...card, subtitle: e.target.value } },
                          }))
                        }
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <select
                          className={inputClass}
                          value={card.icon}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              hero: {
                                ...p.hero,
                                [cardKey]: { ...card, icon: e.target.value as SectionIconKey },
                              },
                            }))
                          }
                        >
                          {ICON_OPTIONS.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          className={inputClass}
                          value={card.tone}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              hero: { ...p.hero, [cardKey]: { ...card, tone: e.target.value as BrandTone } },
                            }))
                          }
                        >
                          {TONE_OPTIONS.map((t) => (
                            <option key={t.key} value={t.key}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SERVICES TAB */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Badge da seção</label>
                  <input
                    className={inputClass}
                    value={draft.services.badge}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, services: { ...p.services, badge: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Título (Parte 1)</label>
                  <input
                    className={inputClass}
                    value={draft.services.titleStart}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, services: { ...p.services, titleStart: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Título em destaque</label>
                  <input
                    className={inputClass}
                    value={draft.services.titleHighlight}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, services: { ...p.services, titleHighlight: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Descrição da seção</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={draft.services.description}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, services: { ...p.services, description: e.target.value } }))
                  }
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">Cards de Serviços ({draft.services.items.length})</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        services: {
                          ...p.services,
                          items: [
                            ...p.services.items,
                            {
                              icon: 'sparkles',
                              tone: 'primary',
                              titulo: 'Novo Serviço',
                              descricao: 'Descrição breve do serviço oferecido.',
                              features: ['Diferencial 1', 'Diferencial 2'],
                              buttonLabel: 'Saiba mais',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar serviço
                  </button>
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  {draft.services.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900/70 border border-slate-700/70 rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold">
                          <SectionIcon name={item.icon} className="w-4 h-4" />
                          <span>Serviço #{idx + 1}</span>
                        </div>
                        {draft.services.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                services: {
                                  ...p.services,
                                  items: p.services.items.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <input
                        className={inputClass}
                        placeholder="Título do serviço"
                        value={item.titulo}
                        onChange={(e) => {
                          const next = [...draft.services.items];
                          next[idx] = { ...next[idx], titulo: e.target.value };
                          setDraft((p) => ({ ...p, services: { ...p.services, items: next } }));
                        }}
                      />

                      <textarea
                        rows={2}
                        className={inputClass}
                        placeholder="Descrição"
                        value={item.descricao}
                        onChange={(e) => {
                          const next = [...draft.services.items];
                          next[idx] = { ...next[idx], descricao: e.target.value };
                          setDraft((p) => ({ ...p, services: { ...p.services, items: next } }));
                        }}
                      />

                      <div className="grid grid-cols-2 gap-3">
                        <select
                          className={inputClass}
                          value={item.icon}
                          onChange={(e) => {
                            const next = [...draft.services.items];
                            next[idx] = { ...next[idx], icon: e.target.value as SectionIconKey };
                            setDraft((p) => ({ ...p, services: { ...p.services, items: next } }));
                          }}
                        >
                          {ICON_OPTIONS.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          className={inputClass}
                          value={item.tone}
                          onChange={(e) => {
                            const next = [...draft.services.items];
                            next[idx] = { ...next[idx], tone: e.target.value as BrandTone };
                            setDraft((p) => ({ ...p, services: { ...p.services, items: next } }));
                          }}
                        >
                          {TONE_OPTIONS.map((t) => (
                            <option key={t.key} value={t.key}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-slate-400 block mb-1">
                          Tópicos (um por linha)
                        </label>
                        <textarea
                          rows={3}
                          className={inputClass}
                          value={item.features.join('\n')}
                          onChange={(e) => {
                            const next = [...draft.services.items];
                            next[idx] = {
                              ...next[idx],
                              features: e.target.value.split('\n').map((l) => l.trim()).filter(Boolean),
                            };
                            setDraft((p) => ({ ...p, services: { ...p.services, items: next } }));
                          }}
                        />
                      </div>

                      <input
                        className={inputClass}
                        placeholder="Texto do botão (ex: Saiba mais)"
                        value={item.buttonLabel}
                        onChange={(e) => {
                          const next = [...draft.services.items];
                          next[idx] = { ...next[idx], buttonLabel: e.target.value };
                          setDraft((p) => ({ ...p, services: { ...p.services, items: next } }));
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/70 border border-slate-700/70 rounded-2xl p-5 space-y-4">
                <h4 className="text-sm font-bold text-white">Bloco de Chamada (Final da Seção)</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Título</label>
                    <input
                      className={inputClass}
                      value={draft.services.ctaTitle}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, services: { ...p.services, ctaTitle: e.target.value } }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Texto do botão</label>
                    <input
                      className={inputClass}
                      value={draft.services.ctaButtonLabel}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          services: { ...p.services, ctaButtonLabel: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Descrição</label>
                  <textarea
                    rows={2}
                    className={inputClass}
                    value={draft.services.ctaDescription}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        services: { ...p.services, ctaDescription: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* ABOUT TAB */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Badge da seção</label>
                  <input
                    className={inputClass}
                    value={draft.about.badge}
                    onChange={(e) => setDraft((p) => ({ ...p, about: { ...p.about, badge: e.target.value } }))}
                  />
                </div>
                <div>
                  <label className={labelClass}>Título (Parte 1)</label>
                  <input
                    className={inputClass}
                    value={draft.about.titleStart}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, about: { ...p.about, titleStart: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Título em destaque</label>
                  <input
                    className={inputClass}
                    value={draft.about.titleHighlight}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, about: { ...p.about, titleHighlight: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Subtítulo principal</label>
                  <input
                    className={inputClass}
                    value={draft.about.subtitle}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, about: { ...p.about, subtitle: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Texto do botão</label>
                  <input
                    className={inputClass}
                    value={draft.about.ctaLabel}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, about: { ...p.about, ctaLabel: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Parágrafos (separe por linha em branco)</label>
                <textarea
                  rows={5}
                  className={inputClass}
                  value={draft.about.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        paragraphs: e.target.value
                          .split(/\n\s*\n/)
                          .map((t) => t.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Lista de diferenciais (um item por linha)</label>
                <textarea
                  rows={5}
                  className={inputClass}
                  value={draft.about.highlights.join('\n')}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        highlights: e.target.value.split('\n').map((t) => t.trim()).filter(Boolean),
                      },
                    }))
                  }
                />
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white">Cards de Estatísticas</h4>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {draft.about.stats.map((stat, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900/70 border border-slate-700/70 rounded-2xl p-4 space-y-3"
                    >
                      <span className="text-xs font-semibold text-slate-400">Card #{idx + 1}</span>
                      <input
                        className={inputClass}
                        placeholder="Valor (ex: 500+)"
                        value={stat.value}
                        onChange={(e) => {
                          const next = [...draft.about.stats];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setDraft((p) => ({ ...p, about: { ...p.about, stats: next } }));
                        }}
                      />
                      <input
                        className={inputClass}
                        placeholder="Legenda"
                        value={stat.label}
                        onChange={(e) => {
                          const next = [...draft.about.stats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setDraft((p) => ({ ...p, about: { ...p.about, stats: next } }));
                        }}
                      />
                      <select
                        className={inputClass}
                        value={stat.icon}
                        onChange={(e) => {
                          const next = [...draft.about.stats];
                          next[idx] = { ...next[idx], icon: e.target.value as SectionIconKey };
                          setDraft((p) => ({ ...p, about: { ...p.about, stats: next } }));
                        }}
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <select
                        className={inputClass}
                        value={stat.tone}
                        onChange={(e) => {
                          const next = [...draft.about.stats];
                          next[idx] = { ...next[idx], tone: e.target.value as BrandTone };
                          setDraft((p) => ({ ...p, about: { ...p.about, stats: next } }));
                        }}
                      >
                        {TONE_OPTIONS.map((t) => (
                          <option key={t.key} value={t.key}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VALUES TAB */}
          {activeTab === 'values' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Título da seção</label>
                  <input
                    className={inputClass}
                    value={draft.values.title}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, values: { ...p.values, title: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Descrição</label>
                  <input
                    className={inputClass}
                    value={draft.values.description}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, values: { ...p.values, description: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">Pilares / Valores ({draft.values.items.length})</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        values: {
                          ...p.values,
                          items: [
                            ...p.values.items,
                            {
                              icon: 'heart',
                              tone: 'primary',
                              titulo: 'Novo Valor',
                              descricao: 'Descreva este princípio da clínica.',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar valor
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  {draft.values.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900/70 border border-slate-700/70 rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold">
                          <SectionIcon name={item.icon} className="w-4 h-4" />
                          <span>Valor #{idx + 1}</span>
                        </div>
                        {draft.values.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                values: {
                                  ...p.values,
                                  items: p.values.items.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <input
                        className={inputClass}
                        placeholder="Título"
                        value={item.titulo}
                        onChange={(e) => {
                          const next = [...draft.values.items];
                          next[idx] = { ...next[idx], titulo: e.target.value };
                          setDraft((p) => ({ ...p, values: { ...p.values, items: next } }));
                        }}
                      />
                      <textarea
                        rows={3}
                        className={inputClass}
                        placeholder="Descrição"
                        value={item.descricao}
                        onChange={(e) => {
                          const next = [...draft.values.items];
                          next[idx] = { ...next[idx], descricao: e.target.value };
                          setDraft((p) => ({ ...p, values: { ...p.values, items: next } }));
                        }}
                      />
                      <select
                        className={inputClass}
                        value={item.icon}
                        onChange={(e) => {
                          const next = [...draft.values.items];
                          next[idx] = { ...next[idx], icon: e.target.value as SectionIconKey };
                          setDraft((p) => ({ ...p, values: { ...p.values, items: next } }));
                        }}
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <select
                        className={inputClass}
                        value={item.tone}
                        onChange={(e) => {
                          const next = [...draft.values.items];
                          next[idx] = { ...next[idx], tone: e.target.value as BrandTone };
                          setDraft((p) => ({ ...p, values: { ...p.values, items: next } }));
                        }}
                      >
                        {TONE_OPTIONS.map((t) => (
                          <option key={t.key} value={t.key}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CONTACT TAB */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <p className="text-xs text-slate-400">
                Telefone, WhatsApp, e-mail, endereço e horário continuam editáveis em{' '}
                <strong className="text-slate-200">Configurações → Ajustes do site</strong>.
              </p>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Badge da seção</label>
                  <input
                    className={inputClass}
                    value={draft.contact.badge}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, contact: { ...p.contact, badge: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Título (Parte 1)</label>
                  <input
                    className={inputClass}
                    value={draft.contact.titleStart}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, contact: { ...p.contact, titleStart: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Título em destaque</label>
                  <input
                    className={inputClass}
                    value={draft.contact.titleHighlight}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, contact: { ...p.contact, titleHighlight: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Descrição</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={draft.contact.description}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, contact: { ...p.contact, description: e.target.value } }))
                  }
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Título do formulário</label>
                  <input
                    className={inputClass}
                    value={draft.contact.formTitle}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, contact: { ...p.contact, formTitle: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Texto do botão de envio</label>
                  <input
                    className={inputClass}
                    value={draft.contact.submitLabel}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, contact: { ...p.contact, submitLabel: e.target.value } }))
                    }
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-slate-900/70 border border-slate-700/70 rounded-2xl p-5 space-y-3">
                  <h4 className="text-sm font-bold text-white">Card de Urgência (WhatsApp)</h4>
                  <input
                    className={inputClass}
                    placeholder="Título"
                    value={draft.contact.urgencyTitle}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, contact: { ...p.contact, urgencyTitle: e.target.value } }))
                    }
                  />
                  <textarea
                    rows={3}
                    className={inputClass}
                    placeholder="Descrição"
                    value={draft.contact.urgencyDescription}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        contact: { ...p.contact, urgencyDescription: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="bg-slate-900/70 border border-slate-700/70 rounded-2xl p-5 space-y-3">
                  <h4 className="text-sm font-bold text-white">Card Inferior (Visita)</h4>
                  <input
                    className={inputClass}
                    placeholder="Título"
                    value={draft.contact.visitTitle}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, contact: { ...p.contact, visitTitle: e.target.value } }))
                    }
                  />
                  <textarea
                    rows={2}
                    className={inputClass}
                    placeholder="Descrição"
                    value={draft.contact.visitDescription}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        contact: { ...p.contact, visitDescription: e.target.value },
                      }))
                    }
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      className={inputClass}
                      placeholder="Botão Mapa"
                      value={draft.contact.visitMapsLabel}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, visitMapsLabel: e.target.value },
                        }))
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Botão Agendar"
                      value={draft.contact.visitScheduleLabel}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, visitScheduleLabel: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DESIGN SYSTEM TAB */}
          {activeTab === 'theme' && (
            <div className="space-y-8">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-sm font-bold text-white">Paletas prontas (1 clique)</h4>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected =
                      draft.theme.primary.toLowerCase() === preset.colors.primary.toLowerCase() &&
                      draft.theme.secondary.toLowerCase() === preset.colors.secondary.toLowerCase() &&
                      draft.theme.pageBg.toLowerCase() === preset.colors.pageBg.toLowerCase();
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setDraft((p) => ({ ...p, theme: { ...preset.colors } }));
                        }}
                        className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900 border-cyan-400 ring-1 ring-cyan-400/50'
                            : 'bg-slate-900/60 border-slate-700/70 hover:border-slate-500'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-2.5">
                          <span className="w-5 h-5 rounded-full border border-white/15" style={{ backgroundColor: preset.colors.primary }} />
                          <span className="w-5 h-5 rounded-full border border-white/15" style={{ backgroundColor: preset.colors.secondary }} />
                          <span className="w-5 h-5 rounded-full border border-white/15" style={{ backgroundColor: preset.colors.accent }} />
                          <span className="w-5 h-5 rounded-full border border-white/15" style={{ backgroundColor: preset.colors.footerBg }} />
                        </div>
                        <p className="text-xs font-bold text-white">{preset.name}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{preset.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 grid sm:grid-cols-2 gap-4">
                  {COLOR_FIELDS.map((field) => {
                    const val = draft.theme[field.key];
                    const valid = isValidHexColor(val);
                    return (
                      <div
                        key={field.key}
                        className="bg-slate-900/70 border border-slate-700/70 rounded-2xl p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-bold text-white">{field.label}</label>
                          <input
                            type="color"
                            value={valid ? val : '#06b6d4'}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                theme: { ...p.theme, [field.key]: e.target.value.toLowerCase() },
                              }))
                            }
                            className="w-8 h-8 rounded-lg bg-transparent border border-slate-600 cursor-pointer p-0.5"
                            aria-label={field.label}
                          />
                        </div>
                        <input
                          type="text"
                          value={val}
                          maxLength={7}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              theme: { ...p.theme, [field.key]: e.target.value },
                            }))
                          }
                          className={`w-full px-3 py-1.5 rounded-lg bg-slate-950 border text-xs font-mono text-white focus:outline-none ${
                            valid ? 'border-slate-700 focus:border-cyan-500' : 'border-rose-500'
                          }`}
                        />
                        <p className="text-[11px] text-slate-400 leading-snug">{field.description}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Live Mini Preview */}
                <div className="lg:col-span-2">
                  <div className="sticky top-6 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
                    <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Pré-visualização em tempo real
                    </div>
                    <div
                      className="p-5 space-y-4 transition-colors duration-200"
                      style={{ backgroundColor: draft.theme.pageBg }}
                    >
                      <div
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold"
                        style={{
                          backgroundColor: `${draft.theme.accent}1f`,
                          color: draft.theme.accent,
                        }}
                      >
                        <Sparkles className="w-3 h-3" />
                        Cuidado especializado
                      </div>

                      <div className="space-y-1.5">
                        <h3
                          className="text-xl font-extrabold leading-tight"
                          style={{ color: draft.theme.headingText }}
                        >
                          Transformando vidas através da{' '}
                          <span
                            style={{
                              backgroundImage: `linear-gradient(90deg, ${draft.theme.primary}, ${draft.theme.accent})`,
                              WebkitBackgroundClip: 'text',
                              backgroundClip: 'text',
                              color: 'transparent',
                            }}
                          >
                            Neuropsicopedagogia
                          </span>
                        </h3>
                        <p className="text-xs leading-relaxed" style={{ color: draft.theme.bodyText }}>
                          Veja como botões, títulos, cards e rodapé combinam com a paleta selecionada.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span
                          className="px-4 py-2 rounded-full text-xs font-bold text-white"
                          style={{
                            backgroundImage: `linear-gradient(90deg, ${draft.theme.primary}, ${draft.theme.secondary})`,
                          }}
                        >
                          Agendar Avaliação
                        </span>
                        <span
                          className="px-4 py-2 rounded-full text-xs font-semibold text-white"
                          style={{ backgroundColor: draft.theme.primary }}
                        >
                          Primária
                        </span>
                        <span
                          className="px-4 py-2 rounded-full text-xs font-semibold text-white"
                          style={{ backgroundColor: draft.theme.secondary }}
                        >
                          Secundária
                        </span>
                      </div>

                      <div
                        className="rounded-xl p-4 border border-slate-200/80 shadow-sm space-y-1.5"
                        style={{ backgroundColor: draft.theme.surfaceBg }}
                      >
                        <p className="text-xs font-bold" style={{ color: draft.theme.headingText }}>
                          Card de Serviço
                        </p>
                        <p className="text-[11px]" style={{ color: draft.theme.bodyText }}>
                          Superfície, tipografia e ícones sincronizados.
                        </p>
                        <p className="text-[11px] font-bold" style={{ color: draft.theme.primaryDark }}>
                          Saiba mais →
                        </p>
                      </div>
                    </div>

                    <div
                      className="px-5 py-3.5 text-[11px] text-slate-300 flex items-center justify-between"
                      style={{ backgroundColor: draft.theme.footerBg }}
                    >
                      <span className="font-semibold text-white">Rodapé do Site</span>
                      <span style={{ color: draft.theme.primary }}>contato@clinica.com</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
