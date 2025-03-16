require("dotenv").config();
const companyName = process.env.COMPANY_NAME;
const CLIENT_WEBSITE = process.env.CLIENT_WEBSITE;
const year = new Date().getFullYear();

const emailVerificationTemplate = (hashedCompanyCode, expiringTime) => {
  return `<!DOCTYPE html>
  <html>
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="x-apple-disable-message-reformatting" />
      <title></title>
      <link
        href="https://fonts.googleapis.com/css?family=Raleway:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      <link
        href="https://fonts.googleapis.com/css?family=Rubik:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      
    </head>
    <body style="font-family:'Rubik','Raleway', sans-serif;margin:0;padding:0;box-sizing: border-box;line-height:1.5">
      <div style="color:#37474f; background-color:#eeeeee;">
        <div style="background-color:#37474f;display:flex;justify-content:center;align-items:center;padding:1rem;">
          <h1 style="font-weight:bold; font-size:1.28rem;color:white;margin-right:auto">${companyName}</h1>
        </div>
  
        <div style="padding:1.5rem; background-color:white">
          <h1 style="font-size:1.13rem;font-weight:bold;margin-bottom:1rem">Verify your email address</h1>
          <p style="font-size:0.8rem">
            Thanks for using ${companyName}. We want to make sure it's really you. Please click the following link
            to create account, If you don&#39;t want to create an account, you
            can ignore this message.
          </p>                  
          
          <p style="font-size:0.8rem text-align:center;">
            <a href="http://localhost:5173/register?code=${hashedCompanyCode}" style="color:#1a73e8;text-decoration:none;">http://localhost:5173/register?code=${hashedCompanyCode} </a>
          </p>

          <p style="font-size:0.8rem;margin-top:0.2rem; text-align:center;" >
          &#40;This email is valid for ${expiringTime}	&#41;
          </p>
        </div>
        <div style="padding:1rem 1.5rem; background-color:white; border-top:1px solid #bdbdbd;font-size:0.8rem;" >
          <p>
            ${companyName} will never email you and ask you to disclose or verify your
            password, credit card, or banking account number.
          </p>
        </div>
  
        <div style="padding:1rem 1.5rem; font-size:0.75rem;margin-top:0.2rem; text-align:center;">
          <p>This message was produced and distributed by ${companyName}.</p>
          <p>©${year} ${companyName} | All rights reserved.</p>
        </div>
      </div>
    </body>
  </html>`;
};

const adminEmailVerificationTemplate = (companyNumber, email) => {
  return `<!DOCTYPE html>
  <html>
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="x-apple-disable-message-reformatting" />
      <title></title>
      <link
        href="https://fonts.googleapis.com/css?family=Raleway:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      <link
        href="https://fonts.googleapis.com/css?family=Rubik:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      
    </head>
    <body style="font-family:'Rubik','Raleway', sans-serif;margin:0;padding:0;box-sizing: border-box;line-height:1.5">
      <div style="color:#37474f; background-color:#eeeeee;">
        <div style="background-color:#37474f;display:flex;justify-content:center;align-items:center;padding:1rem;">
          <h1 style="font-weight:bold; font-size:1.28rem;color:white;margin-right:auto">${companyName}</h1>
        </div>
  
        <div style="padding:1.5rem; background-color:white">
          <h1 style="font-size:1.13rem;font-weight:bold;margin-bottom:1rem">Verify your email address</h1>
          <p style="font-size:0.8rem">
            Thanks for using ${companyName}. We want to make sure it's really you. Please click the following link
            to create account, If you don&#39;t want to create an account, you
            can ignore this message.
          </p>                  
          
          <p style="font-size:0.8rem text-align:center;">
            <a href="http://localhost:5173/auth/onboarding?companyNumber=${companyNumber}&email=${email}">
                Click here to Onboard
            </a>
          </p>

          <p style="font-size:0.8rem;margin-top:0.2rem; text-align:center;" >
          &#40;This email is valid for 30 minutes	&#41;
          </p>
        </div>
        <div style="padding:1rem 1.5rem; background-color:white; border-top:1px solid #bdbdbd;font-size:0.8rem;" >
          <p>
            ${companyName} will never email you and ask you to disclose or verify your
            password, credit card, or banking account number.
          </p>
        </div>
  
        <div style="padding:1rem 1.5rem; font-size:0.75rem;margin-top:0.2rem; text-align:center;">
          <p>This message was produced and distributed by ${companyName}.</p>
          <p>©${year} ${companyName} | All rights reserved.</p>
        </div>
      </div>
    </body>
  </html>`;
};

const EmployeeEmailVerificationTemplate = (email) => {
  return `<!DOCTYPE html>
  <html>
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="x-apple-disable-message-reformatting" />
      <title></title>
      <link
        href="https://fonts.googleapis.com/css?family=Raleway:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      <link
        href="https://fonts.googleapis.com/css?family=Rubik:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      
    </head>
    <body style="font-family:'Rubik','Raleway', sans-serif;margin:0;padding:0;box-sizing: border-box;line-height:1.5">
      <div style="color:#37474f; background-color:#eeeeee;">
        <div style="background-color:#37474f;display:flex;justify-content:center;align-items:center;padding:1rem;">
          <h1 style="font-weight:bold; font-size:1.28rem;color:white;margin-right:auto">${companyName}</h1>
        </div>
  
        <div style="padding:1.5rem; background-color:white">
          <h1 style="font-size:1.13rem;font-weight:bold;margin-bottom:1rem">Verify your email address</h1>
          <p style="font-size:0.8rem">
            Thanks for using ${companyName}. We want to make sure it's really you. Please click the following link
            to create account, If you don&#39;t want to create an account, you
            can ignore this message.
          </p>                  
          
          <p style="font-size:0.8rem text-align:center;">
            <a href="${CLIENT_WEBSITE}/auth/onboarding?email=${email}">
              Click here to Onboard
            </a>
          </p>

          <p style="font-size:0.8rem;margin-top:0.2rem; text-align:center;" >
          &#40;This email is valid for 30 minutes	&#41;
          </p>
        </div>
        <div style="padding:1rem 1.5rem; background-color:white; border-top:1px solid #bdbdbd;font-size:0.8rem;" >
          <p>
            ${companyName} will never email you and ask you to disclose or verify your
            password, credit card, or banking account number.
          </p>
        </div>
  
        <div style="padding:1rem 1.5rem; font-size:0.75rem;margin-top:0.2rem; text-align:center;">
          <p>This message was produced and distributed by ${companyName}.</p>
          <p>©${year} ${companyName} | All rights reserved.</p>
        </div>
      </div>
    </body>
  </html>`;
};



// const newPasswordTemplate = (password) => {
//   return `<!DOCTYPE html>
// <html>
// <head>
// <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
// <meta name="viewport" content="width=device-width, initial-scale=1.0" />
// <meta name="x-apple-disable-message-reformatting" />
// <title></title>
// <link
//   href="https://fonts.googleapis.com/css?family=Raleway:400,700&display=swap"
//   rel="stylesheet"
//   type="text/css"
// />
// <link
//   href="https://fonts.googleapis.com/css?family=Rubik:400,700&display=swap"
//   rel="stylesheet"
//   type="text/css"
// />

// </head>
//   <body style="font-family:'Rubik','Raleway', sans-serif;margin:0;padding:0;box-sizing: border-box;line-height:1.5">
//   <div style="color:#37474f; background-color:#eeeeee;">
//     <div style="background-color:#37474f;display:flex;justify-content:center;align-items:center;padding:1rem;">
//     <h1 style="font-weight:bold; font-size:1.28rem;color:white;margin-right:auto">${companyName}</h1>
//   </div>

//       <div style="padding:1.5rem; background-color:white">
//       <h1 style="font-size:1.13rem;font-weight:bold;margin-bottom:1rem">Your New Password</h1>
//         <p style="font-size:0.8rem">
//           Thanks for using ${companyName}. Please use this new password to sign in. We recommend that you change it 
//           after you have successfully signed in.
//         </p>

//         <p style="font-size:0.8rem;text-align:center;margin-top:1.5rem;margin-bottom:0; font-weight:bold">New Password</p>
//         <p style="font-size:1.8rem;margin:0.2rem 0; font-weight:bold;text-align:center">${password}</p>
//         <p style="font-size:0.8rem;margin-top:0.2rem; text-align:center;" >
//         &#40;Do not forget to change it&#41;
//         </p>
//       </div>
//       <div style="padding:1rem 1.5rem; background-color:white; border-top:1px solid #bdbdbd;font-size:0.8rem;" >
//       <p>
//         ${companyName} will never email you and ask you to disclose or verify your
//         password, credit card, or banking account number.
//       </p>
//     </div>

//     <div style="padding:1rem 1.5rem; font-size:0.75rem;margin-top:0.2rem; text-align:center;">
//       <p>This message was produced and distributed by ${companyName}.</p>
//       <p>©${year} ${companyName} | All rights reserved.</p>
//     </div>
//     </div>
//   </body>
// </html>`;
// };

module.exports = {
  emailVerificationTemplate,
  adminEmailVerificationTemplate,
  EmployeeEmailVerificationTemplate
};
