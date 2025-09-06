import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { TaskSession, WorkflowType, WorkflowPhase, WorkflowStep, PromptExecution, CodeFile } from '@/shared/types';

interface WorkflowState {
  currentSession: TaskSession | null;
  sessions: TaskSession[];
  
  // Actions
  createSession: (data: {
    workflowType: WorkflowType;
    title: string;
    objective: string;
    targetCode?: string;
    contextCode?: string;
    knowledgeBase?: string;
  }) => void;
  
  updateSession: (sessionId: string, updates: Partial<TaskSession>) => void;
  setCurrentSession: (session: TaskSession | null) => void;
  completeStep: (stepId: string) => void;
  addPromptExecution: (execution: Omit<PromptExecution, 'id' | 'timestamp'>) => void;
  updatePromptExecution: (executionId: string, updates: Partial<PromptExecution>) => void;
  setCurrentPhase: (phase: WorkflowPhase) => void;
  loadSessionFromStorage: (sessionId: string) => void;
  updateCodeFileContent: (fileName: string, content: string) => void;
  addCodeFile: (fileName: string, content?: string, isNew?: boolean) => void;
  removeCodeFile: (fileName: string) => void;
  setAnalysisResult: (result: string) => void;
  setRefinementFeedback: (feedback: string) => void;
  parseMultipleFiles: (response: string) => void;
}

const getWorkflowSteps = (workflowType: WorkflowType): WorkflowStep[] => {
  const baseSteps: WorkflowStep[] = [
    {
      id: 'setup',
      phase: 'setup',
      title: 'Preparação e Contexto',
      description: 'Definir objetivo e contexto da tarefa',
      required: true,
      completed: false,
    }
  ];

  switch (workflowType) {
    case 'refactoring':
      return [
        ...baseSteps,
        {
          id: 'analysis',
          phase: 'analysis',
          title: 'Análise do Código',
          description: 'Análise detalhada e plano de refatoração',
          required: true,
          completed: false,
        },
        {
          id: 'implementation',
          phase: 'implementation',
          title: 'Implementação',
          description: 'Geração do código refatorado',
          required: true,
          completed: false,
        },
        {
          id: 'review',
          phase: 'review',
          title: 'Revisão por Pares',
          description: 'Revisão e validação do código gerado',
          required: true,
          completed: false,
        },
        {
          id: 'validation',
          phase: 'validation',
          title: 'Validação Local',
          description: 'Testes e validação no ambiente local',
          required: true,
          completed: false,
        },
        {
          id: 'consolidation',
          phase: 'consolidation',
          title: 'Consolidação',
          description: 'Geração de logs e exportação',
          required: true,
          completed: false,
        },
      ];
    
    case 'new_code':
      return [
        ...baseSteps,
        {
          id: 'implementation',
          phase: 'implementation',
          title: 'Implementação',
          description: 'Geração do novo código',
          required: true,
          completed: false,
        },
        {
          id: 'review',
          phase: 'review',
          title: 'Revisão',
          description: 'Revisão do código gerado',
          required: true,
          completed: false,
        },
        {
          id: 'consolidation',
          phase: 'consolidation',
          title: 'Consolidação',
          description: 'Geração de logs e exportação',
          required: true,
          completed: false,
        },
      ];
    
    case 'bug_fix':
      return [
        ...baseSteps,
        {
          id: 'analysis',
          phase: 'analysis',
          title: 'Análise do Bug',
          description: 'Identificação e análise do problema',
          required: true,
          completed: false,
        },
        {
          id: 'implementation',
          phase: 'implementation',
          title: 'Correção',
          description: 'Implementação da correção',
          required: true,
          completed: false,
        },
        {
          id: 'validation',
          phase: 'validation',
          title: 'Validação',
          description: 'Teste da correção',
          required: true,
          completed: false,
        },
        {
          id: 'consolidation',
          phase: 'consolidation',
          title: 'Consolidação',
          description: 'Geração de logs e exportação',
          required: true,
          completed: false,
        },
      ];
    
    case 'review_only':
      return [
        ...baseSteps,
        {
          id: 'review',
          phase: 'review',
          title: 'Revisão',
          description: 'Revisão detalhada do código',
          required: true,
          completed: false,
        },
        {
          id: 'consolidation',
          phase: 'consolidation',
          title: 'Consolidação',
          description: 'Geração de logs e exportação',
          required: true,
          completed: false,
        },
      ];
    
    default:
      return baseSteps;
  }
};

export const useWorkflowStore = create<WorkflowState>()(
  persist(
    (set, get) => ({
      currentSession: null,
      sessions: [],
      
      createSession: (data) => {
        const session: TaskSession = {
          id: uuidv4(),
          workflowType: data.workflowType,
          title: data.title,
          objective: data.objective,
          targetCode: data.targetCode || '',
          contextCode: data.contextCode || '',
          knowledgeBase: data.knowledgeBase || '',
          currentPhase: 'setup',
          steps: getWorkflowSteps(data.workflowType),
          prompts: [],
          codeFiles: [],
          validationResult: '',
          isCompleted: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        set((state) => ({
          currentSession: session,
          sessions: [...state.sessions, session],
        }));
      },
      
      updateSession: (sessionId, updates) => {
        set((state) => {
          const updatedSessions = state.sessions.map((session) =>
            session.id === sessionId
              ? { ...session, ...updates, updatedAt: new Date() }
              : session
          );
          
          const updatedCurrentSession = state.currentSession?.id === sessionId
            ? { ...state.currentSession, ...updates, updatedAt: new Date() }
            : state.currentSession;
          
          return {
            sessions: updatedSessions,
            currentSession: updatedCurrentSession,
          };
        });
      },
      
      setCurrentSession: (session) => {
        set({ currentSession: session });
      },
      
      completeStep: (stepId) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        const updatedSteps = currentSession.steps.map((step) =>
          step.id === stepId ? { ...step, completed: true } : step
        );
        
        get().updateSession(currentSession.id, { steps: updatedSteps });
      },
      
      addPromptExecution: (execution) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        const newExecution: PromptExecution = {
          ...execution,
          id: uuidv4(),
          timestamp: new Date(),
        };
        
        get().updateSession(currentSession.id, {
          prompts: [...currentSession.prompts, newExecution],
        });
      },
      
      updatePromptExecution: (executionId, updates) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        const updatedPrompts = currentSession.prompts.map((prompt) =>
          prompt.id === executionId ? { ...prompt, ...updates } : prompt
        );
        
        get().updateSession(currentSession.id, { prompts: updatedPrompts });
      },
      
      setCurrentPhase: (phase) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        get().updateSession(currentSession.id, { currentPhase: phase });
      },
      
      loadSessionFromStorage: (sessionId) => {
        const session = get().sessions.find((s) => s.id === sessionId);
        if (session) {
          set({ currentSession: session });
        }
      },
      
      updateCodeFileContent: (fileName, content) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        const updatedCodeFiles = currentSession.codeFiles.map((file) =>
          file.path === fileName ? { ...file, content } : file
        );
        
        // If file doesn't exist, add it
        const fileExists = currentSession.codeFiles.some(file => file.path === fileName);
        if (!fileExists) {
          updatedCodeFiles.push({ path: fileName, content, isNew: true });
        }
        
        get().updateSession(currentSession.id, { codeFiles: updatedCodeFiles });
      },
      
      addCodeFile: (fileName, content = '', isNew = true) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        const newFile = { path: fileName, content, isNew };
        const updatedCodeFiles = [...currentSession.codeFiles, newFile];
        
        get().updateSession(currentSession.id, { codeFiles: updatedCodeFiles });
      },
      
      removeCodeFile: (fileName) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        const updatedCodeFiles = currentSession.codeFiles.filter(file => file.path !== fileName);
        
        get().updateSession(currentSession.id, { codeFiles: updatedCodeFiles });
      },
      
      setAnalysisResult: (result) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        get().updateSession(currentSession.id, { analysisResult: result });
      },
      
      setRefinementFeedback: (feedback) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        get().updateSession(currentSession.id, { refinementFeedback: feedback });
      },
      
      parseMultipleFiles: (response) => {
        const currentSession = get().currentSession;
        if (!currentSession) return;
        
        // Parse response for multiple files using FILE: delimiter
        const fileRegex = /\/\/ FILE: (.+?)\n([\s\S]*?)(?=\/\/ FILE:|$)/g;
        const files: CodeFile[] = [];
        let match;
        
        while ((match = fileRegex.exec(response)) !== null) {
          const [, path, content] = match;
          files.push({
            path: path.trim(),
            content: content.trim(),
            isNew: true
          });
        }
        
        // If no files found, treat entire response as single file
        if (files.length === 0 && response.trim()) {
          files.push({
            path: 'main.ts',
            content: response.trim(),
            isNew: true
          });
        }
        
        get().updateSession(currentSession.id, { codeFiles: files });
      },
    }),
    {
      name: 'workflow-storage',
      version: 1,
    }
  )
);
