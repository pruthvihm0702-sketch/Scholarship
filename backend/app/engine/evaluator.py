from typing import Any, Dict, List, Optional
from app.engine.operators import OPERATOR_MAP, normalize_value
from app.engine.types import (
    CriterionStatus,
    EligibilityStatus,
    CriterionEvaluationResult,
    SchemeEvaluationResult,
)


def format_value_for_display(val: Any) -> str:
    if val is None:
        return "Not provided"
    if isinstance(val, bool):
        return "Yes" if val else "No"
    if isinstance(val, (int, float)):
        if val >= 1000:
            return f"₹{val:,.0f}"
        return str(val)
    if isinstance(val, list):
        return ", ".join(str(v) for v in val)
    return str(val)


def evaluate_criterion(
    field_name: str,
    operator: str,
    target_value: Any,
    actual_value: Any,
    criterion_name: str,
    failure_message: str,
    missing_message: Optional[str] = None,
    source_reference: Optional[str] = None,
    is_mandatory: bool = True,
    rule_id: Optional[int] = None
) -> CriterionEvaluationResult:
    # Check if student did not provide the required info
    if actual_value is None or actual_value == "":
        msg = missing_message or f"Information for '{criterion_name}' was not provided."
        return CriterionEvaluationResult(
            rule_id=rule_id,
            field_name=field_name,
            criterion_name=criterion_name,
            status=CriterionStatus.UNKNOWN,
            is_mandatory=is_mandatory,
            operator=operator,
            expected_value=target_value,
            actual_value=None,
            reason=msg,
            source_reference=source_reference,
        )

    op_func = OPERATOR_MAP.get(operator.lower().strip())
    if not op_func:
        return CriterionEvaluationResult(
            rule_id=rule_id,
            field_name=field_name,
            criterion_name=criterion_name,
            status=CriterionStatus.UNKNOWN,
            is_mandatory=is_mandatory,
            operator=operator,
            expected_value=target_value,
            actual_value=actual_value,
            reason=f"Unsupported operator '{operator}' in rule specification.",
            source_reference=source_reference,
        )

    passed = op_func(actual_value, target_value)

    if passed:
        display_act = format_value_for_display(actual_value)
        reason = f"Met: Your '{criterion_name}' ({display_act}) matches the requirement."
        return CriterionEvaluationResult(
            rule_id=rule_id,
            field_name=field_name,
            criterion_name=criterion_name,
            status=CriterionStatus.PASS,
            is_mandatory=is_mandatory,
            operator=operator,
            expected_value=target_value,
            actual_value=actual_value,
            reason=reason,
            source_reference=source_reference,
        )
    else:
        display_act = format_value_for_display(actual_value)
        display_tar = format_value_for_display(normalize_value(target_value))
        reason = failure_message or f"Does not meet requirement: Got {display_act}, expected {operator} {display_tar}."
        return CriterionEvaluationResult(
            rule_id=rule_id,
            field_name=field_name,
            criterion_name=criterion_name,
            status=CriterionStatus.FAIL,
            is_mandatory=is_mandatory,
            operator=operator,
            expected_value=target_value,
            actual_value=actual_value,
            reason=reason,
            source_reference=source_reference,
        )


def evaluate_scheme(
    scheme: Any,
    student_profile: Dict[str, Any]
) -> SchemeEvaluationResult:
    """
    Deterministically evaluate a single scheme against a student's profile.
    Separates into:
    1. Meets listed criteria
    2. Potential match — verification needed
    3. Does not meet listed criteria
    """
    criterion_results: List[CriterionEvaluationResult] = []
    missing_information: List[str] = []
    disqualifying_criteria: List[str] = []

    rules = getattr(scheme, "rules", []) or []

    # Handle condition groups (e.g. group of OR conditions)
    grouped_rules: Dict[str, List[Any]] = {}
    ungrouped_rules: List[Any] = []

    for rule in rules:
        if rule.condition_group and rule.condition_group.strip():
            grouped_rules.setdefault(rule.condition_group.strip(), []).append(rule)
        else:
            ungrouped_rules.append(rule)

    # Evaluate ungrouped rules (standard mandatory/optional criteria)
    for rule in ungrouped_rules:
        actual_val = student_profile.get(rule.field_name)
        res = evaluate_criterion(
            field_name=rule.field_name,
            operator=rule.operator,
            target_value=rule.target_value,
            actual_value=actual_val,
            criterion_name=rule.criterion_name,
            failure_message=rule.failure_message,
            missing_message=rule.missing_message,
            source_reference=rule.source_reference,
            is_mandatory=rule.is_mandatory,
            rule_id=rule.id,
        )
        criterion_results.append(res)
        if res.status == CriterionStatus.FAIL and res.is_mandatory:
            disqualifying_criteria.append(res.reason)
        elif res.status == CriterionStatus.UNKNOWN and res.is_mandatory:
            missing_information.append(f"{rule.criterion_name} ({res.reason})")

    # Evaluate grouped rules (OR logic within group)
    for group_name, g_rules in grouped_rules.items():
        group_results: List[CriterionEvaluationResult] = []
        for rule in g_rules:
            actual_val = student_profile.get(rule.field_name)
            res = evaluate_criterion(
                field_name=rule.field_name,
                operator=rule.operator,
                target_value=rule.target_value,
                actual_value=actual_val,
                criterion_name=rule.criterion_name,
                failure_message=rule.failure_message,
                missing_message=rule.missing_message,
                source_reference=rule.source_reference,
                is_mandatory=rule.is_mandatory,
                rule_id=rule.id,
            )
            group_results.append(res)

        any_passed = any(r.status == CriterionStatus.PASS for r in group_results)
        all_failed = all(r.status == CriterionStatus.FAIL for r in group_results)

        if any_passed:
            # The OR group passed. For any alternative in this group that failed, mark NOT_APPLICABLE
            for r in group_results:
                if r.status == CriterionStatus.PASS:
                    criterion_results.append(r)
                else:
                    r.status = CriterionStatus.NOT_APPLICABLE
                    r.reason = f"Satisfied via alternative qualification in group '{group_name}'."
                    criterion_results.append(r)
        elif all_failed:
            for r in group_results:
                criterion_results.append(r)
            if any(r.is_mandatory for r in group_results):
                disqualifying_criteria.append(f"Failed all alternative requirements in group '{group_name}'.")
        else:
            # Some unknown, none passed yet
            for r in group_results:
                criterion_results.append(r)
            if any(r.is_mandatory for r in group_results):
                missing_information.append(f"Verification needed for alternative criteria in '{group_name}'.")

    passed_count = sum(1 for r in criterion_results if r.status == CriterionStatus.PASS)
    failed_count = sum(1 for r in criterion_results if r.status == CriterionStatus.FAIL)
    unknown_count = sum(1 for r in criterion_results if r.status == CriterionStatus.UNKNOWN)

    authority_name = scheme.authority.name if getattr(scheme, "authority", None) else "Government Authority"

    # Status determination
    if disqualifying_criteria or any(r.is_mandatory and r.status == CriterionStatus.FAIL for r in criterion_results):
        overall_status = EligibilityStatus.DOES_NOT_MEET
        summary_reason = f"Does not meet {len(disqualifying_criteria) or failed_count} mandatory criteria."
    elif missing_information or any(r.is_mandatory and r.status == CriterionStatus.UNKNOWN for r in criterion_results):
        overall_status = EligibilityStatus.POTENTIAL_MATCH
        summary_reason = f"Potential match, but {len(missing_information) or unknown_count} mandatory verification item(s) are missing."
    elif not rules:
        overall_status = EligibilityStatus.POTENTIAL_MATCH
        summary_reason = "Rule definitions are incomplete; manual verification on official portal required."
    elif scheme.data_confidence == "demo_unverified":
        overall_status = EligibilityStatus.POTENTIAL_MATCH
        summary_reason = "Potential match based on rules, but scheme data is unverified demo data — check official portal."
    else:
        overall_status = EligibilityStatus.MEETS_CRITERIA
        summary_reason = f"Meets all {passed_count} published mandatory eligibility criteria."

    return SchemeEvaluationResult(
        scheme_id=scheme.id,
        scheme_code=scheme.code,
        scheme_title=scheme.title,
        authority_name=authority_name,
        scheme_type=scheme.scheme_type,
        state=scheme.state,
        overall_status=overall_status,
        summary_reason=summary_reason,
        passed_criteria_count=passed_count,
        failed_criteria_count=failed_count,
        unknown_criteria_count=unknown_count,
        missing_information=missing_information,
        disqualifying_criteria=disqualifying_criteria,
        criterion_results=criterion_results,
        data_confidence=scheme.data_confidence,
        application_status=scheme.application_status,
        official_application_url=scheme.official_application_url,
        official_source_url=scheme.official_source_url,
        last_verified_date=scheme.last_verified_date,
        benefit_summary=scheme.benefit_summary,
        max_benefit_amount=scheme.max_benefit_amount,
    )
