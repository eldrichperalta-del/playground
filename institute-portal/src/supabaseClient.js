import { createClient } from '@supabase/supabase-js';

// Configuration block: Centralizes credentials for reuse throughout components
const supabaseUrl = "https://xthamkgwieujfbogbhgb.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh0aGFta2d3aWV1amZib2diaGdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4MzUyNzUsImV4cCI6MjA5NjQxMTI3NX0.Owrobs9sWsWp3h3xsx4EdwquVxEbmD4Lo5X51mSHn_o";

// Export initialized client context to act as a unified data bridge
export const supabase = createClient(supabaseUrl, supabaseAnonKey);