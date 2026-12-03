import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CourseDetailView } from '@/components/CourseDetailView';
import { CourseItem, CourseQuizQuestion } from '@/types';
import { coursesData } from '@/data/coursesData';

const chooseAnswer = (
  course: CourseItem,
  question: CourseQuizQuestion,
  optionIndex: number
) => {
  const questionElement = document.getElementById(
    `quiz-question-${question.id}`
  );
  expect(questionElement).not.toBeNull();

  const options = questionElement?.querySelectorAll('button');
  const option = options?.item(optionIndex);
  if (!option) {
    throw new Error(
      `No option ${optionIndex} rendered for ${course.title}: ${question.id}`
    );
  }

  fireEvent.click(option);
};

describe('Feature: Students assess and review ACE exam readiness', () => {
  coursesData.forEach((course) => {
    it(`Given the student takes Course ${course.templateId}, When they submit an incomplete quiz and then answer every question, Then scoring and explanations are available`, () => {
      render(<CourseDetailView course={course} />);

      fireEvent.click(
        screen.getByRole('button', { name: /Quiz de Evaluación/i })
      );
      expect(
        screen.getByText(
          `Cuestionario de Autoevaluación (${course.quiz.length} Preguntas)`
        )
      ).toBeInTheDocument();

      const firstQuestion = course.quiz[0];
      chooseAnswer(course, firstQuestion, firstQuestion.correctIndex);
      fireEvent.click(
        screen.getByRole('button', { name: /Calificar Examen/i })
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(/Examen Incompleto/i)).toBeInTheDocument();
      expect(screen.queryByText(/Resultado:/i)).not.toBeInTheDocument();

      course.quiz.slice(1).forEach((question) => {
        chooseAnswer(course, question, question.correctIndex);
      });
      fireEvent.click(
        screen.getByRole('button', { name: /Calificar Examen/i })
      );

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(
        screen.getByText(
          new RegExp(
            `Resultado: ${course.quiz.length} de ${course.quiz.length} aciertos`
          )
        )
      ).toBeInTheDocument();
      expect(
        screen.getByText('Excelente preparación para el examen ACE.')
      ).toBeInTheDocument();
      expect(screen.getAllByText(/Explicación Oficial:/i)).toHaveLength(
        course.quiz.length
      );

      fireEvent.click(screen.getByRole('button', { name: 'Reiniciar' }));
      expect(screen.queryByText(/Resultado:/i)).not.toBeInTheDocument();
      expect(screen.queryAllByText(/Explicación Oficial:/i)).toHaveLength(0);
      expect(
        screen.getByText(new RegExp(`0\\s*/\\s*${course.quiz.length}`))
      ).toBeInTheDocument();
    });
  });

  it('Given the Course 654 student answers 3 of 4 questions correctly, When they submit the quiz, Then they receive the review guidance', () => {
    const course = coursesData.find((item) => item.templateId === '654');
    if (!course) {
      throw new Error('Course 654 is missing from the course catalog');
    }

    expect(course.quiz).toHaveLength(4);
    render(<CourseDetailView course={course} />);
    fireEvent.click(screen.getByRole('button', { name: /Quiz de Evaluación/i }));

    course.quiz.slice(0, -1).forEach((question) => {
      chooseAnswer(course, question, question.correctIndex);
    });
    const lastQuestion = course.quiz[course.quiz.length - 1];
    chooseAnswer(
      course,
      lastQuestion,
      (lastQuestion.correctIndex + 1) % lastQuestion.options.length
    );
    fireEvent.click(screen.getByRole('button', { name: /Calificar Examen/i }));

    expect(screen.getByText(/Resultado: 3 de 4 aciertos/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        'Revisa las explicaciones y las trampas de examen en las preguntas falladas.'
      )
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Excelente preparación para el examen ACE.')
    ).not.toBeInTheDocument();
  });
});
