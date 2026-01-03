import json
import pandas as pd
import numpy as np
from app.llm_client import ask_llm


# -----------------------------
# LLM-based decision making
# -----------------------------
def decide_cleaning_strategy(profile_report: dict) -> dict:
    """
    Uses LLM to decide data cleaning strategies
    based on dataset profiling.
    """

    system_prompt = (
        "You are a senior data scientist. "
        "You analyze dataset profiles and decide "
        "appropriate data cleaning strategies. "
        "Respond ONLY in valid JSON."
    )

    user_prompt = f"""
    Dataset Profile:
    {profile_report}

    Decide:
    1. How to handle missing values (numeric & categorical)
    2. Whether any columns should be dropped
    3. How to treat outliers
    4. Any warnings or risks in the data

    Return JSON with keys:
    - missing_values_strategy
    - drop_columns
    - outlier_strategy
    - warnings
    """

    llm_response = ask_llm(system_prompt, user_prompt)

    try:
        return json.loads(llm_response)
    except json.JSONDecodeError:
        return {
            "error": "Invalid JSON returned by LLM",
            "raw_response": llm_response
        }


# -----------------------------
# Strategy Normalization
# -----------------------------
def normalize_cleaning_strategy(strategy: dict, logs: list) -> dict:
    """
    Deeply ensures critical strategy fields and their subfields are dictionaries
    to prevent AttributeError during execution.
    """
    normalized = strategy.copy() if isinstance(strategy, dict) else {}
    
    # 1. Normalize top-level fields
    for field in ["missing_values_strategy", "outlier_strategy"]:
        val = normalized.get(field)
        if val is not None and not isinstance(val, dict):
            normalized[field] = {}
            logs.append(f"Fixed: Malformed {field} (was {type(val).__name__}) set to empty dictionary.")
        elif val is None:
            normalized[field] = {}

    # 2. Normalize nested fields in missing_values_strategy
    mv_strategy = normalized["missing_values_strategy"]
    for subfield in ["numeric", "categorical"]:
        subval = mv_strategy.get(subfield)
        if subval is not None and not isinstance(subval, dict):
            mv_strategy[subfield] = {}
            logs.append(f"Fixed: Malformed missing_values_strategy.{subfield} set to empty dictionary.")
        elif subval is None:
            mv_strategy[subfield] = {}
            
    return normalized


# -----------------------------
# Deterministic execution
# -----------------------------
def execute_cleaning(df: pd.DataFrame, strategy: dict):
    """
    Executes deterministic data cleaning based on strategy.
    """

    cleaned_df = df.copy()
    logs = []

    # 0. Normalize strategy to prevent crashes
    strategy = normalize_cleaning_strategy(strategy, logs)

    # 1. Drop identifier columns (rule-based)
    identifier_cols = [
        col for col in cleaned_df.columns
        if col.lower().endswith("id")
    ]

    if identifier_cols:
        cleaned_df.drop(columns=identifier_cols, inplace=True)
        logs.append(f"Dropped identifier columns: {identifier_cols}")

    # 2. Handle missing values
    missing_strategy = strategy.get("missing_values_strategy", {})

    # Numeric
    if isinstance(missing_strategy, dict):
        for col, method in missing_strategy.get("numeric", {}).items():
            if col in cleaned_df.columns:
                if method == "impute with median":
                    value = cleaned_df[col].median()
                    cleaned_df[col].fillna(value, inplace=True)
                    logs.append(f"Filled '{col}' with median ({value})")
                elif method == "impute with mean":
                    value = cleaned_df[col].mean()
                    cleaned_df[col].fillna(value, inplace=True)
                    logs.append(f"Filled '{col}' with mean ({value})")

        # Categorical
        for col, method in missing_strategy.get("categorical", {}).items():
            if col in cleaned_df.columns and method == "impute with mode":
                value = cleaned_df[col].mode().iloc[0]
                cleaned_df[col].fillna(value, inplace=True)
                logs.append(f"Filled '{col}' with mode ('{value}')")

    # 3. Handle outliers (IQR)
    outlier_strategy = strategy.get("outlier_strategy", {})
    if isinstance(outlier_strategy, dict):
        for col, rule in outlier_strategy.items():
            if col in cleaned_df.columns and pd.api.types.is_numeric_dtype(cleaned_df[col]):
                if isinstance(rule, str) and "IQR" in rule:
                    Q1 = cleaned_df[col].quantile(0.25)
                    Q3 = cleaned_df[col].quantile(0.75)
                    IQR = Q3 - Q1
                    lower = Q1 - 1.5 * IQR
                    upper = Q3 + 1.5 * IQR
                    cleaned_df[col] = np.clip(cleaned_df[col], lower, upper)
                    logs.append(
                        f"Capped outliers in '{col}' using IQR "
                        f"(lower={lower:.2f}, upper={upper:.2f})"
                    )

    return cleaned_df, logs
