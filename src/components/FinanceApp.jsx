import { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar,
} from "recharts";
import {
  Wallet, TrendingDown, LayoutDashboard,
  Receipt, BarChart2, Utensils, Car, ShoppingBag,
  Trash2, Pencil, RefreshCw, Plus, ChevronRight,
  Bell, Search, Menu, X, Zap, Eye, EyeOff, LogOut,
  UserPlus, LogIn,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────────── */
/* SHARED STYLES (injected once)                                        */
/* ─────────────────────────────────────────────────────────────────── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:      #0a0b0f;
    --surface: #111318;
    --card:    #16181f;
    --border:  rgba(255,255,255,.07);
    --text:    #e8eaf2;
    --muted:   #5a5f7a;
    --accent:  #6366f1;
    --accent2: #a855f7;
    --green:   #10b981;
    --red:     #f43f5e;
    --orange:  #f97316;
  }

  html, body { height: 100%; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'Syne', sans-serif;
    /* 🔧 FIXED: prevent horizontal scroll on mobile */
    overflow-x: hidden;
  }

  /* ── scrollbar ─────────────────────────────────────── */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 99px; }

  /* ── animations ────────────────────────────────────── */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(22px); }
    to   { opacity: 1; transform: translateY(0);    }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes pulse-ring {
    0%   { box-shadow: 0 0 0 0   rgba(99,102,241,.4); }
    70%  { box-shadow: 0 0 0 10px rgba(99,102,241,0); }
    100% { box-shadow: 0 0 0 0   rgba(99,102,241,0); }
  }

  /* ── layout ────────────────────────────────────────── */
  .app-shell { display: flex; min-height: 100vh; }

  /* ✅ FIXED: single sidebar rule, no duplicate */
  .sidebar {
    width: 240px;
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    position: fixed;
    top: 0; left: 0;
    height: 100vh;
    z-index: 50;
    transition: transform .3s cubic-bezier(.4,0,.2,1);
  }
  .main-area {
    flex: 1;
    margin-left: 240px;
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    /* 🔧 FIXED: prevent child overflow from escaping */
    min-width: 0;
    overflow-x: hidden;
  }

  /* ✅ FIXED: hamburger via class, not inline style + !important hack */
  .menu-toggle { display: none; }

  @media (max-width: 768px) {
    .sidebar    { transform: translateX(-100%); }
    .sidebar.open { transform: translateX(0); }
    .main-area  { margin-left: 0; }
    .menu-toggle { display: flex; }
  }

  /* ── overlay ───────────────────────────────────────── */
  .overlay {
    display: none;
    position: fixed; inset: 0;
    background: rgba(0,0,0,.6);
    z-index: 45;
    animation: fadeIn .2s ease;
  }
  .overlay.show { display: block; }

  /* ── nav items ─────────────────────────────────────── */
  .nav-item {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 16px; border-radius: 10px;
    cursor: pointer; color: var(--muted);
    font-size: 14px; font-weight: 500;
    transition: all .2s; margin: 2px 8px;
    user-select: none;
  }
  .nav-item:hover  { background: rgba(255,255,255,.05); color: var(--text); }
  .nav-item.active { background: rgba(99,102,241,.15); color: var(--accent); }

  /* ── topbar ────────────────────────────────────────── */
  .topbar {
    height: 64px;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center;
    /* 🔧 FIXED: reduced padding on mobile via clamp */
    padding: 0 clamp(12px, 3vw, 24px);
    gap: 12px;
    background: var(--surface);
    position: sticky; top: 0; z-index: 40;
    /* 🔧 FIXED: prevent search bar from overflowing */
    overflow: hidden;
  }

  /* 🔧 UPDATED: search bar shrinks gracefully */
  .topbar-search {
    display: flex; align-items: center; gap: 8px;
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 10px; padding: 8px 14px;
    /* flex-shrink so it yields space to right controls */
    flex: 1; min-width: 0; max-width: 320px;
  }
  .topbar-search span {
    font-size: 13px; color: var(--muted);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .topbar-right {
    margin-left: auto;
    display: flex; align-items: center; gap: 10px;
    flex-shrink: 0;
  }
  /* hide "Live" label on very small screens */
  @media (max-width: 420px) { .live-label { display: none; } }

  /* ── cards ─────────────────────────────────────────── */
  .card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 16px; padding: 20px;
  }

  /* ── summary grid ──────────────────────────────────── */
  /* 🔧 UPDATED: 3 → 2 → 1 column breakpoints */
  .summary-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  @media (max-width: 900px) {
    .summary-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 540px) {
    .summary-grid { grid-template-columns: 1fr; }
  }

  .summary-card {
    border-radius: 18px; padding: 22px;
    position: relative; overflow: hidden;
    border: 1px solid var(--border);
  }
  .summary-card::before {
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(circle at 80% 20%, var(--glow-color, rgba(99,102,241,.2)) 0%, transparent 60%);
    pointer-events: none;
  }

  /* ── charts grid ───────────────────────────────────── */
  .charts-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  .charts-grid .span-2 { grid-column: span 2; }
  @media (max-width: 900px) {
    .charts-grid            { grid-template-columns: 1fr; }
    .charts-grid .span-2    { grid-column: span 1; }
  }

  /* ── section header ────────────────────────────────── */
  .section-header {
    display: flex; align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
    /* 🔧 FIXED: wrap on narrow cards */
    flex-wrap: wrap;
  }
  .section-title { font-size: 15px; font-weight: 700; color: var(--text); }
  .section-sub   { font-size: 12px; color: var(--muted); margin-top: 2px; }

  /* 🔧 UPDATED: filter row wraps on small screens */
  .filter-row {
    display: flex; align-items: center; gap: 8px;
    flex-wrap: wrap;
  }

  /* ── table ─────────────────────────────────────────── */
  .exp-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .exp-table th {
    color: var(--muted); font-weight: 500;
    padding: 10px 12px; text-align: left;
    border-bottom: 1px solid var(--border);
    white-space: nowrap;
  }
  .exp-table td {
    padding: 12px; border-bottom: 1px solid rgba(255,255,255,.04);
    vertical-align: middle;
  }
  .exp-table tr:hover td { background: rgba(255,255,255,.025); }

  /* ── inputs ────────────────────────────────────────── */
  .fi {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    color: var(--text);
    padding: 11px 14px;
    font-family: 'Syne', sans-serif;
    font-size: 14px;
    width: 100%;
    outline: none;
    transition: border .2s, box-shadow .2s;
    /* ✅ FIXED: date input dark-mode calendar */
    color-scheme: dark;
  }
  .fi:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(99,102,241,.15);
  }
  .fi::placeholder { color: var(--muted); }

  /* ✅ FIXED: select arrow restored after appearance:none */
  select.fi {
    appearance: none;
    cursor: pointer;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%235a5f7a' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 36px;
  }

  /* ── form grid ─────────────────────────────────────── */
  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  @media (max-width: 600px) { .form-grid { grid-template-columns: 1fr; } }

  /* ── buttons ───────────────────────────────────────── */
  .btn-accent {
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    color: #fff; border: none; border-radius: 10px;
    padding: 11px 20px;
    font-family: 'Syne', sans-serif; font-weight: 600; font-size: 14px;
    cursor: pointer; transition: opacity .2s, transform .15s;
    display: inline-flex; align-items: center; gap: 7px;
    white-space: nowrap;
  }
  .btn-accent:hover  { opacity: .88; transform: translateY(-1px); }
  .btn-accent:active { transform: scale(.97); }

  .btn-ghost {
    background: transparent;
    border: 1px solid var(--border); color: var(--muted);
    border-radius: 8px; padding: 7px 12px;
    font-family: 'Syne', sans-serif; font-size: 13px;
    cursor: pointer; transition: all .2s;
    display: inline-flex; align-items: center; gap: 6px;
    white-space: nowrap;
  }
  .btn-ghost:hover { border-color: var(--accent); color: var(--accent); }

  .btn-icon {
    background: transparent; border: none; cursor: pointer;
    border-radius: 7px; padding: 6px; transition: background .2s;
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--muted);
  }
  .btn-icon:hover { background: rgba(255,255,255,.07); color: var(--text); }

  /* 🔧 UPDATED: action buttons wrap on mobile */
  .form-actions {
    display: flex; gap: 10px; margin-top: 14px; flex-wrap: wrap;
  }

  /* ── badge ─────────────────────────────────────────── */
  .badge {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 3px 10px; border-radius: 99px;
    font-size: 11px; font-weight: 600;
  }

  /* ── mono ──────────────────────────────────────────── */
  .mono { font-family: 'DM Mono', monospace; }

  /* ── glow dot ──────────────────────────────────────── */
  .glow-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: var(--green);
    animation: pulse-ring 2s infinite;
    flex-shrink: 0;
  }

  /* ── subtotal pill ─────────────────────────────────── */
  .subtotal-pill {
    background: linear-gradient(135deg, rgba(99,102,241,.2), rgba(168,85,247,.2));
    border: 1px solid rgba(99,102,241,.35);
    border-radius: 12px; padding: 12px 20px;
    display: flex; align-items: center; gap: 12px;
    flex-wrap: wrap;
  }

  /* ── main padding responsive ───────────────────────── */
  /* 🔧 FIXED: 24px → clamp so 320px screens don't overflow */
  .page-main {
    flex: 1;
    padding: clamp(12px, 4vw, 24px);
    overflow-y: auto;
    overflow-x: hidden;
  }

  /* ── auth pages ────────────────────────────────────── */
  .auth-shell {
    min-height: 100vh;
    display: flex; align-items: center; justify-content: center;
    padding: 24px;
    background: var(--bg);
    /* subtle mesh */
    background-image:
      radial-gradient(ellipse at 20% 50%, rgba(99,102,241,.08) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 20%, rgba(168,85,247,.06) 0%, transparent 50%);
    animation: fadeIn .4s ease;
  }
  .auth-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: clamp(24px, 5vw, 40px);
    width: 100%; max-width: 420px;
  }
  .auth-logo {
    display: flex; align-items: center; gap: 10px;
    margin-bottom: 32px;
  }
  .auth-logo-icon {
    width: 40px; height: 40px; border-radius: 12px;
    background: linear-gradient(135deg, #6366f1, #a855f7);
    display: flex; align-items: center; justify-content: center;
  }
  .auth-title   { font-size: 22px; font-weight: 800; margin-bottom: 6px; }
  .auth-sub     { font-size: 13px; color: var(--muted); margin-bottom: 28px; }
  .auth-label   { font-size: 12px; font-weight: 600; color: var(--muted);
                  text-transform: uppercase; letter-spacing: .5px; margin-bottom: 6px; display: block; }
  .auth-field   { position: relative; margin-bottom: 16px; }
  .auth-eye     { position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
                  background: none; border: none; cursor: pointer; color: var(--muted);
                  padding: 4px; display: flex; }
  .auth-divider {
    text-align: center; font-size: 12px; color: var(--muted);
    margin: 20px 0; position: relative;
  }
  .auth-divider::before, .auth-divider::after {
    content: ''; position: absolute; top: 50%;
    width: calc(50% - 20px); height: 1px;
    background: var(--border);
  }
  .auth-divider::before { left: 0; }
  .auth-divider::after  { right: 0; }
  .auth-switch {
    text-align: center; font-size: 13px; color: var(--muted); margin-top: 20px;
  }
  .auth-switch button {
    background: none; border: none; color: var(--accent);
    font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 600;
    cursor: pointer; padding: 0 4px;
  }
  .auth-switch button:hover { text-decoration: underline; }
  .auth-error {
    background: rgba(244,63,94,.1); border: 1px solid rgba(244,63,94,.25);
    border-radius: 10px; padding: 10px 14px;
    font-size: 13px; color: var(--red); margin-bottom: 16px;
  }
`;

/* ─────────────────────────────────────────────────────────────────── */
/* HELPERS                                                              */
/* ─────────────────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fadeUp 0.55s cubic-bezier(.22,1,.36,1) ${delay}s both`,
});

const CATEGORY_META = {
  food:      { icon: Utensils,    color: "#f97316", bg: "rgba(249,115,22,.15)"  },
  transport: { icon: Car,         color: "#06b6d4", bg: "rgba(6,182,212,.15)"   },
  shopping:  { icon: ShoppingBag, color: "#a855f7", bg: "rgba(168,85,247,.15)"  },
  default:   { icon: Receipt,     color: "#6366f1", bg: "rgba(99,102,241,.15)"  },
};
const getCatMeta = (cat) => CATEGORY_META[cat?.toLowerCase()] ?? CATEGORY_META.default;

const PIE_COLORS = ["#6366f1","#f97316","#06b6d4","#a855f7","#10b981","#f43f5e"];

/* ─────────────────────────────────────────────────────────────────── */
/* AUTH PAGES                                                           */
/* ─────────────────────────────────────────────────────────────────── */

// ✅ NEW: Login Page
function LoginPage({ onLogin, onGoSignup }) {
  const [form, setForm]       = useState({ email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError]     = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit() {
    if (!form.email || !form.password) {
      setError("Please fill in all fields.");
      return;
    }
    const saved = JSON.parse(localStorage.getItem("ff_users") || "[]");
    const user  = saved.find(u => u.email === form.email && u.password === form.password);
    if (!user) {
      setError("Invalid email or password.");
      return;
    }
    localStorage.setItem("ff_session", JSON.stringify(user));
    onLogin(user);
  }

  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ animation: "fadeUp .45s cubic-bezier(.22,1,.36,1) both" }}>
        <div className="auth-logo">
          <div className="auth-logo-icon"><Zap size={20} color="#fff" /></div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800 }}>FinFlow</div>
            <div style={{ fontSize: 11, color: "var(--muted)" }}>Budget Tracker</div>
          </div>
        </div>

        <div className="auth-title">Welcome back 👋</div>
        <div className="auth-sub">Sign in to your account to continue</div>

        {error && <div className="auth-error">{error}</div>}

        <div className="auth-field">
          <label className="auth-label">Email</label>
          <input
            className="fi"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>

        <div className="auth-field">
          <label className="auth-label">Password</label>
          <div style={{ position: "relative" }}>
            <input
              className="fi"
              type={showPwd ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              style={{ paddingRight: 40 }}
              autoComplete="current-password"
            />
            <button className="auth-eye" onClick={() => setShowPwd(!showPwd)} type="button">
              {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button className="btn-accent" style={{ width: "100%", justifyContent: "center", marginTop: 4 }}
          onClick={handleSubmit}>
          <LogIn size={16} /> Sign In
        </button>

        <div className="auth-divider">or</div>

        <div className="auth-switch">
          Don't have an account?
          <button onClick={onGoSignup}>Create one</button>
        </div>
      </div>
    </div>
  );
}

// ✅ NEW: Signup Page
function SignupPage({ onSignup, onGoLogin }) {
  const [form, setForm]       = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError]     = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit() {
    if (!form.name || !form.email || !form.password || !form.confirm) {
      setError("Please fill in all fields."); return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters."); return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match."); return;
    }
    const saved = JSON.parse(localStorage.getItem("ff_users") || "[]");
    if (saved.find(u => u.email === form.email)) {
      setError("An account with that email already exists."); return;
    }
    const user = { name: form.name, email: form.email, password: form.password };
    saved.push(user);
    localStorage.setItem("ff_users", JSON.stringify(saved));
    localStorage.setItem("ff_session", JSON.stringify(user));
    onSignup(user);
  }

  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ animation: "fadeUp .45s cubic-bezier(.22,1,.36,1) both" }}>
        <div className="auth-logo">
          <div className="auth-logo-icon"><Zap size={20} color="#fff" /></div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800 }}>FinFlow</div>
            <div style={{ fontSize: 11, color: "var(--muted)" }}>Budget Tracker</div>
          </div>
        </div>

        <div className="auth-title">Create account</div>
        <div className="auth-sub">Start tracking your finances today</div>

        {error && <div className="auth-error">{error}</div>}

        {[
          { label: "Full Name",        name: "name",     type: "text",     placeholder: "John Doe" },
          { label: "Email",            name: "email",    type: "email",    placeholder: "you@example.com" },
        ].map(({ label, name, type, placeholder }) => (
          <div className="auth-field" key={name}>
            <label className="auth-label">{label}</label>
            <input className="fi" type={type} name={name}
              value={form[name]} onChange={handleChange} placeholder={placeholder} />
          </div>
        ))}

        {["password", "confirm"].map((field) => (
          <div className="auth-field" key={field}>
            <label className="auth-label">{field === "password" ? "Password" : "Confirm Password"}</label>
            <div style={{ position: "relative" }}>
              <input
                className="fi"
                type={showPwd ? "text" : "password"}
                name={field}
                value={form[field]}
                onChange={handleChange}
                placeholder="••••••••"
                style={{ paddingRight: 40 }}
              />
              {field === "password" && (
                <button className="auth-eye" onClick={() => setShowPwd(!showPwd)} type="button">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              )}
            </div>
          </div>
        ))}

        <button className="btn-accent" style={{ width: "100%", justifyContent: "center", marginTop: 4 }}
          onClick={handleSubmit}>
          <UserPlus size={16} /> Create Account
        </button>

        <div className="auth-divider">or</div>

        <div className="auth-switch">
          Already have an account?
          <button onClick={onGoLogin}>Sign in</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* EMPTY STATE HELPER                                                   */
/* ─────────────────────────────────────────────────────────────────── */
function EmptyState({ label }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", height: 140, gap: 10, color: "var(--muted)",
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: "rgba(255,255,255,.04)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Receipt size={20} color="var(--muted)" />
      </div>
      <span style={{ fontSize: 13 }}>{label}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* MAIN DASHBOARD                                                        */
/* ─────────────────────────────────────────────────────────────────── */
function Dashboard({ user, onLogout }) {

  const [expenseList, setexpenseList] = useState([]);
  const [userExpense, setuserExpense] = useState({
    ExpenseName: "", ExpenseCost: "", ExpenseCategory: "", ExpenseDate: "",
  });
  const [subtotal, setSubtotal]           = useState("");
  const [checkDropDown, setCheckDropDown] = useState("");

  useEffect(() => {
    let expensesInStorage = localStorage.getItem("expenses");
    if (expensesInStorage != null) {
      expensesInStorage = JSON.parse(expensesInStorage);
      setexpenseList(expensesInStorage);
    }
  }, []);

  function fun(e) {
    setuserExpense({ ...userExpense, [e.target.name]: e.target.value });
  }

  function addit() {
    const obj = {
      id: "•",
      ExpenseName:     userExpense.ExpenseName,
      ExpenseCost:     userExpense.ExpenseCost,
      ExpenseCategory: userExpense.ExpenseCategory,
      ExpenseDate:     userExpense.ExpenseDate,
    };
    const newExpenseList = [...expenseList, obj];
    setexpenseList(newExpenseList);
    setuserExpense({ ExpenseName: "", ExpenseCost: "", ExpenseCategory: "", ExpenseDate: "" });
    localStorage.setItem("expenses", JSON.stringify(newExpenseList));
  }

  function deleteit(index) {
    const newExpenseList = [...expenseList];
    newExpenseList.splice(index, 1);
    setexpenseList(newExpenseList);
    localStorage.setItem("expenses", JSON.stringify(newExpenseList));
  }

  function edit(index) {
    setuserExpense(expenseList[index]);
    localStorage.setItem("expenses", JSON.stringify(expenseList));
  }

  function update(index) {
    const obj = {
      id: "•",
      ExpenseName:     userExpense.ExpenseName,
      ExpenseCost:     userExpense.ExpenseCost,
      ExpenseCategory: userExpense.ExpenseCategory,
      ExpenseDate:     userExpense.ExpenseDate,
    };
    expenseList.splice(index, 1, obj);
    setexpenseList([...expenseList]);
    setuserExpense({ ExpenseName: "", ExpenseCost: "", ExpenseCategory: "", ExpenseDate: "" });
    localStorage.setItem("expenses", JSON.stringify(expenseList));
  }

  function subtotalfn() {
    let sum = 0;
    expenseList.forEach((expense) => {
      sum = parseInt(sum) + parseInt(expense.ExpenseCost || 0);
    });
    setSubtotal(sum);
  }

  function deleteAllThis() {
    setexpenseList([]);
    // ✅ FIXED: was saving old reference; now saves empty array explicitly
    localStorage.setItem("expenses", JSON.stringify([]));
  }

  function funDropDown(e) {
    setCheckDropDown(e.target.value);
  }

  const filItems = expenseList.filter((expense) =>
    expense.ExpenseCategory.includes(checkDropDown)
  );

  /* ── derived chart data (unchanged) ─────────────────────────────── */
  const totalExpenses = expenseList.reduce(
    (s, e) => s + (parseInt(e.ExpenseCost) || 0), 0
  );

  const pieData = Object.entries(
    expenseList.reduce((acc, e) => {
      const k = e.ExpenseCategory || "other";
      acc[k] = (acc[k] || 0) + (parseInt(e.ExpenseCost) || 0);
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const lineData = expenseList
    .filter((e) => e.ExpenseDate)
    .reduce((acc, e) => {
      const existing = acc.find((a) => a.date === e.ExpenseDate);
      if (existing) existing.amount += parseInt(e.ExpenseCost) || 0;
      else acc.push({ date: e.ExpenseDate, amount: parseInt(e.ExpenseCost) || 0 });
      return acc;
    }, [])
    .sort((a, b) => a.date.localeCompare(b.date));

  const barData = expenseList.reduce((acc, e) => {
    const month   = e.ExpenseDate ? e.ExpenseDate.slice(0, 7) : "Unknown";
    const existing = acc.find((a) => a.month === month);
    if (existing) existing.expenses += parseInt(e.ExpenseCost) || 0;
    else acc.push({ month, expenses: parseInt(e.ExpenseCost) || 0 });
    return acc;
  }, []).sort((a, b) => a.month.localeCompare(b.month));

  /* ── sidebar state ───────────────────────────────────────────────── */
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNav, setActiveNav]     = useState("dashboard");

  /* ═══════════════════════════════════════════════════════════════════ */
  return (
    <>
      {/* mobile overlay */}
      <div
        className={`overlay ${sidebarOpen ? "show" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <div className="app-shell">

        {/* ══════════ SIDEBAR ══════════ */}
        <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>

          {/* logo */}
          <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: "linear-gradient(135deg,#6366f1,#a855f7)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Zap size={18} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-.3px" }}>FinFlow</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>Budget Tracker</div>
              </div>
            </div>
          </div>

          {/* nav */}
          <nav style={{ flex: 1, padding: "16px 0" }}>
            {[
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "expenses",  label: "Expenses",  icon: Receipt         },
              { id: "analytics", label: "Analytics", icon: BarChart2       },
            ].map(({ id, label, icon: Icon }) => (
              <div
                key={id}
                className={`nav-item ${activeNav === id ? "active" : ""}`}
                onClick={() => { setActiveNav(id); setSidebarOpen(false); }}
              >
                <Icon size={16} />
                {label}
                {activeNav === id && (
                  <ChevronRight size={14} style={{ marginLeft: "auto" }} />
                )}
              </div>
            ))}
          </nav>

          {/* user chip + logout */}
          <div style={{ padding: "16px", borderTop: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 34, height: 34, borderRadius: "50%",
                background: "linear-gradient(135deg,#f97316,#f43f5e)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, fontWeight: 700, flexShrink: 0,
              }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* 🔧 FIXED: truncate long names */}
                <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden",
                              textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user.name}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted)", overflow: "hidden",
                              textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user.email}
                </div>
              </div>
              {/* ✅ NEW: logout button in sidebar */}
              <button className="btn-icon" title="Sign out" onClick={onLogout}>
                <LogOut size={15} color="var(--muted)" />
              </button>
            </div>
          </div>
        </aside>

        {/* ══════════ MAIN AREA ══════════ */}
        <div className="main-area">

          {/* ── TOPBAR ──────────────────────────────────────── */}
          <header className="topbar">
            {/* ✅ FIXED: single button, class-based visibility */}
            <button
              className="btn-icon menu-toggle"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* 🔧 UPDATED: search uses class, shrinks on mobile */}
            <div className="topbar-search">
              <Search size={14} color="var(--muted)" style={{ flexShrink: 0 }} />
              <span>Search expenses…</span>
            </div>

            <div className="topbar-right">
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div className="glow-dot" />
                <span className="live-label" style={{ fontSize: 12, color: "var(--muted)" }}>Live</span>
              </div>
              <button className="btn-icon" aria-label="Notifications">
                <Bell size={18} />
              </button>
              {/* ✅ NEW: logout in topbar (mobile convenience) */}
              <button className="btn-icon" title="Sign out" onClick={onLogout}
                style={{ display: "none" }}
                id="topbar-logout"
              >
                <LogOut size={18} />
              </button>
              <style>{`@media(max-width:768px){ #topbar-logout { display:flex !important; } }`}</style>
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: "linear-gradient(135deg,#6366f1,#a855f7)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, flexShrink: 0,
              }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
            </div>
          </header>

          {/* ── PAGE CONTENT ────────────────────────────────── */}
          <main className="page-main">

            {/* page title */}
            <div style={{ ...fadeUp(0), marginBottom: 24 }}>
              <h1 style={{ fontSize: "clamp(18px, 4vw, 22px)", fontWeight: 800, letterSpacing: "-.4px" }}>
                Finance Overview
              </h1>
              <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>
                Track, analyse and manage your spending in real-time.
              </p>
            </div>

            {/* ── SUMMARY CARDS ──────────────────────────────── */}
            <div className="summary-grid" style={{ marginBottom: 24 }}>
              {[
                {
                  label: "Total Expenses",
                  value: `₹ ${totalExpenses.toLocaleString()}`,
                  icon: TrendingDown, glow: "rgba(244,63,94,.25)",
                  gradient: "linear-gradient(135deg,rgba(244,63,94,.12),rgba(251,113,133,.05))",
                  iconBg: "rgba(244,63,94,.2)", iconColor: "#f43f5e",
                  badge: { text: `${expenseList.length} entries` },
                  delay: 0.05,
                },
                {
                  label: "This Month",
                  value: `₹ ${barData.slice(-1)[0]?.expenses.toLocaleString() ?? 0}`,
                  icon: BarChart2, glow: "rgba(99,102,241,.25)",
                  gradient: "linear-gradient(135deg,rgba(99,102,241,.12),rgba(139,92,246,.05))",
                  iconBg: "rgba(99,102,241,.2)", iconColor: "#6366f1",
                  badge: { text: "Current period" },
                  delay: 0.1,
                },
                {
                  label: "Subtotal (computed)",
                  value: subtotal !== "" ? `₹ ${Number(subtotal).toLocaleString()}` : "—",
                  icon: Wallet, glow: "rgba(16,185,129,.25)",
                  gradient: "linear-gradient(135deg,rgba(16,185,129,.12),rgba(52,211,153,.05))",
                  iconBg: "rgba(16,185,129,.2)", iconColor: "#10b981",
                  badge: { text: "Click to recalc" },
                  delay: 0.15, onClick: subtotalfn,
                },
              ].map(({ label, value, icon: Icon, glow, gradient, iconBg, iconColor, badge, delay, onClick }) => (
                <div
                  key={label}
                  className="summary-card"
                  style={{
                    ...fadeUp(delay),
                    "--glow-color": glow,
                    background: gradient,
                    cursor: onClick ? "pointer" : "default",
                  }}
                  onClick={onClick}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ flex: 1, minWidth: 0, marginRight: 12 }}>
                      <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500, marginBottom: 8 }}>
                        {label}
                      </div>
                      {/* 🔧 FIXED: font size scales down on mobile */}
                      <div className="mono" style={{
                        fontSize: "clamp(18px, 3vw, 26px)",
                        fontWeight: 700, letterSpacing: "-.5px",
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}>
                        {value}
                      </div>
                    </div>
                    <div style={{
                      width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                      background: iconBg, display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <Icon size={18} color={iconColor} />
                    </div>
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <span className="badge" style={{ background: `${iconColor}18`, color: iconColor }}>
                      {badge.text}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* ── CHARTS ─────────────────────────────────────── */}
            <div className="charts-grid" style={{ marginBottom: 24 }}>

              {/* Pie */}
              <div className="card" style={fadeUp(0.2)}>
                <div className="section-header">
                  <div>
                    <div className="section-title">Expense Breakdown</div>
                    <div className="section-sub">by category</div>
                  </div>
                </div>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%"
                        innerRadius={55} outerRadius={85}
                        paddingAngle={4} dataKey="value">
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: "var(--card)", border: "1px solid var(--border)",
                                        borderRadius: 10, fontSize: 12, fontFamily: "Syne" }}
                        formatter={(v) => [`₹ ${v}`, ""]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <EmptyState label="No category data yet" />}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
                  {pieData.map((d, i) => (
                    <span key={d.name} className="badge"
                      style={{ background: `${PIE_COLORS[i % PIE_COLORS.length]}18`,
                               color: PIE_COLORS[i % PIE_COLORS.length] }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%",
                                     background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                      {d.name} · ₹{d.value}
                    </span>
                  ))}
                </div>
              </div>

              {/* Line */}
              <div className="card" style={fadeUp(0.25)}>
                <div className="section-header">
                  <div>
                    <div className="section-title">Spending Trend</div>
                    <div className="section-sub">expense over time</div>
                  </div>
                </div>
                {lineData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={lineData}>
                      <CartesianGrid stroke="rgba(255,255,255,.05)" strokeDasharray="4 4" />
                      <XAxis dataKey="date" tick={{ fill: "var(--muted)", fontSize: 10 }}
                             axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "var(--muted)", fontSize: 10 }}
                             axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: "var(--card)", border: "1px solid var(--border)",
                                        borderRadius: 10, fontSize: 12, fontFamily: "Syne" }}
                        formatter={(v) => [`₹ ${v}`, "Amount"]}
                      />
                      <Line type="monotone" dataKey="amount" stroke="#6366f1"
                            strokeWidth={2} dot={{ fill: "#6366f1", r: 4, strokeWidth: 0 }}
                            activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : <EmptyState label="No time-series data yet" />}
              </div>

              {/* Bar – full width */}
              <div className="card span-2" style={fadeUp(0.3)}>
                <div className="section-header">
                  <div>
                    <div className="section-title">Monthly Comparison</div>
                    <div className="section-sub">expenses per month</div>
                  </div>
                </div>
                {barData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={barData} barSize={28}>
                      <defs>
                        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#a855f7" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(255,255,255,.05)" strokeDasharray="4 4" vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: "var(--muted)", fontSize: 11 }}
                             axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }}
                             axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: "var(--card)", border: "1px solid var(--border)",
                                        borderRadius: 10, fontSize: 12, fontFamily: "Syne" }}
                        formatter={(v) => [`₹ ${v}`, "Expenses"]}
                        cursor={{ fill: "rgba(255,255,255,.04)" }}
                      />
                      <Bar dataKey="expenses" fill="url(#barGrad)" radius={[6,6,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <EmptyState label="No monthly data yet" />}
              </div>
            </div>

            {/* ── ADD EXPENSE FORM ────────────────────────────── */}
            <div className="card" style={{ ...fadeUp(0.35), marginBottom: 24 }}>
              <div className="section-header">
                <div>
                  <div className="section-title">Add New Expense</div>
                  <div className="section-sub">fill in the details below</div>
                </div>
                <div style={{
                  width: 32, height: 32, borderRadius: 9,
                  background: "rgba(99,102,241,.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <Plus size={16} color="#6366f1" />
                </div>
              </div>

              <div className="form-grid">
                <input className="fi" type="text" name="ExpenseName"
                  value={userExpense.ExpenseName} onChange={fun} placeholder="Expense name" />
                <input className="fi" type="text" name="ExpenseCost"
                  value={userExpense.ExpenseCost} onChange={fun} placeholder="Amount (₹)"
                  inputMode="numeric" />
                <select className="fi" name="ExpenseCategory"
                  value={userExpense.ExpenseCategory} onChange={fun}>
                  <option value="">Select category</option>
                  <option>food</option>
                  <option>transport</option>
                  <option>shopping</option>
                </select>
                {/* ✅ FIXED: date input color-scheme set via .fi class */}
                <input className="fi" type="date" name="ExpenseDate"
                  value={userExpense.ExpenseDate} onChange={fun} />
              </div>

              {/* 🔧 UPDATED: action buttons use flex-wrap class */}
              <div className="form-actions">
                <button className="btn-accent" onClick={addit}>
                  <Plus size={15} /> Add Expense
                </button>
                <button className="btn-ghost" onClick={deleteAllThis}>
                  <Trash2 size={13} /> Clear All
                </button>
              </div>
            </div>

            {/* ── EXPENSE LIST ────────────────────────────────── */}
            <div className="card" style={fadeUp(0.4)}>
              {/* 🔧 UPDATED: header wraps on mobile via .section-header flex-wrap */}
              <div className="section-header">
                <div>
                  <div className="section-title">Expense Entries</div>
                  <div className="section-sub">{filItems.length} records</div>
                </div>
                <div className="filter-row">
                  <select className="fi" style={{ width: "auto", padding: "7px 12px", fontSize: 13 }}
                    onChange={funDropDown}>
                    <option value="">All categories</option>
                    <option>food</option>
                    <option>transport</option>
                    <option>shopping</option>
                  </select>
                  <button className="btn-ghost" onClick={subtotalfn}>
                    <RefreshCw size={13} /> Subtotal
                  </button>
                </div>
              </div>

              {/* subtotal pill */}
              {subtotal !== "" && (
                <div className="subtotal-pill" style={{ marginBottom: 16 }}>
                  <Wallet size={16} color="#6366f1" />
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>Subtotal</span>
                  <span className="mono" style={{ fontSize: 18, fontWeight: 700, color: "#6366f1" }}>
                    ₹ {Number(subtotal).toLocaleString()}
                  </span>
                </div>
              )}

              {filItems.length === 0 ? (
                <EmptyState label="No expenses found. Add one above!" />
              ) : (
                /* 🔧 FIXED: overflowX:auto ensures table never blows layout */
                <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
                  <table className="exp-table" style={{ minWidth: 540 }}>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Category</th>
                        <th>Description</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filItems.map((expense, index) => {
                        const meta = getCatMeta(expense.ExpenseCategory);
                        const Icon = meta.icon;
                        return (
                          <tr key={index}
                            style={{ animation: `fadeUp .4s ease ${index * 0.04}s both` }}>
                            <td style={{ color: "var(--muted)", fontSize: 12 }}>
                              {String(index + 1).padStart(2, "0")}
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{
                                  width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                                  background: meta.bg,
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                }}>
                                  <Icon size={14} color={meta.color} />
                                </div>
                                <span className="badge"
                                  style={{ background: meta.bg, color: meta.color, fontSize: 11 }}>
                                  {expense.ExpenseCategory || "—"}
                                </span>
                              </div>
                            </td>
                            <td style={{ fontWeight: 500 }}>{expense.ExpenseName || "—"}</td>
                            <td>
                              <span className="mono"
                                style={{ color: "var(--red)", fontWeight: 600, fontSize: 14 }}>
                                − ₹{Number(expense.ExpenseCost).toLocaleString()}
                              </span>
                            </td>
                            <td style={{ color: "var(--muted)", fontSize: 12, whiteSpace: "nowrap" }}>
                              {expense.ExpenseDate || "—"}
                            </td>
                            <td>
                              <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                                <button className="btn-icon" title="Edit" onClick={() => edit(index)}>
                                  <Pencil size={14} />
                                </button>
                                <button className="btn-icon" title="Update" onClick={() => update(index)}
                                  style={{ color: "#6366f1" }}>
                                  <RefreshCw size={14} />
                                </button>
                                <button className="btn-icon" title="Delete" onClick={() => deleteit(index)}
                                  style={{ color: "var(--red)" }}>
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div style={{ height: 40 }} />
          </main>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* ROOT — manages auth routing                                          */
/* ─────────────────────────────────────────────────────────────────── */
export default function App() {
  const [page, setPage]   = useState("login"); // "login" | "signup" | "dashboard"
  const [user, setUser]   = useState(() => {
    try {
      const s = localStorage.getItem("ff_session");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  });

  // auto-redirect if already logged in
  useEffect(() => {
    if (user) setPage("dashboard");
  }, []);

  function handleLogin(u)  { setUser(u); setPage("dashboard"); }
  function handleSignup(u) { setUser(u); setPage("dashboard"); }
  function handleLogout()  {
    localStorage.removeItem("ff_session");
    setUser(null);
    setPage("login");
  }

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      {page === "login"     && <LoginPage  onLogin={handleLogin}   onGoSignup={() => setPage("signup")} />}
      {page === "signup"    && <SignupPage onSignup={handleSignup} onGoLogin={() => setPage("login")}   />}
      {page === "dashboard" && user && <Dashboard user={user} onLogout={handleLogout} />}
    </>
  );
}
