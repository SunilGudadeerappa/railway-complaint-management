from app.ai.classifier import predict_category


test_complaints = [
    "The coach is very dirty and garbage is everywhere",
    "There is no water in the washroom",
    "The fan is not working",
    "The railway staff behaved rudely",
    "Someone stole my bag from the train"
]


for complaint in test_complaints:

    category = predict_category(complaint)

    print()
    print("Complaint:")
    print(complaint)

    print("Predicted category:")
    print(category)