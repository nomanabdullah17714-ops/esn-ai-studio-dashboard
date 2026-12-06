/**
 * @jest-environment jsdom
 */
const { initDashboard } = require('../dashboard');

function makeCtx() {
  return {
    clearRect: jest.fn(),
    beginPath: jest.fn(),
    arc: jest.fn(),
    fill: jest.fn(),
    fillStyle: '',
  };
}

let ctx;
let frames;

beforeEach(() => {
  document.body.innerHTML = '<canvas id="particles"></canvas><div id="activity"></div>';
  ctx = makeCtx();
  HTMLCanvasElement.prototype.getContext = jest.fn(() => ctx);
  frames = [];
  global.requestAnimationFrame = jest.fn(cb => {
    frames.push(cb);
    return frames.length;
  });
  window.innerWidth = 1024;
  window.innerHeight = 768;
});

afterEach(() => {
  document.body.innerHTML = '';
  delete global.requestAnimationFrame;
});

describe('initDashboard', () => {
  test('does nothing when the canvas is missing', () => {
    document.body.innerHTML = '<div id="activity"></div>';
    expect(() => initDashboard()).not.toThrow();
    expect(document.querySelectorAll('.activity-item')).toHaveLength(0);
  });

  test('sizes the canvas to the window', () => {
    initDashboard();
    const canvas = document.getElementById('particles');
    expect(canvas.width).toBe(1024);
    expect(canvas.height).toBe(768);
  });

  test('draws 100 particles on the first frame', () => {
    initDashboard();
    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 1024, 768);
    expect(ctx.arc).toHaveBeenCalledTimes(100);
    expect(ctx.fill).toHaveBeenCalledTimes(100);
  });

  test('schedules the next frame and keeps drawing', () => {
    initDashboard();
    expect(global.requestAnimationFrame).toHaveBeenCalledTimes(1);
    frames[0]();
    expect(ctx.clearRect).toHaveBeenCalledTimes(2);
    expect(ctx.arc).toHaveBeenCalledTimes(200);
    expect(global.requestAnimationFrame).toHaveBeenCalledTimes(2);
  });

  test('renders the five activity items', () => {
    initDashboard();
    expect(document.querySelectorAll('#activity .activity-item')).toHaveLength(5);
  });

  test('skips the activity feed when its container is missing', () => {
    document.body.innerHTML = '<canvas id="particles"></canvas>';
    expect(() => initDashboard()).not.toThrow();
  });

  test('resizes the canvas when the window resizes', () => {
    initDashboard();
    window.innerWidth = 375;
    window.innerHeight = 812;
    window.dispatchEvent(new Event('resize'));
    const canvas = document.getElementById('particles');
    expect(canvas.width).toBe(375);
    expect(canvas.height).toBe(812);
  });
});
