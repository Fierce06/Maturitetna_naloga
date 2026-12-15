const client = require('./db');

module.exports.getSubjectMaterials = async function (subjectId, userId) {
    const [rows] = await client.query(
        `SELECT id, original_name, file_type, file_size, created_at, stored_name
         FROM materials
         WHERE subject_id = ? AND user_id = ?
         ORDER BY created_at DESC, id DESC`,
        [subjectId, userId]
    );
    return rows;
};

module.exports.getSubjectMaterialById = async function (materialId, subjectId, userId) {
    const [rows] = await client.query(
        `SELECT id, original_name, stored_name, file_type, file_size
         FROM materials
         WHERE id = ? AND subject_id = ? AND user_id = ?
         LIMIT 1`,
        [materialId, subjectId, userId]
    );
    return rows[0];
};

module.exports.insertSubjectMaterials = async function (subjectId, userId, files) {
    const connection = await client.getConnection();

    try {
        await connection.beginTransaction();
        for (const file of files) {
            await connection.query(
                `INSERT INTO materials
                    (user_id, subject_id, original_name, stored_name, file_path, file_type, file_size)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [userId, subjectId, file.originalname, file.filename, file.path, file.mimetype, file.size]
            );
        }
        const [rows] = await connection.query(
            `SELECT id, original_name, file_type, file_size, created_at
             FROM materials
             WHERE subject_id = ? AND user_id = ?
             ORDER BY created_at DESC, id DESC`,
            [subjectId, userId]
        );
        await connection.commit();
        return rows;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};
