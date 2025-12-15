import { Client, Account, Databases } from 'appwrite';

// TODO: Replace these with your actual Appwrite configuration
export const API_ENDPOINT = 'https://sgp.cloud.appwrite.io/v1';
export const PROJECT_ID = '693e5e930002f254e223';

export const DATABASE_ID = 'pms-main';
export const COLLECTIONS = {
    PARKING_AREAS: 'parking_areas',
    PARKING_SLOTS: 'parking_slots',
    BOOKINGS: 'bookings',
    FEEDBACKS: 'feedbacks'
};

const client = new Client()
    .setEndpoint(API_ENDPOINT)
    .setProject(PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);

export default client;
