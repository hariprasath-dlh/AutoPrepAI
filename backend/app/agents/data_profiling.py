import pandas as pd


def profile_data(df: pd.DataFrame) -> dict:
    """
    Analyzes the raw dataset and returns a profiling summary.
    """

    profile = {
        "num_rows": len(df),
        "num_columns": len(df.columns),
        "columns": [],
    }

    for col in df.columns:
        col_info = {
            "name": col,
            "dtype": str(df[col].dtype),
            "missing_percentage": float(df[col].isnull().mean() * 100),
            "unique_values": int(df[col].nunique()),
        }

        # Add basic stats for numeric columns
        if pd.api.types.is_numeric_dtype(df[col]):
            col_info["mean"] = float(df[col].mean())
            col_info["median"] = float(df[col].median())
            col_info["std"] = float(df[col].std())

        profile["columns"].append(col_info)

    return profile
