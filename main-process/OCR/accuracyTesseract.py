import part2 as tesseract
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
        output = tesseract.detect_text(img_file_name)
        end_time = timeit.default_timer()
        average_time += end_time - start_time

        for text in output:
            predict.append(text.strip())

        file = open("receipt-example\\receipt-image\\ground-truth\\" + str(i) + ".txt", encoding="utf8")
        for line in file:
            actual.extend(line.split())
    except FileNotFoundError:
        continue
    except TypeError:
        continue

    predict = list(dict.fromkeys(predict))
    actual = list(dict.fromkeys(actual))

    all += len(actual)

    for predict_item in predict:
        for actual_item in actual:
            if predict_item.lower() == actual_item.lower():
                hit += 1
                break

accuracy = hit / all * 100
average_time = average_time / n
print("Tesseract accuracy: " + str(accuracy) + "%") # 77.6597184623714%
print("Tesseract average time: " + str(average_time) + " seconds") # 0.5558968702970294 seconds
            