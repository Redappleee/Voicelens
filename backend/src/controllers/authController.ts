import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { User } from "../models/User.js";
import { createDemoUser, findDemoUserByEmail, isDatabaseConnected, upsertDemoGoogleUser } from "../services/demoAuthService.js";
import { HttpError } from "../utils/httpError.js";
import { signToken } from "../utils/jwt.js";

function sendAuth(res: Response, user: any) {
  res.json({ user: user.toClient(), token: signToken(user._id.toString()) });
}

export async function signUp(req: Request, res: Response) {
  const { name, email, password } = req.body;
  if (!isDatabaseConnected()) {
    const user = await createDemoUser({ name, email, password });
    if (!user) throw new HttpError(409, "Email is already registered");
    sendAuth(res, user);
    return;
  }

  const existing = await User.findOne({ email });
  if (existing) throw new HttpError(409, "Email is already registered");
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  sendAuth(res, user);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  if (!isDatabaseConnected()) {
    const user = await findDemoUserByEmail(email);
    if (!user || !(await user.comparePassword(password))) throw new HttpError(401, "Invalid email or password");
    sendAuth(res, user);
    return;
  }

  const user = await User.findOne({ email });
  if (!user || !(await (user as any).comparePassword(password))) throw new HttpError(401, "Invalid email or password");
  sendAuth(res, user);
}

export async function googleLogin(req: Request, res: Response) {
  const { credential } = req.body;
  if (!credential) throw new HttpError(422, "Google credential is required");
  if (!isDatabaseConnected()) {
    const user = await upsertDemoGoogleUser(credential);
    sendAuth(res, user);
    return;
  }

  const email = `google-${credential.slice(0, 12)}@voicelens.local`;
  const user = await User.findOneAndUpdate(
    { email },
    { $setOnInsert: { name: "Google Reader", email, googleId: credential.slice(0, 24) } },
    { upsert: true, new: true }
  );
  sendAuth(res, user);
}

export async function forgotPassword(req: Request, res: Response) {
  res.json({ message: `Password reset requested for ${req.body.email}` });
}

export async function me(req: Request, res: Response) {
  res.json({ user: req.user?.toClient() });
}
