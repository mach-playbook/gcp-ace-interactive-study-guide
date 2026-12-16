import { describe, it, expect } from 'vitest';
import { coursesData } from '@/data/coursesData';

describe('Unit Tests: Courses Data Integrity', () => {
  it('should load courses catalog with at least one course', () => {
    expect(coursesData).toBeDefined();
    expect(coursesData.length).toBeGreaterThan(0);
  });

  describe('Course 648: Implementing Cloud Load Balancing for Compute Engine', () => {
    const course648 = coursesData.find(
      (c) => c.slug === 'implementing-cloud-load-balancing-compute-engine'
    );

    it('should find Course 648 by slug with template ID 648', () => {
      expect(course648).toBeDefined();
      expect(course648?.templateId).toBe('648');
      expect(course648?.title).toContain('Load Balancing');
      expect(course648?.duration).toBe('30 Minutos');
      expect(course648?.level).toBe('Introductorio');
    });

    it('should have 4 defined labs including the challenge lab', () => {
      expect(course648?.labs.length).toBe(4);

      const challengeLab = course648?.labs.find((l) => l.type === 'challenge');
      expect(challengeLab).toBeDefined();
      expect(challengeLab?.labNumber).toBe(4);
      expect(challengeLab?.title).toContain('Challenge Lab');
    });

    it('should verify all lab steps have non-empty titles, descriptions, and commands', () => {
      course648?.labs.forEach((lab) => {
        expect(lab.steps.length).toBeGreaterThan(0);
        lab.steps.forEach((step) => {
          expect(step.title.trim()).not.toBe('');
          expect(step.description.trim()).not.toBe('');
          if (step.command) {
            expect(step.command.trim()).not.toBe('');
          }
        });
      });

    });

    it('should contain the official Google Health Check CIDR blocks', () => {
      const cidrs = course648?.healthCheckRanges.map((h) => h.cidr);
      expect(cidrs).toContain('130.211.0.0/22');
      expect(cidrs).toContain('35.191.0.0/16');
      expect(cidrs).toContain('209.85.152.0/22');
      expect(cidrs).toContain('209.85.204.0/22');
    });

    it('should have 10 valid quiz questions with correct index within bounds', () => {
      expect(course648?.quiz.length).toBe(10);
      course648?.quiz.forEach((q, index) => {
        expect(q.id).toBeDefined();
        expect(q.question.trim().length).toBeGreaterThan(10);
        expect(q.options.length).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.explanation.trim().length).toBeGreaterThan(10);
      });
    });

    it('should define technical glossary terms relevant to Load Balancing', () => {
      expect(course648?.glossary.length).toBeGreaterThanOrEqual(8);
      const terms = course648?.glossary.map((g) => g.term);
      expect(terms).toContain('Anycast IP');
      expect(terms).toContain('Backend Service');
      expect(terms).toContain('Proxy-Only Subnet');
      expect(terms).toContain('URL Map');
    });

    it('should verify all courses have unique slugs and non-empty categories', () => {
      const slugs = coursesData.map((c) => c.slug);
      const uniqueSlugs = new Set(slugs);
      expect(uniqueSlugs.size).toBe(slugs.length);

      coursesData.forEach((c) => {
        expect(c.category.trim()).not.toBe('');
        expect(c.duration.trim()).not.toBe('');
      });
    });

    describe('Unit Tests: Course 645 - Implement Cloud Security Fundamentals', () => {
      const course645 = coursesData.find((course) => course.templateId === '645');

      it('should include the current GSP064 Lab 1 without replacing the Course 637 entry', () => {
        const course637 = coursesData.find((course) => course.templateId === '637');

        expect(course645).toBeDefined();
        expect(course645?.title).toBe(
          'Implement Cloud Security Fundamentals on Google Cloud'
        );
        expect(course645?.labs).toHaveLength(8);
        expect(course645?.labs[0].id).toBe('cloudsec-lab-1-593316');
        expect(course645?.labs[0].title).toBe('Manage Access Control with IAM');
        expect(course645?.labs[0].durationMinutes).toBe(15);
        expect(
          course637?.labs.find((lab) => lab.id === 'appdev-lab-3')?.title
        ).toBe('Manage Access Control with IAM');
      });

      it('should cover role revocation, least-privilege access, and object verification', () => {
        const commands = course645?.labs[0].steps
          .map((step) => step.command ?? '')
          .join('\n');

        expect(commands).toContain('remove-iam-policy-binding');
        expect(commands).toContain('roles/storage.objectViewer');
        expect(commands).toContain('gcloud storage ls');
      });

      it('should include Lab 2 IAM Custom Roles with the full role lifecycle', () => {
        const lab2 = course645?.labs[1];
        const commands = lab2?.steps.map((step) => step.command ?? '').join('\n');

        expect(lab2?.id).toBe('cloudsec-lab-2-593317');
        expect(lab2?.title).toBe('IAM Custom Roles');
        expect(lab2?.durationMinutes).toBe(15);
        expect(lab2?.steps).toHaveLength(11);
        [
          'list-testable-permissions',
          'list-grantable-roles',
          'iam roles create editor',
          '--add-permissions',
          '--stage DISABLED',
          'iam roles delete viewer',
          'iam roles undelete viewer',
        ].forEach((fragment) => expect(commands).toContain(fragment));
      });

      it('should include Lab 3 Service Accounts and Roles with the BigQuery flow', () => {
        const lab3 = course645?.labs[2];
        const commands = lab3?.steps.map((step) => step.command ?? '').join('\n');

        expect(lab3?.id).toBe('cloudsec-lab-3-593318');
        expect(lab3?.title).toBe('Service Accounts and Roles: Fundamentals');
        expect(lab3?.durationMinutes).toBe(15);
        expect(lab3?.steps).toHaveLength(7);
        [
          'gcloud iam service-accounts create my-sa-123',
          'roles/storage.admin',
          'google-cloud-bigquery',
          'compute_engine.Credentials',
          'publicdata.samples.natality',
          'python3 query.py',
        ].forEach((fragment) => expect(commands).toContain(fragment));
      });

      it('should include Labs 4 to 7 and the Challenge Lab with real task templates', () => {
        const [, , , lab4, lab5, lab6, lab7, challenge] = course645?.labs ?? [];
        const commandsOf = (lab?: { steps: { command?: string }[] }) =>
          lab?.steps.map((step) => step.command ?? '').join('\n');

        expect(lab4?.id).toBe('cloudsec-lab-4-593319');
        expect(commandsOf(lab4)).toContain('gcloud compute networks create network-a');
        expect(lab5?.id).toBe('cloudsec-lab-5-593320');
        expect(commandsOf(lab5)).toContain('IAP_AUDIENCE');
        expect(lab6?.id).toBe('cloudsec-lab-6-593321');
        expect(commandsOf(lab6)).toContain('gcloud kms keyrings create');
        expect(lab7?.id).toBe('cloudsec-lab-7-593322');
        expect(commandsOf(lab7)).toContain('--master-ipv4-cidr 172.16.0.16/28');
        expect(challenge?.id).toBe('cloudsec-lab-8-593323');
        expect(challenge?.type).toBe('challenge');
        expect(commandsOf(challenge)).toContain('--enable-private-endpoint');
        expect(commandsOf(challenge)).toContain('hello-server');
      });
    });
  });
});

