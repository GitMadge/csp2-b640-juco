//[SECTION] Dependencies and Modules
const express = require("express");
const mongoose = require("mongoose");

const cors = require("cors");

const userRoutes = require("./routes/user");

require('dotenv').config();

//[SECTION] Server Setup
const app = express();

app.use(express.json());

const corsOptions = {
	origin: ['http://localhost:8000'],
	credentials: true, 
	optionsSuccessStatus:200
};

app.use(cors(corsOptions));


//[SECTION] Database Connection
mongoose.connect(process.env.MONGODB_STRING);

mongoose.connection.once('open', () => console.log('Now connected to MongoDB Atlas'));

app.use("/users", userRoutes);

if(require.main === module) {
	app.listen(process.env.PORT, () => {
		console.log(`API is now online on port ${ process.env.PORT || 3000 }`);
	});
};

module.exports = { app, mongoose };