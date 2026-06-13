/**
 * TableGenerator.jsx — Multiplication table generator tool.
 *
 * This component allows users to:
 * 1. Enter a number and generate its multiplication table (1-10)
 * 2. Save generated tables to localStorage for persistent storage
 * 3. View all saved tables with row-level pagination
 * 4. Delete individual tables
 *
 * Tables are saved to localStorage under the key 'saas_saved_tables'
 * and are also passed up to the parent (App.jsx) via onTablesChange
 * so they can be searched from the global search bar.
 *
 * Props:
 *   onTablesChange — Callback that receives the updated list of saved tables
 */

import { useState, useEffect } from 'react';
import { Table2, Sparkles, RotateCcw, Trash2, Hash, ChevronDown, Info, BookOpen, Zap } from 'lucide-react';

/* ── Constants ── */

const STORAGE_KEY = 'saas_saved_tables'; // localStorage key for persisting tables
const ROWS_PER_PAGE = 10;                // Number of table rows shown initially per table
const TABLES_PER_PAGE = 6;               // Number of table cards shown initially

/* ── Helper functions for localStorage persistence ── */

/** Loads saved tables from localStorage. Returns empty array if nothing is saved or parsing fails. */
function loadSavedTables() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/** Saves the current tables array to localStorage as JSON. */
function saveSavedTables(tables) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tables));
}

export default function TableGenerator({ onTablesChange, addNotification }) {
  /* ── State ── */

  const [num, setNum] = useState('');                        // Number input value
  const [savedTables, setSavedTables] = useState(loadSavedTables); // All saved tables (loaded from localStorage)
  const [visibleRows, setVisibleRows] = useState({});         // Tracks how many rows are visible per table card
  const [visibleTables, setVisibleTables] = useState(TABLES_PER_PAGE); // How many table cards are displayed

  /**
   * Whenever savedTables changes:
   * 1. Persist to localStorage
   * 2. Notify parent component so search can index the tables
   */
  useEffect(() => {
    saveSavedTables(savedTables);
    if (onTablesChange) onTablesChange(savedTables);
  }, [savedTables, onTablesChange]);

  /* ── Core functions ── */

  /**
   * Generates a multiplication table for the entered number.
   * Prevents duplicate tables for the same number.
   * Adds the new table at the beginning of the saved list.
   */
  const generateTable = () => {
    const n = parseInt(num);
    if (isNaN(n)) return;
    // Don't create duplicate tables for the same number
    const exists = savedTables.find((t) => t.number === n);
    if (exists) return;

    // Build 10 rows: number × 1 through number × 10
    const rows = [];
    for (let i = 1; i <= 10; i++) {
      rows.push({ multiplier: i, result: n * i });
    }

    const newTable = {
      id: Date.now(),        // Unique ID based on timestamp
      number: n,
      rows,
      createdAt: new Date().toLocaleString(),
    };

    // Prepend new table to the list and set initial visible row count
    setSavedTables((prev) => [newTable, ...prev]);
    setVisibleRows((prev) => ({ ...prev, [newTable.id]: ROWS_PER_PAGE }));
    setNum(''); // Clear the input after generating

    // Trigger notification when a table is generated
    if (addNotification) addNotification(`Table of ${n} generated successfully`, 'Table Generator');
  };

  /** Removes a table from the saved list by its ID. */
  const deleteTable = (id) => {
    setSavedTables((prev) => prev.filter((t) => t.id !== id));
    setVisibleRows((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  /** Increases the number of visible rows for a specific table card. */
  const loadMoreRows = (tableId) => {
    setVisibleRows((prev) => ({
      ...prev,
      [tableId]: (prev[tableId] || ROWS_PER_PAGE) + ROWS_PER_PAGE,
    }));
  };

  /** Shows more table cards when there are more saved tables to display. */
  const loadMoreTables = () => {
    setVisibleTables((prev) => prev + TABLES_PER_PAGE);
  };

  /** Allows pressing Enter to generate the table. */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') generateTable();
  };

  return (
    <div className="fade-in">
      {/* ── Two-column layout: Form (left) + Tool description (right) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Left column: Number input and Generate button */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Table2 size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Table Generator</h2>
                <p className="text-xs text-blue-100">Generate multiplication tables instantly</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Enter a number
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="e.g. 7"
                  value={num}
                  onChange={(e) => setNum(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/80
                    focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400
                    placeholder:text-gray-400 transition-all duration-300 text-lg font-medium"
                />
                {/* Clear button appears only when input has a value */}
                {num && (
                  <button
                    onClick={() => setNum('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <RotateCcw size={16} />
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={generateTable}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white py-3 rounded-xl
                hover:from-blue-700 hover:to-blue-600 transition-all duration-300 font-semibold text-sm
                shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 active:scale-[0.98]"
            >
              <Sparkles size={16} />
              Generate Table
            </button>
          </div>
        </div>

        {/* Right column: Tool description and usage instructions */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 bg-gradient-to-r from-purple-600 to-pink-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Info size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">About This Tool</h2>
                <p className="text-xs text-purple-100">Learn how to use the Table Generator</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Explanation of what the tool does */}
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Zap size={16} className="text-blue-500" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-1">What it does</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  The Table Generator creates multiplication tables from 1 to 10 for any number you enter. 
                  It instantly generates all 10 rows and saves them for future reference.
                </p>
              </div>
            </div>

            {/* Step-by-step usage instructions */}
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                <BookOpen size={16} className="text-green-500" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-1">How to use</h3>
                <ul className="text-xs text-gray-500 leading-relaxed space-y-1.5">
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                    Enter any number in the input field
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                    Click "Generate Table" or press Enter
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                    View the table below with pagination
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
                    Click "See More" to load additional rows
                  </li>
                </ul>
              </div>
            </div>

            {/* Feature badges */}
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0">
                <Table2 size={16} className="text-purple-500" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-1">Features</h3>
                <div className="flex flex-wrap gap-1.5">
                  {['Persistent Storage', 'Delete Tables', 'Pagination', 'Responsive', 'Fast'].map((f) => (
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

      {/* ── Saved Tables Section ── */}
      {savedTables.length > 0 && (
        <div className="fade-in">
          <div className="flex items-center gap-2 mb-4">
            <Hash size={14} className="text-gray-400" />
            <p className="text-sm font-semibold text-gray-700">
              Saved Tables ({savedTables.length})
            </p>
          </div>

          {/* Grid of saved table cards with pagination */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedTables.slice(0, visibleTables).map((table) => {
              const currentVisible = visibleRows[table.id] || ROWS_PER_PAGE;
              const hasMore = currentVisible < table.rows.length;
              const visibleRowsList = table.rows.slice(0, currentVisible);

              return (
                <div
                  key={table.id}
                  className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
                >
                  {/* Card header: table number, creation date, and delete button */}
                  <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">{table.number}</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">Table of {table.number}</p>
                        <p className="text-[10px] text-gray-400">{table.createdAt}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteTable(table.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200"
                      title="Delete table"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {/* Multiplication rows with "See More" pagination */}
                  <div className="p-3 space-y-1.5">
                    {visibleRowsList.map((row, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-100
                          hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group"
                      >
                        <span className="text-xs text-gray-500 font-medium">
                          {table.number} × {row.multiplier}
                        </span>
                        <span className="text-xs font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                          {row.result}
                        </span>
                      </div>
                    ))}

                    {/* Load more rows button (if there are hidden rows) */}
                    {hasMore && (
                      <button
                        onClick={() => loadMoreRows(table.id)}
                        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg
                          bg-blue-50 text-blue-600 text-xs font-semibold
                          hover:bg-blue-100 transition-all duration-200"
                      >
                        <ChevronDown size={14} />
                        See More ({table.rows.length - currentVisible} remaining)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load more table cards button */}
          {visibleTables < savedTables.length && (
            <div className="flex justify-center mt-6">
              <button
                onClick={loadMoreTables}
                className="flex items-center gap-2 px-6 py-3 rounded-xl
                  bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold
                  shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40
                  hover:from-blue-700 hover:to-blue-600 transition-all duration-300 active:scale-[0.98]"
              >
                <ChevronDown size={16} />
                See More ({savedTables.length - visibleTables} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}