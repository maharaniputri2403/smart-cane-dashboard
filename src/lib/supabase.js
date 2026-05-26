import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://grmruzlzjiefngsxvfwe.supabase.co";

const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdybXJ1emx6amllZm5nc3h2ZndlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzMjI2NjksImV4cCI6MjA5Mzg5ODY2OX0.LipDTd5_YQWLgvPOMhY805qQ1NeEkZSw_5m8CAPnXgA";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);