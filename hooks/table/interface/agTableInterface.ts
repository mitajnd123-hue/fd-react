export interface FakerUser {
  uuid: string;
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  ip: string;
  macAddress: string;
  website: string;
}

export interface FakerUsersResponse {
  data: FakerUser[];
}