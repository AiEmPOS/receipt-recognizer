function addItemRow() {
    const n = document.getElementsByClassName("row_no").length + 1;
    const content = 
        "<div class=\"form-group\" style=\"display: flex;\">\n" +
        "<div class=\"row_no\" id=\"row_no" + n + "\">" + n + "</div>\n" + 
        "<input type=\"text\" class=\"form-control description\" id=\"description" + n + "\" name=\"description" + n + "\" placeholder=\"Description\">\n" + 
        "<input type=\"text\" class=\"form-control qty\" id=\"qty" + n + "\" name=\"qty"  + n + "\" placeholder=\"Qty\">\n" +
        "<input type=\"text\" class=\"form-control unit\" id=\"unit" + n + "\" name=\"unit" + n + "\" placeholder=\"Unit Price\">\n" +
        "<input type=\"text\" class=\"form-control net\" id=\"net" + n + "\" name=\"net" + n + "\" placeholder=\"Net Total\">\n" +
        "</div>";
    $(".items").append(content);

    return n;
}

function getCookie(cookieName) {
    let cookie = {};
    document.cookie.split(';').forEach(function(el) {
      let [key,value] = el.split('=');
      cookie[key.trim()] = value;
    })
    return cookie[cookieName];
}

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

function modItem(item_data, cur_n, new_n) { 
  $.post("http://localhost:8080/mod-item", item_data,
    function (result_item, textStatus, jqXHR) {
      if(result_item.status == "failed"){
        console.log(result_item.error);
        alert("Something went wrong (item:" +  item_data.item_row + ")");
        window.location.reload();
      }else{
        console.log(cur_n);
        if(cur_n-1 > 0){
          console.log("Update item: " + item_data.item_row);
          if(item_data.item_row < new_n){
            const i = item_data.item_row + 1;
            const next_item_data = {
              "item_description"  : $("#description"+i).val(),
              "item_qty"          : $("#qty"+i).val(),
              "item_unitprice"    : $("#unit"+i).val(),
              "item_amount"       : $("#net"+i).val(),
              "item_id"           : items_json[i-1].item_id
            };
            modItem(next_item_data, cur_n-1, new_n);
          }
        }else{
          console.log("Add item: " + item_data.item_row);
          if(item_data.item_row <= new_n){
            const i = item_data.item_row + 1;
            const next_item_data = {
              "item_row"          : i,
              "item_description"  : $("#description"+i).val(),
              "item_qty"          : $("#qty"+i).val(),
              "item_unitprice"    : $("#unit"+i).val(),
              "item_amount"       : $("#net"+i).val(),
              "rec_id"            : item_data.rec_id,
            };
            addItem(next_item_data, new_n);
          }
        }
      }
    }
  );
}

function getDateStr(date) {
  const iDate = new Date(date);
  let mDigit = ""
  let dDigit = ""
  if(iDate.getMonth() < 9){
    mDigit = "0"
  }
  if(iDate.getDate() < 10){
    dDigit = "0"
  }
  const iDate_str = iDate.getFullYear() + "-" + mDigit + (iDate.getMonth()+1) + "-" + dDigit + iDate.getDate();

  return iDate_str;
}

$(document).ready(function () {

    console.log("Doc ready");

    $(".add-row").click(function () {
        const n = addItemRow();
        if ($("#description1").prop("readonly")) {
            $("#description"+n).prop("readonly", true);
            $("#qty"+n).prop("readonly", true);
            $("#unit"+n).prop("readonly", true);
            $("#net"+n).prop("readonly", true);
        }
    });

    $("#mod-btn").click(function (e) { 
        e.preventDefault();
        
        $(".btn.open-modal").prop("hidden", false);
        $(".btn.cancel-btn").prop("hidden", false);
        $(".med-btns").prop("hidden", true);

        $("input").each(function () {
            $(this).prop("readonly", false);
        });
        $("#inv_no").prop("readonly", true);
        $("#inv_type").prop("readonly", true);
    });

    $(".btn.cancel-btn").click(function (e) { 
        e.preventDefault();
        
        $(".btn.open-modal").prop("hidden", true);
        $(".btn.cancel-btn").prop("hidden", true);
        $(".med-btns").prop("hidden", false);

        $("input").each(function () {
            $(this).prop("readonly", true);
        });
    });
    
    const receipt_data = getCookie("receipt_json");
    const receipt_json = JSON.parse(decodeURIComponent(receipt_data))[0];

    $("#preview-image").attr("src", receipt_json.rec_image);
    $("#inv_no").val(receipt_json.receipt_id);
    $("#inv_type").val(receipt_json.rec_type);
    $("#issue_date").val(getDateStr(receipt_json.rec_issuedate));
    $("#due_date").val(getDateStr(receipt_json.rec_duedate));
    $("#rev_num").val(receipt_json.rec_receipt_no);
    $("#ref").val(receipt_json.rec_ref);
    $("#category").val(receipt_json.rec_category);

    $("#s_buz_name").val(receipt_json.issuer_name);
    $("#s_tax_no").val(receipt_json.issuer_taxpayer_no);
    $("#s_phone_1").val(receipt_json.issuer_phone);
    $("#s_phone_2").val(receipt_json.issuer_phone2);
    $("#s_fax").val(receipt_json.issuer_fax);
    $("#s_email").val(receipt_json.issuer_email);
    $("#s_branch").val(receipt_json.issuer_branch);
    $("#s_add_1").val(receipt_json.issuer_add_line1);
    $("#s_add_2").val(receipt_json.issuer_add_line2);
    $("#s_province").val(receipt_json.issuer_province);
    $("#s_post_code").val(receipt_json.issuer_postcode);

    $("#c_buz_name").val(receipt_json.cust_name);
    $("#c_tax_no").val(receipt_json.cust_taxpayer_no);
    $("#c_phone_1").val(receipt_json.cust_phone);
    $("#c_phone_2").val(receipt_json.cust_phone2);
    $("#c_fax").val(receipt_json.cust_fax);
    $("#c_email").val(receipt_json.cust_email);
    $("#c_branch").val(receipt_json.cust_branch);
    $("#c_add_1").val(receipt_json.cust_add_line1);
    $("#c_add_2").val(receipt_json.cust_add_line2);
    $("#c_province").val(receipt_json.cust_province);
    $("#c_post_code").val(receipt_json.cust_postcode);

    $("#subtotal").val(receipt_json.rec_total);
    $("#discount").val(0);
    $("#new_subtotal").val(receipt_json.rec_total);
    $("#diff").val(0);
    $("#total").val(receipt_json.rec_total);
    $("#vat").val(receipt_json.rec_vat);
    $("#nettotal").val(receipt_json.rec_net_total);
    $("#in_words").val(receipt_json.rec_net_total_inwords);
    $("#note").val(receipt_json.rec_note);

    $("#exp-img").attr("href", "/export" + receipt_json.rec_image);
    const filename = receipt_json.rec_image.split("/")[2].split(".")[0]
    $("#exp-json").attr("href", "/export/json/" + filename + ".json");
    $("#exp-csv").attr("href", "/export/csv/" + filename + ".csv");
    $("#exp-pdf").attr("href", "/export/pdf/" + filename + ".pdf");

    const items_data = getCookie("items_json");
    const items_json = JSON.parse(decodeURIComponent(items_data));
    for (let i = 0; i < items_json.length; i++) {
        if(i != 0) addItemRow();
        const n = i + 1
        const description   = items_json[i].item_description;
        const qty           = items_json[i].item_qty;
        const unit_price    = items_json[i].item_unitprice;
        const net           = items_json[i].item_amount;
        //description, qty, unit, net
        $("#description"+n).val(description);
        $("#qty"+n).val(qty);
        $("#unit"+n).val(unit_price);
        $("#net"+n).val(net);
    }

    console.log("add items data");

    $("input").each(function () {
        $(this).prop("readonly", true);
    });

    $("#save-btn").click(function () {
        const issuer_data = {
          "issuer_id"       : receipt_json.issuer_id,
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
        $.post("http://localhost:8080/mod-issuer", issuer_data,
          function (result_issuer, textStatus, jqXHR) {
            if(result_issuer.status == "failed"){
              console.log(result_issuer.error);
              alert("Something went wrong (issuer)");
              window.location.reload();
            }
            const customer_data = {
              "cust_id"       : receipt_json.cust_id,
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
            $.post("http://localhost:8080/mod-customer", customer_data,
              function (result_customer, textStatus, jqXHR) {
                if(result_customer.status == "failed"){
                  console.log(result_customer.error);
                  alert("Something went wrong (customer)");
                  window.location.reload();
                }
                const receipt_data = {
                  "rec_id"                : receipt_json.receipt_id,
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
                };
                $.post("http://localhost:8080/mod-receipt", receipt_data,
                  function (result_receipt, textStatus, jqXHR) {
                    if(result_receipt.status == "success"){
                      $(".btn.close-modal").attr("href", "/view-receipt/" + receipt_json.receipt_id);
                      const n = document.getElementsByClassName("row_no").length;                  
                      if($("#description"+1).val() != ""){
                        console.log(items_json.length);
                        if (items_json.length == 0) {
                          const item_data = {
                            "item_row"          : 1,
                            "item_description"  : $("#description"+1).val(),
                            "item_qty"          : $("#qty"+1).val(),
                            "item_unitprice"    : $("#unit"+1).val(),
                            "item_amount"       : $("#net"+1).val(),
                            "rec_id"            : receipt_json.receipt_id
                          };
                          addItem(item_data, n);
                        }else{
                          const item_data = {
                            "item_row"          : 1,
                            "item_description"  : $("#description"+1).val(),
                            "item_qty"          : $("#qty"+1).val(),
                            "item_unitprice"    : $("#unit"+1).val(),
                            "item_amount"       : $("#net"+1).val(),
                            "item_id"           : items_json[0].item_id,
                            "rec_id"            : receipt_json.receipt_id
                          };
                          modItem(item_data, items_json.length, n);
                        }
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