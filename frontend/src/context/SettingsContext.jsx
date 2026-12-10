import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';

export const FALLBACK_SETTINGS = {
  company_name: 'AuthorPosition Research Services',
  company_tagline: 'Research publication support with transparent author positions',
  address: 'S3 PRZ Research services No.109, Vakkil New Street, simmakkal bus stop opposite, second floor, (North Marret Street), Madurai - 625001.',
  mobile: '+91 96298 - 68305 / 0452 - 4373398',
  whatsapp: '919629868305',
  email: 'info@phdresearchzone.com',
  office_hours: 'Mon - Sat: 9:30 AM - 7:00 PM',
  google_maps_embed_url: '',
  hero_title: 'Secure your author position in credible research publications.',
  hero_subtitle:
    'Book chapters and journal papers with clearly listed author positions, transparent pricing and publisher-verified indexing details. No payment before acceptance.',
  about_short:
    'We connect research scholars and faculty with publication opportunities across Scopus, SCIE and EI indexed journals and books.',
  disclaimer:
    'Indexing details, quartiles and publication timelines are indicative and provided by the respective journal or book publisher. They are subject to change and are not a guarantee of acceptance, publication or indexing. Verify the current status on the publisher’s website before making any payment.',
  payment_note:
    'No online payment is collected on this website. Payment is handled directly with the editorial desk after acceptance.',
  footer_note:
    'Author positions are reserved on a first-come, first-served basis and are confirmed only after editorial approval.',
  currency_symbol: '₹',
  whatsapp_message: 'Hello, I would like to know more about the available author positions.',
};

const SettingsContext = createContext({
  settings: FALLBACK_SETTINGS,
  loading: false,
  refresh: () => {},
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await api.get('/public/settings');
      setSettings({ ...FALLBACK_SETTINGS, ...(response.data?.data || {}) });
    } catch (error) {
      // Keep fallbacks so the public site still renders if the API is offline.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ settings, loading, refresh, setSettings }),
    [settings, loading, refresh]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
