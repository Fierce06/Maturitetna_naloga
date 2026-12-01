const client = require('./db');

/**
 * Add a friend for a user.
 * @param {*} user_id 
 * @param {*} friend_id 
 * @returns 
 */
module.exports.addFriend = async function(user_id, friend_id) {
    const query = 'INSERT INTO friends (user_id, friend_id) VALUES (?, ?)';
    const [rows] = await client.query(query, [user_id, friend_id]);
    return rows;
};

/**
 * Get all friends for a user.
 * @param {*} user_id 
 * @returns
 */
module.exports.getAllFriends = async function(user_id) {
    const query = 'SELECT u.id, u.username, u.created_at FROM users u JOIN friends f ON u.id = f.friend_id WHERE f.user_id = ?';
    const [rows] = await client.query(query, [user_id]);
    return rows;
};

/**
 * Search for users by username.
 * @param {*} username 
 * @returns
 */
module.exports.searchByUsername = async function(username) {
    const query = 'SELECT id, username FROM users WHERE username LIKE ?';
    const [rows] = await client.query(query, [`%${username}%`]);    
    return rows;
};

/**
 * Remove a friend from a user's friend list.
 * @param {*} user_id 
 * @param {*} friend_id 
 * @returns 
 */
module.exports.removeFriend = async function(user_id, friend_id) {
    const query = 'DELETE FROM friends WHERE user_id = ? AND friend_id = ?';
    const [rows] = await client.query(query, [user_id, friend_id]);
    return rows;
}

/**
 * Get all followers for a user.
 * @param {*} user_id 
 * @returns 
 */
module.exports.getFollowers = async function(user_id) {
    const query = 'SELECT u.id, u.username, u.created_at, EXISTS(SELECT 1 FROM friends WHERE user_id = ? AND friend_id = u.id) as is_following FROM users u JOIN friends f ON u.id = f.user_id WHERE f.friend_id = ?';
    const [rows] = await client.query(query, [user_id, user_id]);
    return rows;
}

/**
 * Remove a follower from a user's follower list.
 * @param {*} user_id 
 * @param {*} friend_id 
 * @returns 
 */
module.exports.removeFollower = async function(user_id, friend_id) {
    const query = 'DELETE FROM friends WHERE friend_id = ? AND user_id = ?';
    const [rows] = await client.query(query, [user_id, friend_id]);
    return rows;
}