'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { BOARD_SIZE, buildDays, lagosDate, viewFor } from '@/lib/buildlog/days';
import { graph, LEVELS, levelOf, weeksSince, type Cell } from '@/lib/buildlog/graph';
import { isOff } from '@/lib/buildlog/shades';
import type { BuildLog, Day } from '@/lib/buildlog/types';
import { dayText, longDate, monthName, shortDate, statusText } from '@/lib/buildlog/words';
import { piece } from '@/lib/pieces';
import css from './buildlog.module.css';
import { useBuildLog } from './useBuildLog';

const ROW = 44;
const MOST_WEEKS = 9; // earlier weeks beside this one, on a wide screen

/** The calendar with nothing recorded in it, for when no source can be reached. Dates are real, days are blank. */
function blank(): BuildLog {
  const today = lagosDate(Date.now());
  const days = buildDays(today, {}, {}, { yearly: [], dates: {} });
  return { today, days, total: 0, activeDays: 0, streak: 0, live: null, lastActive: null, updatedAt: '', source: { github: false, live: false } };
}

export default function BuildLogPanel() {
  const { log, now, failed } = useBuildLog();
  const shown = useMemo(() => log ?? (failed ? blank() : null), [log, failed]);
  const empty = shown !== null && !shown.source.github && !shown.source.live && shown.activeDays === 0;

  return (
    <div className={css.log}>
      <div className={css.head}>
        <h2 id="build-log-title">A piece for every day I build</h2>
        <p>My GitHub contributions and coding time, one jigsaw piece a day. The stronger the blue, the more I did. This week is the wide column, and the same graph runs behind the page.</p>
        <p className={css.status} role="status">
          {shown && (
            <>
              <span className={css.dot} data-live={shown.live ? true : undefined} aria-hidden="true" />
              {empty ? 'Nothing is connected yet, so every day is blank.' : statusText(shown, now)}
            </>
          )}
        </p>
        {shown && !empty && <Stats log={shown} />}
      </div>
      <Graph log={shown} empty={empty} />
    </div>
  );
}

function Stats({ log }: { log: BuildLog }) {
  const stat = (value: number) => value.toLocaleString('en-GB');
  return (
    <dl className={css.stats}>
      <div><dt>day streak</dt><dd>{stat(log.streak)}</dd></div>
      <div><dt>days worked since {shortDate(log.days[0].date)}</dt><dd>{stat(log.activeDays)}</dd></div>
    </dl>
  );
}

const KEYS: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };

/** How one day reads, everywhere it is named. */
const tell = (day: Day, log: BuildLog, empty: boolean) =>
  day.date > log.today ? 'Still to come' : empty ? `Day ${log.days.indexOf(day) + 1} of ${BOARD_SIZE}, no source connected` : dayText(day);

/** A contribution graph whose squares interlock. In the board's last two weeks it opens out to every week. */
function Graph({ log, empty }: { log: BuildLog | null; empty: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    const size = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    size.observe(box.current);
    return () => size.disconnect();
  }, []);

  const whole = log !== null && viewFor(log.today) === 'board';
  const cells = useMemo(() => {
    if (!log || !width) return [];
    if (whole) {
      const past = weeksSince(log.days[0].date, log.today);
      const side = width / (past + 1);
      return graph(log.days, log.today, { rowHeight: Math.max(side, 14), column: side, current: side, past, even: true });
    }
    const [column, least] = width < 500 ? [36, 140] : [ROW, 330];
    const past = Math.max(2, Math.min(MOST_WEEKS, Math.floor((width - least) / column)));
    return graph(log.days, log.today, { rowHeight: ROW, column, current: width - past * column, past });
  }, [log, width, whole]);

  const row = cells[0]?.h ?? ROW;
  const today = cells.find((c) => c.state === 'today');
  const active = cells.find((c) => c.day.date === picked);
  // A month is named over the first week that starts in it.
  const months = cells.filter((c, i) => c.row === 0 && c.day.date.slice(5, 7) !== cells.slice(0, i).findLast((b) => b.row === 0)?.day.date.slice(5, 7));

  const at = (e: PointerEvent) => (e.target as Element).getAttribute('data-date');
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return setPicked(null);
    if (!(e.key in KEYS)) return;
    e.preventDefault();
    const next = cells[cells.indexOf(active ?? today) + KEYS[e.key]];
    if (next) setPicked(next.day.date);
  };

  return (
    <div className={css.body}>
      <div className={css.graph} data-whole={whole || undefined} style={{ '--row': `${row}px` } as React.CSSProperties}>
        <div className={css.months} aria-hidden="true">
          {months.map((c, i) => (months[i + 1]?.x ?? Infinity) - c.x > 30 && <span key={c.day.date} style={{ left: c.x }}>{monthName(c.day.date)}</span>)}
          {!whole && log && today && <b style={{ left: today.x }}>This week</b>}
        </div>
        <div className={css.weekdays} aria-hidden="true">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => <span key={d} data-odd={i % 2 || undefined}>{d}</span>)}</div>
        <div
          ref={box}
          className={css.cells}
          style={{ height: row * 7 }}
          tabIndex={log ? 0 : undefined}
          role={log ? 'slider' : undefined}
          aria-label="Days. Use the arrow keys to read each one."
          aria-valuemin={0}
          aria-valuemax={Math.max(0, cells.length - 1)}
          aria-valuenow={Math.max(0, cells.indexOf(active ?? today))}
          aria-valuetext={log && today ? `${longDate((active ?? today).day.date)}: ${tell((active ?? today).day, log, empty)}` : undefined}
          onKeyDown={onKeyDown}
          onBlur={() => setPicked(null)}
          onPointerMove={(e) => { if (e.pointerType === 'mouse') setPicked(at(e)); }}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') setPicked(null); }}
          onClick={(e) => setPicked((e.target as Element).getAttribute('data-date'))}
        >
          <svg width={width} height={row * 7} aria-hidden="true">
            {cells.map((c) => (
              <path key={c.day.date} data-date={c.day.date} data-state={c.state} data-level={c.level} d={c.d} style={{ opacity: 0.35 + 0.65 * c.fade }} className={css.cell} />
            ))}
            {!whole && cells.filter((c) => c.back === 0).map((c) => <Words key={c.day.date} cell={c} empty={empty} />)}
            {active && <path className={css.picked} d={active.d} />}
          </svg>
          {active && (
            <p className={css.tip} data-below={active.row < 2 || undefined} style={{ left: Math.max(100, Math.min(width - 100, active.x + active.w / 2)), top: active.row < 2 ? active.y + active.h : active.y }} aria-hidden="true">
              <strong>{tell(active.day, log, empty)}</strong>
              <span>{longDate(active.day.date)}</span>
            </p>
          )}
        </div>
        <div className={css.foot}>
          <p>{log && today && <><strong>Today</strong> {tell(today.day, log, empty)}</>}</p>
          <div className={css.legend}>
            <span>Less</span>
            {LEVELS.map((l) => (
              <svg key={l} viewBox="0 -7 30 29" aria-hidden="true"><path className={css.cell} data-level={l} data-state="past" d={piece(0, 0, 22, 22, { top: 1, right: 1, bottom: -1, left: -1 })} /></svg>
            ))}
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** This week is wide enough to say what each day held. Quiet days say nothing. */
function Words({ cell: { x, y, w, h, day, state }, empty }: { cell: Cell; empty: boolean }) {
  const off = isOff(day);
  const says = !empty && state !== 'ahead' && (levelOf(day) > 0 || off) ? dayText(day) : '';
  return (
    <text className={css.words} data-level={off ? undefined : levelOf(day)} data-state={state} x={x + 24} y={y + h / 2} dominantBaseline="central">
      <tspan className={css.date}>{state === 'today' ? 'Today' : shortDate(day.date)}</tspan>
      {w >= 300 && <tspan x={x + 88}>{says}</tspan>}
    </text>
  );
}
