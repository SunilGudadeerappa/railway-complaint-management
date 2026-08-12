from app.ai.priority_classifier import (
    predict_priority
)


test_complaints = [

    "The coach has some dust on the floor.",

    "There is no water in the washroom.",

    "The fan is not working in the coach.",

    "Someone is threatening passengers.",

    "There is a fire in the coach.",

    "A passenger has been seriously injured."

]


print()
print(
    "=========================================="
)

print(
    "AI PRIORITY CLASSIFIER TEST"
)

print(
    "=========================================="
)


for complaint in test_complaints:

    result = predict_priority(
        complaint
    )


    print()

    print(
        "Complaint:",
        complaint
    )

    print(
        "Priority:",
        result["priority"]
    )

    print(
        "Confidence:",
        f'{result["confidence"]}%'
    )


print()

print(
    "=========================================="
)