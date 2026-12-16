import { describe, it, expect } from 'vitest';
import { coursesData } from '@/data/coursesData';

const planTemplateIds = ['648', '60', '637', '50', '654', '645', '1586', '49', '178', '41', '2', '636', '625', 'path-3546'];

describe('ACE10-GETCERT learning plan mapping', () => {
  it.each(planTemplateIds)('includes template %s with labs and quiz', (id) => {
    const course = coursesData.find((c) => c.templateId === id);
    expect(course).toBeDefined();
    expect(course!.labs.length).toBeGreaterThan(0);
    expect(course!.quiz.length).toBeGreaterThan(0);
  });

  it('labels the Course 645 challenge lab as in production', () => {
    const lab = coursesData.find((c) => c.templateId === '645')!.labs[7];
    expect(lab.title).toBe('Implement Cloud Security Fundamentals on Google Cloud: Challenge Lab (GSP342)');
  });
});
