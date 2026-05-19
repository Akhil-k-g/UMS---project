require('dotenv').config();
const mongoose=require("mongoose");
mongoose.connect("mongodb://127.0.0.1:27017/user_manual_system")

const express = require("express");
const app =  express()

app.use(express.static('public'));


app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});


const userRegister = require("./routes/userRoutes") 
app.use('/',userRegister)


const adminRegister = require("./routes/adminRoutes") 
app.use('/admin',adminRegister)


app.listen(3333,()=>{
    console.log("server is running")
})