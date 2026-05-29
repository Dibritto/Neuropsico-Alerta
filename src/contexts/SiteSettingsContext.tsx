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
}

const defaultSettings: SiteSettings = {
  titulo_site: 'NeuropsicoAlerta - Portal Clínico',
  nome_clinica: 'Clínica NeuropsicoAlerta',
  nome_responsavel: 'Dra. Marina Silva',
  telefone: '(11) 3333-4444',
  whatsapp: '(11) 99999-8888',
  email: 'contato@neuropsicoalerta.com.br',
  endereco: 'Rua das Flores, 123 - São Paulo/SP',
  instagram: '@neuropsicoalerta',
  facebook: 'neuropsicoalerta'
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
        return JSON.parse(cached);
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
