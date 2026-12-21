from typing import Any, List, Union
import json


def normalize_value(val: Any) -> Any:
    """Normalize strings and parse json if stringified."""
    if val is None:
        return None
    if isinstance(val, str):
        val_strip = val.strip()
        # If it looks like JSON array or boolean or number, try parsing
        if (val_strip.startswith("[") and val_strip.endswith("]")) or \
           (val_strip.startswith("{") and val_strip.endswith("}")):
            try:
                return json.loads(val_strip)
            except Exception:
                pass
        if val_strip.lower() == "true":
            return True
        if val_strip.lower() == "false":
            return False
        return val_strip
    return val


def to_float(val: Any) -> Union[float, None]:
    if val is None:
        return None
    try:
        return float(val)
    except (ValueError, TypeError):
        return None


def op_equals(actual: Any, target: Any) -> bool:
    norm_act = normalize_value(actual)
    norm_tar = normalize_value(target)
    if norm_act is None:
        return False
    if isinstance(norm_act, str) and isinstance(norm_tar, str):
        return norm_act.casefold() == norm_tar.casefold()
    return norm_act == norm_tar


def op_not_equals(actual: Any, target: Any) -> bool:
    return not op_equals(actual, target)


def op_in(actual: Any, target: Any) -> bool:
    norm_act = normalize_value(actual)
    norm_tar = normalize_value(target)
    if norm_act is None:
        return False
    
    # Target can be a list or set
    if isinstance(norm_tar, (list, tuple, set)):
        targets = [str(t).casefold() if isinstance(t, str) else t for t in norm_tar]
        act_comp = str(norm_act).casefold() if isinstance(norm_act, str) else norm_act
        return act_comp in targets or "all" in targets or "any" in targets
    
    # If target is a comma-separated string
    if isinstance(norm_tar, str):
        targets = [t.strip().casefold() for t in norm_tar.split(",") if t.strip()]
        act_comp = str(norm_act).casefold()
        return act_comp in targets or "all" in targets or "any" in targets
    
    return False


def op_not_in(actual: Any, target: Any) -> bool:
    return not op_in(actual, target)


def op_greater_than(actual: Any, target: Any) -> bool:
    act_num = to_float(actual)
    tar_num = to_float(target)
    if act_num is None or tar_num is None:
        return False
    return act_num > tar_num


def op_greater_than_or_equal(actual: Any, target: Any) -> bool:
    act_num = to_float(actual)
    tar_num = to_float(target)
    if act_num is None or tar_num is None:
        return False
    return act_num >= tar_num


def op_less_than(actual: Any, target: Any) -> bool:
    act_num = to_float(actual)
    tar_num = to_float(target)
    if act_num is None or tar_num is None:
        return False
    return act_num < tar_num


def op_less_than_or_equal(actual: Any, target: Any) -> bool:
    act_num = to_float(actual)
    tar_num = to_float(target)
    if act_num is None or tar_num is None:
        return False
    return act_num <= tar_num


def op_boolean_equals(actual: Any, target: Any) -> bool:
    norm_act = normalize_value(actual)
    norm_tar = normalize_value(target)
    if norm_act is None or norm_tar is None:
        return False
    return bool(norm_act) == bool(norm_tar)


OPERATOR_MAP = {
    "equals": op_equals,
    "==": op_equals,
    "eq": op_equals,
    "not_equals": op_not_equals,
    "!=": op_not_equals,
    "neq": op_not_equals,
    "in": op_in,
    "not_in": op_not_in,
    "greater_than": op_greater_than,
    ">": op_greater_than,
    "gt": op_greater_than,
    "greater_than_or_equal": op_greater_than_or_equal,
    ">=": op_greater_than_or_equal,
    "gte": op_greater_than_or_equal,
    "less_than": op_less_than,
    "<": op_less_than,
    "lt": op_less_than,
    "less_than_or_equal": op_less_than_or_equal,
    "<=": op_less_than_or_equal,
    "lte": op_less_than_or_equal,
    "boolean_equals": op_boolean_equals,
    "bool_eq": op_boolean_equals,
}
