const mongoose = require('mongoose');
const { createModel } = require('./modelHelper');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'operator'], default: 'operator' },
  lastLogin: { type: Date, default: null },
}, { timestamps: true });

let MongooseUser = null;
try {
  MongooseUser = mongoose.models.User || mongoose.model('User', userSchema);
} catch (e) {
  // Ignored if mongoose fails to compile
}

module.exports = createModel('users', MongooseUser);
