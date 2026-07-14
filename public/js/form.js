function addItem(item_data, n) { 
  $.post("http://localhost:8080/add-item", item_data,
    function (result_item, textStatus, jqXHR) {
      if(result_item.status == "failed"){
        alert("Something went wrong (item:" +  item_data.item_row + ")");
        window.location.reload();
      }else{
        console.log("Add item: " + item_data.item_row);
        if(item_data.item_row < n){
          const i = item_data.item_row + 1;
          const next_item_data = {
            "item_row"          : i,
            "item_description"  : $("#description"+i).val(),
            "item_qty"          : $("#qty"+i).val(),
            "item_unitprice"    : $("#unit"+i).val(),
            "item_amount"       : $("#net"+i).val(),
            "rec_id"            : item_data.rec_id,
          };
          addItem(next_item_data, n);
        }
      }
    }
  );
}

$(document).ready(function () {
  $(".add-row").click(function () {
    const n = document.getElementsByClassName("row_no").length + 1;
    const content = "<div class=\"form-group\" style=\"display: flex;\">\n" +
      "<div class=\"row_no\" id=\"row_no" + n + "\">" + n + "</div>\n" + 
      "<input type=\"text\" class=\"form-control description\" id=\"description" + n + "\" name=\"description" + n + "\" placeholder=\"Description\">\n" + 
      "<input type=\"text\" class=\"form-control qty\" id=\"qty" + n + "\" name=\"qty"  + n + "\" placeholder=\"Qty\">\n" +
      "<input type=\"text\" class=\"form-control unit\" id=\"unit" + n + "\" name=\"unit" + n + "\" placeholder=\"Unit Price\">\n" +
      "<input type=\"text\" class=\"form-control net\" id=\"net" + n + "\" name=\"net" + n + "\" placeholder=\"Net Total\">\n" +
      "</div>";
      $(".items").append(content);
  });

  $("#save-btn").click(function () {
    const issuer_data = {
      "issuer_name"     : $("#s_buz_name").val(),
      "issuer_tax_id"   : $("#s_tax_no").val(),
      "issuer_phone1"   : $("#s_phone_1").val(),
      "issuer_phone2"   : $("#s_phone_2").val(),
      "issuer_fax"      : $("#s_fax").val(),
      "issuer_email"    : $("#s_email").val(),
      "issuer_branch"   : $("#s_branch").val(),
      "issuer_address1" : $("#s_add_1").val(),
      "issuer_address2" : $("#s_add_2").val(),
      "issuer_province" : $("#s_province").val(),
      "issuer_postcode" : $("#s_post_code").val(),
    };
    $.post("http://localhost:8080/add-issuer", issuer_data,
      function (result_issuer, textStatus, jqXHR) {
        if(result_issuer.status == "failed"){
          alert("Something went wrong (issuer)");
          window.location.reload();
        }
        const customer_data = {
          "cust_name"     : $("#c_buz_name").val(),
          "cust_tax_id"   : $("#c_tax_no").val(),
          "cust_phone1"   : $("#c_phone_1").val(),
          "cust_phone2"   : $("#c_phone_2").val(),
          "cust_fax"      : $("#c_fax").val(),
          "cust_email"    : $("#c_email").val(),
          "cust_branch"   : $("#c_branch").val(),
          "cust_address1" : $("#c_add_1").val(),
          "cust_address2" : $("#c_add_2").val(),
          "cust_province" : $("#c_province").val(),
          "cust_postcode" : $("#c_post_code").val(),
        };
        $.post("http://localhost:8080/add-customer", customer_data,
          function (result_customer, textStatus, jqXHR) {
            if(result_customer.status == "failed"){
              alert("Something went wrong (customer)");
              window.location.reload();
            }
            const receipt_data = {
              "rec_type"              : $("#inv_type").val(),
              "rec_issuedate"         : $("#issue_date").val(),
              "rec_duedate"           : $("#due_date").val(),
              "rec_ref"               : $("#ref").val(),
              "rec_receipt_no"        : $("#rev_num").val(),
              "rec_category"          : $("#category").val(),
              "rec_subtotal"          : $("#subtotal").val(),
              "rec_discount"          : $("#discount").val(),
              "rec_total"             : $("#total").val(),
              "rec_vat"               : $("#vat").val(),
              "rec_net_total"         : $("#nettotal").val(),
              "rec_net_total_in_word" : $("#in_words").val(),
              "rec_note"              : $("#note").val(),
              "rec_status"            : "paid",
              "rec_new_subtotal"      : $("#new_subtotal").val(),
              "rec_difference"        : $("#diff").val(),
              "rec_image"             : $("#preview-image").attr("src"),
              "issuer_id"             : result_issuer.issuer_id,
              "cust_id"               : result_customer.cust_id,
            };
            $.post("http://localhost:8080/add-receipt", receipt_data,
              function (result_receipt, textStatus, jqXHR) {
                if(result_receipt.status == "success"){
                  $(".btn.close-modal").attr("href", "/view-receipt/" + result_receipt.rec_id);
                  const n = document.getElementsByClassName("row_no").length;                  
                  if($("#description"+1).val() != ""){
                    const item_data = {
                      "item_row"          : 1,
                      "item_description"  : $("#description"+1).val(),
                      "item_qty"          : $("#qty"+1).val(),
                      "item_unitprice"    : $("#unit"+1).val(),
                      "item_amount"       : $("#net"+1).val(),
                      "rec_id"            : result_receipt.rec_id
                    };
                    addItem(item_data, n);
                  }
                }else{
                  console.log(result_receipt.error);
                  alert("Something went wrong (receipt)");
                  // console.log(result_receipt.err);
                  window.location.reload();
                }
              }
            );
          }
        );
      }
    );    
  });
});