import json
import keyword_in_receipt

test = {
    "message" : "Test from python_test.py"
}
json_output = json.dumps(test)

print(json_output)

x = "493/7-8 Nanglinchi Road,"
y = "493/7-8 Nanglinchi Road,"

print(x in y)