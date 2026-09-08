import { IssueAnalysis } from '@/types/analysis';

export async function processAIChatFollowUp(analysis: IssueAnalysis, userQuestion: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  const q = userQuestion.toLowerCase();

  // If a valid Gemini API key is available, invoke model with full analysis context
  if (apiKey && apiKey.startsWith('AIzaSy')) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `You are BugScout AI assistant. You analyzed GitHub issue #${analysis.issue.number}: "${analysis.issue.title}".
Context summary:
- Problem: ${analysis.problemSummary}
- Likely root cause: ${analysis.rootCause.description}
- Affected files: ${analysis.affectedFiles.map(f => f.path).join(', ')}
- Risk level: ${analysis.risks.level}

User Question: "${userQuestion}"
Provide a helpful, precise engineering response using JetBrains Mono formatting (\`code\`) for code symbols.`
                }
              ]
            }
          ]
        })
      });

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch (e) {
      console.warn('Gemini chat failed, using fallback:', e);
    }
  }

  // Smart Context-Aware Fallback Responses
  if (q.includes('why is this file affected') || q.includes('why affected') || q.includes('file')) {
    const topFile = analysis.affectedFiles[0];
    if (topFile) {
      return `\`${topFile.path}\` is marked as **${topFile.impact}** impact because it contains ${topFile.reason}. ${topFile.suggestedChanges ? `Recommended change: ${topFile.suggestedChanges}` : ''}`;
    }
  }

  if (q.includes('what should i change first') || q.includes('start') || q.includes('first step')) {
    const step1 = analysis.implementationPlan[0];
    if (step1) {
      return `You should start with **Step 1: ${step1.title}**. Focus on editing \`${step1.files[0] || 'the primary file'}\`. Summary: ${step1.description}`;
    }
  }

  if (q.includes('what tests should i write') || q.includes('test')) {
    const tests = analysis.testingStrategy.unitTests.concat(analysis.testingStrategy.integrationTests);
    return `Here are the top tests recommended for this issue:\n\n` +
      tests.slice(0, 3).map(t => `- \`${t}\``).join('\n') +
      `\n\nAlso consider testing this key edge case: \`${analysis.testingStrategy.edgeCases[0] || 'Invalid inputs'}\`.`;
  }

  if (q.includes('safest implementation') || q.includes('risk') || q.includes('safe')) {
    return `To implement this fix safely (Risk: **${analysis.risks.level}**):\n\n` +
      `1. Make small, isolated changes to \`${analysis.affectedFiles[0]?.path || 'target file'}\` first.\n` +
      `2. Keep existing parameters intact to preserve API contracts.\n` +
      `3. Be mindful of: ${analysis.risks.items[0] || 'Potential side effects on legacy callers'}.`;
  }

  return `Based on the analysis of issue #${analysis.issue.number} ("${analysis.issue.title}"), the root cause points to: ${analysis.rootCause.description}. I recommend starting with \`${analysis.affectedFiles[0]?.path || 'the affected files'}\` and verifying with automated regression tests. Let me know if you need specific code snippets or refactoring advice!`;
}
