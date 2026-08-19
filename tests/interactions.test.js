import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadApp } from './helpers/loadApp.js';

let app;

beforeEach(() => {
  app = loadApp();
});

describe('setupMobileNav', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button id="mobile-nav-toggle">☰</button>
      <nav id="main-nav">
        <ul>
          <li class="nav-item"><a href="#about">About</a></li>
          <li class="nav-item"><a href="#skills">Skills</a></li>
        </ul>
      </nav>
    `;
    app.setupMobileNav();
  });

  it('toggles the menu open and closed', () => {
    const toggle = document.getElementById('mobile-nav-toggle');
    const nav = document.getElementById('main-nav');

    toggle.click();
    expect(nav.classList.contains('mobile-nav-open')).toBe(true);
    expect(toggle.textContent).toBe('✕');

    toggle.click();
    expect(nav.classList.contains('mobile-nav-open')).toBe(false);
    expect(toggle.textContent).toBe('☰');
  });

  it('closes the menu when a nav link is clicked', () => {
    const toggle = document.getElementById('mobile-nav-toggle');
    const nav = document.getElementById('main-nav');

    toggle.click();
    document.querySelector('.nav-item a').click();

    expect(nav.classList.contains('mobile-nav-open')).toBe(false);
    expect(toggle.textContent).toBe('☰');
  });

  it('does nothing when the nav markup is absent', () => {
    document.body.innerHTML = '';
    expect(() => app.setupMobileNav()).not.toThrow();
  });
});

describe('setupSmoothScrolling', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <a id="to-about" href="#about">About</a>
      <a id="to-missing" href="#nowhere">Missing</a>
      <section id="about"></section>
    `;
    Object.defineProperty(document.getElementById('about'), 'offsetTop', {
      value: 500,
      configurable: true
    });
    window.scrollTo = vi.fn();
    app.setupSmoothScrolling();
  });

  it('scrolls to the target offset by the header height', () => {
    document.getElementById('to-about').click();
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 500 - app.SCROLL_OFFSET_PX,
      behavior: 'smooth'
    });
  });

  it('prevents the default jump even when the target is missing', () => {
    const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
    document.getElementById('to-missing').dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});

describe('setCurrentYear', () => {
  it('writes the given year into the footer', () => {
    document.body.innerHTML = '<span id="current-year"></span>';
    app.setCurrentYear(new Date('2031-06-01T00:00:00Z'));
    expect(document.getElementById('current-year').textContent).toBe('2031');
  });

  it('defaults to the current year', () => {
    document.body.innerHTML = '<span id="current-year"></span>';
    expect(app.setCurrentYear()).toBe(new Date().getFullYear());
  });

  it('returns null when the footer element is missing', () => {
    document.body.innerHTML = '';
    expect(app.setCurrentYear()).toBeNull();
  });
});

describe('initPortfolio', () => {
  it('wires up the nav and renders every data-driven section', () => {
    document.body.innerHTML = `
      <button id="mobile-nav-toggle">☰</button>
      <nav id="main-nav"><ul><li class="nav-item"><a href="#about">About</a></li></ul></nav>
      <div id="professional-skills"></div>
      <div id="language-skills"></div>
      <div id="experience-content"></div>
      <div id="education-content"></div>
      <span id="current-year"></span>
    `;
    window.scrollTo = vi.fn();

    app.initPortfolio();

    expect(document.querySelectorAll('#professional-skills .skill-item').length)
      .toBe(app.resumeData.skills.length);
    expect(document.querySelectorAll('#experience-content .experience-card').length)
      .toBe(app.resumeData.experience.length);
    expect(document.querySelectorAll('#education-content .education-card').length)
      .toBe(app.resumeData.education.length);
    expect(document.getElementById('current-year').textContent)
      .toBe(String(new Date().getFullYear()));

    document.getElementById('mobile-nav-toggle').click();
    expect(document.getElementById('main-nav').classList.contains('mobile-nav-open')).toBe(true);
  });
});
