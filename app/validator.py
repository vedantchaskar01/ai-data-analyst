import sqlglot
from sqlglot import exp


def sanitize_query(sql_query: str) -> str:
    """Validate that a SQL query is a single SELECT statement and enforce a LIMIT."""
    if not isinstance(sql_query, str) or not sql_query.strip():
        raise ValueError("SQL query cannot be empty.")

    try:
        parsed_statements = sqlglot.parse(sql_query, read="postgres")
        parsed_statements = [sql for sql in parsed_statements if sql is not None]

        if len(parsed_statements) != 1:
            raise ValueError("Blocked: Exactly one SQL statement is allowed.")

        parsed = parsed_statements[0]
        if not isinstance(parsed, exp.Query):
            raise ValueError(
                f"Blocked: Only SELECT queries allowed. Got {parsed.key.upper()}"
            )
        if parsed.find(exp.DML):
            raise ValueError("Blocked: Data-changing SQL is not allowed.")
        if parsed.find(exp.Into):
            raise ValueError("Blocked: SELECT INTO is not allowed.")

        limit = parsed.find(exp.Limit)
        if limit is None:
            parsed = parsed.limit(100)
        elif isinstance(limit.expression, exp.Literal):
            try:
                if int(limit.expression.this) > 100:
                    parsed = parsed.limit(100)
            except ValueError:
                parsed = parsed.limit(100)
        else:
            parsed = parsed.limit(100)

        return parsed.sql(dialect="postgres")
    except sqlglot.errors.SqlglotError as e:
        raise ValueError(f"SQL parsing error: {e}")
