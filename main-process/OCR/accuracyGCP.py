import googleOCR as gocr
import timeit

hit = 0
all = 0
average_time = 0
n = 202

for i in range(1, n + 1):
    try:
        predict = []
        actual = []
        start_time = timeit.default_timer()
        img_file_name = "receipt-example/receipt-image/" + str(i) + ".jpg"
        output = gocr.detect_text(img_file_name)
        end_time = timeit.default_timer()
        average_time += end_time - start_time

        full_text = True
        for text in output:
            # if full_text:
            #     full_text = False
            #     continue
            predict.append(text.description)

        file = open("receipt-example\\receipt-image\\ground-truth\\" + str(i) + ".txt", encoding="utf8")
        for line in file:
            actual.extend(line.split())
    except FileNotFoundError:
        continue

    predict = list(dict.fromkeys(predict))
    actual = list(dict.fromkeys(actual))

    all += len(actual)

    for predict_item in predict:
        for actual_item in actual:
            if predict_item.lower() == actual_item.lower():
                # predict.remove(predict_item)
                # actual.remove(actual_item)
                hit += 1
                break

accuracy = hit / all * 100
average_time = average_time / n
print("GCP accuracy: " + str(accuracy) + "%") # 90.53270397842212%
print("GCP average time: " + str(average_time) + " seconds") # 1.9848087331683169 seconds
            