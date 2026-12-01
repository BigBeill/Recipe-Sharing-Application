import type { UsersService } from "./users.service";

const TTL = 24 * 60 * 60 * 1000;    // unclaimed upload deleted after one day
const INTERVAL = 60 * 60 * 1000;    // check every one hour

export default function graveyardCleanup(userService: UsersService) {
   const timer = setInterval(
      () => userService.graveyardCleanup(TTL),
      INTERVAL
   );
   return () => clearInterval(timer);
}