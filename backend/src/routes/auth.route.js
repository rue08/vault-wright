const express = require('express');
const { requireAuth } = require('../middleware/auth');
const authController = require('../controllers/auth.controller');

const router = express.Router();

/**
 * @openapi
 * /auth/firebase/login:
 *   post:
 *     tags: [Auth]
 *     summary: Register or refresh the account for a Firebase ID token
 *     description: >
 *       Verifies the Firebase ID token and upserts a `users` row keyed on the Firebase UID. Must be
 *       called once after Firebase sign-in or sign-up, before any other route will accept the token.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id_token]
 *             properties:
 *               id_token: { type: string, description: Firebase ID token }
 *     responses:
 *       200:
 *         description: The account record
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: "`id_token` missing"
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             example: { error: id_token is required }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/firebase/login', authController.firebaseLogin);

/**
 * @openapi
 * /auth/account:
 *   delete:
 *     tags: [Auth]
 *     summary: Permanently delete the account and all its cloud files
 *     description: >
 *       Deletes the caller's `users` row; every file they own is removed with it (`ON DELETE CASCADE`).
 *       Call this **before** deleting the Firebase identity, since it needs a still-valid token. The
 *       Firebase identity itself is deleted by the client directly against Firebase, not by this API.
 *     responses:
 *       204:
 *         description: Account and files deleted
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.delete('/account', requireAuth, authController.deleteAccount);

module.exports = router;
