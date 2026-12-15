import { describe, it, expect } from 'vitest';
import { coursesData } from '@/data/coursesData';

describe('Unit Tests: Course 1586 - Create Your First Gemini Application', () => {
  const course = coursesData.find((c) => c.templateId === '1586');

  it('should be registered once with the verified Skills metadata', () => {
    expect(coursesData.filter((c) => c.templateId === '1586')).toHaveLength(1);
    expect(course?.id).toBe('gcp-course-1586');
    expect(course?.slug).toBe('create-your-first-gemini-application');
    expect(course?.title).toBe('Create Your First Gemini Application');
    expect(course?.duration).toBe('1 hora');
    expect(course?.level).toContain('Introductorio');
    expect(course?.overview).toContain('Path 3546');
  });

  it('should document the official simulated lesson flow without gcloud commands', () => {
    expect(course?.labs).toHaveLength(1);
    const lab = course?.labs[0];
    expect(lab?.title).toBe('Create Your First Gemini Enterprise Application');
    expect(lab?.description).toContain('698178');
    expect(lab?.steps).toHaveLength(12);
    lab?.steps.forEach((step) => expect(step.command).toBeUndefined());

    const text = lab?.steps.map((s) => `${s.title} ${s.description}`).join('\n') ?? '';
    [
      'Confirm Workforce Identity',
      'Google Drive',
      'Google Calendar',
      'Cloud Storage',
      'Documents',
      'One time',
      'Idea Generation',
      'Deep Research',
      'Start research',
      'NotebookLM',
      'Video Overview',
    ].forEach((fragment) => expect(text).toContain(fragment));
  });

  it('should keep quiz questions well formed', () => {
    expect(course?.quiz.length).toBeGreaterThanOrEqual(4);
    course?.quiz.forEach((q) => {
      expect(q.options).toHaveLength(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
    });
  });
});
