-- 1. 使用者資料表 (Profiles)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  pin varchar(4) UNIQUE NOT NULL,
  name text,
  role text,
  department text,
  avatar_url text,
  monthly_hours numeric DEFAULT 0,
  punctuality numeric DEFAULT 100
);

-- 2. 打卡紀錄 (Attendance Records)
CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  date date NOT NULL,
  check_in timestamptz,
  check_out timestamptz,
  total_seconds integer DEFAULT 0,
  status text DEFAULT 'working'
);

-- 3. 請假紀錄 (Leave Records)
CREATE TABLE IF NOT EXISTS leave_records (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  reason text,
  status text DEFAULT 'pending'
);

-- 允許 Anon Key 進行公開讀取與寫入 (開發專用，若不打算在正式環境這樣用，請配置正確的 RLS 政策)
-- 第一步：依賴表格開啟 RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_records ENABLE ROW LEVEL SECURITY;

-- 第二步：設立允許公開存取的策略 (為了方便您初始測試，先允許全開)
CREATE POLICY "Public profiles access" ON profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public attendance access" ON attendance_records FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public leave access" ON leave_records FOR ALL USING (true) WITH CHECK (true);

-- 建立一筆 PIN 碼為 0000 的測試員工帳號
INSERT INTO profiles (pin, name, role, department, avatar_url)
VALUES (
  '0000', 
  '測試員工', 
  '前端工程師', 
  '研發部', 
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD6yeBgDr_GSEd-RUgVkXlRawdAlyxxkKByswXuuCK3B58-A6I_tE7fYjTdcSAP2nRZXrg459vSwvGVlxuBRw6cDRx94YXVRTaAQTysRnAdUdJL9BCAQ_sPnqRNjvaHx21NJqhqBhvXi-c40LW34fDwTN-vRGALJ9e0TIfWD_TT6cON0H6aPWg-6lSSOU1VqVERJROY-OJ9SnijAuxZ46No1GoytaijPf5XNkWMchBYgYjliNE9xoaVqu3ZSvcObA-rnpxLw8DIcUY'
) ON CONFLICT (pin) DO NOTHING;
