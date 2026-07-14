function getCookie(cookieName) {
    let cookie = {};
    let found = false;
    document.cookie.split(';').forEach(function(el) {
      let [key,value] = el.split('=');
      cookie[key.trim()] = value;
      if(key.trim() == cookieName){
          found = true;
      }
    })
    if(found){
       return cookie[cookieName]; 
    }else{
        return "";
    }
}

$(document).ready(function () {
    const loggedIn = decodeURIComponent(getCookie("loggedIn"));
    if (loggedIn == "") {
        const content = 
        "<li>" +
        "<a href=\"/login\"><b>Login</b></a>" +
        "</li>" +
        "<li>" +
        "<a href=\"/register\"><b>Sign Up</b></a>" +
        "</li>"; 
        $("#login-components").append(content);
    }else{
        const content = 
        "<li>" +
        "<a href=\"/home\"><img src=/image/user.png alt=\"login\" width=\"47px\" height=\"35px\"></a>" +
        "</li>";
        $("#login-components").append(content);
    }
});