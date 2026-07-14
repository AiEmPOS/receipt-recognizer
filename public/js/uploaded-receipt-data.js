function getCookie(cookieName) {
    let cookie = {};
    document.cookie.split(';').forEach(function(el) {
      let [key,value] = el.split('=');
      cookie[key.trim()] = value;
    })
    return cookie[cookieName];
}

$(document).ready(function () {
    const receipt_data = getCookie("receipt_json");
    const receipt_json = JSON.parse(decodeURIComponent(receipt_data));

    // console.log("image: " + receipt_json.rec_image);
    $("#preview-image").attr("src", receipt_json.rec_image);
    $("#issue_date").val(receipt_json.rec_issuedate);
    $("#due_date").val(receipt_json.rec_duedate);
    $("#rev_num").val(receipt_json.rec_receipt_no);

    $("#s_buz_name").val(receipt_json.issuer_name);
    $("#s_tax_no").val(receipt_json.issuer_tax_id);
    $("#s_phone_1").val(receipt_json.issuer_phone1);
    $("#s_branch").val(receipt_json.issuer_branch);
    $("#s_add_1").val(receipt_json.issuer_address1);
    $("#s_add_2").val(receipt_json.issuer_address2);
    $("#s_province").val(receipt_json.issuer_province);
    $("#s_post_code").val(receipt_json.issuer_postcode);

    $("#c_buz_name").val(receipt_json.cust_name);
    $("#c_tax_no").val(receipt_json.cust_tax_id);
    $("#c_phone_1").val(receipt_json.cust_phone1);
    $("#c_branch").val(receipt_json.cust_branch);
    $("#c_add_1").val(receipt_json.cust_address1);
    $("#c_add_2").val(receipt_json.cust_address2);
    $("#c_province").val(receipt_json.cust_province);
    $("#c_post_code").val(receipt_json.cust_postcode);

    $("#subtotal").val(receipt_json.rec_total);
    $("#discount").val(0);
    $("#new_subtotal").val(receipt_json.rec_total);
    $("#diff").val(0);
    $("#total").val(receipt_json.rec_total);
    $("#vat").val(receipt_json.rec_vat);
    $("#nettotal").val(receipt_json.rec_net_total);
});