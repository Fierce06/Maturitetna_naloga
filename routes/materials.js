const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const router = express.Router({ mergeParams: true });
const dbMaterials = require('../model/dbMaterials');
const dbSubjects = require('../model/dbSubjects');
const requireAuth = require('../middleware/requireAuth');
const uploadFiles = require('../middleware/uploadFiles');

const materialsDirectory = path.join(__dirname, '..', 'uploads', 'materials');

async function requireOwnedSubject(req, res, next) {
    const subjectId = Number(req.params.subjectId);
    if (!Number.isInteger(subjectId) || subjectId < 1) {
        return res.status(400).json({ success: false, error: 'Invalid subject ID' });
    }

    try {
        const subject = await dbSubjects.getSubjectById(req.session.userId, subjectId);
        if (!subject) {
            return res.status(404).json({ success: false, error: 'Subject not found' });
        }
        req.subjectId = subjectId;
        next();
    } catch (error) {
        console.error('Error validating material subject:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
}

function handleMaterialUpload(req, res, next) {
    uploadFiles.array('files', 5)(req, res, error => {
        if (!error) return next();
        const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
        res.status(status).json({ success: false, error: error.message || 'Could not upload files.' });
    });
}

router.use(requireAuth, requireOwnedSubject);

router.get('/', async (req, res) => {
    try {
        const materials = await dbMaterials.getSubjectMaterials(req.subjectId, req.session.userId);
        res.json({ success: true, data: materials });
    } catch (error) {
        console.error('Error fetching subject materials:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

router.post('/', handleMaterialUpload, async (req, res) => {
    const files = req.files || [];
    if (files.length === 0) {
        return res.status(400).json({ success: false, error: 'Choose at least one file to upload.' });
    }

    try {
        const materials = await dbMaterials.insertSubjectMaterials(
            req.subjectId,
            req.session.userId,
            files
        );
        res.status(201).json({ success: true, data: materials });
    } catch (error) {
        await Promise.all(files.map(file => fs.unlink(file.path).catch(unlinkError => {
            console.error('Error removing unrecorded material upload:', unlinkError);
        })));
        console.error('Error saving subject materials:', error);
        res.status(500).json({ success: false, error: 'Could not save uploaded materials.' });
    }
});

router.get('/:materialId/preview', async (req, res) => {
    const materialId = Number(req.params.materialId);
    if (!Number.isInteger(materialId) || materialId < 1) {
        return res.status(400).json({ success: false, error: 'Invalid material ID' });
    }

    try {
        const material = await dbMaterials.getSubjectMaterialById(
            materialId,
            req.subjectId,
            req.session.userId
        );
        if (!material || !material.file_type.startsWith('image/')) {
            return res.status(404).json({ success: false, error: 'Image material not found' });
        }

        const filePath = path.join(materialsDirectory, path.basename(material.stored_name));
        res.sendFile(filePath, {
            headers: { 'Content-Disposition': 'inline' }
        }, error => {
            if (error && !res.headersSent) {
                console.error('Error previewing subject material:', error);
                res.status(error.statusCode || 500).json({ success: false, error: 'Could not preview material.' });
            }
        });
    } catch (error) {
        console.error('Error fetching subject material preview:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

router.get('/:materialId/download', async (req, res) => {
    const materialId = Number(req.params.materialId);
    if (!Number.isInteger(materialId) || materialId < 1) {
        return res.status(400).json({ success: false, error: 'Invalid material ID' });
    }

    try {
        const material = await dbMaterials.getSubjectMaterialById(
            materialId,
            req.subjectId,
            req.session.userId
        );
        if (!material) {
            return res.status(404).json({ success: false, error: 'Material not found' });
        }

        const filePath = path.join(materialsDirectory, path.basename(material.stored_name));
        res.download(filePath, material.original_name, error => {
            if (error && !res.headersSent) {
                console.error('Error downloading subject material:', error);
                res.status(error.statusCode || 500).json({ success: false, error: 'Could not download material.' });
            }
        });
    } catch (error) {
        console.error('Error fetching subject material:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

module.exports = router;
