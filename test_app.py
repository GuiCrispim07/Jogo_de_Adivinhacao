import io
import json
import unittest
from wsgiref.util import setup_testing_defaults

from app import app
from game import play


def request(method, path, data=None):
    env = {}
    setup_testing_defaults(env)
    body = json.dumps(data).encode() if data is not None else b""
    env.update(REQUEST_METHOD=method, PATH_INFO=path, CONTENT_LENGTH=str(len(body)))
    env["wsgi.input"] = io.BytesIO(body)
    status = []
    response = b"".join(app(env, lambda s, h: status.append(s)))
    return status[0], response


class GuessTests(unittest.TestCase):
    def test_three_difficulties(self):
        for level, limit in [("easy", 5), ("medium", 10), ("hard", 20)]:
            with self.subTest(level=level):
                self.assertEqual(play(level, limit, lambda lo, hi: hi),
                                 {"guess":limit, "answer":limit, "won":True})
                self.assertFalse(play(level, limit, lambda lo, hi: lo)["won"])

    def test_invalid_guess(self):
        for level, guess in [("easy", 6), ("medium", 0), ("hard", 21),
                             ("hard", True), ("easy", 2.5), ("unknown", 1),
                             ([], 2)]:
            with self.subTest(level=level, guess=guess):
                with self.assertRaises(ValueError):
                    play(level, guess)

    def test_api_and_frontend(self):
        status, body = request("POST", "/api/action", {"difficulty":"medium", "guess":5})
        self.assertEqual(status, "200 OK")
        result = json.loads(body)
        self.assertIn(result["answer"], range(1, 11))
        self.assertEqual(result["won"], result["answer"] == 5)
        self.assertEqual(request("POST", "/api/action", {"difficulty":"easy","guess":6})[0], "400 Bad Request")
        for path in ("/", "/styles.css", "/script.js"):
            self.assertEqual(request("GET", path)[0], "200 OK")
        self.assertEqual(request("GET", "/api/action")[0], "405 Method Not Allowed")


if __name__ == "__main__":
    unittest.main()
