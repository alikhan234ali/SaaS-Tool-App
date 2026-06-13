/**
 * Calculator.jsx — Basic arithmetic calculator tool.
 *
 * This component allows users to:
 * 1. Enter two numbers and perform addition, subtraction, multiplication, or division
 * 2. View results instantly with a visual expression display
 * 3. Save calculation history to localStorage for persistent storage
 * 4. View and delete past calculations with pagination
 *
 * History is stored in localStorage under 'calc_history' and is also
 * loaded by the parent App.jsx for the global search feature.
 */

import { useState, useEffect } from 'react';
import { Calculator as CalcIcon, RotateCcw, Trash2, Hash, ChevronDown } from 'lucide-react';

/* ── Constants ── */

const STORAGE_KEY = 'calc_history';  // localStorage key for calculation history
const ITEMS_PER_PAGE = 6;            // Number of history cards shown at once

/* ── Helper functions for localStorage persistence ── */

/** Loads calculation history from localStorage. Returns empty array on failure. */
function loadHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/** Persists the calculation history to localStorage. */
function saveHistory(history) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export default function Calculator({ addNotification }) {
  /* ── State ── */

  const [n1, setN1] = useState('');          // First number input
  const [n2, setN2] = useState('');          // Second number input
  const [result, setResult] = useState('');  // Computed result display
  const [activeOp, setActiveOp] = useState(''); // Last selected operator (for highlighting)
  const [history, setHistory] = useState(loadHistory); // Saved calculation history
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE); // How many history cards to show

  // Persist history to localStorage whenever it changes
  useEffect(() => {
    saveHistory(history);
  }, [history]);

  /* ── Calculation logic ── */

  /**
   * Performs the selected arithmetic operation on n1 and n2.
   * Adds the result to history and updates the display.
   */
  const calc = (op) => {
    const a = parseFloat(n1);
    const b = parseFloat(n2);
    if (isNaN(a) || isNaN(b)) return;

    let r = 0;
    if (op === '+') r = a + b;
    if (op === '-') r = a - b;
    if (op === '*') r = a * b;
    if (op === '/') r = b !== 0 ? a / b : 'Error';

    setResult(r);
    setActiveOp(op);

    // Create a history entry and prepend it to the list
    const entry = {
      id: Date.now(),
      n1: a,
      n2: b,
      op: op,
      result: r,
      createdAt: new Date().toLocaleString(),
    };
    setHistory((prev) => [entry, ...prev]);

    // Trigger notification when a calculation is performed
    if (addNotification) addNotification(`${a} ${opSymbol[op]} ${b} = ${r}`, 'Calculator');
  };

  /** Resets all inputs and the result display. */
  const clear = () => {
    setN1('');
    setN2('');
    setResult('');
    setActiveOp('');
  };

  /** Removes a single history entry by its ID. */
  const deleteHistory = (id) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  /** Shows more history cards. */
  const loadMore = () => {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
  };

  /* ── Display helpers ── */

  const opSymbol = { '+': '+', '-': '-', '*': 'x', '/': '/' }; // Human-readable operator symbols

  // Gradient color classes for each operator button
  const opColors = {
    '+': 'from-green-500 to-emerald-400 shadow-green-500/30',
    '-': 'from-red-500 to-rose-400 shadow-red-500/30',
    '*': 'from-blue-500 to-indigo-400 shadow-blue-500/30',
    '/': 'from-purple-500 to-violet-400 shadow-purple-500/30',
  };

  // Background/border color classes for history cards based on operator
  const opBg = {
    '+': 'bg-green-50 border-green-200',
    '-': 'bg-red-50 border-red-200',
    '*': 'bg-blue-50 border-blue-200',
    '/': 'bg-purple-50 border-purple-200',
  };

  // Expression string shown above the result (e.g., "10 + 5 =")
  const displayExpr = n1 && activeOp && n2
    ? n1 + ' ' + opSymbol[activeOp] + ' ' + n2 + ' ='
    : n1
      ? n1 + ' ' + (activeOp ? opSymbol[activeOp] : '')
      : '';

  return (
    <div className="fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* ── Left column: Calculator inputs and operation buttons ── */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <CalcIcon size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Calculator</h2>
                <p className="text-xs text-blue-100">Perform quick calculations</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Display area showing the current expression and result */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-5 shadow-inner">
              <div className="text-right">
                <p className="text-xs text-gray-400 mb-1 h-4">{displayExpr}</p>
                <p className="text-3xl font-bold text-white tracking-tight font-mono">
                  {result !== '' ? result : n1 || '0'}
                </p>
              </div>
            </div>

            {/* Number input fields */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">First Number</label>
                <input
                  type="number"
                  placeholder="0"
                  value={n1}
                  onChange={(e) => { setN1(e.target.value); setResult(''); setActiveOp(''); }}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/80 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-300 transition-all duration-300 text-lg font-medium text-center"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Second Number</label>
                <input
                  type="number"
                  placeholder="0"
                  value={n2}
                  onChange={(e) => { setN2(e.target.value); setResult(''); setActiveOp(''); }}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/80 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-300 transition-all duration-300 text-lg font-medium text-center"
                />
              </div>
            </div>

            {/* Operation buttons: +, -, ×, ÷ */}
            <div className="grid grid-cols-4 gap-3">
              {['+', '-', '*', '/'].map((op) => (
                <button
                  key={op}
                  onClick={() => calc(op)}
                  className={'relative flex items-center justify-center py-4 rounded-xl text-white font-bold text-xl bg-gradient-to-br ' + opColors[op] + ' shadow-lg hover:scale-105 active:scale-95 transition-all duration-200' + (activeOp === op ? ' ring-2 ring-offset-2 ring-blue-500' : '')}
                >
                  {opSymbol[op]}
                </button>
              ))}
            </div>

            {/* Clear button to reset all inputs */}
            <button
              onClick={clear}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-100 text-gray-600 text-sm font-semibold hover:bg-gray-200 transition-all duration-200"
            >
              <RotateCcw size={14} />
              Clear All
            </button>
          </div>
        </div>

        {/* ── Right column: About section with usage instructions ── */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 bg-gradient-to-r from-purple-600 to-pink-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <CalcIcon size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">About Calculator</h2>
                <p className="text-xs text-purple-100">Learn how to use it</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* What it does */}
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                <span className="text-blue-500 font-bold text-sm">1</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-1">What it does</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  The Calculator performs basic arithmetic operations: addition, subtraction, multiplication, and division. Enter two numbers and tap an operation to get instant results.
                </p>
              </div>
            </div>

            {/* How to use */}
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                <span className="text-green-500 font-bold text-sm">2</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-1">How to use</h3>
                <ul className="text-xs text-gray-500 leading-relaxed space-y-1.5">
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                    Enter the first number
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                    Enter the second number
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                    Tap an operation button
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
                    View the result in the display
                  </li>
                </ul>
              </div>
            </div>

            {/* Feature badges */}
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0">
                <span className="text-purple-500 font-bold text-sm">3</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-1">Features</h3>
                <div className="flex flex-wrap gap-1.5">
                  {['Addition', 'Subtraction', 'Multiplication', 'Division', 'History', 'Persistent'].map((f) => (
                    <span key={f} className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-medium">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Calculation History Section ── */}
      {history.length > 0 && (
        <div className="fade-in">
          <div className="flex items-center gap-2 mb-4">
            <Hash size={14} className="text-gray-400" />
            <p className="text-sm font-semibold text-gray-700">
              Calculation History ({history.length})
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.slice(0, visibleCount).map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
              >
                {/* History card header with operator icon and delete button */}
                <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className={'w-8 h-8 rounded-lg flex items-center justify-center border ' + (opBg[item.op] || 'bg-gray-50 border-gray-200')}>
                      <span className="text-sm font-bold text-gray-700">{opSymbol[item.op]}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        {item.n1} {opSymbol[item.op]} {item.n2}
                      </p>
                      <p className="text-[10px] text-gray-400">{item.createdAt}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteHistory(item.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {/* Calculation result row */}
                <div className="p-3 space-y-1.5">
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group">
                    <span className="text-xs text-gray-500 font-medium">
                      {item.n1} {opSymbol[item.op]} {item.n2}
                    </span>
                    <span className="text-xs font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                      = {item.result}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load more history cards */}
          {visibleCount < history.length && (
            <div className="flex justify-center mt-6">
              <button
                onClick={loadMore}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:from-blue-700 hover:to-blue-600 transition-all duration-300"
              >
                <ChevronDown size={16} />
                See More ({history.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}