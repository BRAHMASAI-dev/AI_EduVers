"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  BookOpen, MessageSquare, Award, Activity, 
  Menu, X, LogOut, Flame, Zap, ShieldAlert, Settings
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: Activity, authRequired: true },
    { href: "/tutor", label: "AI Tutor", icon: MessageSquare, authRequired: true },
    { href: "/quizzes", label: "Quizzes", icon: Award, authRequired: true },
  ];

  const modules = [
    { href: "/modules/biology", label: "3D Cell", category: "biology" },
    { href: "/modules/physics", label: "Physics Lab", category: "physics" },
    { href: "/modules/dsa", label: "DSA Visuals", category: "dsa" },
  ];

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 w-[92%] max-w-7xl z-50 rounded-2xl glass-panel border border-white/10 px-6 py-3 transition-all duration-300">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-105 transition-transform duration-300">
            <Zap className="w-5 h-5 text-white fill-white/10" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent tracking-wider">
            EduVerse AI
          </span>
        </Link>

        {/* Desktop Links */}
        {user && (
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-cyan-500/10 text-cyan-300 border border-cyan-500/30"
                      : "text-slate-300 hover:text-white hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}

            {/* Modules Dropdown / Items */}
            <div className="flex items-center gap-1 ml-4 border-l border-white/10 pl-4">
              {modules.map((mod) => {
                const isActive = pathname === mod.href;
                return (
                  <Link
                    key={mod.href}
                    href={mod.href}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                      isActive
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
                        : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    {mod.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* User Stats / Profile & CTA */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              {/* Gamification Indicator */}
              <div className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-1.5 border border-white/5">
                <div className="flex items-center gap-1" title="Current Streak">
                  <Flame className="w-4 h-4 text-orange-500 fill-orange-500/20" />
                  <span className="text-sm font-bold text-slate-200">{user.streak}d</span>
                </div>
                <div className="w-[1px] h-4 bg-white/10" />
                <div className="flex items-center gap-1" title="Total XP">
                  <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400/10" />
                  <span className="text-sm font-bold text-slate-200">{user.xp} XP</span>
                </div>
                <div className="w-[1px] h-4 bg-white/10" />
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-md">
                  Lvl {user.level}
                </div>
              </div>

              {/* Admin Panel button if role is admin */}
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Admin
                </Link>
              )}

              <button
                onClick={logout}
                className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-300"
                title="Log Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-semibold text-sm shadow-md shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:brightness-110 active:scale-95 transition-all duration-300"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-3">
          {user && (
            <div className="flex items-center gap-1.5 bg-white/5 rounded-lg px-2 py-1 text-xs">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span className="font-bold text-slate-200">{user.streak}d</span>
            </div>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden mt-4 pt-4 border-t border-white/10 flex flex-col gap-3"
          >
            {user ? (
              <>
                {links.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/5 text-slate-200"
                    >
                      <Icon className="w-5 h-5" />
                      {link.label}
                    </Link>
                  );
                })}

                <div className="h-[1px] bg-white/10 my-1" />
                <span className="text-xs font-bold text-slate-500 uppercase px-4">Interactive Modules</span>
                
                {modules.map((mod) => (
                  <Link
                    key={mod.href}
                    href={mod.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-6 py-2 rounded-xl hover:bg-white/5 text-sm text-slate-300"
                  >
                    <BookOpen className="w-4 h-4 text-purple-400" />
                    {mod.label}
                  </Link>
                ))}

                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-red-500/10 text-red-300"
                  >
                    <ShieldAlert className="w-5 h-5" />
                    Admin Control
                  </Link>
                )}

                <div className="h-[1px] bg-white/10 my-1" />
                <div className="flex items-center justify-between px-4 py-2">
                  <div className="flex gap-2">
                    <span className="text-xs text-slate-400 font-medium">Lvl {user.level}</span>
                    <span className="text-xs text-slate-400 font-medium">•</span>
                    <span className="text-xs text-slate-400 font-medium">{user.xp} XP</span>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 font-semibold"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold"
              >
                Sign In
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
