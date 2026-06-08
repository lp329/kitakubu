"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim() || !password.trim()) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      // Supabaseの profiles テーブルから、入力された識別番号を検索
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId.trim())
        .single();

      // 【安全対策】IDが存在しない、またはSupabase側でエラーが出た場合
      if (error || !data) {
        throw new Error('識別番号またはパスワードが間違っています。');
      }

      // 【安全対策】パスワードが一致しない場合も、全く同じメッセージを投げる
      if (data.password !== password) {
        throw new Error('識別番号またはパスワードが間違っています。');
      }

      // 認証成功：ブラウザのlocalStorageにユーザー情報を安全に保存
      localStorage.setItem('kitakubu_user', JSON.stringify({
        user_id: data.user_id,
        name: data.name,
        role: data.role // admin または member
      }));

      // 成功したら即座にダッシュボードへ転送
      router.push('/dashboard');

    } catch (error: any) {
      // 統一されたエラーメッセージ、または予期せぬシステムエラーを表示
      setErrorMessage(error.message || 'ログインに失敗しました。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans antialiased">
      {/* 背景グラデーション */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-amber-600 to-orange-600 opacity-15 sm:left-[calc(50%-30rem)] sm:w-[72rem]"></div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="text-xl font-black tracking-wider bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent mb-2">
          A&C KITAKU-BU
        </h2>
        <h3 className="text-3xl font-extrabold tracking-tight text-white">帰宅部本部システム</h3>
        <p className="mt-2 text-sm text-slate-400">識別番号（ID）とパスワードを入力してアクセスしてください。</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900/50 backdrop-blur-md py-8 px-4 shadow-2xl border border-slate-800 rounded-2xl sm:px-10">
          
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="userId" className="block text-sm font-medium text-slate-300">
                識別番号 (ユーザーID)
              </label>
              <input
                id="userId"
                type="text"
                required
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="KTK-XXXXXXXX"
                className="mt-1 block w-full px-3 py-2.5 border border-slate-700 rounded-xl bg-slate-950 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                パスワード
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 block w-full px-3 py-2.5 border border-slate-700 rounded-xl bg-slate-950 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
              />
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
                <p className="text-xs text-red-400 font-semibold">{errorMessage}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all disabled:opacity-50"
            >
              {isLoading ? "認証中..." : "セキュアログイン"}
            </button>

            <div className="text-center pt-2">
              <Link href="/register" className="text-xs text-slate-400 hover:text-slate-200 underline">
                まだ識別番号をお持ちでない方はこちら（新規登録）
              </Link>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}