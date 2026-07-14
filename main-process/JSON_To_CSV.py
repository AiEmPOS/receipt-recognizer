import json
import csv
 
def convertJsonToCSV(filename):
    with open('P:\\My Code\\receipt-recognizer\\public\\json\\' + filename + '.json') as json_file:
        jsondata = json.load(json_file)
    
    data_file = open('P:\\My Code\\receipt-recognizer\\public\\csv\\' + filename + '.csv', 'w', encoding='utf-8', newline='')
    csv_writer = csv.writer(data_file)
    
    count = 0
    for data in jsondata:
        if count == 0:
            header = data.keys()
            csv_writer.writerow(header)
            count += 1
        csv_writer.writerow(data.values())
    
    data_file.close()