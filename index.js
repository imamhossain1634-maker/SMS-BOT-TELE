const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

// 👉 এখানে তোমার BOT TOKEN বসাও
const token = "8405083056:AAFeLPl632qpSCdz3rEDpH36w6Nn55dnS64";

// 👉 তোমার Telegram Admin ID বসানো হয়েছে
const ADMIN_ID = 8103638496;

const bot = new TelegramBot(token, { polling: true });

let users = [];
let blockedUsers = [];

// নতুন user save
bot.on("message", (msg) => {

    if (!users.includes(msg.chat.id)) {
        users.push(msg.chat.id);
    }

});

// start command
bot.onText(/\/start/, (msg) => {

    if (blockedUsers.includes(msg.chat.id)) {
        return bot.sendMessage(msg.chat.id, "🚫 You are blocked!");
    }

    bot.sendMessage(
        msg.chat.id,
        "🤖 Welcome!\nOnly admin can send SMS."
    );

});

// SMS command (admin only)
bot.onText(/\/sms (.+) (.+)/, async (msg, match) => {

    const chatId = msg.chat.id;

    if (chatId !== ADMIN_ID) {
        return bot.sendMessage(chatId, "❌ Only admin can send SMS");
    }

    const number = match[1];
    const message = match[2];

    const url = `https://bd.xo.je/SMS.php?number=${number}&msg=${message}`;

    try {

        await axios.get(url);

        bot.sendMessage(chatId, "✅ SMS sent successfully");

    } catch {

        bot.sendMessage(chatId, "❌ SMS sending failed");

    }

});

// block user
bot.onText(/\/block (.+)/, (msg, match) => {

    if (msg.chat.id !== ADMIN_ID) return;

    const id = Number(match[1]);

    if (!blockedUsers.includes(id)) {
        blockedUsers.push(id);
    }

    bot.sendMessage(msg.chat.id, "🚫 User blocked");

});

// unblock user
bot.onText(/\/unblock (.+)/, (msg, match) => {

    if (msg.chat.id !== ADMIN_ID) return;

    const id = Number(match[1]);

    blockedUsers = blockedUsers.filter(user => user !== id);

    bot.sendMessage(msg.chat.id, "✅ User unblocked");

});

// broadcast message
bot.onText(/\/broadcast (.+)/, (msg, match) => {

    if (msg.chat.id !== ADMIN_ID) return;

    const text = match[1];

    users.forEach(id => {
        bot.sendMessage(id, text).catch(() => {});
    });

    bot.sendMessage(msg.chat.id, "📢 Broadcast sent");

});

// total users list
bot.onText(/\/users/, (msg) => {

    if (msg.chat.id !== ADMIN_ID) return;

    bot.sendMessage(
        msg.chat.id,
        `👥 Total Users: ${users.length}`
    );

});