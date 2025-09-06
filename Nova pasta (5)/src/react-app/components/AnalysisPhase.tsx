import { useState } from 'react';
import { useWorkflowStore } from '@/react-app/store/workflow';
import { showSuccessToast } from '@/react-app/lib/toast';
import PromptInteraction from './PromptInteraction';
import { ArrowRight, CheckCircle } from 'lucide-react';

export default function AnalysisPhase() {
  const { currentSession, addPromptExecution, completeStep, setCurrentPhase, setAnalysisResult } = useWorkflowStore();
  const [currentStep, setCurrentStep] = useState<'first_analyst' | 'senior_analyst' | 'architect' | 'completed'>('first_analyst');
  const [firstAnalysis, setFirstAnalysis] = useState('');
  const [secondAnalysis, setSecondAnalysis] = useState('');
  const [finalPlan, setFinalPlan] = useState('');

  if (!currentSession) return null;

  const handleFirstAnalystComplete = (response: string, humanNotes: string) => {
    addPromptExecution({
      stepId: 'analysis',
      persona: { id: 'analyst_javascript', name: 'Analista JavaScript', role: 'Analista', description: '', promptTemplate: '' },
      prompt: 'Prompt do primeiro analista',
      response,
      humanNotes
    });
    
    setFirstAnalysis(response);
    setCurrentStep('senior_analyst');
  };

  const handleSeniorAnalystComplete = (response: string, humanNotes: string) => {
    addPromptExecution({
      stepId: 'analysis',
      persona: { id: 'analyst_senior', name: 'Analista Sênior', role: 'Revisor', description: '', promptTemplate: '' },
      prompt: 'Prompt do analista sênior',
      response,
      humanNotes
    });
    
    setSecondAnalysis(response);
    setCurrentStep('architect');
  };

  const handleArchitectComplete = (response: string, humanNotes: string) => {
    addPromptExecution({
      stepId: 'analysis',
      persona: { id: 'architect', name: 'Arquiteto', role: 'Arquiteto', description: '', promptTemplate: '' },
      prompt: 'Prompt do arquiteto',
      response,
      humanNotes
    });
    
    setFinalPlan(response);
    setCurrentStep('completed');
  };

  const handleFinishAnalysis = () => {
    // Save the final analysis result to state
    setAnalysisResult(finalPlan);
    completeStep('analysis');
    setCurrentPhase('implementation');
    showSuccessToast('Análise concluída! Prosseguindo para implementação.');
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'first_analyst': return 'Análise Inicial - JavaScript/TypeScript';
      case 'senior_analyst': return 'Revisão Sênior do Plano';
      case 'architect': return 'Consolidação Arquitetural';
      case 'completed': return 'Análise Concluída';
      default: return 'Análise';
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 'first_analyst': return 'O primeiro analista criará um plano detalhado baseado no código e objetivo fornecidos.';
      case 'senior_analyst': return 'O analista sênior revisará e melhorará o plano inicial.';
      case 'architect': return 'O arquiteto consolidará ambos os planos em uma solução final otimizada.';
      case 'completed': return 'A fase de análise foi concluída. Revise o plano final e prossiga para implementação.';
      default: return '';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Fase de Análise - Debate em Múltiplas Camadas
        </h2>
        <p className="text-gray-600 mb-4">
          Três especialistas colaborarão para criar o melhor plano de implementação possível.
        </p>
        
        {/* Progress Steps */}
        <div className="flex items-center space-x-4 mb-6">
          <div className={`flex items-center space-x-2 ${currentStep === 'first_analyst' ? 'text-blue-600' : firstAnalysis ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${firstAnalysis ? 'bg-green-500 text-white' : currentStep === 'first_analyst' ? 'bg-blue-500 text-white' : 'bg-gray-300'}`}>
              {firstAnalysis ? <CheckCircle className="w-5 h-5" /> : '1'}
            </div>
            <span className="font-medium">Analista JavaScript</span>
          </div>
          
          <ArrowRight className="w-4 h-4 text-gray-400" />
          
          <div className={`flex items-center space-x-2 ${currentStep === 'senior_analyst' ? 'text-blue-600' : secondAnalysis ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${secondAnalysis ? 'bg-green-500 text-white' : currentStep === 'senior_analyst' ? 'bg-blue-500 text-white' : 'bg-gray-300'}`}>
              {secondAnalysis ? <CheckCircle className="w-5 h-5" /> : '2'}
            </div>
            <span className="font-medium">Analista Sênior</span>
          </div>
          
          <ArrowRight className="w-4 h-4 text-gray-400" />
          
          <div className={`flex items-center space-x-2 ${currentStep === 'architect' ? 'text-blue-600' : finalPlan ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${finalPlan ? 'bg-green-500 text-white' : currentStep === 'architect' ? 'bg-blue-500 text-white' : 'bg-gray-300'}`}>
              {finalPlan ? <CheckCircle className="w-5 h-5" /> : '3'}
            </div>
            <span className="font-medium">Arquiteto</span>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h3 className="font-semibold text-blue-900">{getStepTitle()}</h3>
          <p className="text-blue-700 text-sm mt-1">{getStepDescription()}</p>
        </div>
      </div>

      {/* Current Step Content */}
      {currentStep === 'first_analyst' && (
        <PromptInteraction
          personaId="analyst_javascript"
          stepId="analysis"
          onComplete={handleFirstAnalystComplete}
        />
      )}

      {currentStep === 'senior_analyst' && (
        <PromptInteraction
          personaId="analyst_senior"
          stepId="analysis"
          onComplete={handleSeniorAnalystComplete}
          additionalContext={{
            previousAnalysis: firstAnalysis
          }}
        />
      )}

      {currentStep === 'architect' && (
        <PromptInteraction
          personaId="architect"
          stepId="analysis"
          onComplete={handleArchitectComplete}
          additionalContext={{
            firstAnalysis: firstAnalysis,
            secondAnalysis: secondAnalysis
          }}
        />
      )}

      {currentStep === 'completed' && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Plano Final de Implementação
          </h3>
          
          <div className="bg-gray-50 border border-gray-200 rounded-md p-4 mb-6">
            <pre className="whitespace-pre-wrap text-sm text-gray-800">{finalPlan}</pre>
          </div>
          
          <div className="flex justify-end">
            <button
              onClick={handleFinishAnalysis}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md"
            >
              Prosseguir para Implementação
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
