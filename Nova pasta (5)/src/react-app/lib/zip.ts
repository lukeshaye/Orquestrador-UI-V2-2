import JSZip from 'jszip';
import { TaskSession } from '@/shared/types';
import { formatDate } from './utils';

export async function generateTaskPackageZip(session: TaskSession): Promise<Blob> {
  const zip = new JSZip();
  
  // Create main log file
  const logContent = generateTaskLog(session);
  zip.file('Log_Tarefa.md', logContent);
  
  // Create codigo folder with generated files
  const codigoFolder = zip.folder('codigo');
  if (codigoFolder) {
    session.codeFiles.forEach(file => {
      codigoFolder.file(file.path, file.content);
    });
  }
  
  // Create prompts folder
  const promptsFolder = zip.folder('prompts');
  if (promptsFolder) {
    session.prompts.forEach((prompt, index) => {
      const fileName = `${index + 1}_${prompt.persona.name.replace(/\s+/g, '_')}_${prompt.stepId}.md`;
      promptsFolder.file(fileName, prompt.prompt);
    });
  }
  
  // Create respostas folder
  const respostasFolder = zip.folder('respostas');
  if (respostasFolder) {
    session.prompts.forEach((prompt, index) => {
      const fileName = `${index + 1}_${prompt.persona.name.replace(/\s+/g, '_')}_${prompt.stepId}.md`;
      const content = `# Resposta da IA\n\n${prompt.response}\n\n# Notas do Orquestrador\n\n${prompt.humanNotes || 'Nenhuma nota adicionada'}`;
      respostasFolder.file(fileName, content);
    });
  }
  
  return await zip.generateAsync({ type: 'blob' });
}

function generateTaskLog(session: TaskSession): string {
  return `# Log da Tarefa - ${session.title}

## Informações Gerais
- **Título:** ${session.title}
- **Tipo de Workflow:** ${session.workflowType.replace('_', ' ')}
- **Data de Criação:** ${formatDate(session.createdAt)}
- **Data de Conclusão:** ${formatDate(new Date())}
- **Status:** ${session.isCompleted ? 'Concluída' : 'Em Andamento'}

## Objetivo
${session.objective}

## Código Original
\`\`\`typescript
${session.targetCode || 'Nenhum código original fornecido'}
\`\`\`

## Código de Contexto
\`\`\`typescript
${session.contextCode || 'Nenhum código de contexto fornecido'}
\`\`\`

## Base de Conhecimento
${session.knowledgeBase || 'Nenhuma base de conhecimento fornecida'}

## Processo de Desenvolvimento

### Prompts e Respostas das IAs
${session.prompts.map((prompt, index) => `
#### ${index + 1}. ${prompt.persona.name} - ${prompt.stepId}
**Data:** ${formatDate(prompt.timestamp)}

**Prompt:**
\`\`\`
${prompt.prompt.substring(0, 500)}...
\`\`\`

**Resposta:**
\`\`\`
${prompt.response}
\`\`\`

**Notas do Orquestrador:**
${prompt.humanNotes || 'Nenhuma nota adicionada'}

---
`).join('')}

## Código Final Implementado
${session.codeFiles.map(file => `
### ${file.path}
\`\`\`typescript
${file.content}
\`\`\`
`).join('')}

## Resultado da Validação
${session.validationResult || 'Validação não realizada'}

## Resumo Executivo
- **Etapas Concluídas:** ${session.steps.filter(s => s.completed).length}/${session.steps.length}
- **Total de Interações com IA:** ${session.prompts.length}
- **Arquivos Gerados:** ${session.codeFiles.length}

## Lições Aprendidas
- Este log pode ser usado como base de conhecimento para tarefas similares
- As interações documentadas mostram o processo de pensamento das IAs especialistas
- O código final representa o resultado da colaboração homem-máquina estruturada

---
*Gerado automaticamente pelo Orquestrador UI V2 em ${formatDate(new Date())}*
`;
}
