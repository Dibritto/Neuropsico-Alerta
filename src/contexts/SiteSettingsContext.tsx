import React, { createContext, useContext, useState, useEffect } from 'react';

export interface SiteSettings {
  id?: number;
  titulo_site: string;
  nome_clinica: string;
  nome_responsavel: string;
  telefone: string;
  whatsapp: string;
  email: string;
  endereco: string;
  instagram: string;
  facebook: string;
  horario_funcionamento: string;
}

const defaultSettings: SiteSettings = {
  titulo_site: '',
  nome_clinica: '',
  nome_responsavel: '',
  telefone: '',
  whatsapp: '',
  email: '',
  endereco: '',
  instagram: '',
  facebook: '',
  horario_funcionamento: 'Segunda a Sexta: 08:00 às 18:00'
};

interface SiteSettingsContextType {
  siteSettings: SiteSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextType | undefined>(undefined);

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    try {
      const cached = localStorage.getItem('neuro_site_settings');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          return {
            titulo_site: parsed.titulo_site || defaultSettings.titulo_site,
            nome_clinica: parsed.nome_clinica || defaultSettings.nome_clinica,
            nome_responsavel: parsed.nome_responsavel || defaultSettings.nome_responsavel,
            telefone: parsed.telefone || defaultSettings.telefone,
            whatsapp: parsed.whatsapp || defaultSettings.whatsapp,
            email: parsed.email || defaultSettings.email,
            endereco: parsed.endereco || defaultSettings.endereco,
            instagram: parsed.instagram || defaultSettings.instagram,
            facebook: parsed.facebook || defaultSettings.facebook,
            horario_funcionamento: parsed.horario_funcionamento || defaultSettings.horario_funcionamento,
          };
        }
      }
    } catch (e) {
      console.warn('Falha ao ler neuro_site_settings do localStorage:', e);
    }
    return defaultSettings;
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/site-settings');
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          // Preenche campos vazios ou não definidos com os padrões de desenvolvimento seguros
          const merged: SiteSettings = {
            titulo_site: data.titulo_site || defaultSettings.titulo_site,
            nome_clinica: data.nome_clinica || defaultSettings.nome_clinica,
            nome_responsavel: data.nome_responsavel || defaultSettings.nome_responsavel,
            telefone: data.telefone || defaultSettings.telefone,
            whatsapp: data.whatsapp || defaultSettings.whatsapp,
            email: data.email || defaultSettings.email,
            endereco: data.endereco || defaultSettings.endereco,
            instagram: data.instagram || defaultSettings.instagram,
            facebook: data.facebook || defaultSettings.facebook,
            horario_funcionamento: data.horario_funcionamento || defaultSettings.horario_funcionamento,
          };
          setSiteSettings(merged);
          try {
            localStorage.setItem('neuro_site_settings', JSON.stringify(merged));
          } catch (setItemErr) {
            console.warn('Falha ao persistir neuro_site_settings no localStorage:', setItemErr);
          }
        }
      }
    } catch (err) {
      console.warn('Erro ao carregar as configurações do site, usando padrões seguros de fallback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ siteSettings, loading, refreshSettings: fetchSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const context = useContext(SiteSettingsContext);
  if (!context) {
    throw new Error('useSiteSettings deve ser usado dentro de um SiteSettingsProvider');
  }
  return context;
}
