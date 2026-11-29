const botController = require('../controllers/botController');

function registerBotRoutes(bot) {
  bot.command('start', botController.start);
  bot.command('menu', botController.menu);
  bot.on('message:contact', botController.contact);
  bot.on('message', botController.fallback);
}

module.exports = registerBotRoutes;
