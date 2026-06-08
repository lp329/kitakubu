"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

export default function RegisterPage() {
  const router = useRouter();
  
  // 入力フォーム用
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [password, setPassword] = useState('');
  
  // 状態管理用
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [generatedId, setGeneratedId] = useState(''); // 発行されたIDを記録
  const [isCopied, setIsCopied] = useState(false);     // コピー完了フラグ

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !birthday || !password.trim()) return;

    setIsLoading(true);
    setErrorMessage('');
    setGeneratedId('');
    setIsCopied(false);

    try {
      // 1. 生年月日（YYYY-MM-DD）からハイフンを除去して「KTK-YYYYMMDD」のIDを作成
      const formattedDate = birthday.replace(/-/g, '');
      const userId = `KTK-${formattedDate}`;

      // 2. すでに同じID（同じ生年月日）の人が登録されていないか念のためチェック
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('user_id', userId)
        .single();

      if (existingUser) {
        throw new Error('この生年月日の識別番号は既に登録されています。本部に確認してください。');
      }

      // 3. Supabaseの profiles テーブルに新規部員データをインサート
      const { error } = await supabase
        .from('profiles')
        .insert([
          {
            user_id: userId,
            name: name.trim(),
            password: password.trim(),
            role: 'member' // 最初は全員一般部員。あとから会長がadminへ昇格可能
          }
        ]);

      if (error) throw error;

      // 登録成功したら生成されたIDをセットして画面に表示させる
      setGeneratedId(userId);

    } catch (error: any) {
      setErrorMessage(error.message || '部員登録に失敗しました。');
    } finally {
      setIsLoading(false);
    }
  };

  // 📋 クリップボードへのコピー処理
  const handleCopyId = async () => {
    if (!generatedId) return;
    try {
      await navigator.clipboard.writeText(generatedId);
      setIsCopied(true);
      // 2秒後に「コピー完了」の表示を元に戻す
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('コピー失敗:', err);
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
        <h3 className="text-3xl font-extrabold tracking-tight text-white">部員新規登録登録</h3>
        <p className="mt-2 text-sm text-slate-400">本部に登録し、専用の識別番号を発行します。</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900/50 backdrop-blur-md py-8 px-4 shadow-2xl border border-slate-800 rounded-2xl sm:px-10 space-y-6">
          
          {/* 🌟 成功画面：IDが生成されたら登録フォームの代わりにこれをドンと出す */}
          {generatedId ? (
            <div className="space-y-6 text-center animate-fade-in">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                <p className="text-sm font-bold text-emerald-400">🎉 部員登録が完了しました！</p>
              </div>

              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[10px] font-bold text-amber-500 tracking-widest uppercase block">あなただけの識別番号 (USER ID)</span>
                <span className="text-2xl font-mono font-black text-white tracking-wider block selection:bg-amber-500">{generatedId}</span>
                
                {/* 📋 ワンタップコピーボタン */}
                <button
                  type="button"
                  onClick={handleCopyId}
                  className={`mt-3 inline-flex items-center space-x-2 text-xs font-bold px-4 py-2 rounded-full border transition-all ${
                    isCopied 
                      ? 'bg-emerald-500 text-slate-950 border-transparent shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500 hover:bg-slate-850'
                  }`}
                >
                  <span>{isCopied ? "✓ コピー完了！" : "📋 識別番号をコピー"}</span>
                </button>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                上記の識別番号と、先ほど設定したパスワードを使用して本部システムにログインしてください。
              </p>

              <div className="pt-2">
                <Link
                  href="/login"
                  className="w-full flex justify-center py-3 px-4 rounded-full text-sm font-black text-slate-950 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-lg transition-all"
                >
                  ログイン画面へ進む
                </Link>
              </div>
            </div>
          ) : (
            /* 📝 入力フォーム画面 */
            <form className="space-y-5" onSubmit={handleRegister}>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-300">
                  部員氏名
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="光成 会長"
                  className="mt-1 block w-full px-3 py-2.5 border border-slate-700 rounded-xl bg-slate-950 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div>
                <label htmlFor="birthday" className="block text-sm font-medium text-slate-300">
                  生年月日 <span className="text-[10px] text-slate-500">※識別番号のベースになります</span>
                </label>
                <input
                  id="birthday"
                  type="date"
                  required
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="mt-1 block w-full px-3 py-2.5 border border-slate-700 rounded-xl bg-slate-950 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm font-mono"
                />
              </div>

              <div>
                <div className="flex justify-between items-baseline">
                  <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                    アクセスパスワード
                  </label>
                  {/* 💡 会長ご指示の超親切注意書きメッセージ */}
                  <span className="text-[11px] text-amber-400 font-bold animate-pulse">
                    ⚠️ 後で使うので、必ず覚えておいてください
                  </span>
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="任意のパスワード（忘れないこと）"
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
                {isLoading ? "識別番号を発行中..." : "アカウント作成 ＆ ID発行"}
              </button>

              <div className="text-center pt-2">
                <Link href="/login" className="text-xs text-slate-400 hover:text-slate-200 underline">
                  既に識別番号をお持ちの方はこちら（ログイン）
                </Link>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}