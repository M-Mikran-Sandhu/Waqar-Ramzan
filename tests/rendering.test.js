import { beforeEach, describe, expect, it } from 'vitest';
import { loadApp } from './helpers/loadApp.js';

let app;

beforeEach(() => {
  app = loadApp();
  document.body.innerHTML = `
    <div class="skills-list" id="professional-skills"></div>
    <div class="skills-list" id="language-skills"></div>
    <div id="experience-content"></div>
    <div id="education-content"></div>
  `;
});

describe('renderStars', () => {
  it('always renders five stars', () => {
    const html = app.renderStars(3);
    expect(html.match(/<span/g)).toHaveLength(5);
  });

  it('fills exactly the rated number of stars', () => {
    const html = app.renderStars(3);
    expect(html.match(/star filled/g)).toHaveLength(3);
    expect(html.match(/class="star"/g)).toHaveLength(2);
  });

  it('renders no filled stars for a zero rating', () => {
    expect(app.renderStars(0)).not.toContain('filled');
  });

  it('fills all stars for the maximum rating', () => {
    expect(app.renderStars(app.MAX_PROFICIENCY).match(/star filled/g)).toHaveLength(5);
  });
});

describe('proficiencyPercent', () => {
  it.each([
    [0, 0],
    [1, 20],
    [4, 80],
    [5, 100]
  ])('maps proficiency %i to %i%%', (proficiency, expected) => {
    expect(app.proficiencyPercent(proficiency)).toBe(expected);
  });

  it('clamps values outside the rating scale', () => {
    expect(app.proficiencyPercent(9)).toBe(100);
    expect(app.proficiencyPercent(-2)).toBe(0);
  });

  it('treats a missing proficiency as zero', () => {
    expect(app.proficiencyPercent(undefined)).toBe(0);
  });
});

describe('skillItemHTML', () => {
  it('renders the name, stars and progress width', () => {
    const html = app.skillItemHTML({ name: 'Sales', proficiency: 4 });
    expect(html).toContain('<span class="skill-name">Sales</span>');
    expect(html).toContain('width: 80%');
    expect(html.match(/star filled/g)).toHaveLength(4);
  });
});

describe('experienceCardHTML', () => {
  const exp = {
    position: 'Consultant',
    company: 'KQ Consultant',
    location: 'Gujranwala',
    period: 'February 2023 – June 2023',
    responsibilities: ['Advised clients', 'Ran workshops']
  };

  it('renders header fields', () => {
    const html = app.experienceCardHTML(exp);
    expect(html).toContain('Consultant');
    expect(html).toContain('KQ Consultant');
    expect(html).toContain('Gujranwala');
    expect(html).toContain('February 2023 – June 2023');
  });

  it('renders one list item per responsibility', () => {
    const html = app.experienceCardHTML(exp);
    expect(html.match(/<li>/g)).toHaveLength(2);
    expect(html).toContain('<li>Ran workshops</li>');
  });

  it('renders an empty list when there are no responsibilities', () => {
    const html = app.experienceCardHTML({ ...exp, responsibilities: [] });
    expect(html).not.toContain('<li>');
  });
});

describe('educationCardHTML', () => {
  it('renders degree, institution and period', () => {
    const html = app.educationCardHTML({
      degree: 'BBA',
      institution: 'Superior University',
      period: 'March 2019 – October 2022'
    });
    expect(html).toContain('BBA');
    expect(html).toContain('Superior University');
    expect(html).toContain('March 2019 – October 2022');
  });
});

describe('populateSkills', () => {
  it('renders one card per skill and per language from the default data', () => {
    app.populateSkills();
    expect(document.querySelectorAll('#professional-skills .skill-item'))
      .toHaveLength(app.resumeData.skills.length);
    expect(document.querySelectorAll('#language-skills .skill-item'))
      .toHaveLength(app.resumeData.languages.length);
  });

  it('renders supplied data instead of the default data', () => {
    app.populateSkills({
      skills: [{ name: 'Testing', proficiency: 5 }],
      languages: [{ name: 'Urdu', proficiency: 5 }]
    });
    expect(document.querySelector('#professional-skills .skill-name').textContent).toBe('Testing');
    expect(document.querySelector('#language-skills .skill-name').textContent).toBe('Urdu');
  });

  it('does not duplicate cards when called twice', () => {
    app.populateSkills();
    app.populateSkills();
    expect(document.querySelectorAll('#professional-skills .skill-item'))
      .toHaveLength(app.resumeData.skills.length);
  });

  it('does not throw when the containers are missing', () => {
    document.body.innerHTML = '';
    expect(() => app.populateSkills()).not.toThrow();
  });
});

describe('populateExperience', () => {
  it('renders one card per experience entry', () => {
    app.populateExperience();
    expect(document.querySelectorAll('#experience-content .experience-card'))
      .toHaveLength(app.resumeData.experience.length);
  });

  it('renders every responsibility of every entry', () => {
    app.populateExperience();
    const expected = app.resumeData.experience
      .reduce((total, exp) => total + exp.responsibilities.length, 0);
    expect(document.querySelectorAll('#experience-content li')).toHaveLength(expected);
  });
});

describe('populateEducation', () => {
  it('renders one card per education entry', () => {
    app.populateEducation();
    expect(document.querySelectorAll('#education-content .education-card'))
      .toHaveLength(app.resumeData.education.length);
  });

  it('does not throw when the container is missing', () => {
    document.body.innerHTML = '';
    expect(() => app.populateEducation()).not.toThrow();
  });
});

describe('resumeData', () => {
  it('keeps every rating within the star scale', () => {
    [...app.resumeData.skills, ...app.resumeData.languages].forEach(item => {
      expect(item.proficiency).toBeGreaterThanOrEqual(1);
      expect(item.proficiency).toBeLessThanOrEqual(app.MAX_PROFICIENCY);
    });
  });

  it('gives every experience entry the fields the card template needs', () => {
    app.resumeData.experience.forEach(exp => {
      expect(exp.position).toBeTruthy();
      expect(exp.company).toBeTruthy();
      expect(exp.location).toBeTruthy();
      expect(exp.period).toBeTruthy();
      expect(Array.isArray(exp.responsibilities)).toBe(true);
    });
  });
});
