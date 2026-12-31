import { useState } from 'react';
import { AppProvider, useAppStore } from './store/useAppStore';
import { Header } from './components/layout/Header';
import { DesktopNav, MobileBottomNav } from './components/layout/Navigation';
import { AboutModal } from './components/layout/AboutModal';
import { CalculatorTab } from './components/calculator/CalculatorTab';
import { LayoutTab } from './components/diagram/LayoutTab';
import { QuoteCheckerTab } from './components/quote/QuoteCheckerTab';
import { WikiTab } from './components/wiki/WikiTab';

function AppShell() {
  const { state } = useAppStore();
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <div
      className="min-h-dvh pb-24 md:pb-10"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      <Header onOpenAbout={() => setAboutOpen(true)} />
      <DesktopNav />

      <main className="mx-auto max-w-5xl px-3 pt-4 sm:px-5 sm:pt-5">
        {state.activeTab === 'calculator' && <CalculatorTab />}
        {state.activeTab === 'layout' && <LayoutTab />}
        {state.activeTab === 'quote' && <QuoteCheckerTab />}
        {state.activeTab === 'wiki' && <WikiTab />}
      </main>

      <MobileBottomNav />
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
