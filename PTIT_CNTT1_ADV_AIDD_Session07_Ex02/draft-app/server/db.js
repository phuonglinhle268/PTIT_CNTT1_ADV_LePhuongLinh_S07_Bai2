import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';

export const db = new DatabaseSync(fileURLToPath(new URL('./data.db', import.meta.url)));

db.exec(`
  CREATE TABLE IF NOT EXISTS rooms (id INTEGER PRIMARY KEY, name TEXT NOT NULL, capacity INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS colleagues (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, department TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY, room_id INTEGER NOT NULL REFERENCES rooms(id), owner TEXT NOT NULL,
    booked_by TEXT, title TEXT NOT NULL, date TEXT NOT NULL, start_time TEXT NOT NULL, end_time TEXT NOT NULL,
    cancelled_at TEXT
  );
`);

const columns = db.prepare('PRAGMA table_info(bookings)').all();
if (!columns.some((col) => col.name === 'cancelled_at')) {
  db.exec('ALTER TABLE bookings ADD COLUMN cancelled_at TEXT');
}
if (!columns.some((col) => col.name === 'booked_by')) {
  db.exec('ALTER TABLE bookings ADD COLUMN booked_by TEXT');
  db.exec('UPDATE bookings SET booked_by = owner WHERE booked_by IS NULL');
}

if (db.prepare('SELECT COUNT(*) AS total FROM colleagues').get().total === 0) {
  const addColleague = db.prepare('INSERT INTO colleagues (name, department) VALUES (?, ?)');
  [
    ['Nam', 'Kỹ thuật'],
    ['Hà', 'Nhân sự'],
    ['Minh', 'Sản phẩm'],
    ['Linh', 'Kinh doanh'],
    ['Tuấn', 'Thiết kế'],
  ].forEach((colleague) => addColleague.run(...colleague));
}

if (db.prepare('SELECT COUNT(*) AS total FROM rooms').get().total === 0) {
  const addRoom = db.prepare('INSERT INTO rooms (id, name, capacity) VALUES (?, ?, ?)');
  [[1, 'Phòng Sen', 6], [2, 'Phòng Trúc', 10], [3, 'Phòng Mai', 20]].forEach((room) => addRoom.run(...room));
  const addBooking = db.prepare(
    'INSERT INTO bookings (room_id, owner, booked_by, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );
  addBooking.run(1, 'Nam', 'Nam', 'Họp nhóm tuần', '2026-12-14', '09:00', '10:00');
  addBooking.run(3, 'Nam', 'Nam', 'Demo cho khách', '2026-12-15', '14:00', '15:30');
  addBooking.run(2, 'Hà', 'Hà', 'Phỏng vấn', '2026-12-14', '13:30', '14:30');
}
