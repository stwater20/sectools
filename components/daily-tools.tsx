"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useLocale } from "@/components/locale";
import { CopyButton, ErrorNotice, TextArea } from "@/components/tool-ui";
import { countdownRemaining, formatElapsed, makeGroups, parseNames, randomBelow, shuffled } from "@/lib/daily-utils";

function useNow(active: boolean) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const update = () => setNow(Date.now());
    const initial = window.setTimeout(update, 0);
    const interval = active ? window.setInterval(update, 50) : undefined;
    document.addEventListener("visibilitychange", update);
    return () => { window.clearTimeout(initial); window.clearInterval(interval); document.removeEventListener("visibilitychange", update); };
  }, [active]);
  return now;
}

function usePresentation(ref: RefObject<HTMLDivElement | null>) {
  const [presenting, setPresenting] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const sync = () => { setPresenting(document.fullscreenElement === ref.current); setFallback(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setPresenting(false); setFallback(false); } };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("fullscreenchange", sync); document.removeEventListener("keydown", escape); };
  }, [ref]);
  useEffect(() => {
    if (!presenting) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [presenting]);
  useEffect(() => {
    const element = ref.current;
    if (!presenting || !fallback || !element?.showPopover) return;
    // The browser top layer stays above fixed third-party banners in embedded browsers.
    element.showPopover();
    return () => { if (element.matches(":popover-open")) element.hidePopover(); };
  }, [presenting, fallback, ref]);
  async function toggle() {
    if (presenting) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      setPresenting(false);
      setFallback(false);
    } else {
      setPresenting(true);
      try {
        if (!ref.current?.requestFullscreen) { setFallback(true); return; }
        await ref.current.requestFullscreen();
      } catch { setFallback(true); }
    }
  }
  return { presenting, fallback, toggle };
}

type Timer = { deadline: number | null; remaining: number; total: number; started: boolean; title: string };
const initialTimer: Timer = { deadline: null, remaining: 0, total: 0, started: false, title: "" };
const timerKey = "sectools.exam-timer.v1";

export function CountdownTool() {
  const zh = useLocale() === "zh";
  const [mode, setMode] = useState("duration");
  const [minutes, setMinutes] = useState("50");
  const [seconds, setSeconds] = useState("0");
  const [endTime, setEndTime] = useState("");
  const [title, setTitle] = useState("");
  const [timer, setTimer] = useState<Timer>(initialTimer);
  const [sound, setSound] = useState(false);
  const [error, setError] = useState("");
  const audio = useRef<AudioContext | null>(null);
  const sounded = useRef<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { presenting, fallback, toggle } = usePresentation(stage);
  const now = useNow(timer.deadline !== null);
  const configuredMs = (Number(minutes) * 60 + Number(seconds)) * 1000;
  const left = timer.started ? countdownRemaining(timer.deadline, timer.remaining, now) : (Number.isFinite(configuredMs) ? Math.min(86400000, Math.max(0, configuredMs)) : 0);
  const finished = timer.started && left === 0;
  const running = timer.deadline !== null && !finished;
  const warning = running && left <= Math.min(300000, timer.total * .1);

  useEffect(() => {
    const load = window.setTimeout(() => {
      try {
        const stored = JSON.parse(sessionStorage.getItem(timerKey) ?? "null") as Timer | null;
        if (stored && typeof stored.started === "boolean" && typeof stored.title === "string" && Number.isFinite(stored.total) && stored.total > 0 && stored.total <= 86400000 && Number.isFinite(stored.remaining) && stored.remaining >= 0 && stored.remaining <= stored.total && (stored.deadline === null || (Number.isFinite(stored.deadline) && stored.deadline <= Date.now() + 86400000))) {
          setTimer(stored); setTitle(stored.title); setMinutes(String(Math.floor(stored.total / 60000))); setSeconds(String(Math.floor(stored.total / 1000) % 60));
        }
      } catch { /* Storage is optional. */ }
    }, 0);
    return () => { window.clearTimeout(load); void audio.current?.close(); };
  }, []);

  useEffect(() => {
    if (!finished || !sound || !timer.deadline || sounded.current === timer.deadline) return;
    sounded.current = timer.deadline;
    const context = audio.current;
    if (!context || context.state !== "running") return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(.12, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .8);
    oscillator.connect(gain); gain.connect(context.destination);
    oscillator.start(); oscillator.stop(context.currentTime + .8);
  }, [finished, sound, timer.deadline]);

  function save(next: Timer) {
    setTimer(next);
    try { sessionStorage.setItem(timerKey, JSON.stringify(next)); } catch { /* Timer still works without storage. */ }
  }
  function start() {
    const current = Date.now();
    let duration = configuredMs;
    const resuming = timer.started && timer.deadline === null && timer.remaining > 0;
    if (resuming) duration = timer.remaining;
    else if (mode === "end") {
      if (!/^\d{2}:\d{2}$/.test(endTime)) { setError(zh ? "請選擇今天的結束時間。" : "Choose an end time today."); return; }
      const [hours, mins] = endTime.split(":").map(Number);
      const end = new Date(current); end.setHours(hours, mins, 0, 0);
      duration = end.getTime() - current;
    }
    if (!Number.isFinite(duration) || duration <= 0 || (!resuming && duration < 1000) || duration > 86400000 || (mode === "duration" && (!Number.isInteger(Number(minutes)) || !Number.isInteger(Number(seconds)) || Number(minutes) < 0 || Number(seconds) < 0 || Number(seconds) > 59))) {
      setError(zh ? "請設定 1 秒至 24 小時；指定時間須晚於現在，秒數為 0–59。" : "Use 1 second to 24 hours, seconds 0–59, or an end time later today."); return;
    }
    if (sound) {
      try { audio.current ??= new AudioContext(); void audio.current.resume().catch(() => {}); } catch { /* Visual alert remains available. */ }
    }
    setError("");
    save({ deadline: current + duration, remaining: duration, total: timer.started && !finished ? timer.total : duration, started: true, title });
  }
  function pause() { save({ ...timer, deadline: null, remaining: countdownRemaining(timer.deadline, timer.remaining, Date.now()) }); }
  function reset() { save(initialTimer); setError(""); }
  const status = finished ? (zh ? "時間到，請停筆" : "Time is up") : running ? (zh ? "計時中" : "Running") : timer.started ? (zh ? "已暫停" : "Paused") : (zh ? "準備開始" : "Ready");
  const endsAt = timer.deadline ? new Date(timer.deadline).toLocaleTimeString(zh ? "zh-TW" : "en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }) : null;
  return <div className="daily-workspace">
    <div ref={stage} popover={fallback ? "manual" : undefined} className={`timer-stage ${presenting ? "is-presenting" : ""} ${finished ? "is-finished" : warning ? "is-warning" : ""}`}>
      <div className="timer-stage__top"><span>SECTOOLS / TIMER</span><button type="button" onClick={toggle}>{presenting ? (zh ? "離開全螢幕" : "Exit fullscreen") : (zh ? "全螢幕" : "Fullscreen")}</button></div>
      <div className="timer-stage__face"><p className="timer-stage__title">{title || (zh ? "考試倒計時" : "Exam countdown")}</p><div className="timer-digits" role="timer" aria-label={zh ? "剩餘時間" : "Time remaining"}>{!timer.started && mode === "end" ? "--:--:--" : formatElapsed(Math.ceil(left / 1000) * 1000)}</div><p className="timer-status" role="status">{status}</p><span className="timer-end">{endsAt ? `${zh ? "結束時間" : "Ends at"} ${endsAt}` : timer.started ? (zh ? "按繼續恢復計時" : "Resume when you are ready") : (zh ? "準備好後，按下開始" : "Start when you are ready")}</span></div>
      <progress max={timer.total || 1} value={timer.started ? left : 1} aria-label={zh ? "剩餘比例" : "Time remaining progress"} />
      <div className="timer-controls"><button type="button" onClick={running ? pause : start} disabled={finished}>{finished ? (zh ? "已結束" : "Finished") : running ? (zh ? "暫停" : "Pause") : timer.started ? (zh ? "繼續" : "Resume") : (zh ? "開始" : "Start")}</button><button type="button" onClick={reset}>{zh ? "重設" : "Reset"}</button><span>{sound ? (zh ? "提示音開啟" : "Sound on") : (zh ? "靜音" : "Silent")}</span></div>
    </div>
    <div className="daily-settings"><h2>{zh ? "計時設定" : "Timer settings"}</h2><label className="field"><span>{zh ? "標題" : "Title"}</span><input value={title} maxLength={80} onChange={(event) => setTitle(event.target.value)} placeholder={zh ? "例如：數學期中考" : "e.g. Mathematics exam"} /></label>
      <fieldset disabled={timer.started}><legend>{zh ? "計時方式" : "Timer mode"}</legend><div className="daily-segment"><button type="button" aria-pressed={mode === "duration"} onClick={() => setMode("duration")}>{zh ? "設定時長" : "Duration"}</button><button type="button" aria-pressed={mode === "end"} onClick={() => setMode("end")}>{zh ? "指定結束" : "End time"}</button></div>
      {mode === "duration" ? <><div className="daily-time-inputs"><label className="field"><span>{zh ? "分鐘" : "Minutes"}</span><input type="number" min="0" max="1440" value={minutes} onChange={(event) => setMinutes(event.target.value)} /></label><label className="field"><span>{zh ? "秒" : "Seconds"}</span><input type="number" min="0" max="59" value={seconds} onChange={(event) => setSeconds(event.target.value)} /></label></div><div className="daily-presets">{[5, 10, 25, 50, 90].map((value) => <button key={value} type="button" onClick={() => { setMinutes(String(value)); setSeconds("0"); }}>{value} {zh ? "分" : "min"}</button>)}</div></> : <label className="field"><span>{zh ? "今天的結束時間" : "End time today"}</span><input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} /><small>{zh ? "使用這台裝置的本地時間。" : "Uses this device’s local time."}</small></label>}</fieldset>
      <label className="daily-check"><input type="checkbox" checked={sound} disabled={running} onChange={(event) => setSound(event.target.checked)} />{zh ? "結束時播放提示音" : "Play a sound when time is up"}</label><p className="daily-note">{zh ? "同一分頁重新整理可恢復計時。考試時請保持螢幕開啟；裝置休眠時不保證即時提示，回到頁面會校正剩餘時間。" : "Reloading this tab restores the timer. Keep the screen awake during exams; alerts may be delayed while the device sleeps. Remaining time corrects when you return."}</p><ErrorNotice message={error} />
    </div>
  </div>;
}

export function StopwatchTool() {
  const zh = useLocale() === "zh";
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const { presenting, fallback, toggle } = usePresentation(stage);
  const now = useNow(startedAt !== null);
  const current = elapsed + (startedAt === null ? 0 : Math.max(0, now - startedAt));
  function stop() { setElapsed(elapsed + Date.now() - startedAt!); setStartedAt(null); }
  return <div className="daily-workspace">
    <div ref={stage} popover={fallback ? "manual" : undefined} className={`timer-stage ${presenting ? "is-presenting" : ""}`}><div className="timer-stage__top"><span>SECTOOLS / STOPWATCH</span><button type="button" onClick={toggle}>{presenting ? (zh ? "離開全螢幕" : "Exit fullscreen") : (zh ? "全螢幕" : "Fullscreen")}</button></div><div className="timer-stage__face"><p className="timer-stage__title">{zh ? "碼錶" : "Stopwatch"}</p><div className="timer-digits timer-digits--stopwatch" role="timer">{formatElapsed(current, true)}</div><p className="timer-status" role="status">{startedAt !== null ? (zh ? "計時中" : "Running") : (zh ? "已停止" : "Stopped")}</p></div><div className="timer-controls"><button type="button" onClick={startedAt === null ? () => setStartedAt(Date.now()) : stop}>{startedAt === null ? (zh ? "開始" : "Start") : (zh ? "暫停" : "Pause")}</button><button type="button" disabled={startedAt === null || laps.length >= 100} onClick={() => setLaps([...laps, elapsed + Date.now() - startedAt!])}>{zh ? "記圈" : "Lap"}</button><button type="button" onClick={() => { setStartedAt(null); setElapsed(0); setLaps([]); }}>{zh ? "重設" : "Reset"}</button></div></div>
    <section className="daily-settings"><h2>{zh ? "分段紀錄" : "Split times"}<span>{laps.length} / 100</span></h2>{laps.length ? <><ol className="lap-list">{laps.map((lap, index) => <li key={index}><span>{String(index + 1).padStart(2, "0")}</span><strong>{formatElapsed(lap, true)}</strong><small>+{formatElapsed(lap - (laps[index - 1] ?? 0), true)}</small></li>).reverse()}</ol><CopyButton value={laps.map((lap, index) => `${index + 1}\t${formatElapsed(lap, true)}\t${formatElapsed(lap - (laps[index - 1] ?? 0), true)}`).join("\n")} /></> : <p className="daily-note">{zh ? "開始計時後按「記圈」，記錄每段與累計時間。最多 100 筆，可複製到試算表。" : "Press Lap while running to record split and total times. Save up to 100 laps and copy them to a spreadsheet."}</p>}<p className="daily-note">{zh ? "重新整理或關閉頁面會清除碼錶紀錄。" : "Reloading or closing this page clears the stopwatch."}</p></section>
  </div>;
}

export function RandomPickerTool() {
  const zh = useLocale() === "zh";
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("draw");
  const [count, setCount] = useState("1");
  const [exclude, setExclude] = useState(true);
  const [drawn, setDrawn] = useState<string[]>([]);
  const [result, setResult] = useState<string[][]>([]);
  const [error, setError] = useState("");
  const names = parseNames(input);
  const available = names.filter((name) => !exclude || !drawn.includes(name));
  function clear() { setDrawn([]); setResult([]); setError(""); }
  function run() {
    const pool = mode === "groups" ? names : available;
    const amount = Number(count);
    if (names.length > 1000 || input.length > 100000 || !Number.isInteger(amount) || amount < 1 || amount > pool.length) { setError(zh ? "請輸入最多 1,000 個項目；數量須介於 1 和可用項目數之間。" : "Use up to 1,000 entries. The count must be between 1 and the number of available entries."); return; }
    if (mode === "groups") setResult(makeGroups(pool, amount));
    else { const selected = shuffled(pool).slice(0, amount); setResult([selected]); setDrawn([...new Set([...drawn, ...selected])]); }
    setError("");
  }
  return <div className="daily-workspace daily-workspace--picker"><div className="daily-settings"><h2>{zh ? "放入你的名單" : "Add your list"}</h2><TextArea label={zh ? "名單（每行一個）" : "Entries (one per line)"} value={input} onChange={(value) => { setInput(value); clear(); }} placeholder={zh ? "選項 A\n選項 B\n選項 C" : "Option A\nOption B\nOption C"} /><p className="daily-note">{zh ? `${names.length} 個項目 · 自動略過空行與完全相同的名稱` : `${names.length} entries · Blank lines and exact duplicates are removed`}</p><div className="daily-segment"><button type="button" aria-pressed={mode === "draw"} onClick={() => { setMode("draw"); setCount("1"); clear(); }}>{zh ? "抽籤" : "Draw"}</button><button type="button" aria-pressed={mode === "groups"} onClick={() => { setMode("groups"); setCount("2"); clear(); }}>{zh ? "隨機分組" : "Make groups"}</button></div><label className="field"><span>{mode === "draw" ? (zh ? "抽出數量" : "Winners") : (zh ? "組數" : "Groups")}</span><input type="number" min="1" max="1000" value={count} onChange={(event) => { setCount(event.target.value); setResult([]); }} /></label>{mode === "draw" && <label className="daily-check"><input type="checkbox" checked={exclude} onChange={(event) => { setExclude(event.target.checked); clear(); }} />{zh ? "已抽中的項目不再參加" : "Exclude previous winners"}</label>}<div className="button-row"><button className="primary-button" type="button" onClick={run}>{mode === "draw" ? (zh ? "抽出結果" : "Draw winners") : (zh ? "開始分組" : "Create groups")}</button><button className="ghost-button" type="button" onClick={clear}>{zh ? "重設抽籤" : "Reset draw"}</button></div><ErrorNotice message={error} /></div>
    <section className="draw-stage" aria-label={zh ? "抽籤結果" : "Draw results"}><div className="draw-stage__top"><span>{mode === "draw" ? "THE DRAW" : "TEAM BUILDER"}</span><span>{mode === "draw" ? `${available.length} ${zh ? "個可抽" : "available"}` : `${names.length} ${zh ? "個項目" : "entries"}`}</span></div><div className="draw-result" aria-live="polite">{result.length ? result.map((group, index) => <div className="draw-result__group" key={index}>{mode === "groups" && <h3>{zh ? "第 " : "Group "}{index + 1}{zh ? " 組" : ""}</h3>}<ul>{group.map((name) => <li key={name}>{name}</li>)}</ul></div>) : <div className="draw-empty"><span aria-hidden="true">?</span><h2>{zh ? "下一位，是誰？" : "Who’s next?"}</h2><p>{zh ? "加入名單，讓隨機決定順序。" : "Add your list and let chance choose."}</p></div>}</div><CopyButton value={result.map((group, index) => mode === "groups" ? `${zh ? "組別" : "Group"} ${index + 1}\n${group.join("\n")}` : group.join("\n")).join("\n\n")} /></section></div>;
}

export function DiceTool() {
  const zh = useLocale() === "zh";
  const [sides, setSides] = useState("6");
  const [count, setCount] = useState("2");
  const [result, setResult] = useState<number[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [error, setError] = useState("");
  const coin = sides === "2";
  const label = (value: number) => coin ? (value === 1 ? (zh ? "正面" : "Heads") : (zh ? "反面" : "Tails")) : String(value);
  function roll() {
    const amount = Number(count);
    if (!Number.isInteger(amount) || amount < 1 || amount > 20) { setError(zh ? "數量請填 1–20。" : "Choose a count from 1 to 20."); return; }
    const values = Array.from({ length: amount }, () => randomBelow(Number(sides)) + 1);
    setResult(values); setHistory([`${amount} × ${coin ? (zh ? "硬幣" : "coin") : `D${sides}`}: ${values.map(label).join(", ")}`, ...history].slice(0, 10)); setError("");
  }
  return <div className="daily-workspace"><section className="draw-stage dice-stage"><div className="draw-stage__top"><span>ROLL & FLIP</span><span>{coin ? (zh ? "硬幣" : "Coin") : `D${sides}`}</span></div><div className="dice-results" aria-live="polite">{result.length ? result.map((value, index) => <div key={index} className={`die ${coin ? "die--coin" : ""}`} aria-label={label(value)}>{!coin && sides === "6" ? <span className={`die-pips die-pips--${value}`} aria-hidden="true">{Array.from({ length: 9 }, (_, dot) => <i key={dot} />)}</span> : label(value)}</div>) : <span className="dice-placeholder" aria-hidden="true">⚄</span>}</div><p className="dice-total" role="status">{result.length ? coin ? `${result.filter((value) => value === 1).length} ${zh ? "正面" : "heads"} / ${result.filter((value) => value === 2).length} ${zh ? "反面" : "tails"}` : `${zh ? "合計" : "Total"} ${result.reduce((sum, value) => sum + value, 0)}` : (zh ? "準備好，擲一次。" : "Ready when you are.")}</p><button className="primary-button" type="button" onClick={roll}>{coin ? (zh ? "擲硬幣" : "Flip coins") : (zh ? "擲骰子" : "Roll dice")}</button></section><div className="daily-settings"><h2>{zh ? "遊戲設定" : "Game settings"}</h2><label className="field"><span>{zh ? "骰子類型" : "Dice type"}</span><select value={sides} onChange={(event) => { setSides(event.target.value); setResult([]); }}>{[2, 4, 6, 8, 10, 12, 20, 100].map((value) => <option key={value} value={value}>{value === 2 ? (zh ? "擲硬幣" : "Coin flip") : `D${value}`}</option>)}</select></label><label className="field"><span>{zh ? "數量" : "Count"}</span><input type="number" min="1" max="20" value={count} onChange={(event) => { setCount(event.target.value); setResult([]); }} /></label><ErrorNotice message={error} /><h3>{zh ? "最近 10 次" : "Last 10 rolls"}</h3>{history.length ? <ol className="roll-history">{history.map((item, index) => <li key={index}>{item}</li>)}</ol> : <p className="daily-note">{zh ? "結果會記在這裡。重新整理後清除。" : "Your rolls appear here and clear on reload."}</p>}</div></div>;
}
