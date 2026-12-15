import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CourseDetailView } from '@/components/CourseDetailView';
import { coursesData } from '@/data/coursesData';

describe('Feature: Students study the deep concepts of Create Your First Gemini Application', () => {
  const course = coursesData.find((c) => c.templateId === '1586')!;

  it('Given the student opens the course, When they read the lab key concepts, Then the deep-dive concepts are visible', () => {
    render(<CourseDetailView course={course} />);
    fireEvent.click(screen.getByRole('button', { name: /Lab 1:/ }));

    const deepConcepts = course.labs[0].keyConcepts.filter((c) =>
      c.startsWith('Profundización:')
    );
    expect(deepConcepts).toHaveLength(4);
    deepConcepts.forEach((concept) =>
      expect(screen.getByText(concept)).toBeInTheDocument()
    );
  });

  it('Given the student opens the matrix tab, When it renders, Then every tool and data concept row is shown', () => {
    render(<CourseDetailView course={course} />);
    fireEvent.click(screen.getByRole('button', { name: /Matriz/i }));

    [
      'Tipos de data store',
      'Frecuencia de sincronización',
      'Identidad y control de acceso (ACL)',
      'NotebookLM frente a Deep Research frente a búsqueda general',
    ].forEach((name) => expect(screen.getByText(name)).toBeInTheDocument());
    expect(course.classificationMatrix.length).toBeGreaterThanOrEqual(7);
  });

  it('Given the student opens the traps tab, When it renders, Then the new trap and solution pairs are shown', () => {
    render(<CourseDetailView course={course} />);
    fireEvent.click(screen.getByRole('button', { name: /Trampas/i }));

    expect(course.examTraps.length).toBeGreaterThanOrEqual(8);
    course.examTraps.forEach((item) => {
      expect(screen.getByText(item.trap)).toBeInTheDocument();
      expect(screen.getByText(item.solution)).toBeInTheDocument();
    });
  });

  it('Given the glossary data, When it is reviewed, Then terms are unique and fully defined', () => {
    const terms = course.glossary.map((g) => g.term);
    expect(new Set(terms).size).toBe(terms.length);
    ['Data store', 'Blended search', 'ACL (lista de control de acceso)', 'Grounding (fundamentación)'].forEach(
      (t) => expect(terms).toContain(t)
    );
    course.glossary.forEach((g) => expect(g.definition.length).toBeGreaterThan(20));
  });
});
