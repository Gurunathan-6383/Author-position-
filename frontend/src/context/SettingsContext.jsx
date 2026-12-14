import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';

export const FALLBACK_SETTINGS = {
  company_name: 'AuthorPosition Research Services',
  company_tagline: 'Research publication support with transparent author positions',
  address: 'S3 PRZ Research services No.109, Vakkil New Street, simmakkal bus stop opposite, second floor, (North Marret Street), Madurai - 625001.',
  mobile: '+91 96298 68306',
  mobile_secondary: '+91 95005 80005',
  mobile_tertiary: '+91 95977 97821',
  whatsapp: '919629868306',
  email: 'director@s3przreserach.com',
  office_hours: 'Mon - Sat: 9:30 AM - 7:00 PM',
  google_maps_embed_url: '',
  hero_title: 'Book your author position in credible research publications.',
  hero_subtitle:
    'Book chapters and journal papers with clearly listed author positions, transparent pricing and publisher-verified indexing details. No payment before acceptance.',
  about_short:
    'We connect research scholars and faculty with publication opportunities across Scopus, SCIE and EI indexed journals and books.',
  disclaimer:
    'Indexing details, quartiles and publication timelines are indicative and provided by the respective journal or book publisher. They are subject to change and are not guaranteed.',
  footer_note: 'Scholar-first research publication support with transparent author position booking.',
  whatsapp_message:
    'Hello, I am interested in an author position. Could you share the current availability and next steps?',
  currency_symbol: '?',
};

const SettingsContext = createContext({
  settings: FALLBACK_SETTINGS,
  loading: true,
  refresh: async () => {},
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await api.get('/public/settings');
      const incoming = response?.data?.data || {};
      // Enforce official contact details on the public site (can still be stored in DB).
      const enforced = {
        ...FALLBACK_SETTINGS,
        ...incoming,
        email: FALLBACK_SETTINGS.email,
        whatsapp: FALLBACK_SETTINGS.whatsapp,
        mobile: FALLBACK_SETTINGS.mobile,
        mobile_secondary: FALLBACK_SETTINGS.mobile_secondary,
        mobile_tertiary: FALLBACK_SETTINGS.mobile_tertiary,
      };
      setSettings(enforced);
    } catch (_err) {
      setSettings(FALLBACK_SETTINGS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ settings, loading, refresh }), [settings, loading, refresh]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
