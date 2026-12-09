const mongoose  = require("mongoose");
const data = require("./data.js");
const Listing = require("../models/listing.js");
async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/WanderLust');
    
};
main().then(()=>{
    console.log("connected to Db");
}).catch(err=>{
    console.log(err);
});
const initdb = async()=>{
    await Listing.deleteMany({});
    await Listing.insertMany(data.data);
    console.log("data was int");
};
initdb();
