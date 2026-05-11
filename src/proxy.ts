import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const proxy = withAuth;

export const config = {
  matcher: ["/", "/api/tasks/:path*"],
};
