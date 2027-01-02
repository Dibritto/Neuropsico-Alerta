import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import {
  SiteContentMap,
  SiteContentSectionKey,
  ThemeSettings,
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
} from '../types/siteContent';

interface SiteContentContextValue {
  content: SiteContentMap;
  theme: ThemeSettings;
  loading: boolean;
  customizedSections: SiteContentSectionKey[];
  refreshContent: () => Promise<void>;
  applyThemeVars: (theme: ThemeSettings) => void;
}

const SiteContentContext = createContext<SiteContentContextValue | undefined>(undefined);

function applyThemeCssVariables(theme: ThemeSettings) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--brand-primary', theme.primary);
  root.style.setProperty('--brand-primary-dark', theme.primaryDark);
  root.style.setProperty('--brand-secondary', theme.secondary);
  root.style.setProperty('--brand-accent', theme.accent);
  root.style.setProperty('--surface-page', theme.pageBg);
  root.style.setProperty('--surface-card', theme.surfaceBg);
  root.style.setProperty('--text-heading', theme.headingText);
  root.style.setProperty('--text-body', theme.bodyText);
  root.style.setProperty('--surface-footer', theme.footerBg);
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContentMap>(DEFAULT_SITE_CONTENT);
  const [customizedSections, setCustomizedSections] = useState<SiteContentSectionKey[]>([]);
  const [loading, setLoading] = useState(true);

  const applyThemeVars = useCallback((nextTheme: ThemeSettings) => {
    applyThemeCssVariables(nextTheme);
  }, []);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch(`/api/site-content?_=${Date.now()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        const sections = data && typeof data.sections === 'object' ? data.sections : data;
        const keys = Object.keys(sections || {}).filter((k): k is SiteContentSectionKey =>
          ['hero', 'services', 'about', 'values', 'contact', 'theme'].includes(k)
        );
        const merged = mergeSiteContent(sections);
        setContent(merged);
        setCustomizedSections(keys);
        applyThemeCssVariables(merged.theme);
      } else {
        applyThemeCssVariables(DEFAULT_SITE_CONTENT.theme);
      }
    } catch {
      applyThemeCssVariables(DEFAULT_SITE_CONTENT.theme);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    applyThemeCssVariables(DEFAULT_SITE_CONTENT.theme);
    refreshContent();
  }, [refreshContent]);

  return (
    <SiteContentContext.Provider
      value={{
        content,
        theme: content.theme,
        loading,
        customizedSections,
        refreshContent,
        applyThemeVars,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const context = useContext(SiteContentContext);
  if (!context) {
    throw new Error('useSiteContent must be used within a SiteContentProvider');
  }
  return context;
}
