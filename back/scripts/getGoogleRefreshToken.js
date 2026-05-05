// Run this script to get a refresh token for Google OAuth2
// Usage: node getGoogleRefreshToken.js

const { google } = require('googleapis');
const readline = require('readline');
const fs = require('fs');
const path = require('path');

const CREDENTIALS_PATH = path.join(__dirname, '../config/credentials.json');
const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));
const { client_id, client_secret, redirect_uris } = credentials.installed || credentials.web;
const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

const SCOPES = ['https://www.googleapis.com/auth/drive.readonly'];

const authUrl = oAuth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent',
});

console.log('Authorize this app by visiting this url:', authUrl);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question('Enter the code from that page here: ', async (code) => {
  rl.close();
  try {
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);
    // Save the tokens to token.json
    const TOKEN_PATH = path.join(__dirname, '../config/token.json');
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
    console.log('Tokens saved to', TOKEN_PATH);
    if (!tokens.refresh_token) {
      console.warn('No refresh_token received. Make sure you use prompt: consent and access_type: offline.');
    }
  } catch (err) {
    console.error('Error retrieving access token', err);
  }
});
