import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Shield, Menu, X, LogOut, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const navLinkCls = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
      isActive ? 'bg-amber-500 text-slate-950' : 'text-slate-100 hover:bg-slate-800'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-slate-950 text-white border-b border-amber-500/30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setOpen(false)}>
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-sm">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight leading-none">VeerSetu</div>
            <div className="text-[11px] text-amber-300 font-medium leading-tight">
              Ex-Servicemen Career Portal
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          <NavLink to="/" className={navLinkCls} end>
            Home
          </NavLink>
          <NavLink to="/skill-mapper" className={navLinkCls}>
            Skill Mapper
          </NavLink>
          <NavLink to="/training" className={navLinkCls}>
            Training
          </NavLink>
          <NavLink to="/jobs" className={navLinkCls}>
            Job Board
          </NavLink>
          {user?.role === 'veteran' && (
            <NavLink to="/veteran" className={navLinkCls}>
              Veteran Dashboard
            </NavLink>
          )}
          {user?.role === 'employer' && (
            <NavLink to="/employer" className={navLinkCls}>
              Employer Dashboard
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navLinkCls}>
              Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-amber-200">
                <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                {user.isDemoAccount ? `${user.name} (Demo account)` : user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-red-900/70 text-xs font-semibold text-white cursor-pointer border border-slate-700"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-sm font-bold bg-amber-500 hover:bg-amber-400 text-slate-950"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setOpen((o) => !o)}
          className="lg:hidden p-2 rounded-lg bg-slate-900 border border-slate-700 text-white cursor-pointer"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-2">
          <div className="flex flex-col gap-1">
            <NavLink to="/" className={navLinkCls} end onClick={() => setOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/skill-mapper" className={navLinkCls} onClick={() => setOpen(false)}>
              Skill Mapper &amp; Guides
            </NavLink>
            <NavLink to="/training" className={navLinkCls} onClick={() => setOpen(false)}>
              Training &amp; Certifications
            </NavLink>
            <NavLink to="/jobs" className={navLinkCls} onClick={() => setOpen(false)}>
              Job Board
            </NavLink>
            {user?.role === 'veteran' && (
              <NavLink to="/veteran" className={navLinkCls} onClick={() => setOpen(false)}>
                Veteran Dashboard
              </NavLink>
            )}
            {user?.role === 'employer' && (
              <NavLink to="/employer" className={navLinkCls} onClick={() => setOpen(false)}>
                Employer Dashboard
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkCls} onClick={() => setOpen(false)}>
                Admin Panel
              </NavLink>
            )}
          </div>
          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            {user ? (
              <>
                <div className="text-xs text-amber-300 font-semibold px-2">
                  Signed in: {user.name} {user.isDemoAccount ? '(Demo account)' : ''}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-lg bg-red-900/70 text-white text-sm font-semibold cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="text-center py-2.5 rounded-lg bg-slate-800 text-white text-sm font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="text-center py-2.5 rounded-lg bg-amber-500 text-slate-950 text-sm font-bold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
