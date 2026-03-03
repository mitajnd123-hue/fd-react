import { useQuery } from "@tanstack/react-query";
import { TanStackTableUser } from "./columns";

interface FakerUser {
  uuid: string;
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  ip: string;
  macAddress: string;
  website: string;
}

interface FakerUsersResponse {
  data: FakerUser[];
}

export const useTanStackTables = (page: number, pageSize: number) => {
  return useQuery({
    queryKey: ["tanstacktables", page, pageSize],
    queryFn: async () => {
      try {
        const response = await fetch(`https://fakerapi.it/api/v1/users?_quantity=${pageSize}&_seed=${page}`);
        if (!response.ok) throw new Error('Failed to fetch data');
        
        const result: FakerUsersResponse = await response.json(); 
        const transformedData: TanStackTableUser[] = result.data.map((user, index: number) => ({
            id: (page - 1) * pageSize + index + 1,
            uuid: user.uuid,
            fullName: `${user.firstname} ${user.lastname}`,
            firstname: user.firstname,
            lastname: user.lastname,
            username: user.username,
            email: user.email,
            ip: user.ip,
            macAddress: user.macAddress,
            website: user.website,
        }));
        return transformedData;
        } catch (error) {
            console.error("Error fetching tanstacktables data:", error);
            throw error;
        }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
  });
}

export const useTanStackTableById = (id: number) => {
  return useQuery({
      queryKey: ["agtable", id],
      queryFn: async () => {
        const response = await fetch(`https://fakerapi.it/api/v1/users?_quantity=1&_seed=${id}`);
        
        if (!response.ok) throw new Error('Failed to fetch data');
        
        const result: FakerUsersResponse = await response.json();
        const user = result.data[0];
        
        const transformedData: TanStackTableUser = {
          id: id,
          uuid: user.uuid,
          fullName: `${user.firstname} ${user.lastname}`,
          firstname: user.firstname,
          lastname: user.lastname,
          username: user.username,
          email: user.email,
          ip: user.ip,
          macAddress: user.macAddress,
          website: user.website,
        };
        
        return transformedData
      },
      enabled: !!id,
      staleTime: 1000 * 60 * 5,
    })
}