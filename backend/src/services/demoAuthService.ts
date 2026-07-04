import bcrypt from "bcryptjs";
import mongoose from "mongoose";

interface DemoUserInput {
  name: string;
  email: string;
  password?: string;
  googleId?: string;
}

export interface DemoUser {
  _id: string;
  name: string;
  email: string;
  passwordHash?: string;
  googleId?: string;
  plan: "free" | "premium" | "school";
  conversionsToday: number;
  lastConversionAt?: Date;
  comparePassword(password: string): Promise<boolean>;
  toClient(): { id: string; name: string; email: string; plan: string };
  updateOne(update: { $inc?: { conversionsToday?: number }; lastConversionAt?: Date }): Promise<void>;
}

const users = new Map<string, DemoUser>();
let nextUserId = 1;
let seeded = false;

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function buildUser(input: DemoUserInput & { passwordHash?: string }): DemoUser {
  const user: DemoUser = {
    _id: `demo-user-${nextUserId++}`,
    name: input.name,
    email: normalizeEmail(input.email),
    passwordHash: input.passwordHash,
    googleId: input.googleId,
    plan: "free",
    conversionsToday: 0,
    async comparePassword(password: string) {
      if (!this.passwordHash) return false;
      return bcrypt.compare(password, this.passwordHash);
    },
    toClient() {
      return {
        id: this._id,
        name: this.name,
        email: this.email,
        plan: this.plan
      };
    },
    async updateOne(update) {
      if (update.$inc?.conversionsToday) this.conversionsToday += update.$inc.conversionsToday;
      if (update.lastConversionAt) this.lastConversionAt = update.lastConversionAt;
    }
  };

  users.set(user.email, user);
  return user;
}

export async function seedDemoUser() {
  if (seeded) return;
  seeded = true;
  await createDemoUser({
    name: "Demo Reader",
    email: "demo@voicelens.app",
    password: "password123"
  });
}

export async function createDemoUser(input: DemoUserInput) {
  await seedDemoUser();
  const email = normalizeEmail(input.email);
  if (users.has(email)) return null;
  const passwordHash = input.password ? await bcrypt.hash(input.password, 12) : undefined;
  return buildUser({ ...input, email, passwordHash });
}

export async function findDemoUserByEmail(email: string) {
  await seedDemoUser();
  return users.get(normalizeEmail(email)) ?? null;
}

export async function findDemoUserById(id: string) {
  await seedDemoUser();
  return Array.from(users.values()).find((user) => user._id === id) ?? null;
}

export async function upsertDemoGoogleUser(credential: string) {
  await seedDemoUser();
  const email = normalizeEmail(`google-${credential.slice(0, 12)}@voicelens.local`);
  const existing = users.get(email);
  if (existing) return existing;
  return buildUser({
    name: "Google Reader",
    email,
    googleId: credential.slice(0, 24)
  });
}
