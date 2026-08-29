const { v4: uuidv4 } = require('uuid');
const { isUsingInMemory, getMemoryCollection } = require('../config/db');

/**
 * Creates a model proxy that works seamlessly with MongoDB Mongoose when connected,
 * or with the in-memory store when MongoDB is not running.
 */
function createModel(modelName, mongooseModel) {
  return {
    name: modelName,
    mongooseModel,

    async create(docData) {
      if (!isUsingInMemory() && mongooseModel) {
        return await mongooseModel.create(docData);
      }
      const col = getMemoryCollection(modelName);
      const _id = docData._id ? String(docData._id) : uuidv4();
      const now = new Date();
      const doc = {
        _id,
        id: _id,
        ...docData,
        createdAt: docData.createdAt || now,
        updatedAt: now,
        save: async function() {
          this.updatedAt = new Date();
          col.set(this._id, { ...this });
          return this;
        },
        toObject: function() {
          const clone = { ...this };
          delete clone.save;
          delete clone.toObject;
          return clone;
        }
      };
      col.set(_id, doc);
      return doc;
    },

    async find(filter = {}) {
      if (!isUsingInMemory() && mongooseModel) {
        return await mongooseModel.find(filter);
      }
      const col = getMemoryCollection(modelName);
      let results = Array.from(col.values()).filter(doc => matchesFilter(doc, filter));
      
      return createQueryCursor(results);
    },

    async findOne(filter = {}) {
      if (!isUsingInMemory() && mongooseModel) {
        return await mongooseModel.findOne(filter);
      }
      const col = getMemoryCollection(modelName);
      const found = Array.from(col.values()).find(doc => matchesFilter(doc, filter));
      return found ? wrapDoc(found, modelName) : null;
    },

    async findById(id) {
      if (!id) return null;
      if (!isUsingInMemory() && mongooseModel) {
        return await mongooseModel.findById(id);
      }
      const col = getMemoryCollection(modelName);
      const found = col.get(String(id));
      return found ? wrapDoc(found, modelName) : null;
    },

    async findByIdAndUpdate(id, update, options = { new: true }) {
      if (!id) return null;
      if (!isUsingInMemory() && mongooseModel) {
        return await mongooseModel.findByIdAndUpdate(id, update, options);
      }
      const col = getMemoryCollection(modelName);
      const existing = col.get(String(id));
      if (!existing) return null;

      const updateData = update.$set ? { ...update.$set } : { ...update };
      const updated = {
        ...existing,
        ...updateData,
        updatedAt: new Date()
      };
      col.set(String(id), updated);
      return wrapDoc(updated, modelName);
    },

    async findByIdAndDelete(id) {
      if (!id) return null;
      if (!isUsingInMemory() && mongooseModel) {
        return await mongooseModel.findByIdAndDelete(id);
      }
      const col = getMemoryCollection(modelName);
      const existing = col.get(String(id));
      if (existing) {
        col.delete(String(id));
        return wrapDoc(existing, modelName);
      }
      return null;
    },

    async deleteMany(filter = {}) {
      if (!isUsingInMemory() && mongooseModel) {
        return await mongooseModel.deleteMany(filter);
      }
      const col = getMemoryCollection(modelName);
      let count = 0;
      for (const [id, doc] of col.entries()) {
        if (matchesFilter(doc, filter)) {
          col.delete(id);
          count++;
        }
      }
      return { deletedCount: count };
    },

    async countDocuments(filter = {}) {
      if (!isUsingInMemory() && mongooseModel) {
        return await mongooseModel.countDocuments(filter);
      }
      const col = getMemoryCollection(modelName);
      if (Object.keys(filter).length === 0) {
        return col.size;
      }
      return Array.from(col.values()).filter(doc => matchesFilter(doc, filter)).length;
    }
  };
}

function matchesFilter(doc, filter) {
  if (!filter || Object.keys(filter).length === 0) return true;

  for (const [key, val] of Object.entries(filter)) {
    if (key === '$or' && Array.isArray(val)) {
      const orMatched = val.some(subFilter => matchesFilter(doc, subFilter));
      if (!orMatched) return false;
      continue;
    }

    if (key === '_id') {
      if (String(doc._id) !== String(val)) return false;
      continue;
    }

    if (typeof val === 'object' && val !== null) {
      if (val.$regex) {
        const regex = new RegExp(val.$regex, val.$options || 'i');
        if (!regex.test(String(doc[key] || ''))) return false;
        continue;
      }
      if (val.$in && Array.isArray(val.$in)) {
        if (!val.$in.map(String).includes(String(doc[key]))) return false;
        continue;
      }
      if (val.$ne !== undefined) {
        if (doc[key] === val.$ne) return false;
        continue;
      }
      if (val.$gte !== undefined) {
        if (!(doc[key] >= val.$gte)) return false;
        continue;
      }
      if (val.$lte !== undefined) {
        if (!(doc[key] <= val.$lte)) return false;
        continue;
      }
    }

    if (String(doc[key]) !== String(val)) {
      return false;
    }
  }

  return true;
}

function wrapDoc(doc, modelName) {
  const col = getMemoryCollection(modelName);
  return {
    ...doc,
    save: async function() {
      this.updatedAt = new Date();
      col.set(this._id, { ...this });
      return this;
    },
    toObject: function() {
      const clone = { ...this };
      delete clone.save;
      delete clone.toObject;
      return clone;
    }
  };
}

function createQueryCursor(items) {
  let list = [...items];

  const cursor = {
    sort(sortOptions) {
      if (sortOptions) {
        for (const [field, order] of Object.entries(sortOptions)) {
          list.sort((a, b) => {
            const valA = a[field] || 0;
            const valB = b[field] || 0;
            if (valA < valB) return order === -1 || order === 'desc' ? 1 : -1;
            if (valA > valB) return order === -1 || order === 'desc' ? -1 : 1;
            return 0;
          });
        }
      }
      return cursor;
    },
    limit(num) {
      if (typeof num === 'number' && num >= 0) {
        list = list.slice(0, num);
      }
      return cursor;
    },
    skip(num) {
      if (typeof num === 'number' && num >= 0) {
        list = list.slice(num);
      }
      return cursor;
    },
    select(fields) {
      return cursor;
    },
    populate(path) {
      return cursor;
    },
    then(resolve, reject) {
      return Promise.resolve(list.map(item => wrapDoc(item, ''))).then(resolve, reject);
    }
  };

  return cursor;
}

module.exports = {
  createModel,
};
