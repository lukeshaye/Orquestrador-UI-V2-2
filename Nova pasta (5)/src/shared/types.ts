import z from "zod";

// Workflow Types
export type WorkflowType = 'refactoring' | 'new_code' | 'bug_fix' | 'review_only';

export type WorkflowPhase = 'setup' | 'analysis' | 'implementation' | 'review' | 'validation' | 'consolidation';

export interface WorkflowStep {
  id: string;
  phase: WorkflowPhase;
  title: string;
  description: string;
  required: boolean;
  completed: boolean;
}

export interface AIPersona {
  id: string;
  name: string;
  role: string;
  description: string;
  promptTemplate: string;
}

export interface PromptExecution {
  id: string;
  stepId: string;
  persona: AIPersona;
  prompt: string;
  response: string;
  humanNotes: string;
  timestamp: Date;
}

export interface CodeFile {
  path: string;
  content: string;
  isNew: boolean;
}

export interface TaskSession {
  id: string;
  workflowType: WorkflowType;
  title: string;
  objective: string;
  targetCode: string;
  contextCode: string;
  knowledgeBase: string;
  currentPhase: WorkflowPhase;
  steps: WorkflowStep[];
  prompts: PromptExecution[];
  codeFiles: CodeFile[];
  validationResult: string;
  analysisResult?: string; // Final analysis plan
  refinementFeedback?: string; // Compiled feedback for refinement
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Validation Schemas
export const CreateTaskSchema = z.object({
  workflowType: z.enum(['refactoring', 'new_code', 'bug_fix', 'review_only']),
  title: z.string().min(1, 'Título é obrigatório'),
  objective: z.string().min(1, 'Objetivo é obrigatório'),
  targetCode: z.string().optional(),
  contextCode: z.string().optional(),
  knowledgeBase: z.string().optional(),
});

export type CreateTaskType = z.infer<typeof CreateTaskSchema>;
