const express = require('express');
const router = express.Router();
const dbFiles = require('../model/dbFiles');
const requireAuth = require('../middleware/requireAuth');
const uploadFiles = require('../middleware/uploadFiles');

/**
 * Get all files for the authenticated user.
 * @returns { success: boolean, data: Array } - List of files for the user.
 */
router.get('/', requireAuth, async (req, res) => {
    const user_id = req.session.userId;
     
    try {
        const files = await dbFiles.getAllFilesFromUser(user_id);
        res.json({ success: true, data: files });
    } catch (error) {
        console.error('Error fetching files:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

/**
 * Uploads files for the authenticated user.
 * @returns { success: boolean, message: string } - Status of the upload operation.
 */
router.post('/upload', requireAuth, uploadFiles.array('files', 5), async (req, res) => {
    const user_id = req.session.userId;

    try {
        const uploadedFiles = req.files.map(file => ({
            user_id,
            filename: file.filename,
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            path: file.path
        }));

        await dbFiles.insertNewFile(uploadedFiles);

        res.status(201).json({ message: 'Files uploaded successfully.' });
    } catch (error) {
        console.error('Error uploading files:', error);
        res.status(500).json({ message: 'Error uploading files.' });
    }
});

/**
 * Renames a specific file by its ID for the authenticated user.
 * @param { number } file_id - The ID of the file to rename.
 * @param { string } newName - The new name for the file.
 * @returns { success: boolean, message: string } - Status of the rename operation. 
 */
router.patch('/:file_id', requireAuth, async (req, res) => {
    const user_id = req.session.userId;
    const file_id = Number(req.params.file_id);
    const { newName } = req.body;

    if (!Number.isInteger(file_id)) {
        return res.status(400).json({ message: 'Invalid file ID.' });
    }

    try {
        const file = await dbFiles.getFileById(file_id);

        if (!file) {
            return res.status(404).json({ message: 'File not found.' });
        }

        if (file.user_id !== user_id) {
            return res.status(403).json({ message: 'You do not have permission to rename this file.' });
        }   

        await dbFiles.renameFile(file_id, newName);
        res.json({ message: 'File renamed successfully.' });
    } catch (error) {
        console.error('Error renaming file:', error);
        res.status(500).json({ message: 'Error renaming file.' });
    }
});

/**
 * Deletes a specific file by its ID for the authenticated user.
 * @param { number } file_id - The ID of the file to delete.
 * @returns { success: boolean, message: string } - Status of the delete operation.
 */
router.delete('/:file_id', requireAuth, async (req, res) => {
    const user_id = req.session.userId;
    const file_id = Number(req.params.file_id);

    try {
        const file = await dbFiles.getFileById(file_id);

        if (!file) {
            return res.status(404).json({ message: 'File not found.' });
        }

        if (file.user_id !== user_id) {
            return res.status(403).json({ message: 'You do not have permission to delete this file.' });
        }

        await dbFiles.deleteFile(file_id);
        res.json({ message: 'File deleted successfully.' });
    } catch (error) {
        console.error('Error deleting file:', error);
        res.status(500).json({ message: 'Error deleting file.' });
    }
});

module.exports = router;