from typing import Any


def evaluate_condition(
    rule: dict[str, Any],
    input_data: dict[str, Any],
) -> bool:
    field = rule.get("field")
    operator = rule.get("operator")
    expected_value = rule.get("value")

    if not field or operator is None:
        return False

    actual_value = input_data.get(field)

    if actual_value is None:
        return False

    try:
        if operator == "equals":
            return actual_value == expected_value

        if operator == "not_equals":
            return actual_value != expected_value

        if operator == "greater_than":
            return actual_value > expected_value

        if operator == "less_than":
            return actual_value < expected_value

        if operator == "contains":
            return expected_value in actual_value

        if operator == "not_contains":
            return expected_value not in actual_value

    except (TypeError, ValueError):
        return False

    return False