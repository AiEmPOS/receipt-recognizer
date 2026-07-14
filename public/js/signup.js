$(document).ready(function () {
    $("#password input").focusout(function () { 
        const password          = $("#password input").val();
        const password_confirm  = $("#confirm-password input").val();
        if(password != password_confirm){
            $("#confirm-password p").prop("hidden", false);
        }else{
            $("#confirm-password p").prop("hidden", true);
        }
    });

    $("#confirm-password input").focusout(function () { 
        const password          = $("#password input").val();
        const password_confirm  = $("#confirm-password input").val();
        if(password != password_confirm){
            $("#confirm-password p").prop("hidden", false);
        }else{
            $("#confirm-password p").prop("hidden", true);
        }
    });
});