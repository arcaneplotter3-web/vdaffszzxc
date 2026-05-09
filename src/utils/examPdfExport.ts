import { Question, PdfDocument, PdfBlock, AppTheme, QuestionType } from '../types';

/**
 * Converts a set of exam questions into a PdfDocument format
 * that can be rendered by the PdfExport component.
 */
export const convertQuestionsToPdfDocument = (
  questions: Question[],
  examName: string,
  theme: AppTheme
): PdfDocument => {
  const blocks: PdfBlock[] = [];

  // Sort questions by type: MCQ -> Multi-Select -> True/False -> Essay -> Fill -> Matching
  const typeOrder: QuestionType[] = ['mcq', 'multi_select', 'true_false', 'essay', 'fill_in_blanks', 'matching'];
  const sortedQuestions = [...questions].sort((a, b) => {
    return typeOrder.indexOf(a.type) - typeOrder.indexOf(b.type);
  });

  // 1. Introduction Block
  blocks.push({
    type: 'heading',
    content: examName || 'Examination Report'
  });

  const stats = `Total Questions: ${questions.length} • Date: ${new Date().toLocaleDateString()}`;
  blocks.push({
    type: 'paragraph',
    content: `**${stats}**`
  });

  // 2. Questions Section
  let currentType: QuestionType | null = null;
  
  const typeLabels: Record<string, string> = {
    mcq: 'Multiple Choice Questions',
    multi_select: 'Multiple Selection Questions',
    true_false: 'True or False',
    essay: 'Essay & Open Response',
    fill_in_blanks: 'Fill in the Blanks',
    matching: 'Matching Exercises'
  };

  sortedQuestions.forEach((q, index) => {
    // Add Section Header when type changes
    if (q.type !== currentType) {
      currentType = q.type;
      blocks.push({
        type: 'subheading',
        content: `SECTION: ${typeLabels[q.type] || q.type.toUpperCase()}`
      });
    }

    // Question Text with Numbering
    if (q.question) {
      let qText = `**${index + 1})** ${q.question}`;
      if (q.badge) {
        qText += `  ==**[ ${q.badge} ]**==`;
      }
      if (q.type === 'multi_select' && q.correctAnswers) {
        qText += ` **(Select ${q.correctAnswers.length})**`;
      }
      blocks.push({
        type: 'paragraph',
        content: qText
      });
    }

    // Image if exists
    if (q.imageUrl) {
      blocks.push({
        type: 'image',
        content: '',
        imageUrl: q.imageUrl,
        imageWidth: 30, // Even smaller for compact layout
        imageAlignment: 'center'
      });
    }

    // Question Options/Details based on type
    switch (q.type) {
      case 'mcq':
      case 'multi_select':
        if (q.options) {
          blocks.push({
            type: 'list',
            content: '',
            items: q.options.map((opt, i) => `${String.fromCharCode(65 + i)}) ${opt}`),
            layout: 'split'
          });
        }
        break;
      case 'true_false':
        blocks.push({
          type: 'list',
          content: '',
          items: ['A) True', 'B) False'],
          layout: 'split'
        });
        break;
      case 'essay':
        blocks.push({
          type: 'essay_area',
          content: 'Student Response Area'
        });
        break;
      case 'matching':
        if (q.matchingPairs) {
          const terms = q.matchingPairs.map(p => p.term);
          const defs = [...q.matchingPairs.map(p => p.definition), ...(q.matchingDistractors || [])].sort(() => Math.random() - 0.5);
          
          blocks.push({
            type: 'paragraph',
            content: '*Match the following terms with their definitions:*'
          });

          blocks.push({
            type: 'table' as any,
            content: '',
            columns: ['Terms', 'Definitions'],
            rows: Array.from({ length: Math.max(terms.length, defs.length) }).map((_, i) => [
              terms[i] ? `${i + 1}. ${terms[i]}` : '',
              defs[i] ? `${String.fromCharCode(65 + i)}. ${defs[i]}` : ''
            ])
          });
        }
        break;
      case 'fill_in_blanks':
        if (q.wordBank && q.wordBank.length > 0) {
          blocks.push({
            type: 'note',
            content: `**Word Bank:** ${q.wordBank.join(', ')}`
          });
        } else {
          blocks.push({
            type: 'note',
            content: 'Fill in the blanks in the text above.'
          });
        }
        break;
    }
  });

  // 3. Answer Key Section
  if (questions.length > 8) {
    blocks.push({
      type: 'page_break',
      content: ''
    });
  } else {
    blocks.push({
      type: 'horizontal_rule',
      content: ''
    });
  }

  blocks.push({
    type: 'heading',
    content: 'Answer Key'
  });

  const answerItems: string[] = sortedQuestions.map((q, index) => {
    let answerText = '';
    
    switch (q.type) {
      case 'mcq':
        answerText = q.correctAnswer || 'N/A';
        break;
      case 'multi_select':
        answerText = (q.correctAnswers || []).join(', ');
        break;
      case 'true_false':
        answerText = q.correctAnswer || 'N/A';
        break;
      case 'matching':
        answerText = (q.matchingPairs || []).map(p => `${p.term} → ${p.definition}`).join('; ');
        break;
      case 'fill_in_blanks':
        answerText = (q.blanks || []).join(', ');
        break;
      case 'essay':
        answerText = q.correctAnswer || `[Keywords: ${q.keywords?.join(', ') || 'N/A'}]`;
        break;
      default:
        answerText = q.correctAnswer || 'N/A';
    }

    return `**Q${index + 1}**: ${answerText}`;
  });

  // Split answers into chunks for a more compact layout
  blocks.push({
    type: 'list',
    content: '',
    items: answerItems,
    layout: 'split'
  });

  // 4. Footer marker
  blocks.push({
    type: 'horizontal_rule',
    content: ''
  });
  blocks.push({
    type: 'subtitle',
    content: 'END OF EXAMINATION'
  });

  return {
    title: examName || 'Exam Results',
    blocks
  };
};
