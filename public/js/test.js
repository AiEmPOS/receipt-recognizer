$(document).ready(function () {
    $(".test").click(function () {
        console.log("test button clicked");
        const data = {"issuer_id":"IS-3"}
        $.post("http://localhost:8080/add-issuer", /* send data */data,
            function (data, textStatus, jqXHR) {
                console.log(textStatus);
            }
        );
    });

    
});