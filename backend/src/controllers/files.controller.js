const filesRepository = require('../repositories/files.repositories');

// Kept in sync by hand with the client's own recognized set (mainwindow.cpp: iconForFileName()'s
// cppSourceExtensions/cppPlusPlusHeaderExtensions, plus the Save/Open dialog filters) -- C++
// source, headers (plain .h and the C++-flavored variants alike), and the docs commonly kept
// alongside C++ code. Anything else is rejected below before it reaches the database.
const ALLOWED_EXTENSIONS = ['.cpp', '.cc', '.cxx', '.c++', '.h', '.hpp', '.hh', '.hxx', '.h++', '.md', '.txt'];

// POST /files  { filename, content }
// Create-or-update semantics, keyed on (user_id, filename) -- see filesRepository.upsertFile.
async function upsertFile(req, res, next) {
  const { filename, content } = req.body || {};
  if (!filename) {
    return res.status(400).json({ error: 'filename is required' });
  }
  if (!ALLOWED_EXTENSIONS.some((ext) => filename.toLowerCase().endsWith(ext))) {
    return res.status(400).json({ error: `Unsupported file type. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}` });
  }

  try {
    const { file, inserted } = await filesRepository.upsertFile(req.userId, filename, content ?? '');
    res.status(inserted ? 201 : 200).json(file);
  } catch (err) {
    next(err);
  }
}

// GET /files -- list the caller's files (metadata only, no content, to keep the listing light).
async function listFiles(req, res, next) {
  try {
    const files = await filesRepository.listByUser(req.userId);
    res.json(files);
  } catch (err) {
    next(err);
  }
}

// GET /files/:id -- download one file's content, verifying ownership.
async function getFile(req, res, next) {
  try {
    const file = await filesRepository.findByIdAndUser(req.params.id, req.userId);
    if (!file) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json(file);
  } catch (err) {
    next(err);
  }
}

// DELETE /files/:id -- verifies ownership before deleting.
async function deleteFile(req, res, next) {
  try {
    const deleted = await filesRepository.deleteByIdAndUser(req.params.id, req.userId);
    if (deleted === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { upsertFile, listFiles, getFile, deleteFile };
