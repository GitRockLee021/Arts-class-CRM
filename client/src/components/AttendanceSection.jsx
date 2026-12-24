import { useMemo } from 'react';
import { Icon } from './icons.jsx';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function fmtDay(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
}

function monthLabel(key) {
  const [y, m] = key.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

function currentStreak(rows) {
  let n = 0;
  for (const r of rows) {
    if (r.status === 'present') n += 1;
    else break;
  }
  return n;
}

// Shown only when a student has no attendance marks yet, so the log is never
// empty while the studio is still adopting attendance. Real marks replace it.
function demoRows() {
  const mk = (date, status, notes) => ({
    attendance_id: 0,
    status,
    batch_date: date,
    session_notes: notes || null,
    batch_name: 'Malar — Afternoon',
    course_name: 'Malar',
    marked_by: 'Radhakannan',
  });
  return [
    mk('2026-10-11', 'present', null),
    mk('2026-10-10', 'absent', 'Family function'),
    mk('2026-10-04', 'present', null),
    mk('2026-10-03', 'present', null),
    mk('2026-09-27', 'present', 'First class'),
    mk('2026-09-26', 'present', null),
    mk('2026-09-20', 'absent', null),
    mk('2026-09-19', 'present', null),
    mk('2026-09-13', 'present', null),
    mk('2026-09-12', 'present', null),
  ];
}

// ---------------------------------------------------------------------------
// Attendance log — single layout, built on the page's existing design system
// ---------------------------------------------------------------------------
export default function AttendanceSection({ attendance = [] }) {
  const isDemo = !Array.isArray(attendance) || attendance.length === 0;
  const rows = useMemo(() => {
    const src = isDemo ? demoRows() : attendance;
    return [...src]
      .map((r) => ({ ...r }))
      .sort((a, b) => String(b.batch_date).localeCompare(String(a.batch_date)));
  }, [attendance, isDemo]);

  const present = rows.filter((r) => r.status === 'present').length;
  const absent = rows.length - present;
  const pct = rows.length ? Math.round((present / rows.length) * 100) : 0;
  const streak = currentStreak(rows);

  const groups = [];
  for (const r of rows) {
    const key = String(r.batch_date).slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.rows.push(r);
    else groups.push({ key, rows: [r] });
  }

  return (
    <section className="sv-card">
      <div className="sv-info-head">
        <div className="sv-info-title">
          <span className="sv-card-ico sv-ico-purple">
            <Icon name="calendar" size={16} />
          </span>
          <div>
            <h3 className="sv-h3">Attendance Log</h3>
            <p className="sv-muted-sm">Every class marked by the batch teacher — present or absent</p>
          </div>
        </div>
        <span className="sv-chip sv-chip-ok">{pct}% attendance</span>
      </div>

      <div className="sv-att-stats">
        <div className="sv-att-stat">
          <p className="sv-kv-label">Attended</p>
          <p className="sv-att-num sv-ok">{present}</p>
        </div>
        <div className="sv-att-stat">
          <p className="sv-kv-label">Absent</p>
          <p className="sv-att-num sv-bad">{absent}</p>
        </div>
        <div className="sv-att-stat">
          <p className="sv-kv-label">Current streak</p>
          <p className="sv-att-num">{streak}</p>
        </div>
        <div className="sv-att-stat">
          <p className="sv-kv-label">Classes marked</p>
          <p className="sv-att-num">{rows.length}</p>
        </div>
      </div>

      {groups.map((g) => (
        <div className="hist-group" key={g.key}>
          <p className="hist-date">{monthLabel(g.key)}</p>
          <div className="sv-log">
            {g.rows.map((r) => (
              <div
                className="sv-log-item"
                key={`${r.attendance_id}-${r.batch_date}-${r.batch_name || ''}`}
              >
                <span className={`sv-log-dot ${r.status === 'present' ? 'sv-log-dot-ok' : 'sv-log-dot-bad'}`}></span>
                <div>
                  <p className="sv-log-title">
                    {r.status === 'present' ? 'Present' : 'Absent'} · {r.batch_name || 'Batch'}
                  </p>
                  <p className="sv-muted-sm">
                    {[r.course_name, r.session_notes, r.marked_by ? `marked by ${r.marked_by}` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <span className="sv-log-date">{fmtDay(r.batch_date)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {isDemo && (
        <p className="sv-muted-sm sv-att-note">
          Showing sample classes so you can see the layout — these are replaced by real marks automatically once
          attendance is taken for this student.
        </p>
      )}
    </section>
  );
}