"use client";

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans antialiased">
      <header className="border-b border-slate-800 backdrop-blur-md bg-slate-950/70 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-black tracking-wider bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              A&C KITAKU-BU
            </span>
          </div>
          <div>
            <span className="inline-flex items-center px-4 py-2 rounded-full text-xs font-bold bg-amber-500 text-slate-950 animate-pulse">
              直帰率 100%
            </span>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden py-24 sm:py-32">
          <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
            <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-orange-500 to-amber-600 opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72rem]"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm font-semibold tracking-widest text-amber-500 uppercase">
              Japan Academic After-School Speedrun Federation
            </p>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl md:text-7xl leading-tight">
              誰よりも速く、<br />
              <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
                我が家へ帰る。
              </span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-400 max-w-2xl mx-auto">
            常翔学園中学校1-4組、帰宅部です。
          2026年の創部以来、部員全員が健康に、そして早く帰れることを支援しています。
            </p>
            
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto sm:max-w-none">
              <Link
                href="/register"
                className="w-full sm:w-auto text-center rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-orange-500/20 hover:from-amber-400 hover:to-orange-400 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all transform hover:scale-105"
              >
                入会はこちら（新規登録）
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto text-center rounded-full bg-slate-900 border border-slate-700 hover:border-slate-500 px-8 py-3.5 text-sm font-bold text-slate-200 hover:text-white shadow-md focus:outline-none focus:ring-2 focus:ring-slate-700 transition-all transform hover:scale-105"
              >
                会員はこちら（ログイン）
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}