
import "server-only";
import type { SessionUser } from "./types";

type User = SessionUser & { password: string };

const USERS: User[] = [
  {
    id: "1",
    merchant_id: "",
    name: "Super Admin",
    role: "super_admin",
    phone: "01611836864",
    email: "superadmin@gmail.com",
    password: "superAdmin@12345",
  },
  {
    id: "2",
    merchant_id: "MERCHANT_ID_002",
    name: "Rahim Uddin",
    role: "manager",
    phone: "01712345678",
    email: "rahim@nbi.com",
    password: "Manager@12345",
  },
];

const normalizePhone = (s: string) =>
  s.replace(/[\s-]/g, "").replace(/^\+?88/, "");

const strip = ({ password: _password, ...user }: User): SessionUser => user;

export function findUser(
  identifier: string,
  password: string
): SessionUser | null {
  if (process.env.NODE_ENV === "production") return null;

  const email = identifier.trim().toLowerCase();
  const phone = normalizePhone(identifier);

  const user = USERS.find(
    (u) => u.phone === phone || u.email === email
  );

  return user && user.password === password ? strip(user) : null;
}

export function findFakeUserById(id: string): SessionUser | null {
  if (process.env.NODE_ENV === "production") return null;

  const user = USERS.find((u) => u.id === id);

  return user ? strip(user) : null;
}
