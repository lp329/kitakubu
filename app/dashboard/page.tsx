"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';

interface Suggestion {
  id: number;
  member_name: string;
  member_id: string;
  content: string;
  created_at: string;
}

interface Profile {
  id: number;
  user_id: string;
  name: string;
  role: string;
  created_at: string;
}

interface MemberInfo {
  name: string;
  id: string;
  role: string;
}

export default function DashboardPage() {
  const router = useRouter();
  
  const [memberInfo, setMemberInfo] = useState<MemberInfo | null>(null);
  const [suggestion, setSuggestion] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // 【ADMIN専用ステート】
  const [suggestionsList, setSuggestionsList] = useState<Suggestion[]>([]);
  const [profilesList, setProfilesList] = useState<Profile[]>([]);
  const [stats, setStats] = useState({ total: 0, admin: 0, member: 0, suggestionsCount: 0 });

  useEffect(() => {
    const checkUser = () => {
      const savedUser = localStorage.getItem('kitakubu_user');
      if (!savedUser) {
        router.push('/login');
        return;
      }
      const user = JSON.parse(savedUser);
      setMemberInfo({
        name: user.name,
        id: user.user_id,
        role: user.role
      });
      setIsLoading(false);
    };
    checkUser();
  }, [router]);

  // 管理者用：データを一括取得する関数
  const fetchAdminData = async () => {
    try {
      // 1. 意見箱のリスト取得
      const { data: sugData, error: sugError } = await supabase
        .from('suggestions')
        .select('*')
        .order('created_at', { ascending: false });
      if (sugError) throw sugError;

      // 2. 登録メンバー一覧の取得
      const { data: profData, error: profError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true });
      if (profError) throw profError;

      const suggestions = sugData as Suggestion[];
      const profiles = profData as Profile[];

      setSuggestionsList(suggestions);
      setProfilesList(profiles);

      // 3. 登録状況・統計の計算
      const adminCount = profiles.filter(p => p.role === 'admin').length;
      const memberCount = profiles.filter(p => p.role === 'member').length;

      setStats({
        total: profiles.length,
        admin: adminCount,
        member: memberCount,
        suggestionsCount: suggestions.length
      });

    } catch (error: any) {
      console.error('管理者データ取得エラー:', error.message);
    }
  };

  // 管理者だった場合のみデータをロード
  useEffect(() => {
    if (memberInfo && memberInfo.role === 'admin') {
      fetchAdminData();
    }
  }, [memberInfo]);

  // 👑 権限をその場で切り替える関数（昇格・降格）
  const toggleRole = async (targetUserId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'member' : 'admin';
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('user_id', targetUserId);

      if (error) throw error;

      if (memberInfo && memberInfo.id === targetUserId) {
        const savedUser = JSON.parse(localStorage.getItem('kitakubu_user') || '{}');
        savedUser.role = newRole;
        localStorage.setItem('kitakubu_user', JSON.stringify(savedUser));
        setMemberInfo({ ...memberInfo, role: newRole });
      }

      fetchAdminData();

    } catch (error: any) {
      alert(`権限の変更に失敗しました: ${error.message}`);
    }
  };

  // ❌ ユーザーを完全に削除する関数
  const deleteUser = async (targetUserId: string, targetName: string) => {
    // 自分自身を消そうとした場合はストップをかける
    if (memberInfo && memberInfo.id === targetUserId) {
      alert("会長ご自身の dont-touch アカウントは削除できません！");
      return;
    }

    const confirmDelete = window.confirm(`本当に「${targetName}（ID: ${targetUserId}）」のアカウントを完全に削除しますか？\nこの操作は取り消せません。`);
    
    if (!confirmDelete) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('user_id', targetUserId);

      if (error) throw error;

      alert(`${targetName} さんのアカウントを削除しました。`);
      
      // リストをリアルタイム再読込
      fetchAdminData();

    } catch (error: any) {
      alert(`削除に失敗しました（ポリシーが設定されているか確認してください）: ${error.message}`);
    }
  };

  // ログアウト
  const handleLogout = () => {
    localStorage.removeItem('kitakubu_user');
    router.push('/login');
  };

  // 意見送信
  const handleSuggestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestion.trim() || !memberInfo) return;

    setIsSubmitting(true);
    setSubmitSuccess(false);
    setErrorMessage('');

    try {
      const { error } = await supabase
        .from('suggestions')
        .insert([
          {
            member_name: memberInfo.name,
            member_id: memberInfo.id,
            content: suggestion,
          }
        ]);

      if (error) throw error;

      setSubmitSuccess(true);
      setSuggestion('');
      
      if (memberInfo.role === 'admin') {
        fetchAdminData();
      }
    } catch (error: any) {
      setErrorMessage(`送信に失敗しました: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !memberInfo) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center font-mono text-xs tracking-widest">
        INITIALIZING COMMAND CENTER...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans antialiased selection:bg-amber-500 selection:text-slate-950">
      
      {/* ナビゲーションヘッダー */}
      <header className="border-b border-slate-800 bg-slate-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-xl font-black tracking-tighter bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
              A&C KITAKU-BU
            </span>
            <span className="text-[10px] bg-slate-900 text-amber-400 px-2 py-0.5 rounded border border-amber-500/30 font-mono tracking-wider">
              {memberInfo.role === 'admin' ? "CORE-ADMIN" : "INTERNAL-LINK"}
            </span>
          </div>
          <button 
            onClick={handleLogout}
            className="text-xs font-semibold text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 px-4 py-2 rounded-full bg-slate-950/50 transition-all"
          >
            システム切断
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        
        {/* 会員カード ＆ 登録状況アナリティクスボード */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between shadow-xl">
            <div className="absolute top-0 right-0 p-4 font-mono text-[9px] text-slate-700 tracking-wider">SECURE PROFILE</div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-amber-500 uppercase">現在のアクセス権限</p>
              <h2 className="text-2xl font-black text-white mt-2">{memberInfo.name}</h2>
              <p className="text-xs font-mono text-slate-400 mt-1">{memberInfo.id}</p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between">
              <span className="text-xs text-slate-500">システム権限クラス:</span>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                memberInfo.role === 'admin' 
                  ? 'bg-red-500/10 text-red-400 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]' 
                  : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
              }`}>
                {memberInfo.role}
              </span>
            </div>
          </div>

          {memberInfo.role === 'admin' && (
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-4 gap-4 shadow-xl">
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-center flex flex-col justify-center">
                <span className="text-[10px] text-slate-500 font-bold tracking-wider block uppercase">総登録部員数</span>
                <span className="text-3xl font-black text-white font-mono mt-1">{stats.total}<span className="text-xs text-slate-500 ml-1">名</span></span>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-center flex flex-col justify-center">
                <span className="text-[10px] text-red-400 font-bold tracking-wider block uppercase">最高管理者</span>
                <span className="text-3xl font-black text-red-400 font-mono mt-1">{stats.admin}<span className="text-xs text-slate-600 ml-1">名</span></span>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-center flex flex-col justify-center">
                <span className="text-[10px] text-blue-400 font-bold tracking-wider block uppercase">一般部員</span>
                <span className="text-3xl font-black text-blue-400 font-mono mt-1">{stats.member}<span className="text-xs text-slate-600 ml-1">名</span></span>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-center flex flex-col justify-center">
                <span className="text-[10px] text-amber-500 font-bold tracking-wider block uppercase">蓄積意見数</span>
                <span className="text-3xl font-black text-amber-500 font-mono mt-1">{stats.suggestionsCount}<span className="text-xs text-slate-600 ml-1">件</span></span>
              </div>
            </div>
          )}
        </div>

        {/* 下部メインコンポーネント */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* 意見箱フォーム */}
          <div className={`${memberInfo.role === 'admin' ? 'lg:col-span-4' : 'lg:col-span-12'} bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4`}>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">📥 帰宅部・目安箱</h3>
              <p className="text-xs text-slate-400 mt-1">要望や秘密の報告を送信してください。</p>
            </div>
            
            <form onSubmit={handleSuggestionSubmit} className="space-y-4">
              <textarea
                rows={5}
                required
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="活動環境の改善案を入力してください..."
                className="w-full px-4 py-3 border border-slate-800 rounded-xl bg-slate-950 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs resize-none font-sans transition-all"
              />
              <div className="flex flex-col gap-2">
                {submitSuccess && <p className="text-[11px] text-emerald-400 font-bold">✓ 意見を中央データベースに同期しました。</p>}
                {errorMessage && <p className="text-[11px] text-red-400 font-bold">{errorMessage}</p>}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-xs tracking-wider transition-all shadow-lg"
                >
                  {isSubmitting ? "SYNCING..." : "データベースに送信"}
                </button>
              </div>
            </form>
          </div>

          {/* 👑 【ADMIN専用】メンバー一覧 ＆ 意見箱リスト */}
          {memberInfo.role === 'admin' && (
            <div className="lg:col-span-8 space-y-8">
              
              {/* 部員名簿 ＆ 権限・削除コントローラー */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-slate-200 tracking-wider uppercase flex items-center gap-2">
                    👥 部員名簿システム（権限変更・アカウント削除）
                  </h3>
                  <span className="text-[9px] font-mono text-slate-500">CONTROL CENTER</span>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {profilesList.map((user) => (
                    <div key={user.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-slate-950/50 border border-slate-800/60 hover:border-slate-700 transition-all gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-xs text-white">{user.name}</span>
                          <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                            user.role === 'admin' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {user.role}
                          </span>
                        </div>
                        <p className="text-[10px] font-mono text-slate-500">{user.user_id}</p>
                      </div>

                      {/* コントロールボタン群 */}
                      <div className="flex items-center space-x-2 justify-end">
                        {/* 権限トグル */}
                        <button
                          onClick={() => toggleRole(user.user_id, user.role)}
                          className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all border ${
                            user.role === 'admin'
                              ? 'bg-slate-900 hover:bg-red-950/30 text-red-400 border-slate-800 hover:border-red-900/50'
                              : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-transparent font-extrabold'
                          }`}
                        >
                          {user.role === 'admin' ? "一般へ降格" : "Admin昇格"}
                        </button>

                        {/* アカウント削除ボタン */}
                        <button
                          onClick={() => deleteUser(user.user_id, user.name)}
                          className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-red-950/40 text-red-400 border border-red-900/40 hover:bg-red-900 hover:text-white transition-all"
                        >
                          削除
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 目安箱リスト */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-slate-200 tracking-wider uppercase flex items-center gap-2">
                    💬 届いた意見・報告フィード
                  </h3>
                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">LIVE</span>
                </div>

                <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                  {suggestionsList.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-8 font-mono">NO FEEDBACK DATA IN DATABASE.</p>
                  ) : (
                    suggestionsList.map((item) => (
                      <div key={item.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 relative group hover:border-slate-700 transition-all">
                        <div className="flex items-center justify-between border-b border-slate-800/60 pb-1.5 text-[10px]">
                          <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-slate-300">{item.member_name}</span>
                            <span className="font-mono text-slate-600">{item.member_id}</span>
                          </div>
                          <span className="font-mono text-slate-500">
                            {new Date(item.created_at).toLocaleString('ja-JP', {
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{item.content}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}

        </div>
      </main>
    </div>
  );
}