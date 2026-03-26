import React, { useState } from 'react';
import { useStore } from './store/useStore';
import SplashScreen from './components/SplashScreen';
import AuthScreen from './components/AuthScreen';
import BottomNav from './components/BottomNav';
import AddTransaction from './components/AddTransaction';
import AIAssistant from './components/AIAssistant';
import HomePage from './pages/HomePage';
import TransactionsPage from './pages/TransactionsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import { DialogProvider } from './components/DialogProvider';

const MainApp: React.FC = () => {
  const activeTab          = useStore(s => s.activeTab);
  const showAddTransaction = useStore(s => s.showAddTransaction);
  const [showAI, setShowAI] = useState(false);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: '100%', position: 'relative',
      background: '#f1f5f9',
    }}>
      {/* Page */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'home'         && <HomePage />}
        {activeTab === 'transactions' && <TransactionsPage />}
        {activeTab === 'reports'      && <ReportsPage />}
        {activeTab === 'settings'     && <SettingsPage />}
      </div>

      {/* Bottom nav */}
      <BottomNav onAIPress={() => setShowAI(true)} />

      {/* Modals */}
      {showAddTransaction && <AddTransaction />}
      {showAI && <AIAssistant onClose={() => setShowAI(false)} />}
    </div>
  );
};

const App: React.FC = () => {
  const appScreen = useStore(s => s.appScreen);

  return (
    <DialogProvider>
      <div className="app-shell">
        {appScreen === 'splash' && <SplashScreen />}
        {appScreen === 'auth'   && <AuthScreen />}
        {appScreen === 'main'   && <MainApp />}
      </div>
    </DialogProvider>
  );
};

export default App;
