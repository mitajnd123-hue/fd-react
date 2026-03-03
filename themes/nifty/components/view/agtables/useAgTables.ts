import { useQuery } from "@tanstack/react-query"
import { AgTableUser } from "./columns"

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

export const useAgTables = (page: number, pageSize: number) => {
  return useQuery({
    queryKey: ["agtables", page, pageSize],
    queryFn: async () => {
      try {
        const response = await fetch(`https://fakerapi.it/api/v1/users?_quantity=${pageSize}&_seed=${page}`);
        
        if (!response.ok) throw new Error('Failed to fetch data');
        
        const result: FakerUsersResponse = await response.json();
        
        const transformedData: AgTableUser[] = result.data.map((user, index: number) => ({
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
        
        return transformedData
      } catch (error) {
        console.error("Error fetching agtables data:", error)
        throw error
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
  })
}

export const useAgTableById = (id: number) => {
  return useQuery({
    queryKey: ["agtable", id],
    queryFn: async () => {
      const response = await fetch(`https://fakerapi.it/api/v1/users?_quantity=1&_seed=${id}`);
      
      if (!response.ok) throw new Error('Failed to fetch data');
      
      const result: FakerUsersResponse = await response.json();
      const user = result.data[0];
      
      const transformedData: AgTableUser = {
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
