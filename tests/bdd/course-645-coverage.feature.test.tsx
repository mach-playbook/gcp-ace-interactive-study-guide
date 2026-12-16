import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CourseDetailView } from '@/components/CourseDetailView';
import { coursesData } from '@/data/coursesData';

const course645 = coursesData.find((course) => course.templateId === '645');

describe('Feature: Course 645 coverage is clear and practice answers are reviewable', () => {
  it('Given the official course structure, When the student opens the labs, Then seven guided labs and one challenge are identified', () => {
    if (!course645) throw new Error('Course 645 is missing from the course catalog');

    const guidedLabs = course645.labs.filter((lab) => lab.type === 'guided');
    const challenge = course645.labs.find((lab) => lab.type === 'challenge');
    if (!challenge) throw new Error('Course 645 challenge lab is missing');

    const { container } = render(<CourseDetailView course={course645} />);

    expect(course645.duration).toBe('7 labs guiados + Challenge Lab');
    expect(guidedLabs).toHaveLength(7);
    expect(challenge.id).toBe('cloudsec-lab-8-593323');
    expect(
      screen.getByRole('button', { name: 'Laboratorios Prácticos (8)' })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Lab 8:/ }));
    expect(
      screen.getByRole('heading', { level: 3, name: challenge.title })
    ).toBeInTheDocument();
    expect(challenge.steps).toHaveLength(8);
    expect(container.textContent).toContain('orca-jumphost');
    expect(container.textContent).toContain('--condition=None');
    expect(container.textContent).toContain('--enable-private-endpoint');
    expect(container.textContent).toContain('--internal-ip');
    expect(container.textContent).toContain('hello-server');
    expect(container.textContent).toContain('cambian en cada sesión');
    expect(screen.getAllByRole('button', { name: 'Copiar' }).length).toBeGreaterThanOrEqual(6);
  });

  it('Given the student opens the Course 645 quiz, When they grade all practice answers, Then provenance, answers and explanations are visible', () => {
    if (!course645) throw new Error('Course 645 is missing from the course catalog');
    if (!course645.quizDisclaimer) {
      throw new Error('Course 645 quiz provenance is missing');
    }

    const { container } = render(<CourseDetailView course={course645} />);
    expect(course645.quiz).toHaveLength(14);

    fireEvent.click(screen.getByRole('button', { name: /Quiz de Evaluación/i }));
    expect(screen.getByText(course645.quizDisclaimer)).toBeInTheDocument();

    course645.quiz.forEach((question) => {
      const questionElement = document.getElementById(`quiz-question-${question.id}`);
      expect(questionElement).not.toBeNull();
      const correctOption = questionElement
        ?.querySelectorAll('button')
        .item(question.correctIndex);
      if (!correctOption) throw new Error(`Missing correct option for ${question.id}`);
      fireEvent.click(correctOption);
    });

    fireEvent.click(screen.getByRole('button', { name: /Calificar Examen/i }));
    expect(screen.getByText('Resultado: 14 de 14 aciertos')).toBeInTheDocument();
    expect(screen.getAllByText(/Explicación:/i)).toHaveLength(14);

    course645.quiz.forEach((question) => {
      const correctOption = document
        .getElementById(`quiz-question-${question.id}`)
        ?.querySelectorAll('button')
        .item(question.correctIndex);
      expect(correctOption).toHaveClass('border-emerald-500');
      expect(container.textContent).toContain(question.explanation);
    });
  });
});
