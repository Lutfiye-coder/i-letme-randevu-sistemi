// Mock Authentication - Firebase olmadan çalışır
export class MockAuth {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem('mockCurrentUser'));
  }

  async signInWithEmailAndPassword(email, password) {
    const users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      throw new Error('auth/user-not-found');
    }

    this.currentUser = { uid: user.uid, email: user.email };
    localStorage.setItem('mockCurrentUser', JSON.stringify(this.currentUser));
    
    // Trigger auth state change
    if (this._authStateCallback) {
      this._authStateCallback(this.currentUser);
    }

    return { user: this.currentUser };
  }

  async createUserWithEmailAndPassword(email, password) {
    const users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
    
    if (users.find(u => u.email === email)) {
      throw new Error('auth/email-already-in-use');
    }

    const newUser = {
      uid: 'user_' + Date.now(),
      email,
      password
    };

    users.push(newUser);
    localStorage.setItem('mockUsers', JSON.stringify(users));

    this.currentUser = { uid: newUser.uid, email: newUser.email };
    localStorage.setItem('mockCurrentUser', JSON.stringify(this.currentUser));

    return { user: this.currentUser };
  }

  async signOut() {
    this.currentUser = null;
    localStorage.removeItem('mockCurrentUser');
    
    if (this._authStateCallback) {
      this._authStateCallback(null);
    }
  }

  onAuthStateChanged(callback) {
    this._authStateCallback = callback;
    callback(this.currentUser);
    return () => {}; // unsubscribe function
  }
}

// Mock Firestore
export class MockFirestore {
  constructor() {
    this.data = JSON.parse(localStorage.getItem('mockFirestore') || '{}');
  }

  collection(name) {
    return new MockCollection(name, this);
  }

  doc(path) {
    const parts = path.split('/');
    return new MockDocument(parts[0], parts[1], this);
  }

  _save() {
    localStorage.setItem('mockFirestore', JSON.stringify(this.data));
  }
}

class MockCollection {
  constructor(name, db) {
    this.name = name;
    this.db = db;
  }

  async getDocs() {
    const data = this.db.data[this.name] || {};
    return {
      docs: Object.keys(data).map(id => ({
        id,
        data: () => data[id],
        exists: () => true
      })),
      empty: Object.keys(data).length === 0
    };
  }

  async addDoc(data) {
    const id = 'doc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    if (!this.db.data[this.name]) {
      this.db.data[this.name] = {};
    }
    this.db.data[this.name][id] = data;
    this.db._save();
    return { id };
  }

  doc(id) {
    return new MockDocument(this.name, id, this.db);
  }

  where(field, operator, value) {
    return new MockQuery(this.name, this.db, [{ field, operator, value }]);
  }
}

class MockDocument {
  constructor(collection, id, db) {
    this.collection = collection;
    this.id = id;
    this.db = db;
  }

  async get() {
    const data = this.db.data[this.collection]?.[this.id];
    return {
      id: this.id,
      data: () => data,
      exists: () => !!data
    };
  }

  async set(data) {
    if (!this.db.data[this.collection]) {
      this.db.data[this.collection] = {};
    }
    this.db.data[this.collection][this.id] = data;
    this.db._save();
  }

  async update(data) {
    if (!this.db.data[this.collection]?.[this.id]) {
      throw new Error('Document does not exist');
    }
    this.db.data[this.collection][this.id] = {
      ...this.db.data[this.collection][this.id],
      ...data
    };
    this.db._save();
  }

  async delete() {
    if (this.db.data[this.collection]?.[this.id]) {
      delete this.db.data[this.collection][this.id];
      this.db._save();
    }
  }
}

class MockQuery {
  constructor(collection, db, conditions = []) {
    this.collection = collection;
    this.db = db;
    this.conditions = conditions;
  }

  where(field, operator, value) {
    return new MockQuery(this.collection, this.db, [
      ...this.conditions,
      { field, operator, value }
    ]);
  }

  async getDocs() {
    const data = this.db.data[this.collection] || {};
    const filtered = Object.keys(data).filter(id => {
      const doc = data[id];
      return this.conditions.every(condition => {
        const fieldValue = doc[condition.field];
        switch (condition.operator) {
          case '==':
            return fieldValue === condition.value;
          case '!=':
            return fieldValue !== condition.value;
          case '>':
            return fieldValue > condition.value;
          case '<':
            return fieldValue < condition.value;
          case '>=':
            return fieldValue >= condition.value;
          case '<=':
            return fieldValue <= condition.value;
          default:
            return true;
        }
      });
    });

    return {
      docs: filtered.map(id => ({
        id,
        data: () => data[id],
        exists: () => true
      })),
      empty: filtered.length === 0
    };
  }
}

// Export mock functions
export const collection = (db, name) => db.collection(name);
export const doc = (db, ...args) => {
  if (args.length === 1) {
    return db.doc(args[0]);
  }
  return db.collection(args[0]).doc(args[1]);
};
export const getDocs = async (query) => query.getDocs();
export const getDoc = async (docRef) => docRef.get();
export const addDoc = async (collectionRef, data) => collectionRef.addDoc(data);
export const setDoc = async (docRef, data) => docRef.set(data);
export const updateDoc = async (docRef, data) => docRef.update(data);
export const deleteDoc = async (docRef) => docRef.delete();
export const query = (collectionRef, ...conditions) => {
  let q = collectionRef;
  conditions.forEach(c => {
    if (c.type === 'where') {
      q = q.where(c.field, c.operator, c.value);
    }
  });
  return q;
};
export const where = (field, operator, value) => ({ type: 'where', field, operator, value });
export const onAuthStateChanged = (auth, callback) => auth.onAuthStateChanged(callback);
export const signInWithEmailAndPassword = (auth, email, password) => 
  auth.signInWithEmailAndPassword(email, password);
export const createUserWithEmailAndPassword = (auth, email, password) => 
  auth.createUserWithEmailAndPassword(email, password);
export const signOut = (auth) => auth.signOut();

