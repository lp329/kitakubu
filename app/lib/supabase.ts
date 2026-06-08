import { createClient } from '@supabase/supabase-js';

// 光成 会長のプロジェクト専用の接続設定
const supabaseUrl = 'https://zclmztxtqzsuofloifvs.supabase.co';
const supabaseAnonKey = 'sb_publishable_Ui9wlZMlmqLQFoYKrx2Vbg_pq086ZVW';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);