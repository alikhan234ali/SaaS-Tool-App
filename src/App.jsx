/**
 * App.jsx — Root component of the SaaS Tools Dashboard application.
 * Manages tool navigation, search, notifications, settings, user menu, and responsive layout.
 */

import { useState, useEffect, useRef } from 'react';
import { Search, Bell, Settings, ChevronDown, Grid3X3, Calculator as CalculatorIcon, ArrowRightLeft, Heart, Check, User, LogOut, Sun, Moon, Monitor, Menu, X } from 'lucide-react';
import Sidebar from './components/layout/Sidebar';
import TableGenerator from './components/tools/TableGenerator';
import Calculator from './components/tools/Calculator';
import Converter from './components/tools/Converter';
import BMITool from './components/tools/BMITool';

export default function App() {
  const toolNames = { table: 'Table Generator', calc: 'Calculator', convert: 'Converter', bmi: 'BMI Tool' };
  const toolIcons = { table: Grid3X3, calc: CalculatorIcon, convert: ArrowRightLeft, bmi: Heart };
  const toolDescriptions = { table: 'Generate multiplication tables instantly', calc: 'Perform quick calculations', convert: 'Convert between number systems', bmi: 'Track your body mass index' };

  const [activeTool, setActiveTool] = useState('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedTables, setSavedTables] = useState([]);
  const [calcHistory, setCalcHistory] = useState([]);
  const [convertHistory, setConvertHistory] = useState([]);
  const [bmiHistory, setBmiHistory] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [theme, setTheme] = useState('light');
  const [fontSize, setFontSize] = useState('medium');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const notifRef = useRef(null);
  const settingsRef = useRef(null);
  const userRef = useRef(null);

  const addNotification = (message, tool) => {
    setNotifications((prev) => [{ id: Date.now(), message, tool, time: new Date().toLocaleTimeString(), read: false }, ...prev]);
  };
  const markAsRead = (id) => setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  const markAllAsRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const clearNotifications = () => setNotifications([]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (settingsRef.current && !settingsRef.current.contains(e.target)) setShowSettings(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToolChange = (toolId) => { setActiveTool(toolId); setSidebarOpen(false); };
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    try { const ch = localStorage.getItem('calc_history'); if (ch) setCalcHistory(JSON.parse(ch)); } catch (e) { /* ignore */ }
    try { const cv = localStorage.getItem('convert_history'); if (cv) setConvertHistory(JSON.parse(cv)); } catch (e) { /* ignore */ }
    try { const bh = localStorage.getItem('bmi_history'); if (bh) setBmiHistory(JSON.parse(bh)); } catch (e) { /* ignore */ }
  }, [activeTool]);

  const q = searchQuery.toLowerCase().trim();
  const savedTableResults = q ? savedTables.filter((t) => ('table of ' + t.number).includes(q) || ('' + t.number).includes(q)).map((t) => ({ id: 'saved-table-' + t.id, name: 'Table of ' + t.number, icon: '\uD83D\uDCCA', tool: 'table', data: t.rows.map((r) => t.number + ' x ' + r.multiplier + ' = ' + r.result).join('\n') })) : [];
  const savedCalcResults = q ? calcHistory.filter((c) => (c.n1 + ' ' + c.op + ' ' + c.n2 + ' ' + c.result).toLowerCase().includes(q)).map((c) => ({ id: 'saved-calc-' + c.id, name: c.n1 + ' ' + c.op + ' ' + c.n2 + ' = ' + c.result, icon: '\u2795', tool: 'calc', data: c.n1 + ' ' + c.op + ' ' + c.n2 + ' = ' + c.result })) : [];
  const savedConvertResults = q ? convertHistory.filter((c) => (c.decimal + ' ' + c.binary + ' ' + c.hex).toLowerCase().includes(q)).map((c) => ({ id: 'saved-convert-' + c.id, name: 'Decimal ' + c.decimal + ' = Hex ' + c.hex, icon: '\uD83D\uDD22', tool: 'convert', data: 'Decimal: ' + c.decimal + '\nBinary: ' + c.binary + '\nHex: ' + c.hex })) : [];
  const savedBmiResults = q ? bmiHistory.filter((b) => (b.weight + ' ' + b.height + ' ' + b.bmi + ' ' + b.category).toLowerCase().includes(q)).map((b) => ({ id: 'saved-bmi-' + b.id, name: 'BMI: ' + b.bmi + ' (' + b.category + ')', icon: '\uD83C\uDFCB\uFE0F', tool: 'bmi', data: 'Weight: ' + b.weight + 'kg | Height: ' + b.height + 'm\nBMI: ' + b.bmi + ' | Category: ' + b.category })) : [];
  const searchResults = q ? [...savedTableResults, ...savedCalcResults, ...savedConvertResults, ...savedBmiResults] : [];

  const handleSearchSelect = (tool) => { if (tool.tool) setActiveTool(tool.tool); else setActiveTool(tool.id); setSearchQuery(''); };

  const renderTool = () => {
    switch (activeTool) {
      case 'table': return <TableGenerator onTablesChange={setSavedTables} addNotification={addNotification} />;
      case 'calc': return <Calculator addNotification={addNotification} />;
      case 'convert': return <Converter addNotification={addNotification} />;
      case 'bmi': return <BMITool addNotification={addNotification} />;
      default: return <TableGenerator onTablesChange={setSavedTables} addNotification={addNotification} />;
    }
  };

  const ActiveIcon = toolIcons[activeTool];

  return (
    <div className="bg-gray-100 flex min-h-screen">
      <Sidebar activeTool={activeTool} onToolChange={handleToolChange} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* ── Header ── */}
        <header className="bg-white/80 backdrop-blur-xl border-b border-gray-200/60 sticky top-0 z-40">
          <div className="px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
            <div className="flex items-center justify-between gap-2 sm:gap-4">
              {/* Left: hamburger + tool icon + title */}
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden flex-shrink-0 w-9 h-9 rounded-xl bg-gray-50 border border-gray-200 items-center justify-center text-gray-500 hover:bg-gray-100 transition-all duration-200 flex">
                  <Menu size={18} strokeWidth={2} />
                </button>
                {ActiveIcon && (
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/20 flex-shrink-0">
                    <ActiveIcon size={18} strokeWidth={2} />
                  </div>
                )}
                <div className="min-w-0">
                  <h1 className="text-base sm:text-xl font-bold text-gray-900 tracking-tight truncate">{toolNames[activeTool] || 'Dashboard'}</h1>
                  <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 truncate hidden sm:block">{toolDescriptions[activeTool]}</p>
                </div>
              </div>

              {/* Right: search (desktop) + actions */}
              <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
                {/* Desktop search bar */}
                <div className="relative group hidden sm:block">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search tools..." className="pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/80 text-sm w-48 lg:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-400 transition-all duration-300" />
                  {searchQuery.trim() && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50 w-72 lg:w-80">
                      {searchResults.length > 0 ? (
                        <div className="max-h-64 overflow-y-auto">
                          <p className="px-4 py-2 text-[10px] uppercase tracking-wider text-gray-400 font-semibold border-b border-gray-100">{searchResults.length} result{searchResults.length > 1 ? 's' : ''} found</p>
                          {searchResults.map((tool) => (
                            <button key={tool.id} onClick={() => handleSearchSelect(tool)} className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-b-0">
                              <span className="text-lg mt-0.5">{tool.icon}</span>
                              <div className="flex-1 min-w-0">
                                <span className="text-sm font-bold text-gray-800">{tool.name}</span>
                                <p className="text-xs text-gray-500 mt-1 leading-relaxed whitespace-pre-line">{tool.data}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-6 text-center"><p className="text-sm text-gray-400">No matching tools found</p></div>
                      )}
                    </div>
                  )}
                </div>

                {/* Notification bell */}
                <div className="relative" ref={notifRef}>
                  <button onClick={() => { setShowNotifications(!showNotifications); setShowSettings(false); setShowUserMenu(false); }} className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200">
                    <Bell size={18} strokeWidth={2} />
                    {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full border-2 border-white flex items-center justify-center"><span className="text-[8px] text-white font-bold">{unreadCount > 9 ? '9+' : unreadCount}</span></span>}
                  </button>
                  {showNotifications && (
                    <div className="fixed sm:absolute inset-x-4 sm:inset-x-auto sm:right-0 sm:left-auto 'sm:w-80' top-16 sm:top-auto sm:mt-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50 sm:w-80">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-bold text-gray-800">Notifications</p>
                        <div className="flex items-center gap-2">
                          {notifications.length > 0 && (<><button onClick={markAllAsRead} className="text-[10px] text-blue-500 hover:text-blue-700 font-semibold">Mark all read</button><button onClick={clearNotifications} className="text-[10px] text-red-500 hover:text-red-700 font-semibold">Clear all</button></>)}
                        </div>
                      </div>
                      {notifications.length > 0 ? (
                        <div className="max-h-72 overflow-y-auto">
                          {notifications.map((notif) => (
                            <div key={notif.id} onClick={() => markAsRead(notif.id)} className={"flex items-start gap-3 px-4 py-3 border-b border-gray-50 last:border-b-0 cursor-pointer transition-colors " + (notif.read ? 'bg-white hover:bg-gray-50' : 'bg-blue-50/50 hover:bg-blue-50')}>
                              <div className="mt-1 flex-shrink-0">{notif.read ? <Check size={12} className="text-gray-400" /> : <div className="w-2 h-2 rounded-full bg-blue-500" />}</div>
                              <div className="flex-1 min-w-0">
                                <p className={"text-xs leading-relaxed " + (notif.read ? 'text-gray-500' : 'text-gray-800 font-medium')}>{notif.message}</p>
                                <div className="flex items-center gap-2 mt-1"><span className="text-[10px] text-gray-400">{notif.tool}</span><span className="text-[10px] text-gray-300">{"\u2022"}</span><span className="text-[10px] text-gray-400">{notif.time}</span></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-8 text-center"><Bell size={24} className="mx-auto text-gray-300 mb-2" /><p className="text-sm text-gray-400">No notifications yet</p></div>
                      )}
                    </div>
                  )}
                </div>

                {/* Settings icon */}
                <div className="relative" ref={settingsRef}>
                  <button onClick={() => { setShowSettings(!showSettings); setShowUserMenu(false); }} className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200">
                    <Settings size={18} strokeWidth={2} />
                  </button>
                  {showSettings && (
                    <div className="fixed sm:absolute inset-x-4 sm:inset-x-auto sm:right-0 sm:left-auto sm:w-72 top-16 sm:top-auto sm:mt-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-gray-100"><p className="text-sm font-bold text-gray-800">Settings</p></div>
                      <div className="p-4 space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">Theme</label>
                          <div className="grid grid-cols-3 gap-2">
                            {[{ id: 'light', label: 'Light', icon: Sun }, { id: 'dark', label: 'Dark', icon: Moon }, { id: 'system', label: 'System', icon: Monitor }].map((t) => (
                              <button key={t.id} onClick={() => setTheme(t.id)} className={"flex flex-col items-center gap-1 py-2 px-2 rounded-lg border transition-all duration-200 " + (theme === t.id ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 hover:border-gray-300 text-gray-500')}>
                                <t.icon size={16} /><span className="text-[10px] font-medium">{t.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">Font Size</label>
                          <div className="grid grid-cols-3 gap-2">
                            {['small', 'medium', 'large'].map((size) => (
                              <button key={size} onClick={() => setFontSize(size)} className={"py-2 px-2 rounded-lg border text-xs font-medium capitalize transition-all duration-200 " + (fontSize === size ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 hover:border-gray-300 text-gray-500')}>{size}</button>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Notifications</label>
                          <button onClick={() => setNotificationsEnabled(!notificationsEnabled)} className={"w-10 h-5 rounded-full transition-all duration-200 " + (notificationsEnabled ? 'bg-blue-500' : 'bg-gray-300')}>
                            <div className={"w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-200 " + (notificationsEnabled ? 'translate-x-5' : 'translate-x-0.5')} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-px h-6 sm:h-8 bg-gray-200 mx-0.5 sm:mx-1 hidden sm:block" />

                {/* User dropdown */}
                <div className="relative" ref={userRef}>
                  <button onClick={() => { setShowUserMenu(!showUserMenu); setShowSettings(false); }} className="flex items-center gap-2 sm:gap-2.5 pl-1.5 sm:pl-2 pr-2 sm:pr-3.5 py-1.5 rounded-xl hover:bg-gray-50 transition-all duration-200 group">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-purple-500/20">U</div>
                    <div className="text-left hidden md:block"><p className="text-sm font-semibold text-gray-800 leading-tight">User</p><p className="text-[10px] text-gray-400">Free Plan</p></div>
                    <ChevronDown size={14} className={"text-gray-400 transition-transform duration-200 hidden sm:block " + (showUserMenu ? 'rotate-180' : '')} />
                  </button>
                  {showUserMenu && (
                    <div className="fixed sm:absolute inset-x-4 sm:inset-x-auto sm:right-0 sm:left-auto sm:w-64 top-16 sm:top-auto sm:mt-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-md">U</div>
                          <div><p className="text-sm font-bold text-gray-800">User</p><p className="text-[10px] text-gray-500">user@example.com</p></div>
                        </div>
                      </div>
                      <div className="py-1">
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors"><User size={16} className="text-gray-400" /><span className="text-sm text-gray-700">My Profile</span></button>
                        <button onClick={() => { setShowSettings(true); setShowUserMenu(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors"><Settings size={16} className="text-gray-400" /><span className="text-sm text-gray-700">Settings</span></button>
                        <div className="border-t border-gray-100 my-1" />
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-red-50 transition-colors"><LogOut size={16} className="text-red-400" /><span className="text-sm text-red-600">Sign Out</span></button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── Mobile search bar (below header) ── */}
          <div className="sm:hidden px-4 pb-3">
            <div className="relative group">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search tools..." className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/80 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-400 transition-all duration-300" />
              {searchQuery.trim() && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    <div className="max-h-64 overflow-y-auto">
                      <p className="px-4 py-2 text-[10px] uppercase tracking-wider text-gray-400 font-semibold border-b border-gray-100">{searchResults.length} result{searchResults.length > 1 ? 's' : ''} found</p>
                      {searchResults.map((tool) => (
                        <button key={tool.id} onClick={() => handleSearchSelect(tool)} className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-b-0">
                          <span className="text-lg mt-0.5">{tool.icon}</span>
                          <div className="flex-1 min-w-0">
                            <span className="text-sm font-bold text-gray-800">{tool.name}</span>
                            <p className="text-xs text-gray-500 mt-1 leading-relaxed whitespace-pre-line">{tool.data}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-6 text-center"><p className="text-sm text-gray-400">No matching tools found</p></div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 flex-1" key={activeTool}>{renderTool()}</div>
      </div>
    </div>
  );
}