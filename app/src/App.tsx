import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { db, DEFAULT_SETTINGS, getSettings, type Settings } from './db';
import { useLive, Icon, Toast } from './ui';
import { Onboarding } from './screens/Onboarding';
import { Closet } from './screens/Closet';
import { AddItem } from './screens/AddItem';
import { EditItem } from './screens/EditItem';
import { SettingsScreen } from './screens/Settings';
import { ProfileScreen } from './screens/Profile';
import { Today } from './screens/Today';
import { Looks } from './screens/Looks';
import { Insights } from './screens/Insights';
import { Pack } from './screens/Pack';

export type Route = { name: 'insights' } | { name: 'pack' } | { name: 'today' } | { name: 'looks' } | { name: 'closet' } | { name: 'add' } | { name: 'profile' } | { name: 'settings' } | { name: 'item'; id: string };

export function App() {
  const loadedSettings = useLive<Settings | null>(() => getSettings(), [], null);
  const loaded = loadedSettings !== null;
  const settings = loadedSettings ?? DEFAULT_SETTINGS;
  const count = useLive(() => db.items.count(), [], 0);
  const [route, setRoute] = useState<Route>(() => (history.state?.route as Route) ?? { name: 'today' });
  const [toast, setToast] = useState('');

  // phone "back" button moves between screens instead of leaving the app
  useEffect(() => {
    const onPop = (e: PopStateEvent) => setRoute((e.state?.route as Route) ?? { name: 'today' });
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);
  const go = useCallback((r: Route, replace = false) => {
    if (replace) history.replaceState({ route: r }, ''); else history.pushState({ route: r }, '');
    setRoute(r);
    scrollTo(0, 0);
  }, []);
  const back = useCallback(() => { if (history.state?.route) history.back(); else go({ name: 'today' }, true); }, [go]);

  useEffect(() => {
    const el = document.documentElement;
    if (settings.theme === 'auto') el.removeAttribute('data-theme'); else el.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  if (!loaded) return null;
  if (!settings.onboarded) return <Onboarding onDone={() => go({ name: 'add' }, true)} />;

  const tab = route.name === 'settings' ? 'profile' : route.name === 'insights' ? 'closet' : route.name === 'pack' ? 'looks' : route.name;
  const showTabs = ['today', 'looks', 'closet', 'profile', 'settings'].includes(route.name);
  const T = (name: 'today' | 'closet' | 'looks' | 'profile', icon: ReactNode, label: string) => (
    <button className={`tab ${tab === name ? 'on' : ''}`} onClick={() => go({ name }, true)} aria-current={tab === name ? 'page' : undefined}>{icon}{label}</button>
  );

  return (
    <div className="app">
      {route.name === 'today' && <Today settings={settings} go={go} notify={setToast} />}
      {route.name === 'looks' && <Looks settings={settings} go={go} notify={setToast} />}
      {route.name === 'insights' && <Insights settings={settings} go={go} back={back} />}
      {route.name === 'pack' && <Pack settings={settings} go={go} back={back} />}
      {route.name === 'closet' && <Closet settings={settings} count={count} go={go} />}
      {route.name === 'add' && <AddItem settings={settings} count={count} back={back} done={(msg) => { setToast(msg); go({ name: 'closet' }, true); }} />}
      {route.name === 'item' && <EditItem id={route.id} settings={settings} back={back} notify={setToast} />}
      {route.name === 'profile' && <ProfileScreen settings={settings} go={go} />}
      {route.name === 'settings' && <SettingsScreen settings={settings} notify={setToast} back={back} />}

      {showTabs && (
        <nav className="tabs" aria-label="ניווט ראשי">
          <div className="in">
            {T('today', Icon.sun(), 'היום')}
            {T('closet', Icon.closet(), 'הארון')}
            <button className="fab" onClick={() => go({ name: 'add' })} aria-label="הוספת פריט">{Icon.plus()}</button>
            {T('looks', Icon.looks(), 'לוקים')}
            {T('profile', Icon.person(), 'אני')}
          </div>
        </nav>
      )}
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </div>
  );
}
