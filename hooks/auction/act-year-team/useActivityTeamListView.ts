"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useActivityTeams, useDeleteActivityTeam } from "@/hooks/auction/act-year-team/useActivity";
import { ACTIVITY_TEAM_ROUTES, getAuctionMessage, consumeAuctionGuardAlert } from "@/hooks/auction/auctionHookUtils";
import { notification_alert } from "@/utils/notifications";
import { useActivityTeamStore } from "@/stores/useActivityTeamStore";
import { ActivityYearTeamRow } from "./interface/activityInterface";
import { TeamCardData } from "./interface/activityTeamListViewInterface";
import { ASSET_BASE } from "@/themes/nifty/utils/assets"; 

type YearFilter = string;

function resolveCaptainAvatar(profilePicture: string | undefined, fallbackIndex: number): string {
  if (!profilePicture) {
    return `${ASSET_BASE}/img/profile-photos/${fallbackIndex}.png`;
  }

  if (/^(data:|https?:\/\/)/i.test(profilePicture)) {
    return profilePicture;
  }

  if (profilePicture.startsWith('/')) {
    const backendUrl = (typeof process !== 'undefined' && process.env.BACKEND_URL || '').replace(/\/$/, '');
    return backendUrl ? `${backendUrl}${profilePicture}` : profilePicture;
  }

  return profilePicture;
}

function normalizeYear(value?: string): YearFilter {
  const numeric = (value ?? "").replace(/[^0-9]/g, "");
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
  const avatarIndex = (index % 9) + 1;
  const avatarSrc = resolveCaptainAvatar(row.captain_picture, avatarIndex);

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
  const t = useTranslations();
  const setContext = useActivityTeamStore((state) => state.setContext);
  const clearContext = useActivityTeamStore((state) => state.clearContext);
  const [selectedYear, setSelectedYear] = useState<YearFilter>("");
  const [requestedYear, setRequestedYear] = useState<YearFilter>("");
  const [deleteModalTeamId, setDeleteModalTeamId] = useState<number | string | null>(null);
  const { data, isLoading, isError, error } = useActivityTeams(requestedYear ? requestedYear : undefined);
  const deleteTeamMutation = useDeleteActivityTeam();
  const lastErrorRef = useRef<string>("");

  useEffect(() => {
    clearContext();
  }, [clearContext]);

  useEffect(() => {
    const pendingAlert = consumeAuctionGuardAlert();
    if (pendingAlert) notification_alert('warning', pendingAlert);
  }, []);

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
      const status = String(year.status ?? "").trim().toLowerCase();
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

    const message = getAuctionMessage(error, t('auction.notifications.error.failedToLoadTeams'));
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

  const setNavigationContext = (team: TeamCardData) => {
    setContext({ team: team.team, year: team.year });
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
      notification_alert("success", t('auction.notifications.success.teamDeleteSuccess'));
    } catch (err) {
      notification_alert("danger", getAuctionMessage(err, t('auction.notifications.error.teamDeleteFailed')));
    } finally {
      closeDeleteModal();
    }
  };

  return {
    selectedYear,
    onYearChange,
    yearOptions,
    teams,
    routes: ACTIVITY_TEAM_ROUTES,
    isLoading,
    formatYearLabel,
    deleteTeam,
    setNavigationContext,
    openDeleteModal,
    closeDeleteModal,
    isDeleteModalOpen,
  };
}
