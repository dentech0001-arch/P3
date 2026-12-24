import { useState } from "react";
import {
  CalendarDays,
  Medal,
  Users,
  Plus,
  Download,
  ChevronDown,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";
import { day, pretty, useSession, pupils } from "../shared";
import {
  type Club,
  type Competition,
  initialCompetitions,
  levels,
  nextId,
  studentLabel,
  upsert,
} from "./data";
import { ClubEditor, EventEditor } from "./Editor";
import "./ekskul.css";

type Props = {
  clubs: Club[];
  setClubs: (clubs: Club[]) => void;
  students: number[];
  canEdit: boolean;
  canExport: boolean;
};
type Tab = "Jadwal lomba" | "Riwayat kejuaraan" | "Daftar ekskul";
type Editor = { club: Club } | { event: Competition; history: boolean };
const emptyFilter = { club: 0, level: "", start: "", end: "", query: "" };
export function Extracurricular({
  clubs,
  setClubs,
  students,
  canEdit,
  canExport,
}: Props) {
  const [events, setEvents] = useSession("competitions", initialCompetitions);
  const [tab, setTab] = useState<Tab>("Jadwal lomba");
  const [editor, edit] = useState<Editor | null>(null);
  const [filter, setFilter] = useState(emptyFilter);
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState("");
  const history = tab === "Riwayat kejuaraan",
    directory = tab === "Daftar ekskul";
  const today = day();
  const permitted = (id: number) => students.includes(id);
  const scoped = students.length !== pupils.length;
  const visibleClubs = clubs
    .map((c) => ({ ...c, members: c.members.filter(permitted) }))
    .filter((c) => !scoped || c.members.length);
  const visibleEvents = events
    .map((e) => ({ ...e, participants: e.participants.filter(permitted) }))
    .filter((e) => e.participants.length);
  const clubName = (id: number) => clubs.find((c) => c.id === id)!.name;
  const search = (...values: string[]) =>
    values.join(" ").toLowerCase().includes(filter.query.trim().toLowerCase());
  const invalid = !!filter.end && filter.start > filter.end;
  const list = visibleEvents
    .filter(
      (e) =>
        Boolean(e.result) === history &&
        (!filter.club || filter.club === e.clubId) &&
        (!filter.level || e.level === filter.level) &&
        e.date >= filter.start &&
        (!filter.end || e.date <= filter.end) &&
        search(
          e.name,
          clubName(e.clubId),
          e.coach,
          e.venue,
          e.organizer,
          e.result,
          e.certificate,
          ...e.participants.map(studentLabel),
        ),
    )
    .sort(
      (a, b) =>
        (a.date + a.time).localeCompare(b.date + b.time) * (history ? -1 : 1),
    );
  const roster = visibleClubs.filter((c) =>
    search(c.name, c.coach, c.venue, ...c.members.map(studentLabel)),
  );
  const count = directory ? roster.length : list.length;
  const options = clubs.filter(
    (c) =>
      !scoped ||
      visibleClubs.some((v) => v.id === c.id) ||
      visibleEvents.some((e) => e.clubId === c.id),
  );
  function navigate(target: Tab) {
    setTab(target);
    setFilter(emptyFilter);
    notify("");
    edit(null);
  }
  function start(value: Editor | null) {
    notify("");
    edit(value);
    window.scrollTo(0, 0);
  }
  function add() {
    if (directory) {
      start({
        club: {
          id: nextId(clubs),
          name: "",
          coach: "",
          practice: "",
          venue: "",
          members: [],
        },
      });
    } else {
      const club = clubs.find((c) => c.id === filter.club) ?? clubs[0];
      start({
        event: {
          id: nextId(events),
          name: "",
          clubId: club.id,
          coach: club.coach,
          date: today,
          time: "",
          level: filter.level || levels[2],
          venue: "",
          organizer: "",
          participants: [],
          notes: "",
          result: "",
          certificate: "",
        },
        history,
      });
    }
  }
  function removeClub(club: Club) {
    if (events.some((e) => e.clubId === club.id)) {
      notify("Ekskul masih terhubung ke lomba. Data tidak dihapus.");
      return;
    }
    if (confirm("Hapus ekskul " + club.name + " beserta daftar anggotanya?")) {
      setClubs(clubs.filter((c) => c.id !== club.id));
      navigate(tab);
      notify("Ekskul dihapus.");
    }
  }
  async function download() {
    setBusy(true);
    notify("");
    try {
      const excel = await import("./export");
      if (directory) await excel.exportClubs(roster);
      else await excel.exportEvents(list, clubs, history);
    } catch (error) {
      console.error(error);
      notify("File Excel gagal dibuat. Coba ekspor lagi.");
    } finally {
      setBusy(false);
    }
  }
  if (canEdit && editor) {
    return (
      <div className="ek">
        {"club" in editor ? (
          <ClubEditor
            clubs={clubs}
            item={editor.club}
            cancel={() => start(null)}
            save={(c) => {
              setClubs(upsert(clubs, c));
              navigate(tab);
              notify(c.name + " berhasil disimpan.");
            }}
          />
        ) : (
          <EventEditor
            item={editor.event}
            history={editor.history}
            clubs={clubs}
            cancel={() => start(null)}
            save={(e) => {
              setEvents(upsert(events, e));
              navigate(e.result ? "Riwayat kejuaraan" : "Jadwal lomba");
              notify(e.name + " berhasil disimpan.");
            }}
          />
        )}
      </div>
    );
  }
  const tabs: [Tab, typeof Users, number][] = [
    [
      "Jadwal lomba",
      CalendarDays,
      visibleEvents.filter((e) => !e.result).length,
    ],
    ["Riwayat kejuaraan", Medal, visibleEvents.filter((e) => e.result).length],
    ["Daftar ekskul", Users, visibleClubs.length],
  ];
  return (
    <div className="ek">
      <div className="ek-tabs">
        {tabs.map(([name, Icon, n]) => (
          <button
            key={name}
            aria-pressed={tab === name}
            onClick={() => navigate(name)}
          >
            <Icon />
            <span>{name}</span>
            <b>{n}</b>
          </button>
        ))}
      </div>
      <div className="ek-filters">
        <label className="ek-search">
          <Search />
          <input
            type="search"
            aria-label="Cari data"
            placeholder={
              directory
                ? "Cari ekskul, pembina, atau anggota"
                : "Cari lomba, peserta, atau lokasi"
            }
            value={filter.query}
            onChange={(e) => setFilter({ ...filter, query: e.target.value })}
          />
        </label>
        {!directory && (
          <>
            <select
              aria-label="Filter ekskul"
              value={filter.club}
              onChange={(e) =>
                setFilter({ ...filter, club: Number(e.target.value) })
              }
            >
              <option value={0}>Semua ekskul</option>
              {options.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter tingkat"
              value={filter.level}
              onChange={(e) => setFilter({ ...filter, level: e.target.value })}
            >
              <option value="">Semua tingkat</option>
              {levels.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <label>
              Dari tanggal
              <input
                type="date"
                value={filter.start}
                onChange={(e) =>
                  setFilter({ ...filter, start: e.target.value })
                }
              />
            </label>
            <label>
              Sampai tanggal
              <input
                type="date"
                value={filter.end}
                onChange={(e) => setFilter({ ...filter, end: e.target.value })}
              />
            </label>
          </>
        )}
        {Object.values(filter).some(Boolean) && (
          <button className="clear" onClick={() => setFilter(emptyFilter)}>
            Reset filter
          </button>
        )}
      </div>
      {invalid && (
        <div role="alert">
          Tanggal akhir harus sama dengan atau setelah tanggal awal.
        </div>
      )}
      <div className="ek-bar">
        <b>
          {count} {directory ? "ekskul" : history ? "hasil" : "jadwal"}
        </b>
        {canExport && (
          <button
            className="outline"
            disabled={!count || busy}
            onClick={download}
          >
            <Download />
            {busy ? "Menyiapkan…" : "Ekspor Excel"}
          </button>
        )}
        {canEdit && (
          <button
            className="primary"
            disabled={!directory && !clubs.length}
            onClick={add}
          >
            <Plus />
            Tambah {directory ? "ekskul" : history ? "kejuaraan" : "jadwal"}
          </button>
        )}
      </div>
      {message && <div role="status">{message}</div>}
      {!count && !invalid && (
        <p>
          {!clubs.length && canEdit
            ? "Tambahkan ekskul melalui Daftar ekskul terlebih dahulu."
            : "Tidak ada data yang sesuai."}
        </p>
      )}
      <div key={tab}>
        {directory
          ? roster.map((c) => (
              <details key={c.id}>
                <summary>
                  <Users />
                  <span>
                    {c.name}
                    <small>
                      {c.coach} · {c.practice || "Belum ada jadwal latihan"}
                    </small>
                  </span>
                  <strong>{c.members.length} anggota</strong>
                  <ChevronDown />
                </summary>
                <div className="ek-detail">
                  <b>Lokasi latihan</b> · {c.venue || "Belum ditentukan"}
                  <People ids={c.members} title="Anggota" />
                  {canEdit && (
                    <div className="actions">
                      <button onClick={() => start({ club: c })}>
                        <Pencil />
                        Edit ekskul
                      </button>
                      <button className="danger" onClick={() => removeClub(c)}>
                        <Trash2 />
                        Hapus
                      </button>
                    </div>
                  )}
                </div>
              </details>
            ))
          : list.map((e) => (
              <details key={e.id}>
                <summary>
                  {history ? <Medal /> : <CalendarDays />}
                  <span>
                    {e.name}
                    <small>
                      {clubName(e.clubId)} · {e.level} · {pretty(e.date)}{" "}
                      {e.time && "· " + e.time}
                    </small>
                  </span>
                  <strong
                    className={history ? "s2" : e.date < today ? "late" : ""}
                  >
                    {e.result ||
                      (e.date < today
                        ? "Belum ada hasil"
                        : e.date === today
                          ? "Hari ini"
                          : e.participants.length + " peserta")}
                  </strong>
                  <ChevronDown />
                </summary>
                <div className="ek-detail">
                  <dl>
                    {[
                      ["Lokasi", e.venue],
                      ["Penyelenggara", e.organizer],
                      ["Pendamping", e.coach],
                      ["Nomor piagam", e.certificate],
                      ["Catatan", e.notes],
                    ].map(
                      ([key, value]) =>
                        value && (
                          <div key={key}>
                            <dt>{key}</dt>
                            <dd>{value}</dd>
                          </div>
                        ),
                    )}
                  </dl>
                  <People ids={e.participants} title="Peserta" />
                  {canEdit && (
                    <div className="actions">
                      {!history && e.date <= today && (
                        <button
                          className="primary"
                          onClick={() => start({ event: e, history: true })}
                        >
                          <Medal />
                          Catat hasil
                        </button>
                      )}
                      <button onClick={() => start({ event: e, history })}>
                        <Pencil />
                        Edit
                      </button>
                      <button
                        className="danger"
                        onClick={() => {
                          if (confirm("Hapus " + e.name + "?")) {
                            setEvents(events.filter((v) => v.id !== e.id));
                            notify("Data lomba dihapus.");
                          }
                        }}
                      >
                        <Trash2 />
                        Hapus
                      </button>
                    </div>
                  )}
                </div>
              </details>
            ))}
      </div>
    </div>
  );
}
function People({ ids, title }: { ids: number[]; title: string }) {
  return (
    <div className="people">
      <b>
        {title} ({ids.length})
      </b>
      {ids.map((i) => (
        <small key={i}>{studentLabel(i)}</small>
      ))}
    </div>
  );
}
