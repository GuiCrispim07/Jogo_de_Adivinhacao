from game import play


def action(data):
    return play(data.get("difficulty"), data.get("guess"))
