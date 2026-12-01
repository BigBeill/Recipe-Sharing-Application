import type { UsersService } from "./users.service";

const TTL = 15 * 60 * 1000;
const INTERVAL = 30 * 60 * 1000;

export default function graveyardCleanup(userService: UsersService) {
   const timer = setInterval(
      () => userService.graveyardCleanup(TTL),
      INTERVAL
   );
   return () => clearInterval(timer);
}