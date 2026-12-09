const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodoverride = require("method-override");
const ejsMate = require("ejs-mate"); // help to create layout
const wrapasync = require("./utils/wrapasync.js");
const expresserror = require("./utils/expresserror.js");
const {listingschema} = require("./schema.js");
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodoverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));
//app.use()

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/WanderLust');
    
};
main().then(()=>{
    console.log("connected to Db");
}).catch(err=>{
    console.log(err);
});

app.get("/",(req,res)=>{
    res.send("hii m root");
});

const validatelisting = (req,res,next)=>{
    let result = listingschema.validate(req.body); // joi schema validation
 if(result.error){
    throw new expresserror(400,error);
 }else{
    next();
 }

}
// app.get("/testlisting",async(req,res)=>{
//     let samplelisting =  new Listing({
//         title :"Modern BeachSide Villa",
//         description:"Spacious apartment with large windows and a beautiful city view.",
//         price:1480,
//         location: "Winnipeg",
//         Country:"Canada"
//     });

//     await samplelisting.save();
//     console.log("sample was saved");
//     res.send("succesful testing");
// });
// index route
app.get("/listings",async(req,res)=>{
const allListings = await Listing.find({});
res.render("./listing/index.ejs",{allListings});
});
app.get("/listings/new",(req,res)=>{
    res.render("./listing/listing.ejs");
})

app.post("/listings",validatelisting,wrapasync(async(req,res,next)=>{
    //let {title,description,image,price,location,country} = req.body;

const  listing = new Listing(req.body.listing);
   await listing.save();
    console.log(listing);
    res.redirect("/listings");
    
   
})
);
app.get("/listings/:id/edit",wrapasync(async(req,res)=>{
    let{id} = req.params;
    const listing = await Listing.findById(id);
    res.render("./listing/edit.ejs",{listing});
}))
//update route
app.put("/listings/:id",validatelisting,wrapasync(async(req,res)=>{
    let{id} = req.params;
   await Listing.findByIdAndUpdate(id,{...req.body.listing});
   res.redirect("/listings");

}));

// delete route
app.delete("/listings/:id",wrapasync(async(req,res)=>{
    let {id} = req.params;
    let deletedlisting = await Listing.findByIdAndDelete(id);
    console.log(deletedlisting);
    res.redirect("/listings");
}));
// show route of listing 
app.get("/listings/:id",wrapasync(async(req,res)=>{
let{id} = req.params;
const listing = await Listing.findById(id);
res.render("./listing/show.ejs",{listing});

}));

app.all("/{*splat}", (req, res, next) => {
    next(new expresserror(404, "page not found!!"));
});

app.use((err, req, res, next) => {
    console.error(err);
    const { statuscode = 500, message = "Something went wrong" } = err;
    res.render("./listing/err.ejs");
    res.status(statuscode).send(message);
});
app.listen(3000,()=>{
    console.log("server is listening to port 3000");
});