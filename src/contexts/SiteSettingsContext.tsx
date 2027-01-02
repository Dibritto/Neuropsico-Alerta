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
  horario_funcionamento: ''
};

interface SiteSettingsContextType {
  siteSettings: SiteSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextType | undefined>(undefined);

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/site-settings', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          setSiteSettings({
            id: data.id,
            titulo_site: data.titulo_site || '',
            nome_clinica: data.nome_clinica || '',
            nome_responsavel: data.nome_responsavel || '',
            telefone: data.telefone || '',
            whatsapp: data.whatsapp || '',
            email: data.email || '',
            endereco: data.endereco || '',
            instagram: data.instagram || '',
            facebook: data.facebook || '',
            horario_funcionamento: data.horario_funcionamento || '',
          });
        }
      }
    } catch (err) {
      console.warn('Erro ao carregar as configurações do site do banco de dados:', err);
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
