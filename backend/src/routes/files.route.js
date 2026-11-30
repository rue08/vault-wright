const express = require('express');
const { requireAuth } = require('../middleware/auth');
const filesController = require('../controllers/files.controller');

const router = express.Router();

router.use(requireAuth);

/**
 * @openapi
 * /files:
 *   post:
 *     tags: [Files]
 *     summary: Create or update a file
 *     description: >
 *       Create-or-update keyed on (user, filename): uploading an existing filename overwrites its
 *       content. Returns `201` when a new file was created and `200` when an existing one was updated.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FileInput'
 *     responses:
 *       200:
 *         description: Existing file updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/File' }
 *       201:
 *         description: New file created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/File' }
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/', filesController.upsertFile);

/**
 * @openapi
 * /files:
 *   get:
 *     tags: [Files]
 *     summary: List the caller's files
 *     description: Metadata only (no content), newest first.
 *     responses:
 *       200:
 *         description: The caller's files
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/FileSummary' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/', filesController.listFiles);

/**
 * @openapi
 * /files/{id}:
 *   get:
 *     tags: [Files]
 *     summary: Download one file
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: File id
 *     responses:
 *       200:
 *         description: The file, including its content
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/File' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/:id', filesController.getFile);

/**
 * @openapi
 * /files/{id}:
 *   delete:
 *     tags: [Files]
 *     summary: Delete one file
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: File id
 *     responses:
 *       204:
 *         description: File deleted
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.delete('/:id', filesController.deleteFile);

module.exports = router;
