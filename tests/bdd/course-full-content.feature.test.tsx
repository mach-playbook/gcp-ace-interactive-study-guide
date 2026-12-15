import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CourseDetailView } from '@/components/CourseDetailView';
import { coursesData } from '@/data/coursesData';

const clean = (value: string) => value.replace(/\s+/g, ' ').trim();

describe('Feature: Every lab, step and lesson of every course is visible to the student', () => {
  coursesData.forEach((course) => {
    describe(`Scenario Outline: ${course.title} (Course ID ${course.templateId})`, () => {
      course.labs.forEach((lab) => {
        it(`Given Lab ${lab.labNumber} "${lab.title}", When the student opens it, Then its description, key concepts, every step, command and tip are displayed`, () => {
          const { container } = render(<CourseDetailView course={course} />);
          fireEvent.click(
            screen.getByRole('button', {
              name: new RegExp(`Lab ${lab.labNumber}:`),
            })
          );

          const text = clean(container.textContent ?? '');
          expect(
            screen.getByRole('heading', { level: 3, name: lab.title })
          ).toBeInTheDocument();
          expect(text).toContain(clean(lab.description));
          lab.keyConcepts.forEach((concept) =>
            expect(text).toContain(clean(concept))
          );

          lab.steps.forEach((step) => {
            expect(text).toContain(clean(step.title));
            expect(text).toContain(clean(step.description));
            if (step.command) expect(text).toContain(clean(step.command));
            if (step.tip) expect(text).toContain(clean(step.tip));
          });

          const commandSteps = lab.steps.filter((step) => step.command);
          expect(screen.getAllByRole('button', { name: /Completar paso/ })).toHaveLength(
            lab.steps.length
          );
          expect(screen.queryAllByRole('button', { name: 'Copiar' })).toHaveLength(
            commandSteps.length
          );
        });
      });

      if (course.videos && course.videos.length > 0) {
        course.videos.forEach((video, index) => {
          it(`Given lesson ${index + 1} "${video.title}", When the student selects it, Then its module, summary and takeaways are displayed`, () => {
            const { container } = render(<CourseDetailView course={course} />);
            fireEvent.click(
              screen.getByRole('button', { name: /Videos & Lecciones/i })
            );
            const lessonButtons = screen
              .getAllByRole('button')
              .filter((button) => clean(button.textContent ?? '').startsWith('Lección'));
            expect(lessonButtons).toHaveLength(course.videos!.length);
            fireEvent.click(lessonButtons[index]);

            const text = clean(container.textContent ?? '');
            expect(text).toContain(clean(video.title));
            expect(text).toContain(clean(video.moduleName));
            expect(text).toContain(clean(video.summary));
            video.keyTakeaways.forEach((takeaway) =>
              expect(text).toContain(clean(takeaway))
            );
          });
        });
      }

      it('Given the reference tabs, When the student opens matrix, traps and quiz, Then all entries are displayed', () => {
        const { container } = render(<CourseDetailView course={course} />);

        fireEvent.click(screen.getByRole('button', { name: /Matriz & Arquitectura/i }));
        let text = clean(container.textContent ?? '');
        course.classificationMatrix.forEach((row) => {
          expect(text).toContain(clean(row.lbType));
          expect(text).toContain(clean(row.architecture));
          expect(text).toContain(clean(row.useCase));
        });

        fireEvent.click(screen.getByRole('button', { name: /Trampas & Glosario/i }));
        text = clean(container.textContent ?? '');
        course.examTraps.forEach((item) => {
          expect(text).toContain(clean(item.trap));
          expect(text).toContain(clean(item.solution));
        });
        course.glossary.forEach((entry) => {
          expect(text).toContain(clean(entry.term));
          expect(text).toContain(clean(entry.definition));
        });

        fireEvent.click(screen.getByRole('button', { name: /Quiz de Evaluación/i }));
        text = clean(container.textContent ?? '');
        course.quiz.forEach((question) => {
          expect(text).toContain(clean(question.question));
          question.options.forEach((option) => expect(text).toContain(clean(option)));
        });
      });
    });
  });
});
