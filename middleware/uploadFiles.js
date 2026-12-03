const crypto = require('crypto');
const path = require('path');
const multer = require('multer');

// Nastavimo kam in kako se bo shranila datoteka
const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
        // Končnica datoteke
        const ext = path.extname(file.originalname).toLocaleLowerCase();
        // Generiranje naključnega imena
        const random = crypto.randomBytes(16).toString('hex');
        cb(null, random + ext)
    }
});

// Določi katere vrste datoteke so dovoljene
const allowedMimes = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'application/pdf',
    'application/msword', // .doc
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/excel',
    'application/vnd.ms-excel', // .xls
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' // .xlsx
]);

const uplaod = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 5 },
    fileFilter: (req, file, cb) => {
        if (!allowedMimes.has(file.mimetype)) {
            return cb(new Error('Nepodprta vrsta datoteke. Dovoljene: JPG, PNG, WebP, PDF, DOC/DOCX in XLS/XLSX.'));
        }
        cb(null, true);
    }
});

module.exports = uplaod;