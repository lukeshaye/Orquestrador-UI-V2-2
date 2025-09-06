import { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useWorkflowStore } from '@/react-app/store/workflow';
import { CreateTaskSchema, CreateTaskType, WorkflowType } from '@/shared/types';
import { formatDate } from '@/react-app/lib/utils';
import { showSuccessToast, showErrorToast } from '@/react-app/lib/toast';
import { 
  Plus, 
  FileText, 
  Upload, 
  Clock, 
  Code, 
  Bug, 
  Eye, 
  RefreshCw,
  Play
} from 'lucide-react';

const WORKFLOW_TYPES: { id: WorkflowType; name: string; description: string; icon: any }[] = [
  {
    id: 'refactoring',
    name: 'Refatoração',
    description: 'Melhoria e reestruturação de código existente',
    icon: RefreshCw
  },
  {
    id: 'new_code',
    name: 'Novo Código',
    description: 'Desenvolvimento de novas funcionalidades',
    icon: Code
  },
  {
    id: 'bug_fix',
    name: 'Correção de Bug',
    description: 'Identificação e correção de problemas',
    icon: Bug
  },
  {
    id: 'review_only',
    name: 'Revisão',
    description: 'Apenas revisão e análise de código',
    icon: Eye
  }
];

export default function HomePage() {
  const navigate = useNavigate();
  const { createSession, sessions, setCurrentSession } = useWorkflowStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<CreateTaskType>({
    workflowType: 'refactoring',
    title: '',
    objective: '',
    targetCode: '',
    contextCode: '',
    knowledgeBase: ''
  });

  const handleInputChange = (field: keyof CreateTaskType, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/markdown') {
      try {
        const text = await file.text();
        handleInputChange('knowledgeBase', text);
        showSuccessToast('Arquivo .md carregado com sucesso!');
      } catch (error) {
        showErrorToast('Erro ao ler o arquivo');
      }
    } else {
      showErrorToast('Por favor, selecione um arquivo .md válido');
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      // Validate form data
      const validatedData = CreateTaskSchema.parse(formData);
      
      // Create new session
      createSession(validatedData);
      
      showSuccessToast('Nova sessão criada com sucesso!');
      
      // Navigate to workflow
      navigate('/workflow');
    } catch (error) {
      if (error instanceof Error) {
        showErrorToast(`Erro de validação: ${error.message}`);
      } else {
        showErrorToast('Erro ao criar sessão');
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleContinueSession = (sessionId: string) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setCurrentSession(session);
      navigate('/workflow');
    }
  };

  const recentSessions = sessions
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Orquestrador UI V2
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Ferramenta avançada para orquestração de desenvolvimento assistido por IA.
            Colaboração estruturada entre múltiplas personas especializadas.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* New Task Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                <h2 className="text-xl font-semibold text-white flex items-center">
                  <Plus className="w-5 h-5 mr-2" />
                  Nova Tarefa
                </h2>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Workflow Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Tipo de Workflow
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {WORKFLOW_TYPES.map((type) => {
                      const Icon = type.icon;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => handleInputChange('workflowType', type.id)}
                          className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                            formData.workflowType === type.id
                              ? 'border-blue-500 bg-blue-50 text-blue-900'
                              : 'border-gray-200 hover:border-gray-300 text-gray-700'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <Icon className={`w-5 h-5 ${
                              formData.workflowType === type.id ? 'text-blue-600' : 'text-gray-500'
                            }`} />
                            <div>
                              <div className="font-medium">{type.name}</div>
                              <div className="text-xs text-gray-500">{type.description}</div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Título da Tarefa *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Refatorar componente de login"
                    required
                  />
                </div>

                {/* Objective */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Objetivo *
                  </label>
                  <textarea
                    value={formData.objective}
                    onChange={(e) => handleInputChange('objective', e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Descreva claramente o que você quer alcançar..."
                    required
                  />
                </div>

                {/* Target Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Código Alvo (Opcional)
                  </label>
                  <textarea
                    value={formData.targetCode}
                    onChange={(e) => handleInputChange('targetCode', e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                    placeholder="Cole aqui o código que precisa ser trabalhado..."
                  />
                </div>

                {/* Context Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Código de Contexto (Opcional)
                  </label>
                  <textarea
                    value={formData.contextCode}
                    onChange={(e) => handleInputChange('contextCode', e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                    placeholder="Código adicional que fornece contexto..."
                  />
                </div>

                {/* Knowledge Base */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Base de Conhecimento (Opcional)
                  </label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm transition-colors"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Carregar arquivo .md</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".md"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>
                    <textarea
                      value={formData.knowledgeBase}
                      onChange={(e) => handleInputChange('knowledgeBase', e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Documentação, padrões, contexto adicional..."
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isCreating || !formData.title || !formData.objective}
                  className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-md font-medium transition-all duration-200"
                >
                  {isCreating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Criando...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Iniciar Workflow</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Recent Sessions */}
          <div>
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-gray-600 to-gray-700 px-6 py-4">
                <h2 className="text-xl font-semibold text-white flex items-center">
                  <Clock className="w-5 h-5 mr-2" />
                  Sessões Recentes
                </h2>
              </div>
              
              <div className="p-6">
                {recentSessions.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p>Nenhuma sessão encontrada</p>
                    <p className="text-sm">Crie sua primeira tarefa para começar</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentSessions.map((session) => (
                      <div
                        key={session.id}
                        className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors cursor-pointer"
                        onClick={() => handleContinueSession(session.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900 text-sm">
                              {session.title}
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">
                              {session.workflowType.replace('_', ' ')} • {formatDate(session.updatedAt)}
                            </p>
                            <div className="mt-2">
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${
                                  session.isCompleted ? 'bg-green-500' : 'bg-blue-500'
                                }`} />
                                <span className="text-xs text-gray-600">
                                  {session.isCompleted ? 'Concluída' : 'Em andamento'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1 ml-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleContinueSession(session.id);
                              }}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="Continuar sessão"
                            >
                              <Play className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
