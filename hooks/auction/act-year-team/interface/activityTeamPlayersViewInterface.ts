export interface TeamPlayerViewRow {
  id: number;
  name: string;
  role: "CAPTAIN" | "VICE CAPTAIN" | "PLAYER";
  points: number;
  profile_picture: string | null;
}