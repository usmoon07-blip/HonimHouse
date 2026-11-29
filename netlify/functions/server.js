/* Netlify Function: butun API (Mini App, Admin Panel, Telegram webhook, rasmlar) shu yerda */
const serverless = require('serverless-http');
const { app } = require('../../src/index');

const handler = serverless(app, { binary: ['image/*', 'multipart/form-data', 'application/octet-stream'] });

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  return handler(event, context);
};
