/**
 * BMITool.jsx — Body Mass Index calculator tool.
 *
 * This component allows users to:
 * 1. Enter their weight (in kg) and height (in feet & inches)
 * 2. Calculate their BMI and display the health category
 * 3. Save BMI calculation history to localStorage for persistent storage
 * 4. View and delete past BMI calculations with pagination
 *
 * BMI is calculated using the formula: weight (kg) / height (m)²
 * Height is converted from feet & inches to meters for the calculation.
 *
 * History is stored in localStorage under 'bmi_history' and is also
 * loaded by the parent App.jsx for the global search feature.
 */

import { useState, useEffect } from 'react';
import { Activity, RotateCcw, Trash2, Hash, ChevronDown } from 'lucide-react';

/* ── Constants ── */

const STORAGE_KEY = 'bmi_history'; // localStorage key for BMI history
const ITEMS_PER_PAGE = 6;          // Number of history cards shown at once

/* ── Helper functions for localStorage persistence ── */

/** Loads BMI history from localStorage. Returns empty array on failure. */
function loadHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.warn('Failed to load BMI history:', e);
    return [];
  }
}

/** Persists the BMI history to localStorage. */
function saveHistory(history) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/**
 * Determines the BMI health category based on the BMI value.
 * Returns an object with label, text color, and background color classes.
 */
function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-500', bg: 'bg-blue-50' };
  if (bmi < 25) return { label: 'Normal', color: 'text-green-500', bg: 'bg-green-50' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-500', bg: 'bg-yellow-50' };
  return { label: 'Obese', color: 'text-red-500', bg: 'bg-red-50' };
}

export default function BMITool({ addNotification }) {
  /* ── State ── */

  const [weight, setWeight] = useState('');              // Weight in kilograms
  const [heightFeet, setHeightFeet] = useState('');      // Height in feet
  const [heightInches, setHeightInches] = useState('');  // Height in inches
  const [bmi, setBmi] = useState('');                    // Calculated BMI value
  const [category, setCategory] = useState(null);        // BMI category object { label, color, bg }
  const [history, setHistory] = useState(loadHistory);   // Saved BMI calculation history
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE); // History cards to show

  // Persist history to localStorage whenever it changes
  useEffect(() => {
    saveHistory(history);
  }, [history]);

  /**
   * Calculates BMI from weight (kg) and height (feet & inches).
   * Converts height from feet/inches to meters, then applies the BMI formula.
   * Creates a history entry and prepends it to the list.
   */
  const calculateBMI = () => {
    const w = parseFloat(weight);
    const ft = parseFloat(heightFeet) || 0;
    const inch = parseFloat(heightInches) || 0;

    // Validate inputs
    if (isNaN(w) || w <= 0) return;
    if (ft < 0 || inch < 0 || inch > 11) return;
    if (ft === 0 && inch === 0) return;

    // Convert feet & inches to meters (1 inch = 0.0254 meters)
    const totalInches = ft * 12 + inch;
    const h = totalInches * 0.0254;
    if (h <= 0) return;

    // BMI formula: weight (kg) / height (m)²
    const val = (w / (h * h)).toFixed(2);
    setBmi(val);

    const cat = getBMICategory(parseFloat(val));
    setCategory(cat);

    // Save this BMI calculation to history
    const entry = {
      id: Date.now(),
      weight: w,
      heightFeet: ft,
      heightInches: inch,
      heightDisplay: inch > 0 ? `${ft}'${inch}"` : `${ft}'0"`,
      bmi: val,
      category: cat.label,
      createdAt: new Date().toLocaleString(),
    };
    setHistory((prev) => [entry, ...prev]);

    // Trigger notification when a BMI is calculated
    if (addNotification) addNotification(`BMI: ${val} (${cat.label}) — ${w}kg / ${ft}'${inch}"`, 'BMI Tool');
  };

  /** Clears all inputs and results. */
  const clear = () => {
    setWeight('');
    setHeightFeet('');
    setHeightInches('');
    setBmi('');
    setCategory(null);
  };

  /** Removes a single history entry by its ID. */
  const deleteHistory = (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  /** Shows more history cards. */
  const loadMore = () => {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
  };

  return (
    <div className="fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* ── Left column: BMI calculator form and result display ── */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Activity size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">BMI Tool</h2>
                <p className="text-xs text-blue-100">Track your body mass index</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Weight input (kg) */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Weight (kg)</label>
              <input
                type="number"
                placeholder="70"
                min="0"
                value={weight}
                onChange={(e) => { setWeight(e.target.value); setBmi(''); setCategory(null); }}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/80 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-300 transition-all duration-300 text-lg font-medium text-center"
              />
            </div>

            {/* Height inputs (feet and inches) */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Height (Feet & Inches)</label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Feet"
                  min="0"
                  value={heightFeet}
                  onChange={(e) => { setHeightFeet(e.target.value); setBmi(''); setCategory(null); }}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/80 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-300 transition-all duration-300 text-lg font-medium text-center"
                />
                <input
                  type="number"
                  placeholder="Inches"
                  min="0"
                  max="11"
                  value={heightInches}
                  onChange={(e) => {
                    const val = e.target.value;
                    // Only allow inches between 0-11
                    if (val === '' || (parseFloat(val) >= 0 && parseFloat(val) <= 11)) {
                      setHeightInches(val);
                      setBmi('');
                      setCategory(null);
                    }
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/80 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-300 transition-all duration-300 text-lg font-medium text-center"
                />
              </div>
            </div>

            {/* Calculate BMI button */}
            <button
              onClick={calculateBMI}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white py-3 rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all duration-300 font-semibold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 active:scale-[0.98]"
            >
              <Activity size={16} />
              Calculate BMI
            </button>

            {/* BMI result display with category badge */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-5 shadow-inner">
              <div className="text-center">
                <p className="text-xs text-gray-400 mb-1 uppercase tracking-wider">Your BMI</p>
                <p className="text-4xl font-bold text-white tracking-tight font-mono">
                  {bmi || '---'}
                </p>
                {/* Category badge (only shown after calculation) */}
                {category && (
                  <span className={'inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ' + category.bg + ' ' + category.color}>
                    {category.label}
                  </span>
                )}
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
                <Activity size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">About BMI Tool</h2>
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
                  The BMI Tool calculates your Body Mass Index from weight (kg) and height (feet & inches). It shows your BMI value and health category.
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
                    Enter your weight in kilograms
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                    Enter your height in feet and inches
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                    Click "Calculate BMI"
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
                    View your BMI and category
                  </li>
                </ul>
              </div>
            </div>

            {/* BMI category reference */}
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0">
                <span className="text-purple-500 font-bold text-sm">3</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-1">BMI Categories</h3>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-medium">Underweight {'<'}18.5</span>
                  <span className="px-2 py-0.5 rounded-full bg-green-50 text-green-600 text-[10px] font-medium">Normal 18.5-24.9</span>
                  <span className="px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-600 text-[10px] font-medium">Overweight 25-29.9</span>
                  <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-[10px] font-medium">Obese 30+</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── BMI History Section ── */}
      {history.length > 0 && (
        <div className="fade-in">
          <div className="flex items-center gap-2 mb-4">
            <Hash size={14} className="text-gray-400" />
            <p className="text-sm font-semibold text-gray-700">
              BMI History ({history.length})
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.slice(0, visibleCount).map((item) => {
              const cat = getBMICategory(parseFloat(item.bmi));
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
                >
                  {/* History card header with BMI value and category color */}
                  <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className={'w-8 h-8 rounded-lg flex items-center justify-center ' + cat.bg}>
                        <span className={'text-xs font-bold ' + cat.color}>BMI</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">
                          BMI: {item.bmi}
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

                  {/* Weight, height, and category details */}
                  <div className="p-3 space-y-1.5">
                    <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group">
                      <span className="text-xs text-gray-500 font-medium">Weight</span>
                      <span className="text-xs font-bold text-gray-800 group-hover:text-blue-600 transition-colors">{item.weight} kg</span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group">
                      <span className="text-xs text-gray-500 font-medium">Height</span>
                      <span className="text-xs font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                        {/* Display height in feet/inches format, with fallbacks for legacy data */}
                        {item.heightDisplay
                          ? item.heightDisplay
                          : item.heightFeet != null
                            ? `${item.heightFeet}'${item.heightInches || 0}"`
                            : item.height
                              ? `${(item.height * 3.28084).toFixed(1)}'`
                              : '---'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group">
                      <span className="text-xs text-gray-500 font-medium">Category</span>
                      <span className={'text-xs font-bold group-hover:text-blue-600 transition-colors ' + cat.color}>{item.category}</span>
                    </div>
                  </div>
                </div>
              );
            })}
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