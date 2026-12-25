import unittest

import sqlglot

from app.validator import sanitize_query


class SanitizeQueryTests(unittest.TestCase):
    def test_select_gets_default_limit(self):
        result = sanitize_query("SELECT name FROM customers")
        parsed = sqlglot.parse_one(result, read="postgres")

        self.assertEqual(parsed.args["limit"].expression.this, "100")

    def test_existing_small_limit_is_preserved(self):
        result = sanitize_query("SELECT name FROM customers LIMIT 25")
        parsed = sqlglot.parse_one(result, read="postgres")

        self.assertEqual(parsed.args["limit"].expression.this, "25")

    def test_existing_large_limit_is_capped(self):
        result = sanitize_query("SELECT name FROM customers LIMIT 500")
        parsed = sqlglot.parse_one(result, read="postgres")

        self.assertEqual(parsed.args["limit"].expression.this, "100")

    def test_delete_is_blocked(self):
        with self.assertRaisesRegex(ValueError, "Only SELECT"):
            sanitize_query("DELETE FROM customers")

    def test_multiple_statements_are_blocked(self):
        with self.assertRaisesRegex(ValueError, "Exactly one"):
            sanitize_query("SELECT * FROM customers; DELETE FROM customers")

    def test_select_into_is_blocked(self):
        with self.assertRaisesRegex(ValueError, "SELECT INTO"):
            sanitize_query("SELECT * INTO customer_copy FROM customers")

    def test_invalid_sql_is_blocked(self):
        with self.assertRaisesRegex(ValueError, "SQL parsing error"):
            sanitize_query("SELECT FROM WHERE")

    def test_empty_sql_is_blocked(self):
        with self.assertRaisesRegex(ValueError, "cannot be empty"):
            sanitize_query("   ")


if __name__ == "__main__":
    unittest.main()
