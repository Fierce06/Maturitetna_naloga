const aiUsage = require('../model/dbAiUsage');
const users = require('../model/dbUsers');

/**
 * Resets the monthly usage for all users. This function should be called at the start of a new month.
 */
async function resetMonthlyUsage() {
    try {
        const date = new Date();
        console.log(`Checking if it's the first day of the month: ${date.getDate()}`);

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

/**
 * Cleans up expired reset password tokens from the database. This function should be called periodically to ensure that old tokens are removed.
 */
async function cleanResetPasswordTokens() {
    try {
        await users.cleanResetPasswordTokens();
    } catch (error) {
        console.error('Error cleaning up reset password tokens:', error);       
    }
}

module.exports = {
    resetMonthlyUsage,
    cleanUpOldUnverifiedUsers,
    cleanResetPasswordTokens 
}