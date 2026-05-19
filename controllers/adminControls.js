const User = require("../models/userModel");
const bcrypt = require('bcrypt')
const jwt =require('jsonwebtoken')
const randomString = require('randomstring')
const nodemailer = require('nodemailer')






// for send to user emil for verify

const adminSendVerify = async(name,email,password,user_id)=>{

        try {
           // console.log(process.env.EMAIL_USER);
          // console.log(process.env.EMAIL_PASS);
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
              subject:"Admin added you. Please verify "  ,
              html: '<p> hii '+name+', please click here to <a href="http://localhost:3333/verify?id='+user_id+'">verify</a> your mail.</p> <br> <br><b>email:-</b>'+email+'<br><b> password:-</b>'+password+''
            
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

//for bcrypt new password

 const securePassword = async (password)=>{
   
    try {
       
         const PasswordHash = await bcrypt.hash(password,10);
         return PasswordHash;

    } catch (error) {
        console.log(error.message)
    }
  
   
   }





// send email for reset password 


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
              html: '<p> hii '+name+', please click here to <a href="http://localhost:3333/admin/reset?token='+token+'">Reset</a> your password.</p>' 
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






//for login page

const loginLoad = async(req,res)=>{
    
    try {
        
      res.render('login')

    } catch (error) {
        console.log(error.message)
    }
}

//for admin login verify

const verifyLoad = async(req,res)=>{

    try {
        
    const email = req.body.email;
    const password = req.body.password;
     const userData = await User.findOne({email:email})
     if(userData){
          
     const passwordMatch = await bcrypt.compare(password,userData.password);
     if(passwordMatch){
        
        if(userData.is_admin === 0){
            res.render('login',{message:'email and password is incorrect'})
        }
        else{
            // req.session.user_id = userData._id;

            const token = jwt.sign(
            {
              id: userData._id
            },
            process.env.JWT_SECRET,
            {
              expiresIn: '1d'
            }
          );

          res.cookie('adminToken', token, {
            httpOnly: true
          });
            res.redirect('/admin/home')
        }

     }
     else{
        res.render('login',{message:'email and password is incorrect'})
     }

     }
     else{
        res.render('login',{message:'eamil not exist'})
     }

    } catch (error) {
        console.log(error.message)
    }

}


 const loadDashboard = async (req,res)=>{
     
 try {

    const token = req.cookies.adminToken;

    const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET
        );
    
    const user_id = decoded.id;

    const userData = await User.findById({_id:user_id})
    res.render('home',{admin:userData});
    
 } catch (error) {
    console.log(error.message)
 }

 }

 //for logout home page

const logout = async (req, res) => {

  try {

    res.clearCookie('adminToken');

    res.redirect('/admin');

  } catch (error) {
    console.log(error.message);
  }

};


//for forget page

const forgetPage = async (req,res)=>{

     try {
        
        res.render('forget')

     } catch (error) {
        console.log(error.message)
     }
}

//for forget send email and verification

 const forgetVerify = async (req,res)=>{

    try {
        const email = req.body.email;
        const userData = await User.findOne({email:email})
         if(userData)  {
             
            if(userData.is_admin === 0){
                res.render('forget','email is incorrect')
            }
            else{
              
              const createToken = randomString.generate();
              const updatedData = await  User.updateOne({email:email},{$set:{token:createToken}});
              
              sendresetpasswordmail(userData.name,userData.email,createToken)
            
              res.render('forget',{message:'please check your gmail to reset password.'})
                      

            }

         }
         else{
        res.render('forget',{message:'Email is incorrect'})
        
        }

      

    } catch (error) {
        console.log(error.message)
    }

 }


 //for reset password


 const  resetPassword = async (req,res)=>{

try {
  
    const token = req.query.token;
    const userData = await  User.findOne({token:token});
    if(userData){
      
      res.render('resetforget',{user_id :userData._id})

    }
    else{
      res.render('forget',{message:'invalid token'})
    }

} catch (error) {
  console.log(error.message)
}

 }


const resetsubmission = async(req,res)=>{

  try {
      const password = req.body.password;
      const  user_id  =req.body.user_id;
     
      const newSecure =  await securePassword(password);
      const updatedData = await  User.findByIdAndUpdate({_id:user_id},{$set:{password:newSecure,token:''}})
      res.redirect('/admin')

  } catch (error) {
    console.log(error.message)
  }

}

//for dashboard 

const Dashboardpage = async(req, res) => {
  try {

    const page = parseInt(req.query.page) || 1; // which page am i on? default 1
    const limit = 5;                            // show only 5 users
    const skip = (page - 1) * limit;           // how many users to skip

    // example: page 2 → skip = (2-1) * 5 = skip 5 users

    const totalUsers = await User.countDocuments({is_admin: 0}); // count all users
    const totalPages = Math.ceil(totalUsers / limit);            // how many pages total

    const usersData = await User.find({is_admin: 0})
      .skip(skip)   // skip previous users
      .limit(limit) // only take 5

    res.render('Dashboard', {
      users: usersData,
      currentPage: page,
      totalPages: totalPages
    });

  } catch (error) {
    console.log(error.message);
  }
}


//for add a new user page


const loadNewUser = async(req,res)=>{

  try {
    
    res.render('add-user')

  } catch (error) {
    console.log(error.message)
  }
}

//for add new user


const addNewUser =async(req,res)=>{

  try {
    
     const name = req.body.name;
     const email= req.body.email;
     const mno = req.body.mno;
     const image = req.file ? req.file.filename : null;
     const password = randomString.generate(8);

     const spassword =  await securePassword(password);

    const user =  new User({

     name:name,
     email:email,
     mobile:mno,
     image:image,
     password:spassword,
     is_admin:0,
     is_verified: 0

   })

   const userData = await user.save();

   if(userData){
      
    adminSendVerify(name,email,password,userData._id)
    res.redirect('/admin/dashboard');


   }
   else{
    res.render('add-user',{message:'something wrong !! try it again'})
   }




  } catch (error) {
    console.log(error.message)
    res.render('add-user', { message: 'Something went wrong' });
  }

}

// verify user 

const verifyUser = async (req,res)=>{

     try {

       const userInfo = await  User.updateOne({_id:req.query.id},{ $set: { is_verified:1 }})
       console.log(userInfo)

       res.render("Email-verified")
     } catch (error) {
     console.log(error.message)
     }

  }




//for edit user page

const editUserPage = async(req,res)=>{

try {
  
   
   const id = req.query.id;
   const userData = await User.findById(id)
 
   if(userData){
     res.render('edit-user',{user:userData})
   }
   else{
    res.redirect('/admin/Dashboard')
   }
  

} catch (error) {
  console.log(error.message)
}

}

//for user data updating

  const updatedUser = async(req,res)=>{
  try {

    const id= req.body.id;
    const updatedData = await User.findByIdAndUpdate({_id:id},{$set:{name:req.body.name,email:req.body.email,mobile:req.body.mno,is_verified:req.body.verify}})
    
    res.redirect('/admin/Dashboard')
  
   } catch (error) {
   console.log(error.message)
   }

  }

  const deleteUser = async(req,res)=>{

    try {
  
   const id = req.query.id;
   const checkData = await User.find({_id:id})
   const deleteData =  await User.deleteOne({_id:id})

  if(deleteData){
     res.redirect('/admin/Dashboard');
  }
  else{
    res.render('Dashboard')
  }

} catch (error) {
  console.log(error.message)
}

  }

 module.exports = {
    loginLoad,
    verifyLoad,
    loadDashboard,
    logout,
    forgetPage,
    forgetVerify,
    resetPassword,
    resetsubmission,
    Dashboardpage,
    loadNewUser,
    addNewUser,
    verifyUser,
    editUserPage,
    updatedUser,
    deleteUser
   
}