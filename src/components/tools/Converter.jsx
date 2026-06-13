/**
 * Converter.jsx — Number system converter tool.
 *
 * This component allows users to:
 * 1. Enter a decimal number and convert it to Binary (base-2) and Hexadecimal (base-16)
 * 2. View both conversion results simultaneously
 * 3. Save conversion history to localStorage for persistent storage
 * 4. View and delete past conversions with pagination
 *
 * History is stored in localStorage under 'convert_history' and is also
 * loaded by the parent App.jsx for the global search feature.
 */

import { useState, useEffect } from 'react';
import { ArrowRightLeft, RotateCcw, Trash2, Hash, ChevronDown } from 'lucide-react';

/* ── Constants ── */

const STORAGE_KEY = 'convert_history'; // localStorage key for conversion history
const ITEMS_PER_PAGE = 6;              // Number of history cards shown at once

/* ── Helper functions for localStorage persistence ── */

/** Loads conversion history from localStorage. Returns empty array on failure. */
function loadHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/** Persists the conversion history to localStorage. */
function saveHistory(history) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export default function Converter({ addNotification }) {
  /* ── State ── */

  const [decimal, setDecimal] = useState('');    // Decimal number input
  const [binary, setBinary] = useState('');      // Binary result
  const [hex, setHex] = useState('');            // Hexadecimal result
  const [history, setHistory] = useState(loadHistory);  // Saved conversion history
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE); // History cards to show

  // Persist history to localStorage whenever it changes
  useEffect(() => {
    saveHistory(history);
  }, [history]);

  /**
   * Converts the decimal input to binary and hexadecimal.
   * Creates a history entry and prepends it to the list.
   */
  const convert = () => {
    const n = parseInt(decimal);
    if (isNaN(n)) return;

    const b = n.toString(2);           // Convert to binary (base-2)
    const h = n.toString(16).toUpperCase(); // Convert to hexadecimal (base-16), uppercase
    setBinary(b);
    setHex(h);

    // Save this conversion to history
    const entry = {
      id: Date.now(),
      decimal: n,
      binary: b,
      hex: h,
      createdAt: new Date().toLocaleString(),
    };
    setHistory((prev) => [entry, ...prev]);

    // Trigger notification when a conversion is performed
    if (addNotification) addNotification(`Decimal ${n} → Binary ${b} | Hex ${h}`, 'Converter');
  };

  /** Clears all input and result fields. */
  const clear = () => {
    setDecimal('');
    setBinary('');
    setHex('');
  };

  /** Removes a single history entry by its ID. */
  const deleteHistory = (id) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  /** Shows more history cards. */
  const loadMore = () => {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
  };

  return (
    <div className="fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* ── Left column: Converter input, convert button, and results ── */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <ArrowRightLeft size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Converter</h2>
                <p className="text-xs text-blue-100">Convert between number systems</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Decimal number input */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Decimal Number</label>
              <input
                type="number"
                placeholder="Enter decimal number"
                value={decimal}
                onChange={(e) => { setDecimal(e.target.value); setBinary(''); setHex(''); }}
                onKeyDown={(e) => e.key === 'Enter' && convert()}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/80 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-300 transition-all duration-300 text-lg font-medium text-center"
              />
            </div>

            {/* Convert button */}
            <button
              onClick={convert}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white py-3 rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all duration-300 font-semibold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 active:scale-[0.98]"
            >
              <ArrowRightLeft size={16} />
              Convert
            </button>

            {/* Binary and Hexadecimal results display */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-5 shadow-inner space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Binary</span>
                <span className="text-lg font-bold text-white font-mono">{binary || '---'}</span>
              </div>
              <div className="h-px bg-gray-700"></div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Hexadecimal</span>
                <span className="text-lg font-bold text-white font-mono">{hex || '---'}</span>
              </div>
            </div>

            {/* Clear button to reset all fields */}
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
                <ArrowRightLeft size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">About Converter</h2>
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
                  The Converter instantly converts decimal numbers to Binary (base-2) and Hexadecimal (base-16) formats. Enter any number and get both conversions at once.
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
                    Enter a decimal number in the input field
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                    Click "Convert" or press Enter
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                    View Binary and Hex results below
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
                    All conversions are saved in history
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
                  {['Decimal to Binary', 'Decimal to Hex', 'History', 'Persistent', 'Fast', 'Instant'].map((f) => (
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

      {/* ── Conversion History Section ── */}
      {history.length > 0 && (
        <div className="fade-in">
          <div className="flex items-center gap-2 mb-4">
            <Hash size={14} className="text-gray-400" />
            <p className="text-sm font-semibold text-gray-700">
              Conversion History ({history.length})
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.slice(0, visibleCount).map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
              >
                {/* History card header with decimal value and delete button */}
                <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                      <span className="text-sm font-bold text-purple-600">D</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        Decimal: {item.decimal}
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

                {/* Binary and Hex conversion results */}
                <div className="p-3 space-y-1.5">
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group">
                    <span className="text-xs text-gray-500 font-medium">Binary</span>
                    <span className="text-xs font-bold text-gray-800 group-hover:text-blue-600 transition-colors font-mono">{item.binary}</span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group">
                    <span className="text-xs text-gray-500 font-medium">Hex</span>
                    <span className="text-xs font-bold text-gray-800 group-hover:text-blue-600 transition-colors font-mono">{item.hex}</span>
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