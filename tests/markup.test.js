import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadApp } from './helpers/loadApp.js';

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const app = loadApp();

describe('index.html', () => {
  it('loads the extracted script instead of inlining it', () => {
    expect(html).toContain('<script src="assets/js/app.js"></script>');
    expect(html).not.toContain('const resumeData');
  });

  it('provides every container the renderers write into', () => {
    ['professional-skills', 'language-skills', 'experience-content', 'education-content', 'current-year', 'resume-content', 'mobile-nav-toggle', 'main-nav']
      .forEach(id => expect(html).toContain(`id="${id}"`));
  });

  it('keeps the download buttons wired to generatePDF', () => {
    expect(html).toContain('class="btn btn-accent download-btn" onclick="generatePDF()"');
    expect(app.generatePDF).toBeTypeOf('function');
  });

  it('has an anchor for every nav section', () => {
    ['about', 'skills', 'experience', 'education', 'contact']
      .forEach(section => expect(html).toContain(`<section id="${section}"`));
  });
});
