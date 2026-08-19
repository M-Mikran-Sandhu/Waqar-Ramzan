import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadApp } from './helpers/loadApp.js';

let app;

beforeEach(() => {
  app = loadApp();
});

describe('computePdfImageLayout', () => {
  const A4 = { width: 210, height: 297 };

  it('fits a landscape capture to the page width', () => {
    const layout = app.computePdfImageLayout(2000, 1000, A4.width, A4.height);
    expect(layout.imgWidth).toBe(A4.width - app.PDF_MARGIN_MM);
    expect(layout.imgHeight).toBeCloseTo((A4.width - app.PDF_MARGIN_MM) / 2);
  });

  it('fits a tall capture to the page height', () => {
    const layout = app.computePdfImageLayout(1000, 4000, A4.width, A4.height);
    expect(layout.imgHeight).toBe(A4.height - app.PDF_MARGIN_MM);
    expect(layout.imgWidth).toBeCloseTo((A4.height - app.PDF_MARGIN_MM) / 4);
  });

  it('preserves the aspect ratio of the capture', () => {
    const layout = app.computePdfImageLayout(1600, 900, A4.width, A4.height);
    expect(layout.imgWidth / layout.imgHeight).toBeCloseTo(1600 / 900);
  });

  it('centres the image on the page', () => {
    const layout = app.computePdfImageLayout(1600, 900, A4.width, A4.height);
    expect(layout.x).toBeCloseTo((A4.width - layout.imgWidth) / 2);
    expect(layout.y).toBeCloseTo((A4.height - layout.imgHeight) / 2);
    expect(layout.x).toBeGreaterThanOrEqual(0);
    expect(layout.y).toBeGreaterThanOrEqual(0);
  });

  it('keeps the image inside the page for both orientations', () => {
    [[3000, 1000], [1000, 3000], [1000, 1000]].forEach(([w, h]) => {
      const layout = app.computePdfImageLayout(w, h, A4.width, A4.height);
      expect(layout.imgWidth).toBeLessThanOrEqual(A4.width);
      expect(layout.imgHeight).toBeLessThanOrEqual(A4.height);
    });
  });

  it('honours an explicit margin', () => {
    const layout = app.computePdfImageLayout(2000, 1000, A4.width, A4.height, 0);
    expect(layout.imgWidth).toBe(A4.width);
  });
});

describe('setDownloadButtonsState', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button class="download-btn"></button>
      <button class="download-btn success"></button>
    `;
  });

  it('applies the state to every download button', () => {
    app.setDownloadButtonsState(app.BUTTON_STATES.loading);
    document.querySelectorAll('.download-btn').forEach(btn => {
      expect(btn.disabled).toBe(true);
      expect(btn.innerHTML).toContain('Generating PDF...');
    });
  });

  it('adds and removes the state classes', () => {
    app.setDownloadButtonsState(app.BUTTON_STATES.error);
    expect(document.querySelector('.download-btn').classList.contains('error')).toBe(true);

    app.setDownloadButtonsState(app.BUTTON_STATES.idleAfterSuccess);
    expect(document.querySelectorAll('.download-btn.success')).toHaveLength(0);
    expect(document.querySelector('.download-btn').disabled).toBe(false);
  });
});

describe('generatePDF', () => {
  const canvas = { width: 1200, height: 3000 };
  let pdf;

  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = `
      <button class="download-btn"></button>
      <div id="resume-content"></div>
    `;
    pdf = {
      internal: { pageSize: { getWidth: () => 210, getHeight: () => 297 } },
      addImage: vi.fn(),
      save: vi.fn()
    };
    window.jspdf = { jsPDF: vi.fn(() => pdf) };
    window.scrollTo = vi.fn();
    globalThis.html2canvas = vi.fn(async () => canvas);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    delete globalThis.html2canvas;
    delete window.jspdf;
  });

  it('captures the resume, saves an A4 PDF and restores the buttons', async () => {
    const done = app.generatePDF();
    await vi.advanceTimersByTimeAsync(600);
    await done;

    expect(globalThis.html2canvas).toHaveBeenCalledWith(
      document.getElementById('resume-content'),
      expect.objectContaining({ scale: 2, useCORS: true })
    );
    expect(window.jspdf.jsPDF).toHaveBeenCalledWith('p', 'mm', 'a4');

    const layout = app.computePdfImageLayout(canvas.width, canvas.height, 210, 297);
    expect(pdf.addImage).toHaveBeenCalledWith(
      canvas, 'PNG', layout.x, layout.y, layout.imgWidth, layout.imgHeight
    );
    expect(pdf.save).toHaveBeenCalledWith('Waqar_Ramzan_Resume.pdf');

    const button = document.querySelector('.download-btn');
    expect(button.innerHTML).toContain('Download Complete!');

    await vi.advanceTimersByTimeAsync(2000);
    expect(button.innerHTML).toContain('Download Resume');
    expect(button.disabled).toBe(false);
    expect(button.classList.contains('success')).toBe(false);
  });

  it('shows a recoverable error state when the capture fails', async () => {
    globalThis.html2canvas = vi.fn(async () => {
      throw new Error('capture failed');
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const done = app.generatePDF();
    await vi.advanceTimersByTimeAsync(600);
    await done;

    const button = document.querySelector('.download-btn');
    expect(button.innerHTML).toContain('Error! Try Again');
    expect(button.disabled).toBe(false);
    expect(pdf.save).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(3000);
    expect(button.innerHTML).toContain('Download Resume');
    expect(button.classList.contains('error')).toBe(false);
  });
});
