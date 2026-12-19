import { AppErrorUnauthorized } from "../../global/departingData/errorClasses";

export async function hashPassword(password: string): Promise<string> {
   return Bun.password.hash(password, { algorithm: 'bcrypt', cost: 10 });
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
   const validPassword = await Bun.password.verify(password, hash);
   if (validPassword) { return true; }
   else { throw new AppErrorUnauthorized() }
}