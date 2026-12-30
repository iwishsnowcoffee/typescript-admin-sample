import express, { Request, Response, NextFunction } from "express";
import session from "express-session";
import bcrypt from "bcryptjs";
import path from "path";
import {
  findUserByUsername,
  listUsers,
  createUser,
  deleteUser,
} from "./db";

declare module "express-session" {
  interface SessionData {
    userId?: number;
    username?: string;
    role?: "admin" | "user";
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "views"));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 8 },
  })
);

function requireLogin(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.userId) {
    res.redirect("/login");
    return;
  }
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.userId) {
    res.redirect("/login");
    return;
  }
  if (req.session.role !== "admin") {
    res.status(403).send("管理者権限が必要です。");
    return;
  }
  next();
}

// トップページ
app.get("/", (req: Request, res: Response) => {
  res.render("index", { username: req.session.username ?? null });
});

// ログイン画面
app.get("/login", (req: Request, res: Response) => {
  if (req.session.userId) {
    res.redirect("/admin");
    return;
  }
  res.render("login", { error: null });
});

// ログイン処理
app.post("/login", (req: Request, res: Response) => {
  const { username, password } = req.body as {
    username?: string;
    password?: string;
  };
  const user = username ? findUserByUsername(username) : undefined;

  if (!user || !password || !bcrypt.compareSync(password, user.password_hash)) {
    res.status(401).render("login", {
      error: "ユーザー名またはパスワードが違います。",
    });
    return;
  }

  req.session.userId = user.id;
  req.session.username = user.username;
  req.session.role = user.role;
  res.redirect("/admin");
});

// ログアウト
app.post("/logout", (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

// 管理者画面（ユーザー一覧）
app.get("/admin", requireAdmin, (req: Request, res: Response) => {
  res.render("admin", {
    username: req.session.username,
    users: listUsers(),
    message: typeof req.query.message === "string" ? req.query.message : null,
    error: typeof req.query.error === "string" ? req.query.error : null,
  });
});

// ユーザー追加
app.post("/admin/users", requireAdmin, (req: Request, res: Response) => {
  const { username, password, role } = req.body as {
    username?: string;
    password?: string;
    role?: string;
  };

  if (!username || !password) {
    res.redirect("/admin?error=" + encodeURIComponent("ユーザー名とパスワードを入力してください。"));
    return;
  }

  try {
    createUser(username, password, role === "admin" ? "admin" : "user");
    res.redirect("/admin?message=" + encodeURIComponent(`ユーザー「${username}」を追加しました。`));
  } catch {
    res.redirect("/admin?error=" + encodeURIComponent("そのユーザー名はすでに使われています。"));
  }
});

// ユーザー削除
app.post("/admin/users/:id/delete", requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (id === req.session.userId) {
    res.redirect("/admin?error=" + encodeURIComponent("自分自身は削除できません。"));
    return;
  }
  deleteUser(id);
  res.redirect("/admin?message=" + encodeURIComponent("ユーザーを削除しました。"));
});

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
  console.log(`Login: http://localhost:${PORT}/login (admin / admin1234)`);
});
