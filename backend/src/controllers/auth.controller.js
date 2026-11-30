const { verifyFirebaseIdToken } = require('../firebaseAuth');
const authRepository = require('../repositories/auth.repositories');

// POST /auth/firebase/login  { id_token }
// Verifies the Firebase ID token, upserts a users row keyed on firebase_uid, and returns the
// canonical user record. Must be called once after Firebase sign-in/sign-up before any other
// route will accept the token (requireAuth rejects tokens with no matching users row).
async function firebaseLogin(req, res, next) {
  const { id_token: idToken } = req.body || {};
  if (!idToken) {
    return res.status(400).json({ error: 'id_token is required' });
  }

  let decoded;
  try {
    decoded = await verifyFirebaseIdToken(idToken);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  try {
    const user = await authRepository.upsertUser(decoded.email || null, decoded.sub);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

// DELETE /auth/account -- permanently deletes the caller's users row, which also wipes every
// cloud file they own (ON DELETE CASCADE -- see authRepository.deleteUserById). The client only
// calls this after confirming with the user; it's the first step of "Delete Account", followed
// by deleting the Firebase identity itself (see Authenticator::deleteAccount() -- outside this
// backend's reach).
async function deleteAccount(req, res, next) {
  try {
    await authRepository.deleteUserById(req.userId);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { firebaseLogin, deleteAccount };
