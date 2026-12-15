import { useCallback, useMemo, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { BotIntegrationPage } from './components/BotIntegrationPage';
import { DashboardOverview } from './components/DashboardOverview';
import { InsightsStockPage } from './components/InsightsStockPage';
import { LandingPage } from './components/LandingPage';
import { PricingPitchPage } from './components/PricingPitchPage';
import { ProductHppPage } from './components/ProductHppPage';
import { ReportsPage } from './components/ReportsPage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { WhatsAppSimulator } from './components/WhatsAppSimulator';
import { useRwpuStore } from './hooks/useRwpuStore';
import { AppTab, PeriodFilter } from './types';
import {
  computeDailyTrend,
  computeExpenseBreakdown,
  computeKpis,
  computeKurReadiness,
  computeProductAnalytics,
  computeStockForecast,
  filterTransactionsByPeriod,
  generateBiInsights,
} from './utils/biEngine';

export function App() {
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  }, []);

  const store = useRwpuStore(showToast);

  const [viewMode, setViewMode] = useState<'landing' | 'app'>('landing');
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [period, setPeriod] = useState<PeriodFilter>('14d');
  const [mobileOpen, setMobileOpen] = useState(false);

  const filteredTransactions = useMemo(
    () => filterTransactionsByPeriod(store.transactions, period),
    [store.transactions, period]
  );

  const kpis = useMemo(() => computeKpis(filteredTransactions), [filteredTransactions]);
  const dailyTrend = useMemo(
    () => computeDailyTrend(filteredTransactions),
    [filteredTransactions]
  );
  const expenseBreakdown = useMemo(
    () => computeExpenseBreakdown(filteredTransactions),
    [filteredTransactions]
  );
  const productPerformance = useMemo(
    () => computeProductAnalytics(filteredTransactions, store.products),
    [filteredTransactions, store.products]
  );
  const stockForecast = useMemo(() => computeStockForecast(store.stocks), [store.stocks]);
  const insights = useMemo(
    () => generateBiInsights(filteredTransactions, store.products, store.stocks),
    [filteredTransactions, store.products, store.stocks]
  );
  const kur = useMemo(() => computeKurReadiness(filteredTransactions), [filteredTransactions]);

  const criticalAlertCount = useMemo(
    () =>
      stockForecast.filter((s) => s.status === 'Kritis').length +
      insights.filter((i) => i.severity === 'critical' || i.severity === 'warning').length,
    [stockForecast, insights]
  );

  return (
    <>
      {viewMode === 'landing' ? (
        <LandingPage
          onEnterDemo={() => setViewMode('app')}
          onOpenAuth={(mode) => setAuthModalMode(mode)}
          isSignedIn={Boolean(store.session)}
          businessName={store.business.name}
        />
      ) : (
        <div className="min-h-screen flex bg-[#FAF8F4] text-[#1C1917]">
          <Sidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            alertCount={criticalAlertCount}
            onResetSimulation={store.resetDemoData}
            onBackToLanding={() => setViewMode('landing')}
            isDemo={Boolean(store.business.isDemo)}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />

          <div className="flex-1 flex flex-col min-w-0">
            <TopBar
              activeTab={activeTab}
              business={store.business}
              period={period}
              realtimeConnected={store.realtimeConnected}
              isSignedIn={Boolean(store.session)}
              onPeriodChange={setPeriod}
              onJumpToWhatsApp={() => setActiveTab('whatsapp')}
              onOpenAuth={() => setAuthModalMode('login')}
              onSignOut={store.signOut}
              onOpenMobileMenu={() => setMobileOpen(true)}
            />

            <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
              {store.loadingCloud ? (
                <div className="flex h-64 items-center justify-center gap-2.5 text-sm font-medium text-[#57534E]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#1B4332]" />
                  Memuat buku kas dari Supabase Cloud...
                </div>
              ) : (
                <>
                  {activeTab === 'dashboard' && (
                    <DashboardOverview
                      kpis={kpis}
                      dailyTrend={dailyTrend}
                      expenseBreakdown={expenseBreakdown}
                      productPerformance={productPerformance}
                      recentTransactions={filteredTransactions}
                      onNavigate={setActiveTab}
                    />
                  )}

                  {activeTab === 'whatsapp' && (
                    <WhatsAppSimulator
                      messages={store.messages}
                      kpis={kpis}
                      latestTransaction={store.transactions[0]}
                      isAiProcessing={store.isAiProcessing}
                      onSendMessage={store.sendWebChatMessage}
                      onUploadReceiptPhoto={store.uploadRealReceiptPhoto}
                      onSendReceipt={store.sendPresetReceipt}
                      onNavigate={setActiveTab}
                    />
                  )}

                  {activeTab === 'hpp' && (
                    <ProductHppPage
                      productPerformance={productPerformance}
                      onUpdateProduct={store.updateProductPriceHpp}
                      onAddProduct={store.addNewProduct}
                    />
                  )}

                  {activeTab === 'insights' && (
                    <InsightsStockPage
                      businessName={store.business.name}
                      kpis={kpis}
                      productPerformance={productPerformance}
                      insights={insights}
                      stockForecast={stockForecast}
                      onRestockItem={store.restockItem}
                      onNavigate={setActiveTab}
                    />
                  )}

                  {activeTab === 'reports' && (
                    <ReportsPage
                      business={store.business}
                      period={period}
                      kpis={kpis}
                      expenseBreakdown={expenseBreakdown}
                      productPerformance={productPerformance}
                      insights={insights}
                      kur={kur}
                      transactions={filteredTransactions}
                      onExportSuccess={showToast}
                    />
                  )}

                  {activeTab === 'integrations' && (
                    <BotIntegrationPage
                      business={store.business}
                      realtimeConnected={store.realtimeConnected}
                      onNotify={showToast}
                    />
                  )}

                  {activeTab === 'pricing' && <PricingPitchPage />}
                </>
              )}
            </main>

            <footer className="border-t border-[#E6E0D4] bg-[#FAF8F4] px-6 py-3.5 text-center text-[11px] text-[#78716C]">
              <strong className="font-semibold text-[#57534E]">
                Ronggo Warsito Pranoto Utomo (RWPU)
              </strong>{' '}
              ·{' '}
              {store.business.isDemo ? (
                <>
                  Data Simulasi Studi Kasus UMKM ({store.business.name})
                </>
              ) : (
                <>Workspace UMKM Aktif: {store.business.name}</>
              )}{' '}
              · Proyek Akhir Business Intelligence
            </footer>
          </div>
        </div>
      )}

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onLogin={store.signInWithEmail}
          onRegister={async (params) => {
            const res = await store.signUpWithBusiness(params);
            if (!res.needsEmailConfirmation) {
              setViewMode('app');
            }
            return res;
          }}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-[#1C1917] px-4 py-3 text-xs font-medium text-[#FAF8F4] shadow-lg border border-[#3F3A36] max-w-sm">
          <CheckCircle2 className="h-4 w-4 text-[#D97706] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}

export default App;
