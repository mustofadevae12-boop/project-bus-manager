import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Difficulty = 'Santai' | 'Normal' | 'Sultan';
export type BusKind = 'Medium' | 'Big Bus' | 'Sleeper' | 'Double Decker';
export type Contract = 'Harian' | 'Kontrak 1 bulan' | 'Permanen';

export interface Bus {
  id: string;
  kind: BusKind;
  name: string;
  capacity: number;
  price: number;
  installment: number;
  color: string;
  status: 'Siap operasi' | 'Cicilan aktif';
  driverId?: string;
}

export interface Driver {
  id: string;
  name: string;
  experience: number;
  salary: number;
  rating: number;
  contract: Contract;
  busId?: string;
}

export interface GameSettings {
  masterVolume: number;
  sfxVolume: number;
  bgmVolume: number;
  quality: 'Low' | 'Med' | 'High';
  cameraSensitivity: number;
  notificationsMuted: boolean;
  watermark: boolean;
}

interface GameState {
  poName: string;
  difficulty: Difficulty;
  balance: number;
  buses: Bus[];
  drivers: Driver[];
  settings: GameSettings;
  setPoName: (name: string) => void;
  startGame: (difficulty: Difficulty) => void;
  buyBus: (bus: Omit<Bus, 'id' | 'status'>, financed: boolean) => boolean;
  sellBus: (id: string) => void;
  hireDriver: (driver: Omit<Driver, 'id'>) => void;
  assignDriver: (driverId: string, busId: string) => void;
  updateSettings: (settings: Partial<GameSettings>) => void;
}

const initialBalance: Record<Difficulty, number> = {
  Santai: 1_000_000_000,
  Normal: 750_000_000,
  Sultan: 500_000_000,
};

const initialSettings: GameSettings = {
  masterVolume: 70,
  sfxVolume: 75,
  bgmVolume: 45,
  quality: 'High',
  cameraSensitivity: 50,
  notificationsMuted: false,
  watermark: true,
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      poName: "DIMZ'S TRANSINDO",
      difficulty: 'Normal',
      balance: initialBalance.Normal,
      buses: [],
      drivers: [],
      settings: initialSettings,
      setPoName: (name) => set({ poName: name.slice(0, 20) }),
      startGame: (difficulty) => {
        const state = get();
        const hasSavedGame = state.buses.length > 0 || state.drivers.length > 0;
        set({
          difficulty,
          balance: hasSavedGame ? state.balance : initialBalance[difficulty],
        });
      },
      buyBus: (bus, financed) => {
        const state = get();
        const upfront = financed ? Math.round(bus.price * 0.2) : bus.price;
        if (state.balance < upfront) return false;
        const newBus: Bus = {
          ...bus,
          id: crypto.randomUUID(),
          status: financed ? 'Cicilan aktif' : 'Siap operasi',
        };
        set({
          balance: state.balance - upfront,
          buses: [...state.buses, newBus],
        });
        return true;
      },
      sellBus: (id) => {
        const state = get();
        const bus = state.buses.find((item) => item.id === id);
        if (!bus) return;
        const payout = Math.round(bus.price * 0.7);
        set({
          balance: state.balance + payout,
          buses: state.buses.filter((item) => item.id !== id),
          drivers: state.drivers.map((driver) =>
            driver.busId === id ? { ...driver, busId: undefined } : driver,
          ),
        });
      },
      hireDriver: (driver) => {
        set((state) => ({
          drivers: [...state.drivers, { ...driver, id: crypto.randomUUID() }],
        }));
      },
      assignDriver: (driverId, busId) => {
        set((state) => ({
          drivers: state.drivers.map((driver) =>
            driver.id === driverId
              ? { ...driver, busId: busId || undefined }
              : busId && driver.busId === busId
                ? { ...driver, busId: undefined }
                : driver,
          ),
          buses: state.buses.map((bus) =>
            bus.driverId === driverId ? { ...bus, driverId: undefined } :
              bus.id === busId ? { ...bus, driverId } : bus,
          ),
        }));
      },
      updateSettings: (settings) =>
        set((state) => ({ settings: { ...state.settings, ...settings } })),
    }),
    {
      name: 'bmi-phase-1-save',
      partialize: (state) => ({
        poName: state.poName,
        difficulty: state.difficulty,
        balance: state.balance,
        buses: state.buses,
        drivers: state.drivers,
        settings: state.settings,
      }),
    },
  ),
);

export const busCatalog: Array<{
  kind: BusKind;
  name: string;
  capacity: number;
  price: number;
  installment: number;
  color: string;
  className: string;
}> = [
  { kind: 'Medium', name: 'Medium Class', capacity: 35, price: 650_000_000, installment: 39_000_000, color: '#f0a94c', className: 'Ekonomi • 35 kursi' },
  { kind: 'Big Bus', name: 'Big Bus SHD', capacity: 50, price: 1_250_000_000, installment: 74_000_000, color: '#4dc4b1', className: 'Eksekutif • 50 kursi' },
  { kind: 'Sleeper', name: 'Sleeper Coach', capacity: 30, price: 1_800_000_000, installment: 106_000_000, color: '#b59aff', className: 'Sleeper • 30 kursi' },
  { kind: 'Double Decker', name: 'Double Decker', capacity: 60, price: 2_400_000_000, installment: 142_000_000, color: '#ff7680', className: 'Premium • 60 kursi' },
];
