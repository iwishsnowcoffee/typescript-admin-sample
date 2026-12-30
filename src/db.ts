import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

export interface User {
  id: number;
  username: string;
  password_hash: string;
  role: "admin" | "user";
  created_at: string;
}

const dataDir = path.join(__dirname, "..", "data");
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, "app.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );
`);

// 初期管理者アカウント（存在しなければ作成）
const admin = db
  .prepare("SELECT id FROM users WHERE username = ?")
  .get("admin") as { id: number } | undefined;

if (!admin) {
  const hash = bcrypt.hashSync("admin1234", 10);
  db.prepare(
    "INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'admin')"
  ).run("admin", hash);
  console.log("初期管理者を作成しました: admin / admin1234");
}

export function findUserByUsername(username: string): User | undefined {
  return db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username) as User | undefined;
}

export function listUsers(): Omit<User, "password_hash">[] {
  return db
    .prepare("SELECT id, username, role, created_at FROM users ORDER BY id")
    .all() as Omit<User, "password_hash">[];
}

export function createUser(
  username: string,
  password: string,
  role: "admin" | "user"
): void {
  const hash = bcrypt.hashSync(password, 10);
  db.prepare(
    "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)"
  ).run(username, hash, role);
}

export function deleteUser(id: number): void {
  db.prepare("DELETE FROM users WHERE id = ?").run(id);
}

export default db;
