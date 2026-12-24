import { useState } from "react";
export const pupils = [
  "Raka Pratama",
  "Nadia Putri",
  "Bima Saputra",
  "Alya Maharani",
  "Fajar Akbar",
  "Intan Sari",
  "Dimas Wijaya",
  "Sinta Dewi",
  "Arif Nugraha",
];
export const kelas = (i: number) => ["VII A", "VIII B", "IX A"][i % 3];
export const day = (ago = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export const pretty = (date: string) =>
  new Date(date + "T12:00").toLocaleDateString("id-ID", { dateStyle: "long" });
export function useSession<T>(key: string, initial: T): [T, (next: T) => void] {
  const [value, set] = useState<T>(
    () => JSON.parse(sessionStorage.getItem(key) ?? "null") ?? initial,
  );
  return [
    value,
    (next) => {
      sessionStorage.setItem(key, JSON.stringify(next));
      set(next);
    },
  ];
}
