import azure.cognitiveservices.vision.computervision as comvis
import azureOCR as aocr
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
        url = "https://raw.githubusercontent.com/AiEmPOS/receipt-image/main/" + str(i) + ".jpg"
        output = aocr.detect_text(url)
        end_time = timeit.default_timer()
        average_time += end_time - start_time

        for text in output:
            predict.append(text.strip())

        file = open("receipt-example\\receipt-image\\ground-truth\\" + str(i) + ".txt", encoding="utf8")
        for line in file:
            actual.extend(line.split())
    except comvis.models._models_py3.ComputerVisionOcrErrorException:
        continue
    except FileNotFoundError:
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
print("MS Azure accuracy: " + str(accuracy) + "%") # 92.11559285327559%
print("MS Azure average time: " + str(average_time) + " seconds") # 8.85680863564356 seconds
            