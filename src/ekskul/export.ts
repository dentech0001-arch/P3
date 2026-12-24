import writeXlsxFile, {
  type Row,
  type Sheet,
  type FileContent,
} from "write-excel-file/browser";
import { day, kelas, pupils } from "../shared";
import type { Club, Competition } from "./data";

function sheet(
  name: string,
  headings: string[],
  rows: Row[],
): Sheet<FileContent> {
  return {
    sheet: name,
    orientation: "landscape",
    stickyRowsCount: 1,
    autoFilter: {
      from: { row: 1, column: 1 },
      to: { row: rows.length + 1, column: headings.length },
    },
    columns: headings.map((heading, i) => ({
      width: Math.min(
        48,
        Math.max(
          14,
          heading.length + 4,
          ...rows.map((row) => String(row[i] ?? "").length + 3),
        ),
      ),
    })),
    data: [
      headings.map((value) => ({
        value,
        fontWeight: "bold",
        color: "#FFFFFF",
        backgroundColor: "#134986",
      })),
      ...rows.map((row) =>
        row.map((cell) =>
          typeof cell === "string"
            ? { value: cell, type: String, wrap: true }
            : cell,
        ),
      ),
    ],
  };
}
const student = (i: number) => [String(24001 + i), pupils[i], kelas(i)];
const identity = ["NIS", "Nama siswa", "Kelas"];
export function exportClubs(clubs: Club[]) {
  const list = clubs.map((c) => [
    c.name,
    c.coach,
    c.practice,
    c.venue,
    c.members.length,
  ]);
  const members = clubs.flatMap((c) =>
    c.members.map((i) => [c.name, ...student(i), c.coach]),
  );
  return writeXlsxFile([
    sheet(
      "Ekstrakurikuler",
      [
        "Ekstrakurikuler",
        "Pembina",
        "Jadwal latihan",
        "Lokasi latihan",
        "Jumlah anggota",
      ],
      list,
    ),
    sheet("Anggota", ["Ekstrakurikuler", ...identity, "Pembina"], members),
  ]).toFile("SMP-Nusantara-Ekskul-" + day() + ".xlsx");
}
export function exportEvents(
  rows: Competition[],
  clubs: Club[],
  history: boolean,
) {
  const title = history ? "Riwayat kejuaraan" : "Jadwal lomba";
  const main: Row[] = [],
    details: Row[] = [];
  for (const event of rows) {
    const club = clubs.find((c) => c.id === event.clubId)!;
    const prefix = [
      event.id,
      club.name,
      event.name,
      { value: new Date(event.date + "T00:00:00Z"), format: "dd/mm/yyyy" },
      event.level,
    ];
    const results = history ? [event.result, event.certificate] : [];
    main.push([
      ...prefix,
      event.time,
      event.venue,
      event.organizer,
      event.coach,
      ...results,
      event.participants.length,
      event.participants.map((i) => pupils[i]).join(", "),
      event.notes,
    ]);
    for (const i of event.participants)
      details.push([...prefix, ...student(i), ...results, event.coach]);
  }
  const common = [
    "ID lomba",
    "Ekstrakurikuler",
    "Nama lomba",
    "Tanggal",
    "Tingkat",
  ];
  const resultLabels = history ? ["Hasil", "No. piagam"] : [];
  return writeXlsxFile([
    sheet(
      title,
      [
        ...common,
        "Waktu",
        "Lokasi",
        "Penyelenggara",
        "Pendamping",
        ...resultLabels,
        "Jumlah peserta",
        "Peserta",
        "Catatan",
      ],
      main,
    ),
    sheet(
      "Peserta",
      [...common, ...identity, ...resultLabels, "Pendamping"],
      details,
    ),
  ]).toFile(
    "SMP-Nusantara-" +
      (history ? "Kejuaraan" : "Jadwal") +
      "-" +
      day() +
      ".xlsx",
  );
}
