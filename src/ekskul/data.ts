import { day, kelas, pupils } from "../shared";

export type Club = {
  id: number;
  name: string;
  coach: string;
  practice: string;
  venue: string;
  members: number[];
};
export type Competition = {
  id: number;
  clubId: number;
  name: string;
  date: string;
  time: string;
  level: string;
  venue: string;
  organizer: string;
  coach: string;
  participants: number[];
  result: string;
  certificate: string;
  notes: string;
};
export const levels = [
  "Sekolah",
  "Kecamatan",
  "Kabupaten/Kota",
  "Provinsi",
  "Nasional",
  "Internasional",
];
export const initialClubs: Club[] = [
  {
    id: 1,
    name: "Pramuka",
    coach: "Rina Lestari",
    practice: "Jumat, 14.00–16.00",
    venue: "Lapangan sekolah",
    members: [0, 1, 3, 5, 7],
  },
  {
    id: 2,
    name: "Futsal",
    coach: "Agus Wijaya",
    practice: "Selasa, 15.00–17.00",
    venue: "GOR Nusantara",
    members: [0, 2, 4, 6, 8],
  },
  {
    id: 3,
    name: "Seni tari",
    coach: "Indah Putri",
    practice: "Rabu, 14.30–16.00",
    venue: "Aula sekolah",
    members: [1, 3, 5, 7],
  },
];
export const initialCompetitions: Competition[] = [
  {
    id: 1,
    clubId: 1,
    name: "Lomba Tingkat Penggalang",
    date: day(),
    time: "08:00",
    level: levels[1],
    venue: "Bumi Perkemahan Cendana",
    organizer: "Kwartir Ranting",
    coach: "Rina Lestari",
    participants: [0, 1, 3, 5, 7],
    result: "",
    certificate: "",
    notes: "Berkumpul di sekolah pukul 07.00.",
  },
  {
    id: 2,
    clubId: 2,
    name: "Piala Pelajar Nusantara",
    date: day(-14),
    time: "09:30",
    level: levels[2],
    venue: "GOR Nusantara",
    organizer: "Dinas Pendidikan",
    coach: "Agus Wijaya",
    participants: [0, 2, 4, 6, 8],
    result: "",
    certificate: "",
    notes: "",
  },
  {
    id: 3,
    clubId: 3,
    name: "Festival Tari Tradisional",
    date: day(-21),
    time: "10:00",
    level: levels[3],
    venue: "Gedung Kesenian",
    organizer: "Dinas Kebudayaan",
    coach: "Indah Putri",
    participants: [1, 3, 5],
    result: "",
    certificate: "",
    notes: "",
  },
  {
    id: 4,
    clubId: 3,
    name: "Pekan Seni Pelajar",
    date: day(12),
    time: "09:00",
    level: levels[2],
    venue: "Aula Merdeka",
    organizer: "Dinas Pendidikan",
    coach: "Indah Putri",
    participants: [1, 3, 7],
    result: "Juara 1",
    certificate: "PSP/021",
    notes: "Kategori tari kreasi.",
  },
  {
    id: 5,
    clubId: 1,
    name: "Lomba Pionering",
    date: day(32),
    time: "08:00",
    level: levels[1],
    venue: "Lapangan Merdeka",
    organizer: "Kwartir Ranting",
    coach: "Rina Lestari",
    participants: [0, 5],
    result: "Juara 2",
    certificate: "KWR/015",
    notes: "",
  },
];
export const studentLabel = (id: number) =>
  pupils[id] + " · " + kelas(id) + " · " + (24001 + id);
export function upsert<T extends { id: number }>(rows: T[], item: T) {
  return rows.some((row) => row.id === item.id)
    ? rows.map((row) => (row.id === item.id ? item : row))
    : [...rows, item];
}
export function nextId(rows: { id: number }[]) {
  return Math.max(0, ...rows.map((row) => row.id)) + 1;
}
