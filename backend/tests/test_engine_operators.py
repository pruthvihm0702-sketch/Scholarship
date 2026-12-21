import pytest
from app.engine.operators import (
    op_equals,
    op_not_equals,
    op_in,
    op_not_in,
    op_greater_than,
    op_greater_than_or_equal,
    op_less_than,
    op_less_than_or_equal,
    op_boolean_equals,
    OPERATOR_MAP,
)


def test_equals():
    assert op_equals("Karnataka", "karnataka") is True
    assert op_equals("Female", "female") is True
    assert op_equals("General", "SC") is False
    assert op_equals(None, "Karnataka") is False


def test_in_operator():
    assert op_in("Karnataka", '["Karnataka", "All-India"]') is True
    assert op_in("Delhi", '["Karnataka", "All-India"]') is False
    assert op_in("OBC", ["General", "OBC", "EWS"]) is True
    assert op_in("SC", ["OBC", "General"]) is False
    assert op_in("SC", "SC, ST, OBC") is True
    assert op_in("General", "All") is True


def test_greater_than_and_equal():
    assert op_greater_than(85.5, 80) is True
    assert op_greater_than(80, 80) is False
    assert op_greater_than_or_equal(80, 80) is True
    assert op_greater_than_or_equal("85.5", "80") is True
    assert op_greater_than_or_equal(75, 80) is False


def test_less_than_and_equal():
    assert op_less_than(200000, 250000) is True
    assert op_less_than(250000, 250000) is False
    assert op_less_than_or_equal(250000, 250000) is True
    assert op_less_than_or_equal("240000", "250000") is True
    assert op_less_than_or_equal(300000, 250000) is False


def test_boolean_equals():
    assert op_boolean_equals(True, True) is True
    assert op_boolean_equals("true", True) is True
    assert op_boolean_equals(False, True) is False
    assert op_boolean_equals(None, True) is False


def test_operator_map_aliases():
    assert OPERATOR_MAP[">="](90, 80) is True
    assert OPERATOR_MAP["<="](200000, 250000) is True
    assert OPERATOR_MAP["=="]("Female", "Female") is True
