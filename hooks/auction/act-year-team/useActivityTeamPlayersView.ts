"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useActivityTeamDetails } from "@/hooks/auction/act-year-team/useActivity";
import { useActivityTeamStore } from "@/stores/useActivityTeamStore";
import { notification_alert } from "@/utils/notifications";

interface TeamPlayerViewRow {
  id: number;
  name: string;
  role: "CAPTAIN" | "VICE CAPTAIN" | "PLAYER";
  points: number;
  active_status: string;
  profile_picture: string | null;
}

const ACTIVITY_TEAM_ROUTES = {
  list: '/act-year-team',
} as const;

export function useActivityTeamPlayersView() {
  const router = useRouter();
  const { context, isInitialized, initializeContext, clearContext } = useActivityTeamStore();
  const lastErrorRef = useRef("");

  useEffect(() => {
    if (isInitialized) return;
    initializeContext();
  }, [isInitialized, initializeContext]);

  const team = context?.team?.trim() || "";
  const year = context?.year?.trim() || undefined;

  const { data, isLoading, error } = useActivityTeamDetails(team, year);

  useEffect(() => {
    if (!isInitialized || team) return;
    notification_alert("warning", "Session expired or invalid page access. Please select a team again.");
    router.replace(ACTIVITY_TEAM_ROUTES.list);
  }, [isInitialized, team, router]);

  useEffect(() => {
    if (!error) {
      lastErrorRef.current = "";
      return;
    }

    const message = error instanceof Error ? error.message : "Failed to load team data";
    if (message === lastErrorRef.current) return;

    lastErrorRef.current = message;
    notification_alert("danger", message);
  }, [error]);

  const players = useMemo<TeamPlayerViewRow[]>(() => {
    if (!data?.players) return [];

    const roleOrder: Record<TeamPlayerViewRow["role"], number> = {
      CAPTAIN: 0,
      "VICE CAPTAIN": 1,
      PLAYER: 2,
    };

    return data.players
      .map((player) => {
        let role: TeamPlayerViewRow["role"] = "PLAYER";
        if (player.emp_number === data.captain_emp_number) {
          role = "CAPTAIN";
        } else if (player.emp_number === data.vice_captain_emp_number) {
          role = "VICE CAPTAIN";
        }

        return {
          id: player.id,
          name: player.full_name,
          role,
          points: player.buy_points || 0,
          active_status: (player.active_status || '').trim(),
          profile_picture: player.profile_picture,
        };
      })
      .sort((a, b) => (roleOrder[a.role] ?? 99) - (roleOrder[b.role] ?? 99));
  }, [data]);

  const totalBudget = data?.assigned_points || 1200000;
  const totalSpent = data?.used_points || 0;
  const available = totalBudget - totalSpent;
  const spentPerc = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const boys = data?.boys_count || 0;
  const girls = data?.girls_count || 0;
  const totalPlayers = data?.total_count || players.length;
  const mentorProfilePicture = (data?.selected_team_mentor as { profile_picture?: string } | undefined)?.profile_picture;

  return {
    team,
    year,
    data,
    isLoading,
    players,
    totalBudget,
    totalSpent,
    available,
    spentPerc,
    boys,
    girls,
    totalPlayers,
    mentorProfilePicture,
    routes: ACTIVITY_TEAM_ROUTES,
    clearContext,
  };
}
