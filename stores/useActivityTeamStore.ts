import { create } from 'zustand';
import { encryptPayload } from '@/utils/encryption';
import { decryptPayload } from '@/utils/decryptPayload';
import { isEncryptionEnabled } from '@/utils/enAndDecUtils';

type ActivityTeamContext = {
	team: string;
	year?: string;
};

interface ActivityTeamStoreState {
	context: ActivityTeamContext | null;
	isInitialized: boolean;
	initializeContext: () => void;
	setContext: (context: ActivityTeamContext) => void;
	clearContext: () => void;
}

const ACTIVITY_TEAM_CONTEXT_KEY = 'activity_team_context';

function saveContextToStorage(context: ActivityTeamContext | null): void {
	if (typeof window === 'undefined') return;

	try {
		if (!context) {
			localStorage.removeItem(ACTIVITY_TEAM_CONTEXT_KEY);
			return;
		}

		const normalizedContext: ActivityTeamContext = {
			team: context.team.trim(),
			year: context.year?.trim() || undefined,
		};

		const payload = isEncryptionEnabled()
			? encryptPayload(normalizedContext)
			: JSON.stringify(normalizedContext);

		localStorage.setItem(ACTIVITY_TEAM_CONTEXT_KEY, payload);
	} catch (error) {
		console.error('Failed to save activity team context:', error);
	}
}

function loadContextFromStorage(): ActivityTeamContext | null {
	if (typeof window === 'undefined') return null;

	try {
		const storedValue = localStorage.getItem(ACTIVITY_TEAM_CONTEXT_KEY);
		if (!storedValue) return null;

		const parsed = isEncryptionEnabled()
			? decryptPayload<ActivityTeamContext>(storedValue)
			: (JSON.parse(storedValue) as ActivityTeamContext);

		const team = parsed?.team?.trim();
		const year = parsed?.year?.trim() || undefined;

		if (!team) return null;

		return { team, year };
	} catch (error) {
		console.error('Failed to load activity team context:', error);
		return null;
	}
}

export const useActivityTeamStore = create<ActivityTeamStoreState>((set) => ({
	context: null,
	isInitialized: false,

	initializeContext: () => {
		const context = loadContextFromStorage();
		set({ context, isInitialized: true });
	},

	setContext: (context) => {
		const normalizedContext: ActivityTeamContext = {
			team: context.team.trim(),
			year: context.year?.trim() || undefined,
		};

		saveContextToStorage(normalizedContext);
		set({ context: normalizedContext });
	},

	clearContext: () => {
		saveContextToStorage(null);
		set({ context: null });
	},
}));

