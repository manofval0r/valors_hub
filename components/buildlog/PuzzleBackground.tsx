'use client';

import { useEffect, useRef } from 'react';
import { BOARD_SIZE, viewFor } from '@/lib/buildlog/days';
import { graph, levelOf, stateOf, type State } from '@/lib/buildlog/graph';
import { layout, piecePath } from '@/lib/buildlog/jigsaw';
import type { BuildLog, Day } from '@/lib/buildlog/types';
import { dayText, longDate } from '@/lib/buildlog/words';
import { spring, step, type Spring } from '@/lib/spring';
import css from './buildlog.module.css';
import { useBuildLog } from './useBuildLog';

// The build log's contribution graph, large, behind the page: a column per week, Monday at the top,
// this week widest on the right, earlier weeks fading out to the left. Days that have happened are
// solid and sit in the board. Days to come are loose outlines. Everything hangs on springs: scrolling
// drags the pieces behind the page, a mouse or finger lights and lifts the ones near it, a press
// sends a ripple through, and pointing at a bare piece names its day.

interface Body {
  day: Day;
  w: number;
  h: number;
  /** Its picture's corner on the sheet, and what that picture shows. */
  sx: number;
  sy: number;
  painted: string;
  path: Path2D;
  /** 1 this week, less for each week before it. */
  fade: number;
  cx: number;
  cy: number;
  /** Direction from the middle of the board, -1 to 1. */
  ox: number;
  oy: number;
  /** Heavy pieces follow the scroll slowly. */
  mass: number;
  tilt: number;
  state: State;
  /** How much work the day holds, 0 to 1. */
  solid: number;
  x: Spring;
  y: Spring;
  turn: Spring;
  lift: Spring;
  /** Lags behind the scroll. */
  slip: Spring;
  fill: Spring;
}

interface Colours {
  piece: string;
  light: string;
  shade: string;
  ground: string;
  face: string;
}

const REACH = 340; // how far a pointer is felt, in pixels
const REST_MS = 7000; // with nothing happening for this long, the loose pieces stop drifting
const CALM = '(prefers-reduced-motion: reduce)';

const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

class Puzzle {
  private ctx: CanvasRenderingContext2D;
  /** Every piece painted once, then stamped each frame. Filling the paths each time is far too slow. */
  private sheet = document.createElement('canvas').getContext('2d');
  private margin = 0;
  private ratio = 1;
  private bodies: Body[] = [];
  private whole = false;
  private width = 0;
  private height = 0;
  private frame = 0;
  private last = 0;
  private stirred = 0;
  private scroll = scrollY;
  private colours: Colours = { piece: '0 0 0', light: '0 0 0', shade: '0 0 0', ground: '#000', face: 'sans-serif' };
  private pointer = { x: spring(-900), y: spring(-900), glow: spring(0) };
  private touch = false;
  private spread = spring(1);
  private zoom = spring(1);
  private held: { body: Body; x: number; y: number } | null = null;
  private live = false;
  /** The piece a mouse is resting on, where nothing on the page is in the way. */
  private named: Body | null = null;
  private log: BuildLog | null = null;
  private calm = matchMedia(CALM);
  private cleanups: (() => void)[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d');
    this.readColours();
    this.listen();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.cleanups.forEach((f) => f());
  }

  setLog(log: BuildLog) {
    const before = this.log;
    this.log = log;
    this.live = log.live !== null;
    if (!before || before.today !== log.today) {
      this.build();
      if (viewFor(log.today) === 'board' && !this.calm.matches) {
        // The last two weeks: the camera pulls back from this week to the whole board.
        this.zoom.x = 3.2;
        this.zoom.to = 1;
      }
    } else {
      const fresh = new Map(log.days.map((d) => [d.date, d]));
      this.bodies.forEach((body) => {
        const day = fresh.get(body.day.date);
        if (!day) return;
        const was = { state: body.state, solid: body.solid };
        Object.assign(body, this.read(day), { day });
        body.fill.to = body.solid;
        if (body.state !== 'today' || body.solid === was.solid) return;
        // New work today: the piece jumps and presses back in. The first of the day drops from above.
        body.lift.v += was.solid ? 7 : 16;
        if (!was.solid) { body.y.x -= 60; body.turn.x -= 5; }
      });
    }
    this.stir();
  }

  private read(day: Day): { state: State; solid: number } {
    return { state: stateOf(day, this.log.today), solid: levelOf(day) / 4 };
  }

  private build() {
    if (!this.log || !this.width) return;
    const { width, height, log } = this;
    this.whole = viewFor(log.today) === 'board';
    this.named = null;
    const pieces = this.whole ? this.wholeBoard() : this.weeks();
    this.bodies = pieces.map(({ day, path, cx, cy, fade, w, h }, i): Body => {
      const { state, solid } = this.read(day);
      return {
        day, path, cx, cy, fade, w, h, state, solid,
        sx: 0, sy: 0, painted: '',
        ox: (cx / width) * 2 - 1,
        oy: (cy / height) * 2 - 1,
        mass: 0.45 + noise(i + 3) * 0.55,
        tilt: (noise(i * 3 + 7) - 0.5) * 2,
        x: spring(), y: spring(), turn: spring(), lift: spring(), slip: spring(), fill: spring(solid),
      };
    });
    this.pack();
  }

  /** Gives each piece a place on the sheet, in rows. */
  private pack() {
    const { bodies, ratio } = this;
    if (!bodies.length) return;
    // Knobs reach 0.3 of the shorter side past the body, and the shadow a little further.
    this.margin = Math.ceil(Math.min(...bodies.map((b) => Math.min(b.w, b.h))) * 0.36 + 6);
    const across = 4096;
    let [x, y, tall] = [0, 0, 0];
    for (const b of bodies) {
      const w = Math.ceil((b.w + this.margin * 2) * ratio);
      const h = Math.ceil((b.h + this.margin * 2) * ratio);
      if (x + w > across) { x = 0; y += tall; tall = 0; }
      b.sx = x;
      b.sy = y;
      b.painted = '';
      x += w;
      tall = Math.max(tall, h);
    }
    this.sheet.canvas.width = across;
    this.sheet.canvas.height = y + tall;
  }

  /** Paints a piece onto the sheet when it looks different from last time. */
  private paint(b: Body) {
    const { sheet, colours, whole, ratio, margin } = this;
    const fill = Math.round(b.fill.x * 40) / 40;
    const looks = `${b.state} ${fill} ${colours.piece}`;
    if (b.painted === looks) return;
    b.painted = looks;
    sheet.setTransform(ratio, 0, 0, ratio, b.sx, b.sy);
    sheet.clearRect(0, 0, b.w + margin * 2, b.h + margin * 2);
    sheet.translate(margin + b.w / 2 - b.cx, margin + b.h / 2 - b.cy);
    sheet.setLineDash([]);
    if (b.state === 'ahead') {
      sheet.setLineDash(whole ? [2, 3] : [7, 9]);
      sheet.lineWidth = whole ? 0.75 : 1.25;
      sheet.strokeStyle = `rgb(${colours.light} / .2)`;
      sheet.stroke(b.path);
      return;
    }
    // A quiet day stays faint. A full one is a clear step up from the ground, never enough to dull text.
    const drop = whole ? 1.5 : 4;
    sheet.translate(0, drop);
    sheet.fillStyle = `rgb(${colours.shade} / .2)`;
    sheet.fill(b.path);
    sheet.translate(0, -drop);
    sheet.fillStyle = `rgb(${colours.piece} / ${0.24 + 0.76 * fill})`;
    sheet.fill(b.path);
    sheet.lineWidth = 1;
    sheet.strokeStyle = `rgb(${colours.light} / ${0.17 + 0.18 * fill})`;
    sheet.stroke(b.path);
  }

  /** The graph, sized so seven days fill the screen under the header. */
  private weeks() {
    const { width, height, log } = this;
    const top = this.top();
    const rowHeight = (height - top) / 7;
    const column = Math.min(rowHeight, width / 4.5);
    const current = Math.max(column * 1.35, width * 0.24);
    const past = Math.ceil((width - current) / column);
    const left = width - current - past * column; // the oldest column runs off the edge
    return graph(log.days, log.today, { rowHeight, column, current, past }).map((c) => {
      const path = new Path2D();
      path.addPath(new Path2D(c.d), new DOMMatrix([1, 0, 0, 1, left, top]));
      return { day: c.day, path, w: c.w, h: c.h, cx: left + c.x + c.w / 2, cy: top + c.y + c.h / 2, fade: c.fade };
    });
  }

  private wholeBoard() {
    const { width, height, log } = this;
    const board = layout(width, height, BOARD_SIZE);
    return log.days.map((day, i) => ({
      day,
      path: new Path2D(piecePath(board, i)),
      w: board.w,
      h: board.h,
      cx: ((i % board.cols) + 0.5) * board.w,
      cy: (Math.floor(i / board.cols) + 0.5) * board.h,
      fade: 1,
    }));
  }

  private top() {
    return document.querySelector('header')?.getBoundingClientRect().height ?? 0;
  }

  private readColours() {
    const style = getComputedStyle(document.documentElement);
    const get = (name: string) => style.getPropertyValue(name).trim();
    this.colours = { piece: get('--pz-piece'), light: get('--pz-light'), shade: get('--pz-shade'), ground: get('--ground'), face: getComputedStyle(document.body).fontFamily };
  }

  private listen() {
    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, options: AddEventListenerOptions = { passive: true }) => {
      addEventListener(type, fn, options);
      this.cleanups.push(() => removeEventListener(type, fn, options));
    };
    on('pointermove', (e) => {
      if (this.calm.matches) return;
      this.point(e.clientX, e.clientY, e.pointerType !== 'mouse');
      this.named = e.pointerType === 'mouse' && !this.held && this.bare(e.target) ? this.under(e.clientX, e.clientY) : null;
    });
    on('pointerdown', (e) => {
      if (this.calm.matches) return;
      this.point(e.clientX, e.clientY, e.pointerType !== 'mouse');
      this.named = null;
      if (!this.bare(e.target)) return;
      const body = e.pointerType === 'mouse' && e.button === 0 ? this.under(e.clientX, e.clientY) : null;
      if (body) {
        // The page has nothing here to select, so this press belongs to the piece.
        e.preventDefault();
        this.held = { body, x: e.clientX - body.x.x, y: e.clientY - body.y.x };
        document.documentElement.dataset.gripping = '';
      } else this.ripple(e.clientX, e.clientY);
    }, { passive: false });
    const release = () => {
      if (this.held) {
        const { body } = this.held;
        this.ripple(body.cx + body.x.x, body.cy + body.y.x, body);
        this.held = null;
        delete document.documentElement.dataset.gripping;
      }
      if (this.touch) this.pointer.glow.to = 0;
      this.stir();
    };
    on('pointerup', release);
    on('pointercancel', release);
    const leave = () => { this.named = null; this.pointer.glow.to = 0; this.stir(); };
    document.documentElement.addEventListener('pointerleave', leave);
    this.cleanups.push(() => document.documentElement.removeEventListener('pointerleave', leave));

    on('scroll', () => {
      const by = scrollY - this.scroll;
      this.scroll = scrollY;
      if (this.calm.matches) return;
      const push = Math.max(-120, Math.min(120, by));
      for (const b of this.bodies) b.slip.v -= push * (1.15 - b.mass) * (this.whole ? 1.4 : 5);
      this.settle();
      this.stir();
    });

    const visible = () => { if (document.hidden) { cancelAnimationFrame(this.frame); this.frame = 0; } else this.stir(); };
    document.addEventListener('visibilitychange', visible);
    this.cleanups.push(() => document.removeEventListener('visibilitychange', visible));

    const world = new MutationObserver(() => { this.readColours(); this.stir(); });
    world.observe(document.documentElement, { attributes: true, attributeFilter: ['data-world'] });

    let timer: ReturnType<typeof setTimeout> | undefined;
    const size = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!width || !height || (width === this.width && height === this.height)) return;
        this.width = width;
        this.height = height;
        const ratio = this.ratio = Math.min(devicePixelRatio, 1.5);
        this.canvas.width = Math.round(width * ratio);
        this.canvas.height = Math.round(height * ratio);
        this.build();
        this.draw(performance.now()); // drawn at once, so the board shows even where frames don't run
        this.stir();
      }, this.width ? 120 : 0);
    });
    size.observe(this.canvas);
    this.cleanups.push(() => { world.disconnect(); size.disconnect(); clearTimeout(timer); });
  }

  private point(x: number, y: number, touch: boolean) {
    this.touch = touch;
    const { pointer } = this;
    if (pointer.glow.x < 0.02) { pointer.x.x = x; pointer.y.x = y; }
    pointer.x.to = x;
    pointer.y.to = y;
    pointer.glow.to = 1;
    if (this.held) {
      this.held.body.x.to = x - this.held.x;
      this.held.body.y.to = y - this.held.y;
    }
    this.stir();
  }

  /** True where the page has nothing of its own to point at. */
  private bare(target: EventTarget | null) {
    return target instanceof Element && target.matches('main, section, div, header, ul, ol, body') && !target.closest('a, button, .exhibit, .card, [data-solid], [role="slider"]');
  }

  private under(x: number, y: number) {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    return this.bodies.find((b) => b.state !== 'off' && Math.abs(x - b.cx - b.x.x) < b.w && Math.abs(y - b.cy - b.y.x - b.slip.x) < b.h && this.ctx.isPointInPath(b.path, x - b.x.x, y - b.y.x - b.slip.x)) ?? null;
  }

  private ripple(x: number, y: number, except?: Body) {
    for (const b of this.bodies) {
      if (b === except) continue;
      const [dx, dy] = [b.cx - x, b.cy - y];
      const far = Math.hypot(dx, dy) || 1;
      const push = Math.exp(-far / (this.whole ? 160 : 620)) * (this.whole ? 160 : 420);
      b.x.v += (dx / far) * push;
      b.y.v += (dy / far) * push;
      b.turn.v += b.tilt * push * 0.05;
      b.lift.v += push * 0.02;
    }
    this.stir();
  }

  /** How far apart the pieces sit: wide open away from the build log, closed at it. */
  private settle() {
    const log = document.getElementById('build-log')?.getBoundingClientRect();
    if (!log) { this.spread.to = 0.6; return; }
    const away = Math.max(log.top - innerHeight * 0.4, innerHeight * 0.4 - log.bottom, 0) / innerHeight;
    this.spread.to = Math.min(1, away * 1.4);
  }

  private stir() {
    this.stirred = performance.now();
    if (this.frame || document.hidden) return;
    this.last = this.stirred;
    this.frame = requestAnimationFrame(this.run);
  }

  private run = (time: number) => {
    const dt = Math.min(0.032, Math.max(0.001, (time - this.last) / 1000));
    this.last = time;
    const resting = this.move(time, dt);
    this.draw(time);
    const drifting = !this.calm.matches && time - this.stirred < REST_MS;
    this.frame = resting && !drifting ? 0 : requestAnimationFrame(this.run);
  };

  private move(time: number, dt: number) {
    const { pointer, spread, zoom, held, whole } = this;
    let resting = [
      step(pointer.x, dt, 120, 20), step(pointer.y, dt, 120, 20), step(pointer.glow, dt, 60, 14),
      step(spread, dt, 26, 9), step(zoom, dt, 9, 5.4),
    ].every(Boolean);
    const reach = whole ? 170 : REACH;
    // Drift fades in and out, so stopping never shows.
    const idle = (time - this.stirred) / REST_MS;
    const drift = Math.max(0, Math.min(1, (1 - idle) * 3));
    for (const b of this.bodies) {
      const [dx, dy] = [b.cx - pointer.x.x, b.cy - pointer.y.x];
      const far = Math.hypot(dx, dy) || 1;
      const near = Math.max(0, 1 - far / reach) * pointer.glow.x;
      const loose = b.state === 'ahead' && !whole ? 1 : 0;
      const grip = held?.body === b;
      if (!grip) {
        const open = whole ? 0 : spread.x;
        const apart = open * (loose ? 22 : 9);
        const sway = loose * drift;
        b.x.to = b.ox * apart + (dx / far) * near * (whole ? 5 : 15) + Math.sin(time / 2300 + b.cx) * 7 * sway;
        b.y.to = b.oy * apart + (dy / far) * near * (whole ? 5 : 15) + Math.cos(time / 1900 + b.cy) * 9 * sway;
        b.turn.to = b.tilt * open * (loose ? 3.5 : .8) + (dx / far) * near * (whole ? 3 : 2.2) + Math.sin(time / 3100 + b.cx) * 0.7 * sway;
      } else b.turn.to = Math.max(-9, Math.min(9, (b.x.to - b.x.x) * 0.06));
      b.lift.to = grip ? 1.6 : near;
      if (this.calm.matches) for (const s of [b.x, b.y, b.turn]) { s.x = s.to; s.v = 0; }
      const k = 70 / b.mass;
      const settled = [
        step(b.x, dt, grip ? 420 : k, grip ? 34 : 8.5), step(b.y, dt, grip ? 420 : k, grip ? 34 : 8.5),
        step(b.turn, dt, k, 7.5), step(b.lift, dt, 120, 13), step(b.slip, dt, 58 / b.mass, 9.5), step(b.fill, dt, 14, 7.5),
      ];
      b.slip.x = Math.max(-90, Math.min(90, b.slip.x));
      resting &&= settled.every(Boolean);
    }
    return resting;
  }

  private draw(time: number) {
    const { ctx, colours, pointer, width, height, whole, ratio, margin } = this;
    if (!width || !this.bodies.length) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const zoom = this.zoom.x;
    const order = whole ? this.bodies : [...this.bodies].sort((a, b) => a.lift.x - b.lift.x);
    const base = () => ctx.setTransform(ratio * zoom, 0, 0, ratio * zoom, (ratio * width * (1 - zoom)) / 2, (ratio * height * (1 - zoom)) / 2);
    /** Moves the pen to a piece, so its own path lands where the piece is now. */
    const stand = (b: Body) => {
      base();
      ctx.translate(b.cx + b.x.x, b.cy + b.y.x + b.slip.x);
      ctx.rotate((b.turn.x * Math.PI) / 180);
      const scale = 1 + b.lift.x * (whole ? 0.12 : 0.035);
      ctx.scale(scale, scale);
    };

    for (const b of order) {
      if (b.state === 'off') continue;
      this.paint(b);
      const [w, h] = [b.w + margin * 2, b.h + margin * 2];
      stand(b);
      ctx.globalAlpha = b.fade;
      ctx.drawImage(this.sheet.canvas, b.sx, b.sy, w * ratio, h * ratio, -w / 2, -h / 2, w, h);
      // The few pieces closest to the pointer, and today while there is work going on, get a bright edge.
      const pulse = this.live && !this.calm.matches && b.state === 'today' ? 0.35 + 0.25 * Math.sin(time / 700) : 0;
      const edge = Math.max(pulse, (Math.min(1, b.lift.x) - 0.45) * 1.1);
      if (edge > 0.02) {
        ctx.translate(-b.cx, -b.cy);
        ctx.lineWidth = whole ? 1 : 1.75;
        ctx.strokeStyle = `rgb(${colours.light} / ${edge})`;
        ctx.stroke(b.path);
      }
    }
    ctx.globalAlpha = 1;
    if (pointer.glow.x > 0.01) {
      // One lamp over everything already drawn. Bare ground stays dark.
      base();
      const reach = whole ? 260 : 420;
      const g = ctx.createRadialGradient(pointer.x.x, pointer.y.x, 0, pointer.x.x, pointer.y.x, reach);
      g.addColorStop(0, `rgb(${colours.light} / ${0.16 * pointer.glow.x})`);
      g.addColorStop(1, `rgb(${colours.light} / 0)`);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = g;
      ctx.fillRect(pointer.x.x - reach, pointer.y.x - reach, reach * 2, reach * 2);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (!whole) {
      base();
      this.label();
    }
  }

  /** Weekday names down the margin, where there is one, and the day under a resting mouse. */
  private label() {
    const { ctx, colours, named, width } = this;
    const { face, ground } = colours;
    ctx.textBaseline = 'middle';
    if (width >= 1100) {
      ctx.font = `600 11px ${face}`;
      ctx.textAlign = 'left';
      ctx.fillStyle = `rgb(${colours.light} / .62)`;
      const top = this.top();
      const row = (this.height - top) / 7;
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d, i) => ctx.fillText(d, 12, top + (i + 0.5) * row));
    }
    if (!named || named.state === 'off') return;
    const known = this.log.source.github || this.log.source.live || this.log.activeDays > 0;
    const lines = [longDate(named.day.date), named.state === 'ahead' ? 'Still to come' : known ? dayText(named.day) : 'Not connected yet'];
    ctx.font = `600 14px ${face}`;
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28;
    const x = Math.max(8, Math.min(width - w - 8, this.pointer.x.x + 16));
    const y = Math.min(this.height - 66, this.pointer.y.x + 18);
    ctx.beginPath();
    ctx.roundRect(x, y, w, 54, 8);
    ctx.fillStyle = `rgb(${colours.light} / ${this.pointer.glow.x})`;
    ctx.fill();
    ctx.fillStyle = ground;
    ctx.fillText(lines[0], x + 14, y + 18);
    ctx.fillText(lines[1], x + 14, y + 37);
  }
}

export default function PuzzleBackground() {
  const { log } = useBuildLog();
  const canvas = useRef<HTMLCanvasElement>(null);
  const puzzle = useRef<Puzzle | null>(null);

  useEffect(() => {
    const made = new Puzzle(canvas.current);
    puzzle.current = made;
    return () => { puzzle.current = null; made.destroy(); };
  }, []);

  useEffect(() => {
    if (log) puzzle.current?.setLog(log);
  }, [log]);

  return <canvas ref={canvas} className={css.board} aria-hidden="true" />;
}
