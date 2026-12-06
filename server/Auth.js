import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "./prisma/prismaClient.js";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET environment variable is required");

const sign = (u) => jwt.sign({ id: u.id, email: u.email, name: u.name }, JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

// Middleware: protect any route that needs a signed-in user
export function requireAuth(req, res, next) {
  const authorization = req.headers.authorization || "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];

  if (!token) {
    return res.status(401).json({ error: "Please sign in to continue." });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please sign in to continue." });
  }
}

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/signup", async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!name) return res.status(400).json({ error: "Enter your full name." });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
      return res.status(400).json({ error: "Password needs at least 8 characters, with a letter and a number." });

    const hash = await bcrypt.hash(password, 12);
    const user = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        WITH acquired_lock AS MATERIALIZED (
          SELECT pg_advisory_xact_lock(192837465)
        )
        SELECT 1 AS locked FROM acquired_lock
      `;
      const created = await tx.user.create({
        data: { name, email, passwordHash: hash },
      });

      if (await tx.user.count() === 1) {
        await tx.product.updateMany({ where: { userId: null }, data: { userId: created.id } });
        await tx.sale.updateMany({ where: { userId: null }, data: { userId: created.id } });
        await tx.activityLog.updateMany({ where: { userId: null }, data: { userId: created.id } });
        await tx.adminSetting.updateMany({ where: { userId: null }, data: { userId: created.id } });
      }

      return created;
    });

    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    if (err.code === "P2002")
      return res.status(409).json({ error: "An account with this email already exists. Sign in instead." });
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Try again." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const user = await prisma.user.findUnique({ where: { email } });
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) return res.status(401).json({ error: "Incorrect email or password." });
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Try again." });
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email } });
});

export default router;