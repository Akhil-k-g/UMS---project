const User = require("../models/userModel");
const nodemailer =require('nodemailer')
const jwt = require('jsonwebtoken');
const randomString = require('randomstring')
  
// for dcrypt password

  const bcrypt = require('bcrypt');

  const securePassword = async (password)=>{
   
    try {

         const PasswordHash = await bcrypt.hash(password,10);
         return PasswordHash;

    } catch (error) {
        console.log(error.message)
    }

   
   }

 


  //for get ejs file

 const loadRegister= async (req,res)=>{
 
    try {
        
     res.render("registration")

    } catch (error) {
        console.log(error.message)
    }

 }


//for send email


  const sendVerifyEmail = async(name,email,user_id)=>{

        try {
           
           const transporter = nodemailer.createTransport({
                host:"smtp.gmail.com",
                port:587,
                secure:false,
                auth:{
                    user:process.env.EMAIL_USER,
                    pass:process.env.EMAIL_PASS               }
  
            });   
             const mailOption = {
              from:"akhilkg5869@gmail.com",
              to :email,
              subject:"for verification email"  ,
              html: '<p> hii '+name+', please click here to <a href="http://localhost:3333/verify?id='+user_id+'">verify</a> your mail.</p>' 
            }    
            
            transporter.sendMail(mailOption,function (error,info){
                if(error){
                    console.log(error.message)
                }
                else{
                    console.log('email has been sent :-',info.response)
                }
            })


        } catch (error) {
            console.log(error.message)
        }
    }


 //for send reset  verify to mail   
 
 
 const sendresetpasswordmail = async(name,email,token)=>{

        try {
           console.log(process.env.EMAIL_USER);
           
           const transporter = nodemailer.createTransport({
                host:"smtp.gmail.com",
                port:587,
                secure:false,
                auth:{
                    user:process.env.EMAIL_USER,
                    pass:process.env.EMAIL_PASS               }
  
            });   
             const mailOption = {
              from:"akhilkg5869@gmail.com",
              to :email,
              subject:"for Reset password "  ,
              html: '<p> hii '+name+', please click here to <a href="http://localhost:3333/reset?token='+token+'">Reset</a> your password.</p>' 
            }    
            
            transporter.sendMail(mailOption,function (error,info){
                if(error){
                    console.log(error.message)
                }
                else{
                    console.log('email has been sent :-',info.response)
                }
            })


        } catch (error) {
            console.log(error.message)
        }
    }




 //for post the form

  const insertData = async (req,res)=>{
    
    try {

    //  console.log("BODY:", req.body);

     const sPassword = await securePassword(req.body.password);


     const email = req.body.email;
     const existEmail = await User.findOne({email:email})
     
     if(existEmail){
        
     res.render('registration',{message:'your email is already exist!'})

     }
     else{

      
     const user = new User({

        name: req.body.name,
        email: email,  
        mobile: req.body.mno,
        image: req.file.filename,
        password: sPassword,
        is_admin: 0,
    })

    const userData =  await user.save();

    if(userData){ 

        sendVerifyEmail(req.body.name,req.body.email,userData._id);

        res.render("registration",{message:"your registration has been successful. Please verify your email."})

    } else{
        res.render("registration",{message:"your registration has been failed"})
    }



     }





    } catch (error) {
        console.log(error.message)
    }

    
 }

  const userVerify = async (req,res)=>{
     try {

       const userInfo = await  User.updateOne({_id:req.query.id},{ $set: { is_verified:1 }})
       console.log(userInfo)

       res.render("Email-verified")
     } catch (error) {
     console.log(error.message)
     }

  }


//   for Login page


  const loginLoad  = async (req,res) =>{
     
    try {
       
   
        res.render("login")
 

    } catch (error) {
        console.log(error.message)
    }
  }

  //for login verify

     const loginSubmit =   async (req,res)=>{
               
                try {
           const email = req.body.email
           const userData = await User.findOne({ email:email})
        
           

           if(userData){
              
               const passwordMatch  = await bcrypt.compare(req.body.password,userData.password);
               if(passwordMatch){
                   
                 if(userData.is_verified === 0){
                    res.render("login",{message:"please verify your email."})
                 }
                 else{
                     

  // 🔑 CREATE TOKEN

               const token = jwt.sign(
                { id: userData._id },
                process.env.JWT_SECRET,
                { expiresIn: "1h" }
                );

 //  Send token to client

                res.cookie("token", token, { httpOnly: true });
                  
                  
                res.redirect("/home")
                 }

               }
                else{
                res.render("login",{message:"your eamil and password not match."} )
                
                }
                
                 }
               else{

                   res.render("login",{message:"your eamil and password not match."} )
              }
                  
           } catch (error) {
                    console.log(error.message);
                    
                }
               }

 const loadHome  = async (req,res)=>{
          
             try {
                
                const userData = await User.findById(req.user_id)
                res.render("home",{user:userData})

             } catch (error) {
                console.log(error.message)
             }


        }        

//for logout and token clearing

 const logout = async(req,res)=>{

  res.clearCookie('token')
  
  res.redirect('/login')
}

//for forget page

  const forgetForm = async (req,res)=>{

    try {
        
        res.render('forget')


    } catch (error) {
    console.log(error.message)
    }
  }

// for reset email send to email

 const resetMail = async(req,res)=>{

    try {
        
     const email = req.body.email;
     const userData = await User.findOne({email:email})
     if(userData){
       
        if(userData.is_verified === 0){
        res.render('forget',{message:'please verify your email'})
     }
     else{

      const createToken = randomString.generate();

      const updatedData = await User.updateOne({email:email},{$set:{token:createToken}})
      sendresetpasswordmail(userData.name,userData.email,createToken);
     
      res.render('forget',{message:'please check your gmail and reset password.'})
   
    }

     }
     else{
         
        res.render('forget',{message:' user email is incorrected!'})
     }
    
    


    } catch (error) {
        console.log(error.message)
    }
 }


 //for reset page

  const resetpageLoad = async (req,res)=>{
    try {
    const token = req.query.token;

   const tokenData = await User.findOne({token:token})
     if(tokenData){
      
        res.render('forget-verified',{user_id:tokenData._id})

     }
     else{
        res.render('404',{message:'Token is invalid'})
     }

        
    } catch (error) {
        console.log(error.message)
    }
  }



  // for Reset password


  const Resetpassword = async (req,res)=>{

    try {
        
       const newPassword = req.body.password;
       const user_id = req.body.user_id;

        //for bcrypt new password

       const newSecure = await securePassword(newPassword);

      const updatedData =  await User.updateOne({_id:user_id},{$set:{password:newSecure,token:''}})
      res.redirect('/login')

    } catch (error) {
        console.log(error.message)
    }
  }


  //for verification link in login page

   const verificationPage = async (req,res)=>{

    try {
        
       res.render('verification')

    } catch (error) {
        console.log(error.message)
    }

   }


   //for send verification link in to email


   const sendVerificationlink = async (req,res)=>{
     
     try {
        
       const email = req.body.email;
       const userData = await User.findOne({email:email});
      
       if(userData){
        
         sendVerifyEmail(userData.name,userData.email,userData._id)
         res.render('login',{message:"Reset verification mail send your email id.please check"})
        
       }
       else{
        res.render('verification',{message:" This email is not exist !"})
       }

     } catch (error) {
        console.log(error.message)
     } 

   }

   //user profile edit 

   const editProfileLoad = async (req,res)=>{

    try {

   // res.send("Edit Page")


    const id = req.query.id;
    
     const userData = await  User.findById(id)
    
     res.render('edit',{user:userData})

      
    } catch (error) {
      console.log(error.message)
    }
   }


   const editSubmit = async (req,res)=>{
    try {
      
      const id  =  req.body.user_id;

     if(req.file){
    
    const userData = await User.findByIdAndUpdate({_id:id},{$set : {
        name:req.body.name,
        email:req.body.email,
        mobile:req.body.mno,
        image:req.file.filename
      }})
      
     }
     else{

  const userData = await User.findByIdAndUpdate({_id:id},{$set : {
        name:req.body.name,
        email:req.body.email,
        mobile:req.body.mno,
      }})
     }
     res.redirect('/home')

    } catch (error) {
      console.log(error.message)
    }
   }


 module.exports =
  {
    loadRegister,
    insertData,
    userVerify,
    loginLoad,
    loginSubmit,
    loadHome,
    logout,
    forgetForm,
    resetMail,
    resetpageLoad,
    Resetpassword,
    verificationPage,
    sendVerificationlink,
    editProfileLoad,
    editSubmit
  }

