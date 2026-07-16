import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function main() {
  const { data, error } = await supabase.rpc('get_tables_and_columns_custom'); // Probably won't work
  
  // Actually, we can fetch all tables via PostgREST by requesting the root
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/?apikey=${process.env.SUPABASE_PUBLISHABLE_KEY}`);
  const text = await res.text();
  console.log('PostgREST Root Response:', text);
}
main();
