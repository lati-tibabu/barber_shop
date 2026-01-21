import Dexie from 'dexie';

export const db = new Dexie('BarberShopDB');

db.version(1).stores({
    transactions: '++id, localId, userId, serviceTypeId, amount, timestamp, synced',
    serviceTypes: 'id, name, price, active',
    users: 'id, name, role, active',
    session: 'id, userId, role, name' // Local session storage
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
