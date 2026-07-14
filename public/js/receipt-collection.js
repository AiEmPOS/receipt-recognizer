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

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "July", "Aug", "Sep", "Oct", "Nov", "Dec"];

$(document).ready(function () {

    console.log("ready");
    const id_data = getCookie(decodeURIComponent("loggedIn"));

    if(id_data != ""){
        $.get("http://localhost:8080/get-receipt-collection", function (data) {
            if(data.status == "failed"){
                alert("Something went wrong!");
                window.location.replace("http://localhost:8080/home");
            }

            data.forEach(receipt => {
                const iDate = new Date(receipt.rec_issuedate);
                const row = "<tr class=\"row-receipt\">" + 
                                "<td>" + iDate.getDate() + "-" + MONTH[iDate.getMonth()] + "-"  + iDate.getFullYear() + "</td>" + 
                                "<td>" + receipt.rec_receipt_no + "</td>" +
                                "<td>" + receipt.issuer_name + "</td>" +
                                "<td>" + receipt.rec_type + "</td>" +
                                "<td>" + receipt.rec_status + "</td>" +
                                "<td>" + receipt.rec_net_total + "</td>" +
                                "<td>" +
                                "<a href=\"/view-receipt/" + receipt.receipt_id + "\">" + 
                                    "<img src=\"" + receipt.rec_image + "\" width=\"75px\" height=\"100px\"><br>" +
                                "</a>" +
                                "</td>" +
                            "</tr>"
                $(".receipt-table").append(row);
                console.log(receipt.rec_image);
            });
        });
    }
    
    $("#search-btn").click(function (e) {
        e.preventDefault();

        const query = $("#search-text").val();
        $.get("http://localhost:8080/get-receipt-collection/"+query, function (data) {
            if(data.status == "failed"){
                alert("Something went wrong!");
                window.location.replace("http://localhost:8080/home");
            }

            const header = 
                    "<tr>" + 
                        "<th>Date</th>" +
                        "<th>Invoice No.</th>" +
                        "<th>Supplier</th>" +
                        "<th>Type</th>" +
                        "<th>Status</th>" +
                        "<th>Total Amount</th>" +
                        "<th>Thumbnail</th>" +
                    "</tr>";
            $(".receipt-table").empty();
            $(".receipt-table").append(header);
            data.forEach(receipt => {
                const iDate = new Date(receipt.rec_issuedate);
                const row = "<tr class=\"row-receipt\">" + 
                                "<td>" + iDate.getDate() + "-" + MONTH[iDate.getMonth()] + "-"  + iDate.getFullYear() + "</td>" + 
                                "<td>" + receipt.rec_receipt_no + "</td>" +
                                "<td>" + receipt.issuer_name + "</td>" +
                                "<td>" + receipt.rec_type + "</td>" +
                                "<td>" + receipt.rec_status + "</td>" +
                                "<td>" + receipt.rec_net_total + "</td>" +
                                "<td>" +
                                "<a href=\"/view-receipt/" + receipt.receipt_id + "\">" + 
                                    "<img src=\"" + receipt.rec_image + "\" width=\"75px\" height=\"100px\"><br>" +
                                "</a>" +
                                "</td>" +
                            "</tr>"
                $(".receipt-table").append(row);
                console.log(receipt.rec_image);
            });
        });
    });
});