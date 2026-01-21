import Dexie from 'dexie';

export const db = new Dexie('BarberShopDB');

db.version(2).stores({
    transactions: '++id, localId, userId, shopId, serviceTypeId, amount, timestamp, synced',
    serviceTypes: 'id, name, price, active',
    users: 'id, username, name, role, active',
    session: 'id, userId, username, role, name, shopId' // Local session storage
}).upgrade(tx => {
    // Basic upgrade if needed, for simplicity we just increment version
});

export const saveTransaction = async (transaction) => {
    return await db.transactions.add({
        ...transaction,
        localId: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        synced: 0
    });
};

export const getUnsyncedTransactions = async () => {
    return await db.transactions.where('synced').equals(0).toArray();
};

export const markAsSynced = async (localIds) => {
    return await db.transactions.where('localId').anyOf(localIds).modify({ synced: 1 });
};
