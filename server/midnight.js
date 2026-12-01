const aiUsage = require('../model/dbAiUsage');
const users = require('../model/dbUsers');

/**
 * Resets the monthly usage for all users. This function should be called at the start of a new month.
 */
async function resetMonthlyUsage() {
    try {
        const date = new Date();

        if (date.getDate() === 1) {
            await aiUsage.resetMonthlyUsage();
        }
    } catch (error) {
        console.error('Error resetting monthly usage:', error);
    }
}

/**
 * Cleans up old unverified users whose verification tokens have expired.
 */
async function cleanUpOldUnverifiedUsers() {
    try {
        await users.cleanUpOldUnverifiedUsers();
    } catch (error) {
        console.error('Error cleaning up old unverified users:', error);
    }
}

module.exports = {
    resetMonthlyUsage,
    cleanUpOldUnverifiedUsers   
}