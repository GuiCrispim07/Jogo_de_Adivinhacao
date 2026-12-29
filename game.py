"""Regras do jogo original: um palpite e um sorteio por rodada."""
from random import randint

DIFFICULTIES = {"easy": 5, "medium": 10, "hard": 20}


def play(difficulty, guess, draw=randint):
    if not isinstance(difficulty, str) or difficulty not in DIFFICULTIES:
        raise ValueError("Dificuldade inválida.")
    limit = DIFFICULTIES[difficulty]
    if type(guess) is not int or not 1 <= guess <= limit:
        raise ValueError(f"Escolha um número de 1 a {limit}.")
    answer = draw(1, limit)
    return {"guess": guess, "answer": answer, "won": guess == answer}
