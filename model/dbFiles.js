const client = require('./db');

/**
 * Get all files for a specific user.
 * @param {*} user_id 
 * @returns 
 */
module.exports.getAllFilesFromUser = async function(user_id) {
    const query = 'SELECT * FROM files WHERE user_id = ?';
    const [rows] = await client.query(query, [user_id]);
    return rows;
}

/**
 * Get a file by its ID.
 * @param {*} file_id 
 * @returns 
 */
module.exports.getFileById = async function(file_id) {
    const query = 'SELECT * FROM files WHERE id = ?';
    const [rows] = await client.query(query, [file_id]);
    return rows[0];
}

/**
 * Insert a new file into the database.
 * @param {*} uploadData 
 * @returns 
 */
module.exports.insertNewFile = async function(uploadData) {
    const insertQuery = `INSERT INTO files (user_id, original_name, new_name, file_type, file_size) VALUES (?, ?, ?, ?, ?)`;
    const [result] = await client.query(insertQuery, [uploadData.user_id, uploadData.original_name, uploadData.new_name, uploadData.file_type, parseInt(uploadData.file_size)]);
    const selectQuery = 'SELECT * FROM files WHERE id = ? LIMIT 1';
    const [rows] = await client.query(selectQuery, [result.insertId]);
    return rows[0];
}

/**
 * Renames a file in the database.
 * @param {*} file_id 
 * @param {*} newName 
 * @returns 
 */
module.exports.renameFile = async function(file_id, newName) {
    const updateQuery = 'UPDATE files SET new_name = ? WHERE id = ?';
    await client.query(updateQuery, [newName, file_id]);
    const selectQuery = 'SELECT * FROM files WHERE id = ? LIMIT 1';
    const [rows] = await client.query(selectQuery, [file_id]);
    return rows[0];
}

/**
 * Deletes a file from the database.
 * @param {*} file_id 
 */
module.exports.deleteFile = async function(file_id) {
    const deleteQuery = 'DELETE FROM files WHERE id = ?';
    await client.query(deleteQuery, [file_id]);
}