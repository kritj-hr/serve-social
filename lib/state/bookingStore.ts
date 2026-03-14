import { create } from "zustand";

export type BookingStep = 0 | 1 | 2 | 3 | 4;

export type MemberDraft = {
  name: string;
  phone: string;
  email?: string;
};

export type CourtDTO = {
  id: string;
  name: string;
  image?: string | null;
  type: string;
  pricePerHour: number;
  status: "AVAILABLE" | "MAINTENANCE";
};

export type CoachDTO = {
  id: string;
  name: string;
  photo?: string | null;
  specialty: string;
  pricePerHour: number;
  active: boolean;
};

type State = {
  step: BookingStep;
  court?: CourtDTO;
  wantsCoach?: boolean;
  coach?: CoachDTO;
  date?: string; // YYYY-MM-DD
  startTime?: string; // HH:MM
  duration: number; // minutes
};

type Actions = {
  reset: () => void;
  goTo: (step: BookingStep) => void;
  next: () => void;
  back: () => void;
  selectCourt: (court: CourtDTO) => void;
  setWantsCoach: (wants: boolean) => void;
  selectCoach: (coach: CoachDTO | undefined) => void;
  setDate: (date: string | undefined) => void;
  setStartTime: (startTime: string | undefined) => void;
  setDuration: (duration: number) => void;
};

const initial: State = {
  step: 0,
  duration: 60
};

export const useBookingStore = create<State & Actions>((set, get) => ({
  ...initial,
  reset: () => set(initial),
  goTo: (step) => set({ step }),
  next: () => set({ step: Math.min(4, (get().step + 1) as BookingStep) }),
  back: () => set({ step: Math.max(0, (get().step - 1) as BookingStep) }),
  selectCourt: (court) => set({ court }),
  setWantsCoach: (wants) => set({ wantsCoach: wants, coach: wants ? get().coach : undefined }),
  selectCoach: (coach) => set({ coach }),
  setDate: (date) => set({ date, startTime: undefined }),
  setStartTime: (startTime) => set({ startTime }),
  setDuration: (duration) => set({ duration, startTime: undefined })
}));

