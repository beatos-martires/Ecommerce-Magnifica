require('dotenv').config();

import express from "express"
import {envs} from "./config/envs.js"

//settings
const app = express()
app.set("PORT", envs.port)