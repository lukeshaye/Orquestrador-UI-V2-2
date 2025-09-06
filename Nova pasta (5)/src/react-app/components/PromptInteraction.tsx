import { useState, useEffect } from 'react';
import { useWorkflowStore } from '@/react-app/store/workflow';
import { getPersonaById } from '@/react-app/core/personas';
import { generatePrompt } from '@/react-app/lib/utils';
import CodeEditor from './CodeEditor';
import { User, Bot, Save, Loader2 } from 'lucide-react';
import { showSuccessToast } from '@/react-app/lib/toast';

interface PromptInteractionProps {
  personaId: string;
  stepId: string;
  onComplete: (response: string, humanNotes: string) => void;
  additionalContext?: Record<string, string>;
  disabled?: boolean;
}

export default function PromptInteraction({
  personaId,
  onComplete,
  additionalContext = {},
  disabled = false
}: PromptInteractionProps) {
  const { currentSession } = useWorkflowStore();
  const [aiResponse, setAiResponse] = useState('');
  const [humanNotes, setHumanNotes] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const persona = getPersonaById(personaId);

  useEffect(() => {
    if (persona && currentSession) {
      // Prepare variables for prompt generation
      const variables = {
        objective: currentSession.objective,
        targetCode: currentSession.targetCode,
        contextCode: currentSession.contextCode,
        knowledgeBase: currentSession.knowledgeBase,
        humanNotes: humanNotes,
        ...additionalContext
      };

      const prompt = generatePrompt(persona.promptTemplate, variables);
      setGeneratedPrompt(prompt);
    }
  }, [persona, currentSession, humanNotes, additionalContext]);

  const handleSaveAndContinue = () => {
    if (aiResponse.trim() && onComplete) {
      setIsProcessing(true);
      showSuccessToast('Resposta salva com sucesso!');
      
      // Small delay to show processing state
      setTimeout(() => {
        onComplete(aiResponse, humanNotes);
        setIsProcessing(false);
      }, 500);
    }
  };

  if (!persona || !currentSession) {
    return (
      <div className="p-4 text-center text-red-600">
        Erro: Persona ou sessão não encontrada
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 space-y-6">
      {/* Persona Header */}
      <div className="flex items-start space-x-4">
        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white">
          <Bot className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900">{persona.name}</h3>
          <p className="text-gray-600 mt-1">{persona.description}</p>
          <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
            {persona.role}
          </span>
        </div>
      </div>

      {/* Generated Prompt */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Prompt Gerado para {persona.name}
        </label>
        <CodeEditor
          value={generatedPrompt}
          language="markdown"
          readOnly
          showCopyButton
          height="200px"
        />
      </div>

      {/* AI Response */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Resposta da IA *
        </label>
        <CodeEditor
          value={aiResponse}
          onChange={setAiResponse}
          language="markdown"
          placeholder="Cole aqui a resposta da IA..."
          height="300px"
        />
      </div>

      {/* Human Notes */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-gray-600" />
          <label className="block text-sm font-medium text-gray-700">
            Notas do Orquestrador (Opcional)
          </label>
        </div>
        <textarea
          value={humanNotes}
          onChange={(e) => setHumanNotes(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Adicione suas observações, correções ou contexto adicional..."
        />
      </div>

      {/* Action Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSaveAndContinue}
          disabled={!aiResponse.trim() || disabled || isProcessing}
          className="flex items-center space-x-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-md transition-colors"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Processando...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Salvar e Continuar</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
