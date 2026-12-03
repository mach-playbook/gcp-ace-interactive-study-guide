import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import CoursesPage from '@/app/courses/page';
import { coursesData } from '@/data/coursesData';

describe('Feature: Students discover ACE exam preparation courses', () => {
  it('Given the student opens the course catalog, Then every course links to its interactive study page', () => {
    render(<CoursesPage />);

    const courseLinks = screen.getAllByRole('link', {
      name: /Iniciar Curso & Laboratorios/i,
    });

    expect(courseLinks).toHaveLength(coursesData.length);
    expect(screen.getAllByText(/^\d+ Laboratorios$/)).toHaveLength(
      coursesData.length
    );
    expect(screen.getAllByText(/^\d+ Preguntas Quiz$/)).toHaveLength(
      coursesData.length
    );

    coursesData.forEach((course, index) => {
      expect(
        screen.getByRole('heading', { level: 2, name: course.title })
      ).toBeInTheDocument();
      expect(screen.getByText(`ID: ${course.templateId}`)).toBeInTheDocument();
      expect(courseLinks[index]).toHaveAttribute(
        'href',
        `/courses/${course.slug}`
      );
    });
  });

  it('When the student searches for a course, Then matching results and an empty state are shown', () => {
    render(<CoursesPage />);

    const search = screen.getByPlaceholderText('Buscar cursos o temas...');
    fireEvent.change(search, {
      target: { value: 'Build a Secure Google Cloud Network' },
    });

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Build a Secure Google Cloud Network',
      })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        level: 2,
        name: 'Implementing Cloud Load Balancing for Compute Engine',
      })
    ).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'no existe este curso' } });

    expect(screen.getByText('No se encontraron cursos')).toBeInTheDocument();
  });
});
