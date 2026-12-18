# Momentum — Smart Habit & Energy App (Expo + TypeScript + Supabase)

## 1. Install Dependencies
```bash
npm install
```

## 2. Configure Supabase (Optional — works locally out of the box)
1. Create a project at https://supabase.com
2. Run `supabase/schema.sql` in the SQL Editor
3. Copy `.env.example` to `.env.local` and fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (and optional `EXPO_PUBLIC_GROQ_API_KEY` or `EXPO_PUBLIC_OPENAI_API_KEY`).

## 3. Run
```bash
npx expo start
```
Press `w` for web, `a` for Android, or `i` for iOS.
