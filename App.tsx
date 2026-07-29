import React, { useState } from 'react';
import { Header } from './components/Header';
import { StarryBackground } from './components/StarryBackground';
import { AuraQuestionnaire } from './components/AuraQuestionnaire';
import { AuraResultView } from './components/AuraResultView';
import { PractitionerDashboard } from './components/PractitionerDashboard';
import { PdfReportView } from './components/PdfReportView';
import { ScoringSettingsModal } from './components/ScoringSettingsModal';
import { AssessmentResult } from './types/aura';
import { saveAssessment, getStoredAssessments, getCustomWeights } from './utils/storage';
import { Shield, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'questionnaire' | 'dashboard' | 'report' | 'settings'>('questionnaire');
  const [currentResult, setCurrentResult] = useState<AssessmentResult | null>(() => {
    const all = getStoredAssessments();
    return all.length > 0 ? all[0] : null;
  });

  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const handleCompleteQuestionnaire = (result: AssessmentResult) => {
    saveAssessment(result);
    setCurrentResult(result);
    setActiveTab('report'); // Directly show the completed report or result!
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartNewAssessment = () => {
    setCurrentResult(null);
    setActiveTab('questionnaire');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAssessmentForPdf = (result: AssessmentResult) => {
    setCurrentResult(result);
    setActiveTab('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090B13] text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950 relative overflow-x-hidden">
      
      {/* Starry Animated Background */}
      <StarryBackground />

      {/* Header / Navbar */}
      <Header
        activeTab={activeTab === 'report' && currentResult ? 'report' : activeTab}
        setActiveTab={(tab) => {
          if (tab === 'settings') {
            setShowSettingsModal(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onNewAssessment={handleStartNewAssessment}
      />

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 py-6">
        
        {/* VIEW 1: QUESTIONNAIRE */}
        {activeTab === 'questionnaire' && (
          <AuraQuestionnaire
            onComplete={handleCompleteQuestionnaire}
            customWeights={getCustomWeights()}
          />
        )}

        {/* VIEW 2: PRACTITIONER DASHBOARD */}
        {activeTab === 'dashboard' && (
          <PractitionerDashboard
            onSelectAssessmentForPdf={handleSelectAssessmentForPdf}
            onStartNewAssessment={handleStartNewAssessment}
          />
        )}

        {/* VIEW 3: REPORT & RESULT VIEW */}
        {activeTab === 'report' && currentResult && (
          <div className="space-y-8">
            <AuraResultView
              result={currentResult}
              onOpenPdf={(ast) => {
                setCurrentResult(ast);
                setTimeout(() => {
                  const pdfEl = document.getElementById('pdf-report-document');
                  if (pdfEl) {
                    pdfEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }, 100);
              }}
              onOpenDashboard={() => setActiveTab('dashboard')}
            />
            <PdfReportView
              result={currentResult}
              onBack={() => setActiveTab('dashboard')}
            />
          </div>
        )}

        {activeTab === 'report' && !currentResult && (
          <div className="max-w-xl mx-auto text-center py-20 px-4 bg-[#111625]/90 border border-purple-800/40 rounded-3xl my-8">
            <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-3 animate-bounce" />
            <h3 className="text-xl font-serif font-bold text-white mb-2">Belum Ada Hasil Asesmen Terpilih</h3>
            <p className="text-xs text-slate-400 mb-6">
              Silakan isi kuesioner asesmen baru atau pilih rekam medis klien dari Dashboard Praktisi.
            </p>
            <button
              onClick={handleStartNewAssessment}
              className="px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-amber-400"
            >
              Mulai Asesmen Baru
            </button>
          </div>
        )}

      </main>

      {/* Settings Modal */}
      {showSettingsModal && (
        <ScoringSettingsModal onClose={() => setShowSettingsModal(false)} />
      )}

      {/* Footer */}
      <footer className="relative z-10 border-t border-purple-900/30 bg-[#06080E]/90 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-amber-300">Yayasan Nur Qolbu Bunda Yayula</span>
            <span className="text-slate-600">•</span>
            <span>Aura Reader Systems v2.0</span>
          </div>
          <div className="text-[11px] text-slate-500">
            © 2026 Yayasan Nur Qolbu Bunda Yayula. Hak Cipta Dilindungi. Alat Bantu Asesmen Energi & Consultative Spiritual Guidance.
          </div>
        </div>
      </footer>

    </div>
  );
}
