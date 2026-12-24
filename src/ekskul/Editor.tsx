import { useState } from "react";
import { day, pupils } from "../shared";
import { type Club, type Competition, levels, studentLabel } from "./data";

function Students({ label, initial }: { label: string; initial: number[] }) {
  const [query, search] = useState("");
  const [selected, set] = useState(initial);
  return (
    <fieldset>
      <legend>
        {label} ({selected.length})
      </legend>
      <input
        type="search"
        placeholder="Cari nama, kelas atau NIS"
        aria-label="Cari siswa"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <div className="pupil-list">
        {pupils.map((name, i) => (
          <label
            key={name}
            hidden={
              !studentLabel(i)
                .toLowerCase()
                .includes(query.trim().toLowerCase())
            }
          >
            <input
              type="checkbox"
              name="students"
              value={i}
              checked={selected.includes(i)}
              onChange={(e) =>
                set(
                  e.target.checked
                    ? [...selected, i]
                    : selected.filter((n) => n !== i),
                )
              }
            />
            {studentLabel(i)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
function field(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}
function Submit({
  error,
  cancel,
  label,
}: {
  error: string;
  cancel: () => void;
  label: string;
}) {
  return (
    <>
      {error && <div role="alert">{error}</div>}
      <div className="actions">
        <button className="primary">{label}</button>
        <button type="button" onClick={cancel}>
          Batal
        </button>
      </div>
    </>
  );
}
export function ClubEditor({
  clubs,
  item,
  save,
  cancel,
}: {
  clubs: Club[];
  item: Club;
  save: (club: Club) => void;
  cancel: () => void;
}) {
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const name = field(fd, "name");
        if (
          clubs.some(
            (c) =>
              c.id !== item.id && c.name.toLowerCase() === name.toLowerCase(),
          )
        )
          return setError("Nama ekskul sudah digunakan.");
        save({
          ...item,
          name,
          coach: field(fd, "coach"),
          practice: field(fd, "practice"),
          venue: field(fd, "venue"),
          members: fd.getAll("students").map(Number),
        });
      }}
    >
      <h3>{item.name ? "Edit" : "Tambah"} ekskul</h3>
      <label>
        Nama ekstrakurikuler
        <input
          name="name"
          defaultValue={item.name}
          required
          maxLength={70}
          pattern=".*\S.*"
        />
      </label>
      <label>
        Pembina
        <input
          name="coach"
          defaultValue={item.coach}
          required
          pattern=".*\S.*"
          maxLength={80}
        />
      </label>
      <label>
        Jadwal latihan
        <input
          name="practice"
          placeholder="Contoh: Rabu, 15.00–16.30"
          defaultValue={item.practice}
          maxLength={150}
        />
      </label>
      <label>
        Lokasi latihan
        <input name="venue" defaultValue={item.venue} maxLength={100} />
      </label>
      <Students label="Anggota" initial={item.members} />
      <Submit error={error} cancel={cancel} label="Simpan ekskul" />
    </form>
  );
}
export function EventEditor({
  item,
  clubs,
  history,
  save,
  cancel,
}: {
  item: Competition;
  clubs: Club[];
  history: boolean;
  save: (event: Competition) => void;
  cancel: () => void;
}) {
  const [coach, setCoach] = useState(item.coach);
  const [error, setError] = useState("");
  const recording = history && !!item.name && !item.result;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const participants = fd.getAll("students").map(Number);
        if (!participants.length)
          return setError("Pilih minimal satu peserta lomba.");
        save({
          ...item,
          participants,
          clubId: Number(fd.get("clubId")),
          name: field(fd, "name"),
          date: field(fd, "date"),
          time: field(fd, "time"),
          level: field(fd, "level"),
          venue: field(fd, "venue"),
          organizer: field(fd, "organizer"),
          coach: coach.trim(),
          result: field(fd, "result"),
          certificate: field(fd, "certificate"),
          notes: field(fd, "notes"),
        });
      }}
    >
      <h3>
        {recording
          ? "Catat hasil lomba"
          : (item.name ? "Edit " : "Tambah ") +
            (history ? "kejuaraan" : "jadwal lomba")}
      </h3>
      <label>
        Nama lomba
        <input
          name="name"
          required
          pattern=".*\S.*"
          maxLength={120}
          defaultValue={item.name}
        />
      </label>
      <div className="pair">
        <label>
          Ekstrakurikuler
          <select
            name="clubId"
            defaultValue={item.clubId}
            onChange={(e) =>
              setCoach(
                clubs.find((c) => c.id === Number(e.target.value))!.coach,
              )
            }
          >
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tingkat
          <select name="level" defaultValue={item.level}>
            {levels.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Tanggal lomba
          <input
            name="date"
            type="date"
            required
            min="1900-01-01"
            max={history ? day() : "9999-12-31"}
            defaultValue={item.date}
          />
        </label>
        <label>
          Jam mulai
          <input name="time" type="time" defaultValue={item.time} />
        </label>
      </div>
      <label>
        Lokasi lomba
        <input
          name="venue"
          required
          pattern=".*\S.*"
          defaultValue={item.venue}
          maxLength={100}
        />
      </label>
      <label>
        Penyelenggara
        <input name="organizer" maxLength={120} defaultValue={item.organizer} />
      </label>
      <label>
        Guru pendamping
        <input
          name="coach"
          value={coach}
          onChange={(e) => setCoach(e.target.value)}
          required
          maxLength={80}
          pattern=".*\S.*"
        />
      </label>
      {history && (
        <div className="pair">
          <label>
            Hasil lomba
            <input
              name="result"
              required
              pattern=".*\S.*"
              defaultValue={item.result}
              placeholder="Juara 1, finalis, peserta…"
              maxLength={80}
            />
          </label>
          <label>
            Nomor piagam
            <input
              name="certificate"
              defaultValue={item.certificate}
              maxLength={100}
            />
          </label>
        </div>
      )}
      <Students label="Peserta lomba" initial={item.participants} />
      <label>
        Catatan untuk peserta dan orang tua
        <textarea
          name="notes"
          rows={3}
          maxLength={500}
          defaultValue={item.notes}
        />
      </label>
      <Submit
        error={error}
        cancel={cancel}
        label={history ? "Simpan hasil" : "Simpan jadwal"}
      />
    </form>
  );
}
