const SUPABASE_URL = "https://biwyajsgeikqnrzxaqzo.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_mIv1wTp12hoVhhJvbniO4A_ueadIRyQ";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);