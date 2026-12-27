import { Question } from '../types/exam';
import { QUESTIONS_PART_1 } from './questionsPart1';
import { QUESTIONS_PART_2 } from './questionsPart2';

export const QUESTIONS: Question[] = [...QUESTIONS_PART_1, ...QUESTIONS_PART_2];
export const TOTAL_QUESTIONS = QUESTIONS.length;
export const DEFAULT_DURATION_MINUTES = 30;
