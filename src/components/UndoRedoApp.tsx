"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

const MAX_HISTORY = 50;

export default function UndoRedoApp() {
  const [text, setText] = useState("");
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    const currentText = text;
    
    setUndoStack((prev) => {
      const next = [...prev, currentText];
      return next.slice(-MAX_HISTORY);
    });
    
    setRedoStack([]);
    setText(newText);
  };

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;

    const previousState = undoStack[undoStack.length - 1];
    const newUndoStack = undoStack.slice(0, -1);

    setRedoStack((prev) => [text, ...prev].slice(0, MAX_HISTORY));
    setUndoStack(newUndoStack);
    setText(previousState);
  }, [text, undoStack]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;

    const nextState = redoStack[0];
    const newRedoStack = redoStack.slice(1);

    setUndoStack((prev) => [...prev, text].slice(-MAX_HISTORY));
    setRedoStack(newRedoStack);
    setText(nextState);
  }, [text, redoStack]);

  const handleClear = () => {
    if (text === "") return;
    setUndoStack((prev) => [...prev, text].slice(-MAX_HISTORY));
    setRedoStack([]);
    setText("");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        e.preventDefault();
      } else if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        handleRedo();
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center py-12 px-4">
      {/* Description Area */}
      <div className="max-w-2xl w-full text-center mb-8">
        <h1 className="text-2xl font-bold mb-4">スマホ入力 Ctrl+Z / Ctrl+Y デモ</h1>
        <p className="text-slate-600">
          スマホ入力で，PCのCtrl+Z / Ctrl+Yのように戻る・進む操作ができたら便利ではないか？<br />
          このデモでは，スマホ風の入力画面でUndo / Redoを体験できます。
        </p>
      </div>

      {/* Smartphone Mockup */}
      <div className="relative w-full max-w-[360px] bg-slate-800 rounded-[3rem] p-3 shadow-2xl border-4 border-slate-700">
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-xl z-20 flex items-center justify-center">
          <div className="w-8 h-1 bg-slate-800 rounded-full"></div>
        </div>

        {/* Screen */}
        <div className="w-full aspect-[9/19] bg-white rounded-[2.2rem] overflow-hidden flex flex-col relative z-10">
          {/* Header */}
          <div className="pt-10 pb-4 px-6 border-b border-slate-100 flex justify-between items-center font-bold">
            <span>Editor</span>
          </div>

          {/* Text Area */}
          <div className="flex-1 p-4">
            <textarea
              ref={textareaRef}
              className="w-full h-full resize-none bg-transparent outline-none text-lg leading-relaxed placeholder:text-slate-300"
              placeholder="ここに文章を入力してください..."
              value={text}
              onChange={handleChange}
              spellCheck={false}
            />
          </div>

          {/* Counters */}
          <div className="px-6 py-2 text-xs font-medium text-slate-400 flex justify-between border-t border-slate-50">
            <span>文字数: {text.length}</span>
            <div className="flex gap-2">
              <span>Undo: {undoStack.length}</span>
              <span>Redo: {redoStack.length}</span>
            </div>
          </div>

          {/* Toolbar */}
          <div className="p-3 bg-slate-50 flex flex-col gap-2">
            <div className="flex gap-2">
              <button
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="flex-1 py-3 bg-white border border-slate-200 rounded-xl shadow-sm active:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none"
              >
                <span className="block text-blue-600 font-bold">↩ Undo</span>
                <span className="text-[10px] text-slate-400 uppercase">Ctrl + Z</span>
              </button>

              <button
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="flex-1 py-3 bg-white border border-slate-200 rounded-xl shadow-sm active:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none"
              >
                <span className="block text-purple-600 font-bold">↪ Redo</span>
                <span className="text-[10px] text-slate-400 uppercase">Ctrl + Y</span>
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl active:bg-blue-700 transition-colors"
              >
                {isCopied ? "コピーしました！" : "コピー"}
              </button>
              <button
                onClick={handleClear}
                className="p-3 bg-slate-200 rounded-xl active:bg-slate-300"
              >
                🗑️
              </button>
            </div>
          </div>

          {/* Home Bar */}
          <div className="h-6 flex items-center justify-center pb-2">
            <div className="w-24 h-1 bg-slate-200 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
