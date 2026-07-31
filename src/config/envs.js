import { config } from "dotenv";
import { mongo } from "mongoose";
config();

export const envs = {
    port: process.env.PORT,
    mongo_uri: process.env.MONGO_URI,
};