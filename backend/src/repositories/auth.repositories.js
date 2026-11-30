const { pool } = require('../config/db');

// Inserts the users row for a Firebase identity, or refreshes its email if it already exists --
// keyed on firebase_uid. Returns the canonical user record.
async function upsertUser(email, firebaseUid) {
  const { rows } = await pool.query(
    `INSERT INTO users (email, firebase_uid)
     VALUES ($1, $2)
     ON CONFLICT (firebase_uid)
     DO UPDATE SET email = EXCLUDED.email
     RETURNING id, email, firebase_uid, created_at, is_active`,
    [email, firebaseUid]
  );
  return rows[0];
}

// Looks up the users row behind a verified Firebase UID. Resolves undefined when
// /auth/firebase/login was never called for that user.
async function findByFirebaseUid(firebaseUid) {
  const { rows } = await pool.query(
    'SELECT id, is_active FROM users WHERE firebase_uid = $1',
    [firebaseUid]
  );
  return rows[0];
}

// Permanently deletes the users row. `files.user_id` has ON DELETE CASCADE
// (migrations/001_init.sql), so this also wipes every cloud file the user owns in the same
// statement -- no separate file-cleanup pass needed.
async function deleteUserById(id) {
  await pool.query('DELETE FROM users WHERE id = $1', [id]);
}

module.exports = { upsertUser, findByFirebaseUid, deleteUserById };
