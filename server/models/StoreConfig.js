const mongoose = require('mongoose');

const storeConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    announcementText: { type: String, default: '', trim: true, maxlength: 200 },
    announcementActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoreConfig', storeConfigSchema);
