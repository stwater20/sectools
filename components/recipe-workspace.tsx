"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useT } from "@/components/locale";
import { CopyButton, ErrorNotice, TextArea } from "@/components/tool-ui";
import { formatBytes, parseBytes, type ByteFormat } from "@/lib/crypto-utils";
import { createStep, encodeRecipe, findOperation, recipeOperations, type RecipeStep, type StepResult } from "@/lib/recipe-utils";
import { exportRecipeJson, importRecipeJson, readSavedRecipes, recipeStorageKey, type SavedRecipe } from "@/lib/recipe-storage";
import { presetSteps, recipePresets } from "@/lib/recipe-presets";
import { localePath } from "@/lib/i18n";

const limit = 10 * 1024 * 1024;
function download(data: Uint8Array, name: string, type = "application/octet-stream") { const url = URL.createObjectURL(new Blob([Uint8Array.from(data)], { type })); const link = document.createElement("a"); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
const message = (error: unknown) => error instanceof Error ? error.message : String(error);

export function RecipeTool() {
  const locale = useLocale(); const t = useT();
  const say = (zh: string, en: string) => locale === "zh" ? zh : en;
  const [input, setInput] = useState(""); const [fileData, setFileData] = useState<Uint8Array | null>(null); const [fileName, setFileName] = useState("");
  const [inputFormat, setInputFormat] = useState<ByteFormat>("text"); const [view, setView] = useState<ByteFormat>("text");
  const [steps, setSteps] = useState<RecipeStep[]>([]); const [results, setResults] = useState<StepResult[]>([]);
  const [auto, setAuto] = useState(true); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  const [search, setSearch] = useState(""); const [group, setGroup] = useState(""); const [catalogOpen, setCatalogOpen] = useState(false);
  const [picker, setPicker] = useState("from-base64"); const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [name, setName] = useState(""); const [saved, setSaved] = useState<SavedRecipe[]>([]); const [selectedSaved, setSelectedSaved] = useState("");
  const [selectedOutput, setSelectedOutput] = useState(-1); const [selection, setSelection] = useState({ start: 0, length: 0 });
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const worker = useRef<Worker | null>(null); const timeout = useRef<ReturnType<typeof setTimeout> | null>(null); const fileVersion = useRef(0);
  const cancel = useCallback(() => { worker.current?.terminate(); worker.current = null; if (timeout.current) clearTimeout(timeout.current); }, []);
  const execute = useCallback((count: number) => {
    if (debounce.current) clearTimeout(debounce.current);
    cancel(); setError(""); setNotice(""); setResults([]); setSelectedOutput(-1);
    try {
      const data = fileData ?? parseBytes(input, inputFormat);
      if (data.length > limit) throw new Error("Input exceeds 10 MB.");
      if (!count) { setBusy(false); return; }
      const task = new Worker(new URL("../lib/recipe.worker.ts", import.meta.url), { type: "module" });
      worker.current = task; setBusy(true);
      timeout.current = setTimeout(() => { if (worker.current === task) { cancel(); setBusy(false); setError(locale === "zh" ? "執行超過 15 秒，已停止。請縮小資料或簡化操作。" : "Stopped after 15 seconds. Reduce the input or simplify the recipe."); } }, 15_000);
      task.onmessage = (event: MessageEvent<{ results?: StepResult[]; error?: string }>) => { if (worker.current !== task) return; cancel(); setBusy(false); if (event.data.error) setError(event.data.error); else setResults(event.data.results ?? []); };
      task.onerror = () => { if (worker.current !== task) return; cancel(); setBusy(false); setError(locale === "zh" ? "無法啟動背景執行，請重新整理後再試。" : "The background worker could not run. Reload and try again."); };
      task.postMessage({ input: data, steps: steps.slice(0, count) });
    } catch (cause) { setBusy(false); setError(message(cause)); }
  }, [cancel, fileData, input, inputFormat, steps, locale]);
  useEffect(() => {
    cancel();
    const timer = debounce.current = setTimeout(() => {
      setResults([]); setBusy(false); setSelectedOutput(-1);
      if (auto && steps.length) { const boundary = steps.findIndex((step) => step.breakpoint && !step.disabled); execute(boundary < 0 ? steps.length : boundary); }
    }, 160);
    return () => { clearTimeout(timer); cancel(); };
  }, [auto, steps, execute, cancel]);
  useEffect(() => {
    const load = () => {
      try {
        const params = new URLSearchParams(location.hash.slice(1));
        const preset = recipePresets.find((item) => item.slug === params.get("preset"));
        if (preset) { setSteps(presetSteps(preset)); setInput(preset.input); setFileData(null); setInputFormat("text"); setName(preset[locale].title); }
        else if (params.has("recipe")) { const encoded = params.get("recipe")!; if (encoded.length > 1_000_000) throw new Error("Recipe link exceeds 1 MB."); const binary = atob(encoded.replace(/-/g, "+").replace(/_/g, "/")); setSteps(importRecipeJson(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))))); }
      } catch (cause) { setError(message(cause)); }
    };
    const timer = setTimeout(() => { load(); try { setSaved(readSavedRecipes(localStorage.getItem(recipeStorageKey))); } catch { /* Saving can still be attempted explicitly. */ } }, 0);
    window.addEventListener("hashchange", load);
    return () => { clearTimeout(timer); window.removeEventListener("hashchange", load); };
  }, [locale]);
  function updateSteps(next: RecipeStep[]) { cancel(); setBusy(false); setError(""); setResults([]); setSteps(next); setNotice(""); }
  function update(index: number, change: Partial<RecipeStep>) { updateSteps(steps.map((step, i) => i === index ? { ...step, ...change } : step)); }
  function move(index: number, target: number) { if (target < 0 || target >= steps.length) return; const next = steps.slice(); const [step] = next.splice(index, 1); next.splice(target, 0, step); updateSteps(next); }
  function add(id: string) { if (steps.length >= 100) { setError(say("最多 100 個步驟。", "A recipe can contain at most 100 steps.")); return; } updateSteps([...steps, createStep(id)]); }
  function loadPreset(slug: string) { const preset = recipePresets.find((item) => item.slug === slug); if (!preset) return; fileVersion.current++; setFileData(null); setFileName(""); setInput(preset.input); setInputFormat("text"); setName(preset[locale].title); updateSteps(presetSteps(preset)); }
  async function loadFile(file: File) { const version = ++fileVersion.current; try { if (file.size > limit) throw new Error("Input exceeds 10 MB."); const data = new Uint8Array(await file.arrayBuffer()); if (version !== fileVersion.current) return; setFileData(data); setFileName(file.name); setInput(""); setError(""); } catch (cause) { if (version === fileVersion.current) setError(message(cause)); } }
  async function importFile(file: File) { try { if (file.size > 1_000_000) throw new Error("Recipe JSON exceeds 1 MB."); const next = importRecipeJson(await file.text()); updateSteps(next); setError(""); setNotice(say("已匯入配方；輸入資料未變更。", "Recipe imported. Your input was kept.")); } catch (cause) { setError(message(cause)); } }
  function persist(next: SavedRecipe[]) { try { const serialized = JSON.stringify(next); if (serialized.length > 5_000_000) throw new Error("Saved recipes exceed 5 MB."); localStorage.setItem(recipeStorageKey, serialized); setSaved(next); setError(""); return true; } catch (cause) { setError(say("無法儲存配方：", "Could not save recipes: ") + message(cause)); return false; } }
  function save() { if (!name.trim() || !steps.length) return; if (saved.length >= 50) { setError(say("最多儲存 50 份配方，請先刪除不用的配方。", "You can save 50 recipes. Remove an unused recipe first.")); return; } const item = { id: crypto.randomUUID(), name: name.trim().slice(0, 80), steps, updated: new Date().toISOString() }; if (persist([...saved, item])) { setSelectedSaved(item.id); setNotice(say("已儲存在此瀏覽器，未儲存輸入資料。", "Saved in this browser without input data.")); } }
  const shareUrl = useMemo(() => typeof window !== "undefined" && steps.length ? `${window.location.origin}${window.location.pathname}#recipe=${encodeRecipe(steps)}` : "", [steps]);
  const groups = [...new Set(recipeOperations.map((operation) => operation.group))];
  const visible = recipeOperations.filter((operation) => (!group || operation.group === group) && `${operation.id} ${operation.label} ${t(operation.label)} ${t(operation.group)}`.toLowerCase().includes(search.toLowerCase()));
  const failed = results.findIndex((result) => result.error);
  let original: Uint8Array | null = null; try { original = fileData ?? parseBytes(input, inputFormat); } catch { /* Execution reports invalid input. */ }
  const output = selectedOutput >= 0 ? results[selectedOutput]?.output : results.length ? results[results.length - 1].output : steps.length ? null : original;
  const preview = output ? formatBytes(output.subarray(0, 65_536), view) : "";
  const paused = results.length < steps.length && failed < 0 && !busy;
  const runNext = () => execute(Math.min(steps.length, results.length + 1));
  const run = () => { const boundary = steps.findIndex((step, i) => i > results.length && step.breakpoint && !step.disabled); execute(boundary < 0 ? steps.length : boundary); };

  return <div className="recipe-studio">
    <div className="recipe-toolbar">
      <div><span className="section-kicker">SECTOOLS WORKSPACE</span><h2>{say("配方工作區", "Recipe workspace")}</h2></div>
      <div className="recipe-toolbar__actions">
        <label className="recipe-auto"><input type="checkbox" checked={auto} onChange={(event) => setAuto(event.target.checked)} />{say("自動執行", "Auto run")}</label>
        <button className="primary-button" type="button" onClick={run} disabled={!steps.length || busy}>{say("執行／繼續", "Run / continue")}</button>
        <button className="secondary-button" type="button" onClick={runNext} disabled={busy || results.length >= steps.length || failed >= 0}>{say("執行下一步", "Step forward")}</button>
        <button className="ghost-button" type="button" onClick={() => { cancel(); setBusy(false); setAuto(false); setNotice(say("已停止執行。", "Execution stopped.")); }} disabled={!busy}>{say("停止", "Stop")}</button>
      </div>
    </div>
    <nav className="recipe-mobile-jumps" aria-label={say("工作區快速跳轉", "Workspace shortcuts")}><a href="#recipe-input">{say("輸入", "Input")}</a><a href="#recipe-pipeline">{say("步驟", "Steps")}</a><a href="#recipe-output">{say("輸出", "Output")}</a></nav>
    <ErrorNotice message={error} />
    <p className="recipe-status" role="status">{busy ? say("執行中…", "Running…") : notice || (failed >= 0 ? say(`第 ${failed + 1} 步失敗`, `Step ${failed + 1} failed`) : `${results.length} / ${steps.length} ${say("步驟", "steps")}${paused ? say(" · 等待執行或停在斷點", " · ready or paused at a breakpoint") : ""}`)}</p>
    <div className="recipe-workspace">
      <aside className={`recipe-catalog ${catalogOpen ? "is-open" : ""}`}>
        <button className="recipe-mobile-toggle" type="button" aria-expanded={catalogOpen} onClick={() => setCatalogOpen(!catalogOpen)}>{say("搜尋與加入操作", "Find and add operations")} <span aria-hidden="true">{catalogOpen ? "−" : "+"}</span></button>
        <div className="recipe-catalog__content">
          <h3>{say("操作", "Operations")} <small>{recipeOperations.length}</small></h3>
          <label className="field"><span>{say("搜尋操作", "Search operations")}</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Base64, SHA, JSON…" /></label>
          <label className="field"><span>{say("操作分類", "Operation category")}</span><select value={group} onChange={(event) => setGroup(event.target.value)}><option value="">{say("全部分類", "All categories")}</option>{groups.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select></label>
          <div className="recipe-operation-list">{visible.map((operation) => <button type="button" key={operation.id} onClick={() => add(operation.id)}><span>{t(operation.label)}</span><small>{t(operation.group)}</small><b aria-hidden="true">＋</b></button>)}{!visible.length && <p>{say("沒有相符操作。", "No matching operations.")}</p>}</div>
        </div>
      </aside>
      <section id="recipe-pipeline" className="recipe-pipeline" aria-label={say("配方步驟", "Recipe steps")}>
        <div className="recipe-panel-heading"><h3>{say("配方", "Recipe")}</h3><button className="ghost-button" type="button" disabled={!steps.length} onClick={() => updateSteps([])}>{say("清除步驟", "Clear steps")}</button></div>
        <div className="recipe-add"><label className="field"><span>{t("加入操作")}</span><select value={picker} onChange={(event) => setPicker(event.target.value)}>{recipeOperations.map((op) => <option value={op.id} key={op.id}>{t(op.label)}</option>)}</select></label><button type="button" className="secondary-button" onClick={() => add(picker)}>{t("加入")}</button></div>
        <div className="recipe-quick">{["from-base64", "from-hex", "url-decode", "rot13", "xor", "inflate"].map((id) => <button className="ghost-button" type="button" key={id} onClick={() => add(id)}>+ {t(findOperation(id)!.label)}</button>)}</div>
        {!steps.length && <div className="recipe-empty"><span aria-hidden="true">＋</span><h3>{say("加入第一個操作", "Add your first operation")}</h3><p>{say("或載入範例，看每一層如何解開。", "Or load a sample to inspect each layer.")}</p><button className="secondary-button" type="button" onClick={() => loadPreset("hex-base64-zlib")}>{t("載入範例")}</button></div>}
        <ol className="recipe-steps">{steps.map((step, index) => { const operation = findOperation(step.op)!; const result = results[index]; return <li key={index} className={`${step.disabled ? "is-disabled" : ""} ${result?.error ? "is-error" : ""} ${step.breakpoint ? "has-breakpoint" : ""}`} draggable onDragStart={(event) => { setDragIndex(index); event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", String(index)); }} onDragOver={(event) => { if (dragIndex !== null) event.preventDefault(); }} onDrop={(event) => { event.preventDefault(); if (dragIndex !== null) move(dragIndex, index); setDragIndex(null); }} onDragEnd={() => setDragIndex(null)}>
          <div className="recipe-step__head"><span className="recipe-step__index">{index + 1}</span><strong>{t(operation.label)}</strong></div>
          <div className="recipe-step__actions">
            <button type="button" className="ghost-button" onClick={() => move(index, index - 1)} disabled={!index} aria-label={t("上移")}>↑</button><button type="button" className="ghost-button" onClick={() => move(index, index + 1)} disabled={index === steps.length - 1} aria-label={t("下移")}>↓</button>
            <button type="button" className="ghost-button" onClick={() => update(index, { disabled: !step.disabled })}>{step.disabled ? t("啟用") : t("停用")}</button>
            <button type="button" className="ghost-button" aria-pressed={!!step.breakpoint} onClick={() => update(index, { breakpoint: !step.breakpoint })}>{say("斷點", "Breakpoint")} {step.breakpoint ? "●" : "○"}</button>
            <button type="button" className="ghost-button" onClick={() => updateSteps(steps.filter((_, i) => i !== index))} aria-label={t("移除")}>×</button>
          </div>
          {operation.args.length > 0 && <div className="recipe-step__args">{operation.args.map((arg) => <label className="field" key={arg.name}><span>{t(arg.label)}</span>{arg.type === "select" ? <select value={step.args[arg.name]} onChange={(event) => update(index, { args: { ...step.args, [arg.name]: event.target.value } })}>{arg.options!.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}</select> : <input type={arg.type === "number" ? "number" : "text"} value={step.args[arg.name]} onChange={(event) => update(index, { args: { ...step.args, [arg.name]: event.target.value } })} spellCheck={false} />}</label>)}</div>}
          {result?.error ? <p className="recipe-step__error">{t(result.error)}</p> : result?.output && <button type="button" className="recipe-step-preview" onClick={() => setSelectedOutput(index)} aria-label={say(`檢視第 ${index + 1} 步輸出`, `Inspect step ${index + 1} output`)}><small>{result.output.length.toLocaleString()} bytes · {say("檢視輸出", "Inspect output")} ↗</small><code>{formatBytes(result.output.subarray(0, 80), "text")}</code></button>}
        </li>; })}</ol>
        <p className="tool-hint">{say("斷點會在該步驟之前暫停。可拖曳排序，或使用上移／下移按鈕。", "Breakpoints pause before an operation. Drag steps to reorder, or use the up/down buttons.")}</p>
      </section>
      <section className="recipe-io" aria-label={say("輸入與輸出", "Input and output")}>
        <div id="recipe-input" className="recipe-input-pane"><div className="recipe-panel-heading"><h3>{say("輸入", "Input")}</h3><span>{original?.length.toLocaleString() ?? 0} bytes</span></div>
        <label className="field"><span>{say("輸入格式", "Input format")}</span><select value={inputFormat} disabled={!!fileData} onChange={(event) => setInputFormat(event.target.value as ByteFormat)}><option value="text">UTF-8</option><option value="hex">Hex</option><option value="base64">Base64</option></select></label>
        <TextArea label={t("輸入")} value={input} onChange={(value) => { fileVersion.current++; setFileData(null); setFileName(""); setInput(value); }} rows={5} placeholder={say("貼上資料，或選擇檔案…", "Paste data or choose a file…")} />
        <label className="recipe-file" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file) void loadFile(file); }}><span>{fileName || say("選擇或拖放檔案 · 上限 10 MB", "Choose or drop a file · up to 10 MB")}</span><input aria-label={say("輸入檔案", "Input file")} type="file" onChange={(event) => { const file = event.target.files?.[0]; if (file) void loadFile(file); event.target.value = ""; }} /></label>
        {fileData && <button className="ghost-button" type="button" onClick={() => { fileVersion.current++; setFileData(null); setFileName(""); }}>{say("移除檔案", "Remove file")}</button>}
        <button className="ghost-button" type="button" onClick={() => loadPreset("hex-base64-zlib")}>{t("載入範例")}</button>
        </div><div id="recipe-output" className="recipe-output-pane"><div className="recipe-panel-heading"><h3>{selectedOutput >= 0 ? say(`第 ${selectedOutput + 1} 步輸出`, `Step ${selectedOutput + 1} output`) : say("輸出", "Output")}</h3><span>{output?.length.toLocaleString() ?? 0} bytes</span></div>
        {!auto && <button className="secondary-button recipe-run-output" type="button" onClick={run} disabled={!steps.length || busy}>{say("執行並更新輸出", "Run and update output")}</button>}
        <label className="field"><span>{t("輸出格式")}</span><select value={view} onChange={(event) => setView(event.target.value as ByteFormat)}><option value="text">UTF-8</option><option value="hex">Hex</option><option value="base64">Base64</option></select></label>
        <label className="field"><span>{t("最終輸出")}</span><textarea readOnly value={preview} rows={7} spellCheck={false} onSelect={(event) => { const target = event.currentTarget; setSelection({ start: target.selectionStart, length: target.selectionEnd - target.selectionStart }); }} /></label>
        <p className="recipe-selection">{say("文字選取位置", "Text selection offset")}: {selection.start} · {say("長度", "length")}: {selection.length} (UTF-16)</p>
        {output && output.length > 65_536 && <p className="tool-hint">{say("預覽前 64 KiB；下載會保留完整輸出。", "Previewing the first 64 KiB. Downloads contain the complete output.")}</p>}
        <div className="recipe-io-actions"><CopyButton value={preview} label={say("複製預覽", "Copy preview")} /><button className="secondary-button" type="button" disabled={!output} onClick={() => output && download(output, "recipe-output.bin")}>{t("下載 bytes")}</button>{selectedOutput >= 0 && <button className="ghost-button" type="button" onClick={() => setSelectedOutput(-1)}>{say("回到最終輸出", "Show final output")}</button>}</div>
        </div>
      </section>
    </div>
    <div className="recipe-library">
      <section><h3>{say("保存與分享", "Save and share")}</h3><label className="field"><span>{say("配方名稱", "Recipe name")}</span><input maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder={say("例如：解開分析記錄", "e.g. Decode an analysis log")} /></label><div className="recipe-io-actions"><button className="primary-button" type="button" onClick={save} disabled={!name.trim() || !steps.length}>{say("另存配方", "Save recipe")}</button><button className="secondary-button" type="button" disabled={!steps.length} onClick={() => download(new TextEncoder().encode(exportRecipeJson(name, steps)), "sectools-recipe.json", "application/json")}>{say("匯出 JSON", "Export JSON")}</button><CopyButton value={shareUrl} label={t("複製分享連結")} /></div><p className="tool-hint">{say("只保存步驟與參數，不保存輸入。金鑰等參數會包含在配方與分享連結中，請在分享前檢查。", "Only steps and parameters are saved, never input. Keys in operation parameters are included in recipes and shared links; review them before sharing.")}</p></section>
      <section><h3>{say("我的配方", "My recipes")}</h3><label className="field"><span>{say("已儲存配方", "Saved recipes")}</span><select value={selectedSaved} onChange={(event) => setSelectedSaved(event.target.value)}><option value="">{say("選擇配方", "Choose a recipe")}</option>{saved.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label><div className="recipe-io-actions"><button type="button" className="secondary-button" disabled={!selectedSaved} onClick={() => { const item = saved.find((entry) => entry.id === selectedSaved); if (item) { updateSteps(item.steps); setName(item.name); } }}>{say("載入配方", "Load recipe")}</button><button type="button" className="ghost-button" disabled={!selectedSaved} onClick={() => { if (persist(saved.filter((item) => item.id !== selectedSaved))) setSelectedSaved(""); }}>{say("刪除配方", "Delete recipe")}</button></div><label className="recipe-file"><span>{say("匯入 SecTools／支援的 CyberChef JSON", "Import SecTools / supported CyberChef JSON")}</span><input type="file" accept=".json,application/json" aria-label={say("匯入配方", "Import recipe")} onChange={(event) => { const file = event.target.files?.[0]; if (file) void importFile(file); event.target.value = ""; }} /></label><p className="tool-hint">{say("不支援的操作或參數會拒絕匯入，不會略過步驟。", "Unsupported operations or arguments reject the import; steps are never silently skipped.")}</p></section>
      <section><h3>{say("從範例開始", "Start with a recipe")}</h3><div className="recipe-preset-buttons">{recipePresets.map((preset) => <button type="button" key={preset.slug} onClick={() => loadPreset(preset.slug)}>{preset[locale].title} <span aria-hidden="true">↗</span></button>)}</div><Link className="text-link" href={localePath(locale, "/recipes/")}>{say("閱讀配方解說", "Read the recipe walkthroughs")} →</Link></section>
    </div>
  </div>;
}
