import { day, pretty, pupils, kelas, useSession } from "./shared";
import { Extracurricular } from "./ekskul/Extracurricular";
import { initialClubs, type Club } from "./ekskul/data";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Trophy,
  LayoutDashboard,
  FilePlus,
  Files,
  Users,
  BookOpen,
  UserCircle,
  ArrowRightLeft,
  CalendarDays,
  ArrowRight,
  ChevronRight,
  FileText,
  Inbox,
  CircleCheck,
  FileCheck,
  Menu,
  X,
  ChartColumn,
} from "lucide-react";
import "@fontsource-variable/public-sans/index.css";
import "@fontsource-variable/source-serif-4/index.css";
import "./style.css";

const roles = [
  "Guru",
  "Guru BK",
  "Orang Tua",
  "Wali Kelas",
  "Kepala Sekolah",
  "Admin Sekolah",
  "Super Admin",
];
const names = [
  "Rina Lestari, S.Pd.",
  "Bayu Putra, S.Pd.",
  "Dewi Utami",
  "Indah Putri, S.Pd.",
  "Rahmat Hidayat, M.Pd.",
  "Agus Wijaya",
  "Dian Sari",
];
const rules = [
  "Terlambat masuk sekolah",
  "Atribut tidak lengkap",
  "Membolos",
  "Merokok",
  "Berkelahi",
];
const statuses = ["Menunggu verifikasi", "Terverifikasi", "Selesai", "Ditolak"];
type Report = {
  id: number;
  student: number;
  rule: number;
  date: string;
  note: string;
  status: number;
  points: number;
  read?: boolean;
  reply?: string;
  action?: string;
};
const seed: Report[] = [
  "Datang 15 menit setelah bel masuk.",
  "Tidak memakai dasi saat upacara.",
  "Tidak hadir pada jam terakhir.",
  "Tiba setelah gerbang ditutup.",
  "Tidak memakai tanda nama.",
].map((note, i) => ({
  id: 5 - i,
  student: [0, 1, 3, 2, 0][i],
  rule: i % 3,
  date: day(i),
  note,
  status: [0, 1, 2, 0, 2][i],
  points: [5, 5, 15][i % 3],
  action: i === 2 || i === 4 ? "Pembinaan bersama wali kelas selesai." : "",
}));
function App() {
  const [clubs, setClubs] = useSession<Club[]>("clubs", initialClubs);
  const [reports, save] = useSession("reports", seed);
  const [weights, setWeights] = useSession("weights", [5, 5, 15, 25, 50]);
  const [role, switchRole] = useSession("role", 0);
  const [page, setPage] = useState("Dasbor"),
    [menu, toggle] = useState(false),
    [query, search] = useState(""),
    [filter, select] = useState(-1),
    [id, open] = useState(0),
    [student, pick] = useState(-1),
    [rule, choose] = useState(0);
  const parent = role === 2,
    bk = role === 1,
    admin = role >= 5;
  const students = pupils
    .map((_, i) => i)
    .filter((i) => (parent ? [0, 1].includes(i) : role !== 3 || i % 3 === 0));
  const approved = (r: Report) => [1, 2].includes(r.status);
  const visible = reports.filter(
    (r) => students.includes(r.student) && (!parent || approved(r)),
  );
  const total = (i: number) =>
    visible
      .filter((r) => r.student === i && approved(r))
      .reduce((s, r) => s + r.points, 0);
  const pending = visible.filter((r) =>
    parent ? !r.read : r.status === 0,
  ).length;
  const current = visible.find((r) => r.id === id);
  const match = (i: number) =>
    (pupils[i] + " " + kelas(i) + " " + (24001 + i))
      .toLowerCase()
      .includes(query.toLowerCase());
  const go = (p: string, f = -1) => {
    setPage(p);
    toggle(false);
    search("");
    select(f);
    pick(-1);
    choose(0);
    window.scrollTo(0, 0);
  };
  const detail = (r: Report) => {
    open(r.id);
    go("Detail laporan");
  };
  const update = (patch: Partial<Report>) =>
    save(reports.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const data = parent ? "Data Anak" : "Data Siswa";
  const nav = (label: string, Icon: typeof Users, count?: number) => (
    <button
      className={page === label ? "active" : ""}
      onClick={() => go(label)}
    >
      <Icon />
      {label}
      {!!count && <em>{count}</em>}
    </button>
  );
  const logo = (
    <div className="brand">
      <img src="/lambang.svg" width="38" alt="" />
      <b>
        SIPANTAS<small>SMP Nusantara</small>
      </b>
    </div>
  );
  const profile = (
    <>
      <UserCircle size={30} />
      <b>
        {names[role]}
        <small>{roles[role]}</small>
      </b>
    </>
  );
  const list = (rows: Report[]) =>
    rows.length ? (
      rows.map((r) => (
        <button key={r.id} className="row" onClick={() => detail(r)}>
          <FileText />
          <span>
            {pupils[r.student]} · {kelas(r.student)}
            <small>
              {rules[r.rule]} · {pretty(r.date)}
            </small>
          </span>
          <strong className={"s" + r.status}>
            {parent && !r.read ? "Belum dibaca" : statuses[r.status]}
          </strong>
          <ChevronRight />
        </button>
      ))
    ) : (
      <p>Belum ada laporan yang sesuai.</p>
    );
  const stats = parent
    ? ["Belum dibaca", "Terverifikasi", "Selesai"]
    : statuses.slice(0, 3);
  const shortcut = (label: string, Icon: typeof Users, n: number) => (
    <button className="row compact" onClick={() => go(label)}>
      <Icon />
      <span>{label}</span>
      {n}
      <ChevronRight />
    </button>
  );
  const finder = (
    <input
      type="search"
      placeholder="Cari nama, NIS, atau kelas"
      value={query}
      onChange={(e) => {
        search(e.target.value);
        pick(-1);
      }}
    />
  );
  return (
    <>
      <header>
        {logo}
        <button aria-label="Menu" onClick={() => toggle(!menu)}>
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <aside className={menu ? "open" : ""}>
        {logo}
        <nav>
          {nav("Dasbor", LayoutDashboard)}
          <h4>Kedisiplinan</h4>
          {role === 0 && nav("Input Pelanggaran", FilePlus)}
          {nav("Laporan", Files, pending)}
          {!parent && nav("Rekap Poin", ChartColumn)}
          <h4>Informasi sekolah</h4>
          {nav(data, Users)}
          {nav("Ekstrakurikuler", Trophy)}
          {nav("Tata Tertib", BookOpen)}
          <h4>Akun</h4>
          {nav("Profil Saya", UserCircle)}
        </nav>
        {nav("Ganti Peran", ArrowRightLeft)}
      </aside>
      <main>
        <div className="top">
          <button onClick={() => go("Dasbor")}>SIPANTAS</button>
          <ChevronRight />
          <b>{page}</b>
          <button onClick={() => go("Ganti Peran")}>{profile}</button>
        </div>
        <article key={page}>
          {page === "Dasbor" ? (
            <>
              <section>
                <div className="hero">
                  <div>
                    <CalendarDays />
                    {new Date().toLocaleDateString("id-ID", {
                      dateStyle: "full",
                    })}
                  </div>
                  <h1>Selamat datang, {names[role].split(" ")[0]}</h1>
                  <button
                    onClick={() =>
                      role === 0
                        ? go("Input Pelanggaran")
                        : go("Laporan", pending ? 0 : -1)
                    }
                  >
                    {role === 0
                      ? "Catat pelanggaran siswa"
                      : parent
                        ? pending + " laporan belum dibaca"
                        : pending + " laporan menunggu verifikasi"}
                    <ArrowRight />
                  </button>
                </div>
                <div className="stats">
                  {stats.map((s, i) => {
                    const Icon = [Inbox, FileCheck, CircleCheck][i];
                    return (
                      <button key={s} onClick={() => go("Laporan", i)}>
                        <b>
                          <Icon />
                          {i === 0
                            ? pending
                            : visible.filter((r) => r.status === i).length}
                        </b>
                        {s}
                      </button>
                    );
                  })}
                </div>
              </section>
              <div className="grid">
                <section>
                  <h2>
                    Laporan terbaru
                    <button onClick={() => go("Laporan")}>
                      Semua laporan <ArrowRight />
                    </button>
                  </h2>
                  {list(visible.slice(0, 3))}
                </section>
                <section>
                  <h2>{parent ? "Anak saya" : "Data sekolah"}</h2>
                  {parent ? (
                    students.map((i) => (
                      <button
                        className="row compact"
                        key={i}
                        onClick={() => {
                          go("Laporan");
                          search(pupils[i]);
                        }}
                      >
                        <Users />
                        <span>{pupils[i]}</span>
                        {total(i)} poin
                        <ChevronRight />
                      </button>
                    ))
                  ) : (
                    <>
                      {shortcut(data, Users, students.length)}
                      {shortcut(
                        "Ekstrakurikuler",
                        Trophy,
                        role === 3
                          ? clubs.filter((c) =>
                              c.members.some((i) => students.includes(i)),
                            ).length
                          : clubs.length,
                      )}
                      {shortcut("Tata Tertib", BookOpen, rules.length)}
                      {shortcut("Laporan", Files, visible.length)}
                      {shortcut(
                        "Rekap Poin",
                        ChartColumn,
                        students.filter((i) => total(i) > 0).length,
                      )}
                    </>
                  )}
                </section>
              </div>
            </>
          ) : (
            <section>
              <h2>
                {page}
                <button onClick={() => go("Dasbor")}>
                  Dasbor <ArrowRight />
                </button>
              </h2>
              {page === "Ekstrakurikuler" && (
                <Extracurricular
                  clubs={clubs}
                  setClubs={setClubs}
                  students={students}
                  canEdit={role === 0 || admin}
                  canExport={role === 0 || admin || role === 4}
                />
              )}
              {page === "Ganti Peran" && (
                <>
                  <p>Pilih akun demo. Gunakan data fiktif saja.</p>
                  {roles.map((r, i) => (
                    <button
                      key={r}
                      className="row"
                      onClick={() => {
                        switchRole(i);
                        go("Dasbor");
                      }}
                    >
                      <UserCircle />
                      <span>
                        {r}
                        <small>{names[i]}</small>
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
                </>
              )}
              {page === "Profil Saya" && (
                <div className="pad">
                  {profile}
                  <p>SMP Nusantara · Akun demo {role === 3 && "VII A"}</p>
                  <button className="primary" onClick={() => go("Ganti Peran")}>
                    Ganti Peran
                  </button>
                </div>
              )}
              {page === "Input Pelanggaran" && role === 0 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const r = {
                      id: reports[0].id + 1,
                      student,
                      rule,
                      date: String(fd.get("date")),
                      note: String(fd.get("note")).trim(),
                      status: 0,
                      points: weights[rule],
                    };
                    if (!r.note) return alert("Isi kronologi terlebih dahulu.");
                    save([r, ...reports]);
                    detail(r);
                  }}
                >
                  <label>Cari siswa{finder}</label>
                  <label>
                    Siswa
                    <select
                      required
                      value={student < 0 ? "" : student}
                      onChange={(e) => pick(Number(e.target.value))}
                    >
                      <option disabled value="">
                        Pilih siswa
                      </option>
                      {students.filter(match).map((i) => (
                        <option key={i} value={i}>
                          {pupils[i]} · {kelas(i)} · {24001 + i}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Tanggal kejadian
                    <input
                      name="date"
                      type="date"
                      required
                      defaultValue={day()}
                      max={day()}
                    />
                  </label>
                  <label>
                    Jenis pelanggaran
                    <select
                      value={rule}
                      onChange={(e) => choose(+e.target.value)}
                    >
                      {rules.map((s, i) => (
                        <option key={s} value={i}>
                          {s} · {weights[i]} poin
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Kronologi
                    <textarea name="note" required maxLength={700} rows={4} />
                  </label>
                  <button className="primary">Kirim laporan</button>
                </form>
              )}
              {page === "Laporan" && (
                <>
                  <div className="tools">
                    {finder}
                    <select
                      aria-label="Status"
                      value={filter}
                      onChange={(e) => select(+e.target.value)}
                    >
                      <option value="-1">Semua status</option>
                      {(parent ? stats : statuses).map((s, i) => (
                        <option key={s} value={i}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  {list(
                    visible.filter(
                      (r) =>
                        match(r.student) &&
                        (filter < 0 ||
                          (parent && filter === 0
                            ? !r.read
                            : r.status === filter)),
                    ),
                  )}
                </>
              )}
              {page === "Detail laporan" && current && (
                <div className="pad">
                  <strong className={"s" + current.status}>
                    {statuses[current.status]}
                  </strong>
                  <h3>
                    {pupils[current.student]} · {kelas(current.student)}
                  </h3>
                  {pretty(current.date)} · {rules[current.rule]} ·{" "}
                  {current.points} poin
                  <p>{current.note}</p>
                  {current.action && <p>Tindak lanjut BK · {current.action}</p>}
                  {current.reply && (
                    <p>Klarifikasi orang tua · {current.reply}</p>
                  )}
                  {bk && current.status === 0 && (
                    <div className="actions">
                      <button
                        className="primary"
                        onClick={() => update({ status: 1 })}
                      >
                        Verifikasi laporan
                      </button>
                      <button onClick={() => update({ status: 3 })}>
                        Tolak laporan
                      </button>
                    </div>
                  )}
                  {parent && !current.read && (
                    <button
                      className="primary"
                      onClick={() => update({ read: true })}
                    >
                      Tandai sudah dibaca
                    </button>
                  )}
                  {((parent && !current.reply) ||
                    (bk && current.status === 1)) && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const note = String(
                          new FormData(e.currentTarget).get("text"),
                        ).trim();
                        if (note)
                          update(
                            parent
                              ? { reply: note, read: true }
                              : { action: note, status: 2 },
                          );
                      }}
                    >
                      <label>
                        {parent
                          ? "Klarifikasi"
                          : "Tindak lanjut untuk orang tua"}
                        <textarea name="text" required maxLength={500} />
                      </label>
                      <button className="primary">
                        {parent ? "Kirim klarifikasi" : "Selesaikan laporan"}
                      </button>
                    </form>
                  )}
                  <button className="back" onClick={() => go("Laporan")}>
                    Kembali ke laporan
                  </button>
                </div>
              )}
              {(page === data || page === "Rekap Poin") && (
                <>
                  <div className="tools">{finder}</div>
                  {students
                    .filter(match)
                    .sort((a, b) => (page === data ? 0 : total(b) - total(a)))
                    .map((i) => (
                      <button
                        className="row"
                        key={i}
                        onClick={() => {
                          go("Laporan");
                          search(pupils[i]);
                        }}
                      >
                        <Users />
                        <span>
                          {pupils[i]}
                          <small>
                            {kelas(i)} · NIS {24001 + i}
                          </small>
                        </span>
                        {total(i)} poin
                        <ChevronRight />
                      </button>
                    ))}
                </>
              )}
              {page === "Tata Tertib" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    setWeights(rules.map((s) => Number(fd.get(s))));
                    go("Dasbor");
                  }}
                >
                  {rules.map((s, i) => (
                    <label key={s}>
                      {s} · {weights[i]} poin
                      {admin && (
                        <input
                          name={s}
                          required
                          type="number"
                          min="1"
                          max="100"
                          defaultValue={weights[i]}
                        />
                      )}
                    </label>
                  ))}
                  {admin && (
                    <button className="primary">
                      Simpan bobot untuk laporan baru
                    </button>
                  )}
                </form>
              )}
            </section>
          )}
        </article>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
