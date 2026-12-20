import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CourseDetailView } from '@/components/CourseDetailView';
import { coursesData } from '@/data/coursesData';

describe('Feature: Students learn from course labs and exam references', () => {
  coursesData.forEach((course) => {
    describe(`Scenario Outline: ${course.title}`, () => {
      it('Given the student opens a course, When they navigate every lab, Then each lab lesson and progress control is available', () => {
        render(<CourseDetailView course={course} />);

        expect(
          screen.getByRole('heading', { level: 1, name: course.title })
        ).toBeInTheDocument();
        expect(
          screen.getByText(`Course ID: ${course.templateId}`)
        ).toBeInTheDocument();
        expect(screen.getByText(course.overview)).toBeInTheDocument();

        course.labs.forEach((lab) => {
          fireEvent.click(
            screen.getByRole('button', {
              name: new RegExp(`Lab ${lab.labNumber}:`),
            })
          );

          expect(
            screen.getByRole('heading', { level: 3, name: lab.title })
          ).toBeInTheDocument();
          expect(screen.getByText(lab.description)).toBeInTheDocument();
          expect(screen.getByText(lab.keyConcepts[0])).toBeInTheDocument();
          expect(screen.getByText(lab.steps[0].title)).toBeInTheDocument();
        });

        const firstLab = course.labs[0];
        fireEvent.click(
          screen.getByRole('button', {
            name: new RegExp(`Lab ${firstLab.labNumber}:`),
          })
        );
        fireEvent.click(
          screen.getByRole('button', { name: 'Completar paso 1' })
        );

        const expectedProgress = `${Math.round(100 / firstLab.steps.length)}%`;
        expect(screen.getAllByText(expectedProgress).length).toBeGreaterThan(0);
      });

      it('When the student reviews architecture and exam traps, Then course-specific references are displayed', () => {
        render(<CourseDetailView course={course} />);

        fireEvent.click(
          screen.getByRole('button', { name: /Matriz & Arquitectura/i })
        );
        expect(
          screen.getByText(course.classificationMatrix[0].lbType)
        ).toBeInTheDocument();

        fireEvent.click(
          screen.getByRole('button', { name: /Trampas & Glosario/i })
        );
        expect(
          screen.getByText(course.examTraps[0].trap)
        ).toBeInTheDocument();
        expect(
          screen.getByText(course.examTraps[0].solution)
        ).toBeInTheDocument();
        expect(screen.getByText(course.glossary[0].term)).toBeInTheDocument();
        expect(
          screen.getByText(course.glossary[0].definition)
        ).toBeInTheDocument();
      });
    });
  });

  it('Given the student opens Course 654 Lab 6, Then each challenge action has a visible command', () => {
    const course = coursesData.find((item) => item.templateId === '654');
    if (!course) {
      throw new Error('Course 654 is missing from the course catalog');
    }

    render(<CourseDetailView course={course} />);
    fireEvent.click(
      screen.getByRole('button', { name: /Lab 6: Challenge/i })
    );

    expect(screen.getByText(/firewall-rules list && gcloud compute instances list/)).toBeInTheDocument();
    expect(screen.getByText(/firewall-rules describe open-access/)).toBeInTheDocument();
    expect(screen.getByText(/firewall-rules delete open-access --quiet/)).toBeInTheDocument();
    expect(screen.getByText(/instances start bastion --zone=us-west1-a/)).toBeInTheDocument();
    expect(screen.getByText(/grant-ssh-iap-ingress-ql-497/)).toBeInTheDocument();
    expect(screen.getByText(/grant-http-ingress-ql-497/)).toBeInTheDocument();
    expect(
      screen.getAllByText(/grant-ssh-internal-ingress-ql-497/)
    ).toHaveLength(2);
    expect(screen.getByText(/ACME_MGMT_CIDR/)).toBeInTheDocument();
    expect(screen.getAllByText(/--tunnel-through-iap/)).toHaveLength(2);
    expect(screen.getByText(/project-info describe/)).toBeInTheDocument();
    expect(screen.getByText(/ssh-keys=/)).toBeInTheDocument();
    expect(screen.getByText(/ssh-agent bash/)).toBeInTheDocument();
    expect(screen.getAllByText(/ssh-add -l/)).toHaveLength(2);
    expect(screen.getByText(/--ssh-flag=.*-A/)).toBeInTheDocument();
    expect(screen.getByText(/^exit$/)).toBeInTheDocument();
    expect(screen.getByText(/^ssh juice-shop$/)).toBeInTheDocument();
  });

  it('Given the student opens Course 645 Lab 1, Then the IAM exercise and its copyable commands are available', () => {
    const course = coursesData.find((item) => item.templateId === '645');
    if (!course) {
      throw new Error('Course 645 is missing from the course catalog');
    }

    render(<CourseDetailView course={course} />);
    fireEvent.click(screen.getByRole('button', { name: /Lab 1: Guiado/i }));

    expect(
      screen.getByRole('heading', {
        level: 3,
        name: 'Manage Access Control with IAM',
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/gcloud projects get-iam-policy/)).toBeInTheDocument();
    expect(screen.getByText(/gcloud storage buckets create/)).toBeInTheDocument();
    expect(
      screen.getByText(/gcloud projects remove-iam-policy-binding/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/gcloud projects add-iam-policy-binding/)
    ).toBeInTheDocument();
    expect(screen.getAllByText(/gcloud storage ls/)).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Copiar' })).toHaveLength(7);
  });

  it('Given the student opens Course 645 Lab 2, Then the custom role lifecycle commands are available', () => {
    const course = coursesData.find((item) => item.templateId === '645');
    if (!course) {
      throw new Error('Course 645 is missing from the course catalog');
    }

    render(<CourseDetailView course={course} />);
    fireEvent.click(screen.getByRole('button', { name: /Lab 2: Guiado/i }));

    expect(
      screen.getByRole('heading', { level: 3, name: 'IAM Custom Roles' })
    ).toBeInTheDocument();
    expect(screen.getByText(/gcloud iam list-testable-permissions/)).toBeInTheDocument();
    expect(screen.getAllByText(/--stage DISABLED/).length).toBeGreaterThan(0);
    expect(screen.getByText(/gcloud iam roles undelete viewer/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Copiar' })).toHaveLength(11);
  });

  it('Given the student opens Course 645 Lab 3, Then the service account and BigQuery commands are available', () => {
    const course = coursesData.find((item) => item.templateId === '645');
    if (!course) {
      throw new Error('Course 645 is missing from the course catalog');
    }

    const { container } = render(<CourseDetailView course={course} />);
    fireEvent.click(screen.getByRole('button', { name: /Lab 3: Guiado/i }));

    expect(
      screen.getByRole('heading', {
        level: 3,
        name: 'Service Accounts and Roles: Fundamentals',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/gcloud iam service-accounts create my-sa-123/)
    ).toBeInTheDocument();
    expect(screen.getAllByText(/roles\/storage\.admin/).length).toBeGreaterThan(0);
    expect(screen.getByText('python3 query.py')).toBeInTheDocument();
    expect(container.textContent).toContain(
      's/YOUR_SERVICE_ACCOUNT/bigquery-qwiklab@$(gcloud config get-value project).iam.gserviceaccount.com/g'
    );
    expect(screen.getByText(/No omitas el segundo sed/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Copiar' })).toHaveLength(5);
  });
});
