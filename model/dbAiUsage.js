const client = require('./db');

/**
 * Returns the user's current plan.
 * @param {*} user_id 
 * @returns 
 */
module.exports.getUserPlan = async function(user_id) {
    const query = 'SELECT * FROM subscription WHERE id = ?';
    const [rows] = await client.query(query, [user_id]);
    return rows[0].plan;
}

/**
 * Updates the user's plan.
 * @param {*} user_id 
 * @param {*} plan 
 * @param {*} start_date 
 */
module.exports.updateUserPlan = async function(user_id, plan, start_date) {
    const updateQuery = 'UPDATE subscription SET plan_name = ?, start_date = ?, end_date = (? + INTERVAL 30 DAY) WHERE user_id = ?';
    await client.query(updateQuery, [plan, start_date, start_date, user_id]);
}

/**
 * Returns the number of tokens left for the user this month.
 * @param {*} user_id 
 * @returns 
 */
module.exports.monthlyTokensLeft = async function(user_id) {
    const query = 'SELECT monthly_limit, month_usage FROM token_use JOIN subscription ON token_use.user_id = subscription.user_id WHERE token_use.user_id = ?';
    const [rows] = await client.query(query, [user_id]);
    if (rows.length === 0) {
        throw new Error('User not found');
    }
    const { monthly_limit, month_usage } = rows[0];
    return monthly_limit - month_usage;
}

/**
 * Resets the monthly usage for all users. This function should be called at the start of a new month.
 */
module.exports.resetMonthlyUsage = async function() {
    const query = 'UPDATE token_use SET month_usage = 0';
    await client.query(query);
}