"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { type ActivityYearTeamRow, useActivityTeams, useDeleteActivityTeam } from "@/hooks/auction/act-year-team/useActivity";
import { notification_alert } from "@/utils/notifications";
import { useRouter } from "next/navigation";
import { useActivityTeamStore } from "@/stores/useActivityTeamStore";

export interface TeamCardData {
  id: number | string;
  year: string;
  team: string;
  lead: string;
  avatarSrc: string;
  played: number;
  wins: number;
  losses: number;
  ties: number;
  total_points: number;
}

type YearFilter = string;

function normalizeYear(value?: string): YearFilter {
  const numeric = (value || "").replace(/[^0-9]/g, "");
  if (numeric.length === 6 || numeric.length === 4) return numeric;
  return "N/A";
}

export function formatYearLabel(yearCode: YearFilter): string {
  if (yearCode.length === 6) {
    return `${yearCode.slice(0, 4)}-${yearCode.slice(4)}`;
  }
  return yearCode;
}

function toTeamCardData(row: ActivityYearTeamRow, index: number): TeamCardData {
  const rawPicture = row.captain_picture;
  const avatarSrc = rawPicture?.startsWith("data:image")
    ? rawPicture
    : `./nifty/assets/img/profile-photos/${index + 1}.png`;

  return {
    id: row.id ?? index + 1,
    year: normalizeYear((row.year as string) || (row.activity_year as string)),
    team: String(row.team ?? row.team_name ?? "N/A"),
    lead: String(
      row.lead ??
        row.lead_name ??
        (row as { captain_name?: string }).captain_name ??
        (row as { captain_employee_id?: string }).captain_employee_id ??
        (row as { captain_emp_number?: number | string }).captain_emp_number ??
        "N/A"
    ),
    avatarSrc,
    played: Number(row.played ?? 0),
    wins: Number(row.wins ?? 0),
    losses: Number(row.losses ?? 0),
    ties: Number(row.ties ?? 0),
    total_points: Number(row.total_points ?? 0),
  };
}

export function useActivityTeamListView() {
  const router = useRouter();
  const setContext = useActivityTeamStore((state) => state.setContext);
  const [selectedYear, setSelectedYear] = useState<YearFilter>("");
  const [requestedYear, setRequestedYear] = useState<YearFilter>("");
  const [deleteModalTeamId, setDeleteModalTeamId] = useState<number | string | null>(null);
  const { data, isLoading, isError, error } = useActivityTeams(requestedYear || undefined);
  const deleteTeamMutation = useDeleteActivityTeam();
  const lastErrorRef = useRef<string>("");

  const yearOptions = useMemo(() => {
    const yearsFromMaster = (data?.years || [])
      .map((year) => normalizeYear((year.year_code as string) || (year.year as string)))
      .filter((year) => year && year !== "N/A");

    if (yearsFromMaster.length) {
      return Array.from(new Set(yearsFromMaster)).sort((a, b) => b.localeCompare(a));
    }

    const yearsFromTeams = (data?.teams || [])
      .map((row) => normalizeYear((row.year as string) || (row.activity_year as string)))
      .filter((year) => year && year !== "N/A");

    return Array.from(new Set(yearsFromTeams)).sort((a, b) => b.localeCompare(a));
  }, [data]);

  const preferredYearFromMaster = useMemo(() => {
    const enabledYear = (data?.years || []).find((year) => {
      const status = String(year.status || "").trim().toLowerCase();
      return status === 'enable' || status === 'enabled' || status === 'active' || status === 'current';
    });

    if (!enabledYear) return '';
    return normalizeYear((enabledYear.year_code as string) || (enabledYear.year as string));
  }, [data]);

  useEffect(() => {
    if (!yearOptions.length) return;
    if (!selectedYear || !yearOptions.includes(selectedYear)) {
      const defaultYear = preferredYearFromMaster && yearOptions.includes(preferredYearFromMaster)
        ? preferredYearFromMaster
        : yearOptions[0];
      setSelectedYear(defaultYear);
    }
  }, [selectedYear, yearOptions, preferredYearFromMaster]);

  useEffect(() => {
    if (!isError) {
      lastErrorRef.current = "";
      return;
    }

    const message = error instanceof Error ? error.message : "Failed to load teams";
    if (lastErrorRef.current === message) return;

    lastErrorRef.current = message;
    notification_alert("danger", message);
  }, [isError, error]);

  const teams = useMemo(
    () => (data?.teams || []).map(toTeamCardData).filter((team) => team.year === selectedYear),
    [data, selectedYear]
  );

  const onYearChange = (year: YearFilter) => {
    setSelectedYear(year);
    setRequestedYear(year);
  };

  const navigateWithContext = (team: TeamCardData, path: string) => {
    setContext({ team: team.team, year: team.year });
    router.push(path);
  };

  const goToPlayers = (team: TeamCardData) => {
    navigateWithContext(team, '/act-year-team/players');
  };

  const goToEdit = (team: TeamCardData) => {
    navigateWithContext(team, '/act-year-team/edit');
  };

  const openDeleteModal = (team: TeamCardData) => {
    setDeleteModalTeamId(team.id);
  };

  const closeDeleteModal = () => {
    setDeleteModalTeamId(null);
  };

  const isDeleteModalOpen = (team: TeamCardData) => deleteModalTeamId === team.id;

  const deleteTeam = async (team: TeamCardData) => {
    try {
      await deleteTeamMutation.mutateAsync({
        id: team.id,
        team: team.team,
        year: team.year,
      });
      notification_alert("success", `${team.team} deleted successfully`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete team";
      notification_alert("danger", message);
    } finally {
      closeDeleteModal();
    }
  };

  return {
    selectedYear,
    onYearChange,
    yearOptions,
    teams,
    isLoading,
    formatYearLabel,
    deleteTeam,
    goToPlayers,
    goToEdit,
    openDeleteModal,
    closeDeleteModal,
    isDeleteModalOpen,
  };
}
