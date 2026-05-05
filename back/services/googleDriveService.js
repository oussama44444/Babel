
const path = require('path');
const { google } = require('googleapis');

class GoogleDriveService {
  constructor() {
    // Path to service account JSON in repo: back/config/google-service-account-babel.json
    const keyFile = path.join(__dirname, '../config/google-service-account-babel.json');
    this.auth = new google.auth.GoogleAuth({
      keyFile,
      scopes: ['https://www.googleapis.com/auth/drive.readonly']
    });

    // `auth` can be passed directly to the client; googleapis will acquire client when needed
    this.drive = google.drive({ version: 'v3', auth: this.auth });
  }

  /**
   * Fetch file metadata from Google Drive
   * Returns { id, name, mimeType, thumbnailLink, webViewLink }
   */
  async getFileMetadata(fileId) {
    try {
      const res = await this.drive.files.get({
        fileId,
        fields: 'id,name,mimeType,thumbnailLink,webViewLink'
      });
      return res.data;
    } catch (err) {
      // Bubble up the error so callers can decide how to handle permission issues
      console.error(`googleDriveService.getFileMetadata error for ${fileId}:`, err.message);
      throw err;
    }
  }

  /**
   * Return a preview URL for browser embedding
   */
  getStreamingUrl(fileId) {
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }

  /**
   * For private files you could implement short-lived access tokens.
   * For now return null (no special token required when file is shared with service account or public).
   */
  async generateAccessToken(/* fileId */) {
    return null;
  }

  /**
   * Check whether the service account can access the file
   */
  async checkFileAccess(fileId) {
    try {
      await this.getFileMetadata(fileId);
      return true;
    } catch (err) {
      return false;
    }
  }
}

module.exports = new GoogleDriveService();
