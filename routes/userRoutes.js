 const express = require("express")
 const user_route = express();
 const cookieParser = require("cookie-parser");
 user_route.use(cookieParser());

 user_route.use(express.static("public"))



 const auth = require("../middleware/auth")
 const multer = require("multer")
 const path = require('path')
  
 user_route.set("view engine","ejs")
 user_route.set("views","./views/users")


 // for form data convert

 user_route.use(express.json())
 user_route.use(express.urlencoded({extended:true}))

 
 //for imageFile upload



const storage = multer.diskStorage({
   
    destination: function(req,file,cb){
        cb(null,path.join(__dirname,"../public/userImages"))
    },
    filename:function(req,file,cb){
        const name = Date.now()+'-'+file.originalname;
        cb(null,name);
    }
})

 const upload = multer({storage:storage})



 //for go to controllers file fetch or submit data when comes request and respond 





 const userControl = require("../controllers/userControls")

 user_route.get('/register',auth.isLogout,userControl.loadRegister)

 user_route.post('/register',upload.single("image"), userControl.insertData)

 user_route.get('/verify',userControl.userVerify)

 user_route.get('/',auth.isLogout,userControl.loginLoad)

 user_route.get('/login',auth.isLogout,userControl.loginLoad)

 user_route.post('/login',userControl.loginSubmit)

 user_route.get('/home',auth.isLogin ,userControl.loadHome)

user_route.get('/Logout',userControl.logout)

 user_route.get('/forget',userControl.forgetForm)
 
 user_route.post('/forget',userControl.resetMail)
 
 user_route.get('/Reset',userControl.resetpageLoad)

 user_route.post('/Reset',userControl.Resetpassword)

 user_route.get('/verification',userControl.verificationPage)

 user_route.post('/verification',userControl.sendVerificationlink)

 user_route.get('/edit',auth.isLogin,userControl.editProfileLoad)

 user_route.post('/edit',upload.single("image"),userControl.editSubmit)
 module.exports = user_route;