import { chain } from "./middlewares/chain";
import { localeMiddleware } from "./middlewares/localeMiddleware";
import { authMiddleware } from "./middlewares/authMiddleware";

export default chain([authMiddleware, localeMiddleware]);

export const config = {
  // Skip all paths that should not be internationalized. This example skips
  // certain folders and all pathnames with a dot (e.g. favicon.ico)
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
