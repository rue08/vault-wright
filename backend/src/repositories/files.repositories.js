const { pool } = require('../config/db');

// Create-or-update keyed on (user_id, filename) -- mirrors the one-document-per-filename model
// the client already uses against Firestore in storage.cpp.
//
// A single atomic upsert, relying on the files_user_id_filename_key unique constraint
// (migrations/002_files_unique_per_user_filename.sql) -- not a separate UPDATE followed by a
// conditional INSERT, which left a race window where two near-simultaneous uploads of the same
// filename could both miss the UPDATE and both INSERT, producing two rows for one file.
//
// Resolves { file, inserted }: `inserted` is true when a new row was created, false when an
// existing one was updated (xmax = 0 only on a fresh insert).
async function upsertFile(userId, filename, content) {
  const { rows } = await pool.query(
    `INSERT INTO files (user_id, filename, content)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, filename)
     DO UPDATE SET content = EXCLUDED.content, updated_at = now()
     RETURNING id, filename, content, updated_at, (xmax = 0) AS inserted`,
    [userId, filename, content]
  );

  const { inserted, ...file } = rows[0];
  return { file, inserted };
}

// The user's files, metadata only (no content, to keep the listing light), newest first.
async function listByUser(userId) {
  const { rows } = await pool.query(
    'SELECT id, filename, updated_at FROM files WHERE user_id = $1 ORDER BY updated_at DESC',
    [userId]
  );
  return rows;
}

// One file including its content, scoped to its owner. Resolves undefined when it doesn't exist
// or belongs to someone else.
async function findByIdAndUser(id, userId) {
  const { rows } = await pool.query(
    'SELECT id, filename, content, updated_at FROM files WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return rows[0];
}

// Deletes one file, scoped to its owner. Resolves the number of rows removed (0 when it doesn't
// exist or belongs to someone else).
async function deleteByIdAndUser(id, userId) {
  const { rowCount } = await pool.query(
    'DELETE FROM files WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return rowCount;
}

module.exports = { upsertFile, listByUser, findByIdAndUser, deleteByIdAndUser };
