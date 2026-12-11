export interface User {
  name: string;
  email: string;
  googleId: string;
  avatarUrl: string;
  access_token: string | null;
}