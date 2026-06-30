import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiService {
  private genAI: GoogleGenerativeAI;
  private model: any;
  private readonly logger = new Logger(AiService.name);

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      throw new Error('Missing GEMINI_API_KEY environment variable');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }

  async generateQuestion(topic: string, type: string, difficulty: string): Promise<any> {
    const prompt = this.buildQuestionPrompt(topic, type, difficulty);
    try {
      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      return this.parseJsonResponse(text);
    } catch (error) {
      this.logger.error('Gemini question generation failed', error);
      throw error;
    }
  }

  async evaluateAnswer(question: string, userAnswer: string, type: string): Promise<any> {
    const prompt = this.buildEvaluationPrompt(question, userAnswer, type);
    try {
      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      return this.parseJsonResponse(text);
    } catch (error) {
      this.logger.error('Gemini answer evaluation failed', error);
      throw error;
    }
  }

  async generateFollowUp(context: string, previousQa: string): Promise<any> {
    const prompt = `You are an AI interviewer conducting a live interview.
Context: ${context}
Previous Q&A: ${previousQa}
Generate a relevant follow-up question. Return JSON: { "questionText": "your question" }`;
    try {
      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      return this.parseJsonResponse(text);
    } catch (error) {
      this.logger.error('Gemini follow-up generation failed', error);
      throw error;
    }
  }

  async generatePaper(topic: string, type: string, count: number): Promise<any[]> {
    const prompt = `Generate ${count} ${type} questions about "${topic}".
For objective type, return JSON array: [{ "questionText": "...", "options": ["A", "B", "C", "D"], "correctAnswer": "A", "difficulty": "medium" }]
For subjective type, return JSON array: [{ "questionText": "...", "modelAnswer": "...", "difficulty": "medium" }]
Return ONLY the JSON array, no markdown.`;
    try {
      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      return this.parseJsonResponse(text);
    } catch (error) {
      this.logger.error('Gemini paper generation failed', error);
      throw error;
    }
  }

  async gradeSubjectiveAnswer(question: string, modelAnswer: string, userAnswer: string): Promise<any> {
    const prompt = `Grade this subjective answer.
Question: ${question}
Model Answer: ${modelAnswer}
User Answer: ${userAnswer}
Return JSON: { "score": 0-10, "feedback": "detailed feedback", "strengths": "...", "improvements": "..." }`;
    try {
      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      return this.parseJsonResponse(text);
    } catch (error) {
      this.logger.error('Gemini grading failed', error);
      throw error;
    }
  }

  async generateChatResponse(message: string, history: any[], language: string): Promise<string> {
    const historyText = history.map((h) => `${h.sender}: ${h.text}`).join('\n');
    const prompt = `You are a friendly onboarding chatbot for an AI interview prep app.
Language: ${language}
Chat history: ${historyText}
User: ${message}
Respond in a friendly, encouraging tone. Keep responses concise.`;
    try {
      const result = await this.model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      this.logger.error('Gemini chat failed', error);
      return "I'm having trouble connecting right now. Please try again!";
    }
  }

  private buildQuestionPrompt(topic: string, type: string, difficulty: string): string {
    if (type === 'objective') {
      return `Generate one multiple-choice question about "${topic}" at "${difficulty}" difficulty.
Return JSON: { "questionText": "...", "options": ["A", "B", "C", "D"], "correctAnswer": "A", "difficulty": "${difficulty}" }
Return ONLY the JSON, no markdown.`;
    }
    if (type === 'subjective') {
      return `Generate one subjective question about "${topic}" at "${difficulty}" difficulty.
Return JSON: { "questionText": "...", "modelAnswer": "...", "difficulty": "${difficulty}" }
Return ONLY the JSON, no markdown.`;
    }
    return `Generate one interview question about "${topic}" at "${difficulty}" difficulty.
Return JSON: { "questionText": "...", "difficulty": "${difficulty}" }
Return ONLY the JSON, no markdown.`;
  }

  private buildEvaluationPrompt(question: string, userAnswer: string, type: string): string {
    return `Evaluate this ${type} answer.
Question: ${question}
User Answer: ${userAnswer}
Return JSON: { "score": 0-10, "feedback": "brief feedback", "nextQuestion": "follow-up question if interview mode" }
Return ONLY the JSON, no markdown.`;
  }

  private parseJsonResponse(text: string): any {
    let cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
      const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
      if (arrayMatch) return JSON.parse(arrayMatch[0]);
      throw new Error('Failed to parse AI response as JSON');
    }
  }
}
